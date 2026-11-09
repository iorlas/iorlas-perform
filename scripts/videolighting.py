"""Reusable metric set shell and data-driven light profiles."""
import json
import math
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]/'video'


def shell(spec,stage):
    name=spec['shell']
    if name not in ['corridor','set_g']:raise ValueError(f'unknown set shell {name!r}')
    data=json.loads((ROOT/'art/set_g.json').read_text());mpx=spec.get('m_px',stage.get('m_px',data['m_px']));floor=stage.get('floor',data['floor'])
    colors={**data['palette'],**spec.get('palette',{})};ceiling=floor-data['ceiling_m']*mpx
    svg=f'<rect x="-5000" y="-5000" width="10000" height="10000" fill="{colors["wall"]}"/><rect x="-5000" y="-5000" width="10000" height="{5000+ceiling}" fill="{colors["ceiling"]}"/><rect x="-5000" y="{floor}" width="10000" height="5000" fill="{colors["floor"]}"/><path d="M-5000,{floor} H5000 M-5000,{ceiling} H5000" fill="none" stroke="{colors["skirting"]}" stroke-width="5"/>'
    svg+=f'<path d="M320,{ceiling} V{floor} M960,{ceiling} V{floor}" stroke="{colors["skirting"]}" opacity=".16" stroke-width="2"/>'
    objects={o['id']:o for o in data['objects']}
    for o in spec.get('objects',[]):objects[o['id']]={**objects.get(o['id'],{}),**o}
    for ident in spec.get('remove',[]):objects.pop(ident,None)
    return {**spec,'m_px':mpx,'slots':data['slots'],'objects':list(objects.values()),'_shell_svg':svg}


def compile_light(selection,stage,objects):
    if selection is None:return None
    if isinstance(selection,str):selection={'state':selection}
    data=json.loads((ROOT/'lighting.json').read_text());state=selection.get('state','day');palette=selection.get('palette','neutral')
    if state not in data['states'] or palette not in data['palettes']:raise ValueError(f'unknown light state/palette: {state}/{palette}')
    light=json.loads(json.dumps(data['states'][state]));light.update(state=state,palette=palette)
    light['gains']={role:[a*b for a,b in zip(gain,data['palettes'][palette])] for role,gain in light['gains'].items()}
    if state=='point_source':
        source={**{'at_m':[3.2,1.0],'radius_m':1.5,'color':'#ffd597','active_states':['lit','on']},**selection.get('source',{})}
        mpx=stage.get('m_px')
        if not isinstance(mpx,(int,float)) or not math.isfinite(mpx) or mpx<=0:raise ValueError('point-source light requires stage.m_px')
        if source.get('prop') and source['prop'] not in objects:raise ValueError(f'light source prop {source["prop"]!r} is not in this set')
        radius=source['radius_m']
        if not isinstance(radius,(int,float)) or not math.isfinite(radius) or radius<=0:raise ValueError('light radius_m must be positive')
        source['at']=[source['at_m'][0]*mpx,stage['floor']-source['at_m'][1]*mpx];source['radius']=radius*mpx
        light['source']=source
    return light
