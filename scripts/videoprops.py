"""Metric prop definitions and immutable per-shot continuity snapshots."""
from copy import deepcopy
import json
import math
from pathlib import Path
import re
import xml.etree.ElementTree as ET

ROOT=Path(__file__).resolve().parents[1]/'video/props'


def registry():
    data=json.loads((ROOT/'registry.json').read_text())
    if data.get('schema')!='prop-registry/1':
        raise ValueError('unsupported prop registry schema')
    return data['props']


def metric_object(obj,stage,world):
    """Return compiled art/metadata and dimensions; legacy H-based objects bypass this."""
    key=obj.get('registry')
    if not key and 'size_m' not in obj:
        return None
    if key and key not in registry():
        raise ValueError(f"object {obj['id']}: unknown registry prop {key!r}")
    definition=registry()[key] if key else {}
    size=obj.get('size_m',definition.get('size_m'))
    if not isinstance(size,list) or len(size)!=2 or not all(isinstance(v,(int,float)) and math.isfinite(v) and v>0 for v in size):
        raise ValueError(f"object {obj['id']}: size_m must contain two positive finite lengths")
    m_px=stage.get('m_px')
    if not isinstance(m_px,(int,float)) or not math.isfinite(m_px) or m_px<=0:
        raise ValueError('metric props require a positive stage.m_px (pixels per metre)')
    layer=obj.get('depth_layer','cast')
    if layer not in world['layers'] or world['layers'][layer]<=0:
        raise ValueError(f"object {obj['id']}: invalid physical depth_layer {layer!r}")
    scale=m_px*world['layers'][layer]
    result={'metric':True,'size_m':size,'m_px':scale,'depth_layer':layer,
            'anchors_rel':definition.get('anchors',{'support':[.5,1],'top':[.5,0]}),
            'mount_m':definition.get('mount_m',0)}
    if key:
        state=obj.get('state',definition['initial'])
        if state not in definition['states']:
            raise ValueError(f"object {obj['id']}: state {state!r} is not supported by {key}")
        sprites={}
        for state_name,rel in definition['sprites'].items():
            text=(ROOT/rel).read_text();ET.fromstring(text)
            sprites[state_name]=text.split('>',1)[1].rsplit('</svg>',1)[0]
        result.update(registry=key,state=state,states=definition['states'],sprites=sprites,
                      sprite_viewBox=definition['viewBox'],anchor=definition['anchor'])
        for field in ['screen_box','state_anchors']:
            if field in definition:result[field]=definition[field]
        if 'clock' in definition:
            result['clock']=obj.get('clock',definition['clock'])
    return result, size[0]*scale, size[1]*scale


def definitions(solved):
    out={}
    for objects in solved.values():
        for ident,obj in objects.items():
            if not obj.get('registry'):
                continue
            if ident in out and out[ident]['registry']!=obj['registry']:
                raise ValueError(f'prop {ident}: one continuity identity cannot change registry kind')
            out.setdefault(ident,obj)
    return out


def owner(value):
    if value is None:
        return None
    if isinstance(value,str) and ':' in value:
        actor,hand=value.rsplit(':',1);value={'actor':actor,'hand':hand}
    if not isinstance(value,dict) or not value.get('actor') or value.get('hand') not in ['L','R']:
        raise ValueError('prop owner must be actor:L / actor:R or {actor,hand}')
    if 'offset_heads' in value and (not isinstance(value['offset_heads'],list) or len(value['offset_heads'])!=2 or not all(isinstance(v,(int,float)) and math.isfinite(v) for v in value['offset_heads'])):raise ValueError('owner offset_heads must contain two finite head-unit offsets')
    return deepcopy(value)


def clock_minutes(value):
    if not isinstance(value,str) or not re.fullmatch(r'(?:[01]\d|2[0-3]):[0-5]\d',value):
        raise ValueError(f'invalid prop clock {value!r}; use HH:MM')
    h,m=map(int,value.split(':'));return h*60+m


def advance(previous,changes,defs,actors,screens):
    """Omitted fields persist across cuts/scenes; explicit handoffs/releases carry intent."""
    snapshot=deepcopy(previous)
    for ident,d in defs.items():
        snapshot.setdefault(ident,{k:deepcopy(d[k]) for k in ['state','owner','clock','screen','visible'] if k in d})
        snapshot[ident].setdefault('owner',None)
    for ident,change in changes.items():
        if ident not in defs:
            raise ValueError(f'continuity names unknown registered prop {ident!r}')
        if isinstance(change,str):change={'state':change}
        if not isinstance(change,dict):raise ValueError(f'prop {ident}: continuity update must be an object')
        unknown=set(change)-{'state','owner','clock','screen','visible','location','rotation','handoff','time_jump'}
        if unknown:raise ValueError(f'prop {ident}: unknown continuity fields {sorted(unknown)}')
        if 'time_jump' in change and not isinstance(change['time_jump'],bool):raise ValueError(f'prop {ident}: time_jump must be boolean')
        if 'handoff' in change and not (isinstance(change['handoff'],bool) or change['handoff']=='offscreen'):raise ValueError(f'prop {ident}: handoff must be boolean or offscreen')
        before=snapshot[ident];after={**before,**deepcopy(change)};after.pop('handoff',None);after.pop('time_jump',None)
        if 'owner' in change:
            after['owner']=owner(change['owner'])
            if before.get('owner') and not after['owner'] and 'location' not in change:
                raise ValueError(f'prop {ident}: releasing a held prop requires location')
            if before.get('owner') and after['owner'] and before['owner']['actor']!=after['owner']['actor'] and not change.get('handoff'):
                raise ValueError(f'prop {ident}: changing holders requires handoff:true')
            if after['owner']:after.pop('location',None)
            elif before.get('owner') and not isinstance(after.get('location'),dict):raise ValueError(f'prop {ident}: releasing requires a location object')
        if 'clock' in change:
            current=clock_minutes(change['clock']);old=clock_minutes(before.get('clock',change['clock']));delta=current-old
            if old>=23*60 and current<60:delta+=24*60
            if not change.get('time_jump') and (delta<0 or delta>1 or before.get('state')=='stopped' and delta!=0):
                raise ValueError(f"prop {ident}: clock continuity {before.get('clock')} -> {change['clock']} needs time_jump:true")
        snapshot[ident]=after
    occupied={}
    for ident,state in snapshot.items():
        d=defs[ident]
        if state.get('state') not in d['states']:raise ValueError(f"prop {ident}: unsupported state {state.get('state')!r}")
        if state.get('clock') is not None:clock_minutes(state['clock'])
        if state.get('screen') is not None and state['screen'] not in screens:raise ValueError(f"prop {ident}: unknown screen {state['screen']!r}")
        if state.get('clock') is not None and d['registry']!='clock':raise ValueError(f'prop {ident}: clock is only supported by clock props')
        if state.get('screen') is not None and 'screen' not in d['anchors_rel']:raise ValueError(f'prop {ident}: this prop has no screen anchor')
        own=owner(state.get('owner'));state['owner']=own
        if own:
            if isinstance(actors,dict) and own['actor'] in actors and not actors[own['actor']].get('rig','').startswith('proto@'):raise ValueError(f'prop {ident}: metric held props require proto measured anchors')
            if own['actor'] not in actors:raise ValueError(f"prop {ident}: unknown holder {own['actor']!r}")
            if 'grip' not in d['anchors_rel']:raise ValueError(f'prop {ident}: this prop has no hand grip anchor')
            hand=(own['actor'],own['hand'])
            if hand in occupied:raise ValueError(f"props {occupied[hand]} and {ident} both occupy {hand[0]}'s {hand[1]} hand")
            occupied[hand]=ident
        if 'rotation' in state and (not isinstance(state['rotation'],(int,float)) or not math.isfinite(state['rotation'])):raise ValueError(f'prop {ident}: rotation must be finite')
        if 'visible' in state and not isinstance(state['visible'],bool):raise ValueError(f'prop {ident}: visible must be boolean')
    return snapshot


def placed_snapshot(snapshot,objects,defs,stage):
    """Resolve support contacts and resize carried props for the current metric set."""
    result=deepcopy(snapshot);world=json.loads((ROOT.parent/'world.json').read_text())
    selection=stage.get('world')
    if isinstance(selection,dict):world['layers'].update(selection.get('layers',{}))
    for ident,state in result.items():
        d=objects.get(ident,defs[ident]);scale=stage.get('m_px',d['m_px'])
        if not state.get('owner'):scale*=world['layers'].get(d.get('depth_layer','cast'),1)
        state.update(w=d['size_m'][0]*scale,h=d['size_m'][1]*scale)
    done=set()
    def place(ident,trail=()):
        if ident in done or ident not in result:return
        if ident in trail:raise ValueError('prop support locations form a cycle: '+' -> '.join((*trail,ident)))
        state=result[ident];d=objects.get(ident,defs[ident]);loc=state.get('location');x,y=d['at'];w,h=state['w'],state['h'];scale=stage.get('m_px',d['m_px'])
        if loc and ident in objects:
            if not isinstance(loc,dict) or not loc.get('on'):raise ValueError(f'prop {ident}: location requires on (floor or a set object)')
            if set(loc)-{'on','anchor','dx_m','up_m'}:raise ValueError(f'prop {ident}: unknown location fields')
            if not all(isinstance(loc.get(k,0),(int,float)) and math.isfinite(loc.get(k,0)) for k in ['dx_m','up_m']):raise ValueError(f'prop {ident}: location offsets must be finite metres')
            support=loc['on']
            if support=='floor':cx,base=d['cx'],stage['floor']
            else:
                if support not in objects:raise ValueError(f'prop {ident}: unknown support {support!r} in this set')
                place(support,(*trail,ident));host=objects[support];hs=result.get(support,{})
                if hs.get('owner'):raise ValueError(f'prop {ident}: cannot place on a currently held support')
                anchors=hs.get('anchors',host.get('anchors',{}));name=loc.get('anchor','top')
                if name in anchors:cx,base=anchors[name]
                elif name=='top':cx,base=host['cx'],host['top']
                else:raise ValueError(f'prop {ident}: support {support} has no anchor {name!r}')
            x,y=cx+loc.get('dx_m',0)*scale-w/2,base-loc.get('up_m',0)*scale-h
            state['at']=[x,y]
        rel={**d['anchors_rel'],**d.get('state_anchors',{}).get(state['state'],{})}
        state['anchors']={name:[x+v[0]*w,y+v[1]*h] for name,v in rel.items()}
        done.add(ident)
    for ident in result:place(ident)
    return result


def audit_scene(scene,previous=None):
    """Check compiled snapshots independently of rendering, including accidental resets."""
    defs={k:d for k,d in scene.get('props',{}).items() if d.get('registry')}
    if not defs:return [],previous or {}
    previous=deepcopy(previous or {});errors=[]
    actors=set(scene.get('known_actors',[a['id'] for a in scene.get('actors',[])]))
    for shot in scene.get('shots',[]):
        try:
            expected=advance(previous,shot.get('prop_changes',{}),defs,actors,scene.get('screens',{}))
            actual=shot.get('prop_state',{})
            for ident,state in expected.items():
                for key in ['state','owner','clock','screen','visible','location','rotation']:
                    if actual.get(ident,{}).get(key)!=state.get(key):
                        errors.append({'shot':shot['id'],'t':shot['t0'],'message':f'prop {ident}: {key} resets without a declared change'})
            if shot.get('m_px'):
                layers=scene.get('world',{}).get('layers',{'cast':1,'fg':1.15,'bg':.9,'mid':.95,'back':.6,'mid_front':1.05}) if isinstance(scene.get('world'),dict) else {'cast':1}
                for ident,d in defs.items():
                    state=actual.get(ident,{})
                    factor=1 if state.get('owner') else layers.get(d.get('depth_layer','cast'),1)
                    for key,size in zip(['w','h'],d['size_m']):
                        want=size*shot['m_px']*factor;got=state.get(key,want)
                        if abs(got/want-1)>.15:errors.append({'shot':shot['id'],'t':shot['t0'],'message':f'prop {ident}: metric {key} differs by more than 15%'})
            previous=expected
        except ValueError as error:
            errors.append({'shot':shot['id'],'t':shot['t0'],'message':str(error)})
    return errors,previous


def sync_errors(scene):
    errors=[];shots=scene.get('shots',[]);fps=scene.get('fps',30)
    for point in scene.get('sync',[]):
        t=point['t'];tol=point.get('tolerance',max(.04,1/fps));picture=point.get('picture',{'type':'cut'})
        sound=[e for e in scene.get('sound_events',[]) if e['sfx']==point['sfx'] and abs(e['t']-t)<=tol]
        if not sound:
            errors.append({'t':t,'message':f"sync {point['sfx']}: no matching sound within {tol:.3f}s"});continue
        event=None
        for index,shot in enumerate(shots):
            if abs(shot['t0']-t)>tol:continue
            kind=picture.get('type','cut')
            if kind=='cut' and (not picture.get('shot') or picture['shot']==shot['id']):event=shot;break
            if kind=='snap' and shot['camera'].get('motion')=='snap':event=shot;break
            if kind in ['prop_state','screen']:
                ident=picture.get('prop');state=shot.get('prop_state',{}).get(ident,{})
                before=shots[index-1].get('prop_state',{}).get(ident,{}) if index else {}
                field='state' if kind=='prop_state' else 'screen';target=picture.get(field)
                props=scene.get('sets',{}).get(shot.get('set',scene.get('set')),{}).get('props',[])+shot.get('props',[])
                ids={p.get('inst',p['id']) for p in props};cast={c if isinstance(c,str) else c['id'] for c in shot.get('cast',[])}
                visible=state.get('visible',True) and (ident in ids or state.get('owner',{} ) and state['owner']['actor'] in cast)
                box=shot.get('prop_boxes',{}).get(ident)
                if visible and box:
                    vx,vy,vw,vh=shot['camera']['viewBox'];x,y,w,h=box
                    visible=min(x+w,vx+vw)>max(x,vx) and min(y+h,vy+vh)>max(y,vy)
                if visible and state.get(field)==target and before.get(field)!=target and (kind!='screen' or state.get('state')!='off'):event=shot;break
        if event is None:errors.append({'t':t,'message':f"sync {point['sfx']}: no matching visible {picture.get('type','cut')} event at the sound"})
    return errors
