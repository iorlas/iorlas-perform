"""Validate YAML authoring, then emit deterministic runtime JSON.

No expressions, imports, eval or script snippets are accepted in authoring data.
Use --check to reject missing/stale generated files without writing anything.
"""
import argparse
import copy
import hashlib
import json
import math
import os
from pathlib import Path
import re
import sys

import yaml

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT.parents[2] / 'asset-library/tools'))
from objects import SceneLoader


class AuthoringLoader(SceneLoader):
    pass


def mapping(loader, node):
    result = {}
    for key_node, value_node in node.value:
        key = loader.construct_object(key_node)
        if key in result:
            raise ValueError(f'duplicate YAML key: {key}')
        result[key] = loader.construct_object(value_node)
    return result


AuthoringLoader.add_constructor('tag:yaml.org,2002:map', mapping)


def read(path):
    return yaml.load(Path(path).read_text(), Loader=AuthoringLoader)


def fields(value, expected, where):
    if not isinstance(value, dict) or set(value) != set(expected.split()):
        raise ValueError(f'{where}: expected fields {expected}; got {list(value) if isinstance(value, dict) else type(value).__name__}')


def number(value, low, high, where):
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value) or not low <= value <= high:
        raise ValueError(f'{where}: expected finite number in [{low}, {high}]')


def vector(value, size, where):
    if not isinstance(value, list) or len(value) != size:
        raise ValueError(f'{where}: expected {size} coordinates')
    for v in value:
        number(v, -10000, 10000, where)


def color(value, where):
    if not isinstance(value, str) or not re.fullmatch('[0-9a-fA-F]{6}', value):
        raise ValueError(f'{where}: quote six-digit RGB colours as strings')


def interval(value, frames, where):
    number(value['f0'], 0, frames-1, where)
    number(value['f1'], value['f0']+0.001, frames, where)


def load_inputs(root=ROOT):
    scene = read(root/'scene.yaml')
    fields(scene, 'schema name objects story film camera look performance', 'scene')
    if scene['schema'] != 'film-scene/1':
        raise ValueError('unsupported scene schema')
    inputs = {name: (root/scene[name]).resolve() for name in ['objects', 'story', 'film', 'camera', 'look', 'performance']}
    docs = {name: read(path) for name, path in inputs.items()}
    inputs['materials'] = (root/docs['look']['surfaces']['library']).resolve()
    docs['materials'] = read(inputs['materials'])
    inputs['scene'] = root/'scene.yaml'
    inputs['script'] = (inputs['story'].parent/docs['story']['script']).resolve()
    return docs, inputs


def compile_data(source):
    docs = copy.deepcopy(source)
    look, camera, performance, film = [docs[k] for k in ['look', 'camera', 'performance', 'film']]
    objects = {o['id']: o for o in docs['objects']['objects']}
    frames, fps = film['frames'], film['fps']
    if any(isinstance(v, bool) or not isinstance(v, int) for v in [frames, fps]):
        raise ValueError('frames and fps must be integers')
    number(frames, 1, 18000, 'frames'); number(fps, 1, 120, 'fps')
    for doc, schema in [(film,'film-timeline/1'), (camera,'cinematic-camera/1'), (performance,'scene-performance/1'), (look,'cinematic-look/1'), (docs['materials'],'material-library/1')]:
        if doc.get('schema') != schema:
            raise ValueError(f'expected schema {schema}')
    if any(d['frames'] != frames or d['fps'] != fps for d in [camera, performance]):
        raise ValueError('film/camera/performance frame rates or durations differ')
    fields(camera, 'schema fps frames sensor_height_mm shots', 'camera')
    number(camera['sensor_height_mm'], 1, 100, 'sensor height')
    edge, ids = 0, set()
    for shot in camera['shots']:
        required = {'id','f0','f1','lens_mm','intent','eye','target'}
        if set(shot)-required-{'eye_end','subject'} or not required <= set(shot):
            raise ValueError('unknown/missing camera shot fields')
        if shot['id'] in ids or shot['f0'] != edge or not shot['intent']:
            raise ValueError('shots need unique IDs, motivation and contiguous coverage')
        interval(shot, frames, 'shot'); number(shot['lens_mm'], 8, 200, 'lens')
        for key in ['eye','target'] + (['eye_end'] if 'eye_end' in shot else []):
            vector(shot[key], 3, key)
        if shot.get('subject', 'anton_floor') != 'anton_floor':
            raise ValueError('unsupported camera subject adapter')
        ids.add(shot['id']); edge = shot['f1']
    if edge != frames:
        raise ValueError('camera does not cover complete film')
    fields(performance, 'schema fps frames actor door warmth captions caption_style audio snow portal', 'performance')
    actor = performance['actor']
    fields(actor, 'id texture_directory source_pixel_m path gait reach expressions', 'actor')
    if actor['id'] != 'anton' or docs['story']['entities'].get(actor['id'],{}).get('kind')!='character' or actor['texture_directory'] != 'assets/anton':
        raise ValueError('unsupported actor/texture adapter')
    number(actor['source_pixel_m'], .001, .01, 'pixel scale')
    fields(actor['path'], 'f0 f1 from to', 'actor.path')
    interval(actor['path'], frames, 'actor path')
    for key in ['from','to']:
        vector(actor['path'][key], 2, 'actor X/Z path')
    if actor['path']['from'][1] != actor['path']['to'][1]:
        raise ValueError('current SVG side-walk adapter supports travel along X only')
    if actor['path']['to'][0] <= actor['path']['from'][0]:
        raise ValueError('current SVG side-walk adapter faces right; use increasing X')
    fields(actor['gait'], 'cycle_distance_m phase blend_frames', 'gait')
    number(actor['gait']['cycle_distance_m'], .1, 3, 'gait distance')
    number(actor['gait']['phase'], 0, 1, 'gait phase')
    number(actor['gait']['blend_frames'], .1, 30, 'gait blend')
    reach = actor['reach']
    fields(reach, 'object anchor f0 contact_f0 contact_f1 f1 hand_angle_deg', 'reach')
    if reach['object'] not in objects or reach['anchor'] != 'handle_closed_m':
        raise ValueError('unsupported/missing reach target')
    interval(reach, frames, 'reach')
    if not reach['f0'] < reach['contact_f0'] < reach['contact_f1'] < reach['f1']:
        raise ValueError('reach/contact keys out of order')
    number(reach['hand_angle_deg'], -90, 0, 'hand angle')
    previous = -1
    for expression in actor['expressions']:
        fields(expression, 'frame name', 'expression')
        number(expression['frame'], previous+1, frames-1, 'expression frame')
        if expression['name'] not in ['worried','surprised','neutral','happy','sad']:
            raise ValueError('unknown expression')
        previous = expression['frame']
    if not actor['expressions'] or actor['expressions'][0]['frame'] != 0:
        raise ValueError('expression track must start at frame zero')
    fields(performance['door'], 'object f0 f1 angle_deg easing', 'door')
    fields(performance['warmth'], 'f0 f1 easing', 'warmth')
    for key in ['door', 'warmth']:
        interval(performance[key], frames, key)
        if performance[key]['easing'] != 'smoothstep':
            raise ValueError('unsupported easing')
    if performance['door']['object'] not in objects:
        raise ValueError('missing door object')
    number(performance['door']['angle_deg'], 0, 110, 'door angle')
    for cue in performance['captions']:
        fields(cue, 'f0 f1 text', 'caption'); interval(cue, frames, 'caption')
        if not isinstance(cue['text'], str) or not cue['text'].strip():
            raise ValueError('empty caption')
    style = performance['caption_style']
    fields(style, 'font_size color outline_color outline_size y_px height_px', 'caption style')
    color(style['color'], 'caption color'); color(style['outline_color'], 'caption outline')
    for key, low, high in [('font_size',8,80), ('outline_size',0,12), ('y_px',0,720), ('height_px',20,120)]:
        number(style[key], low, high, key)
    audio = performance['audio']
    fields(audio, 'seed footsteps_frames latch_offset_frames hinge_inset_frames warm_tone_frame levels', 'audio')
    if isinstance(audio['seed'], bool) or not isinstance(audio['seed'], int):
        raise ValueError('audio seed must be an integer')
    number(audio['seed'], 0, 2**31, 'audio seed')
    previous = -1
    for frame in audio['footsteps_frames']:
        number(frame, max(actor['path']['f0'], previous+.001), actor['path']['f1'], 'footstep frame')
        previous = frame
    number(audio['warm_tone_frame'], 0, frames-1, 'warm tone frame')
    number(audio['latch_offset_frames'], -30, 30, 'latch offset')
    number(performance['door']['f0']+audio['latch_offset_frames'], 0, frames-1, 'latch frame')
    number(audio['hinge_inset_frames'], 0, (performance['door']['f1']-performance['door']['f0'])/2-.001, 'hinge inset')
    fields(audio['levels'], 'wind hum footsteps latch hinge warmth', 'audio levels')
    for key, value in audio['levels'].items():
        number(value, 0, .3, key+' gain')
    snow = performance['snow']
    fields(snow, 'count size_m color x_min x_span y_min y_span z drift_m_s fall_m_s', 'snow')
    if isinstance(snow['count'], bool) or not isinstance(snow['count'], int):
        raise ValueError('snow count must be an integer')
    number(snow['count'], 0, 500, 'snow count'); vector(snow['size_m'], 3, 'snow size')
    for size in snow['size_m']:
        number(size, .001, .2, 'snow size')
    for key in ['x_min','y_min','z']:
        number(snow[key], -100, 100, key)
    for key in ['x_span','y_span']:
        number(snow[key], .01, 100, key)
    for key in ['drift_m_s','fall_m_s']:
        number(snow[key], 0, 5, key)
    color(snow['color'], 'snow color')
    portal=performance['portal']
    fields(portal, 'destination_space exterior_space door_object appear aperture blank_wall appearing_parts', 'portal')
    if portal['door_object']!=performance['door']['object']:
        raise ValueError('portal and door animation target differ')
    for key in ['destination_space','exterior_space']:
        if docs['story']['entities'].get(portal[key],{}).get('kind')!='place':
            raise ValueError('portal space must reference a declared place')
    if portal['destination_space']==portal['exterior_space']:
        raise ValueError('portal destination must be separate from exterior')
    fields(portal['appear'], 'f0 f1', 'portal appearance')
    interval(portal['appear'],frames,'portal appearance')
    if portal['appear']['f1']>reach['f0']:
        raise ValueError('door must finish appearing before reach')
    for key,size in [('aperture',2),('blank_wall',3)]:
        fields(portal[key], 'center_m size_m', key)
        vector(portal[key]['center_m'],3,key);vector(portal[key]['size_m'],size,key)
        for value in portal[key]['size_m']:number(value,.001,5,key)
    if not portal['appearing_parts'] or not all(isinstance(n,str) and n for n in portal['appearing_parts']):
        raise ValueError('door appearance needs named mesh parts')
    fields(look, 'schema name sky sun window_bounce reveal surfaces architecture quality pocket', 'look')
    pocket=look['pocket']
    fields(pocket,'ambient_color ambient_energy background_color light_color light_energy light_position_m light_range_m light_size_m','pocket look')
    for key in ['ambient_color','background_color','light_color']:color(pocket[key],key)
    for key in ['ambient_energy','light_energy']:number(pocket[key],0,5,key)
    number(pocket['light_range_m'],.1,20,'pocket light range')
    number(pocket['light_size_m'],0,2,'pocket light size')
    vector(pocket['light_position_m'],3,'pocket light position')
    quality=look['quality']
    fields(quality,'renderer msaa_samples temporal_aa release_scale review_scale shadow_atlas_size ssao_enabled ssao_radius_m ssao_intensity ssil_enabled ssil_intensity glow_enabled glow_intensity','render quality')
    if quality['renderer']!='forward_plus' or quality['msaa_samples']!=4:
        raise ValueError('this quality adapter requires Forward+ and 4x MSAA')
    for key in ['temporal_aa','ssao_enabled','ssil_enabled','glow_enabled']:
        if not isinstance(quality[key],bool):raise ValueError('quality toggles must be booleans')
    for key in ['release_scale','review_scale']:number(quality[key],1,2,key)
    for key in ['ssao_radius_m','ssao_intensity','ssil_intensity','glow_intensity']:number(quality[key],0,3,key)
    if quality['shadow_atlas_size'] not in [2048,4096,8192]:raise ValueError('unsupported shadow atlas size')
    fields(look['sky'], 'top horizon ground ambient_energy curve sun_angle_max', 'sky')
    for key in ['top','horizon','ground']:
        color(look['sky'][key], key)
    number(look['sky']['ambient_energy'], 0, 2, 'sky energy')
    number(look['sky']['curve'], .01, 1, 'sky curve')
    number(look['sky']['sun_angle_max'], .1, 30, 'sun disc')
    fields(look['sun'], 'rotation_deg color energy angular_distance_deg shadows shadow_distance_m shadow_bias', 'sun')
    vector(look['sun']['rotation_deg'], 3, 'sun rotation')
    for key in ['sun','window_bounce','reveal']:
        light = look[key]
        color(light['color'], key); number(light['energy'], 0, 5, key)
        if not isinstance(light['shadows'], bool):
            raise ValueError('shadows must be true/false')
    number(look['sun']['angular_distance_deg'], .01, 10, 'sun angle')
    number(look['sun']['shadow_distance_m'], 1, 100, 'shadow distance')
    number(look['sun']['shadow_bias'], 0, .2, 'shadow bias')
    for key in ['window_bounce', 'reveal']:
        fields(look[key], 'position_m color energy range_m shadows' + (' attenuation' if key=='window_bounce' else ''), key)
        vector(look[key]['position_m'], 3, key); number(look[key]['range_m'], .1, 30, key)
    number(look['window_bounce']['attenuation'], .1, 5, 'bounce attenuation')
    fields(look['architecture'], 'inspection release shadow_policy', 'architecture policy')
    surfaces, library = look['surfaces'], docs['materials']
    fields(surfaces, 'library glass bindings overrides', 'surfaces')
    fields(library, 'schema defaults presets', 'material library')
    fields(library['defaults'], 'surface glass', 'material defaults')
    resolved = {}
    surface_keys = 'shader tint roughness mottle_scale mottle_strength fine_strength roughness_variation micro_strength weave_strength weave_scale sheen specular'
    glass_keys = 'shader tint roughness opacity fresnel_strength frost_width frost_strength'
    for name, preset in library['presets'].items():
        shader = preset.get('shader')
        if shader not in ['surface','glass']:
            raise ValueError('unregistered shader implementation: '+str(shader))
        result = {**library['defaults'][shader], **preset}
        fields(result, surface_keys if shader=='surface' else glass_keys, 'material '+name)
        color(result['tint'], 'material '+name)
        for key, value in result.items():
            if key in ['shader','tint']: continue
            maximum = 2000 if key in ['mottle_scale','weave_scale'] else 1
            number(value, .001 if key in ['mottle_scale','weave_scale','frost_width'] else 0, maximum, name+'.'+key)
        resolved[name] = result
    if set(surfaces['bindings']) != set(objects):
        raise ValueError('every scene object needs exactly one material binding')
    if resolved.get(surfaces['glass'], {}).get('shader') != 'glass':
        raise ValueError('glass binding requires a glass preset')
    for name in surfaces['bindings'].values():
        if resolved.get(name, {}).get('shader') != 'surface':
            raise ValueError('unknown/non-surface object material preset: '+name)
    for rule in surfaces['overrides']:
        if 'source_material' in rule:
            fields(rule, 'source_material preset', 'material override')
            if not isinstance(rule['source_material'],str) or not rule['source_material'].strip():
                raise ValueError('source material name must be non-empty')
        else:
            fields(rule, 'source_metallic_min preset', 'material override')
            number(rule['source_metallic_min'], 0, 1, 'metallic threshold')
        if resolved.get(rule['preset'], {}).get('shader') != 'surface':
            raise ValueError('unknown material override preset')
    surfaces['presets'] = resolved
    # The action wording comes from one current story record, not a second copy.
    beats = {b['id']: b for scene in docs['story']['scenes'] for b in scene['beats']}
    for scene in film['scenes']:
        for event in scene['events']:
            if event['object_beat'] not in beats:
                raise ValueError('film action refers to missing story beat')
            if 'action' in event:
                raise ValueError('action text is generated from story prose; remove duplicate')
            event['action'] = beats[event['object_beat']]['prose']
    return {'camera.json': camera, 'look.json': look, 'performance.json': performance, 'room.film.json': film}


def serialized(doc):
    return json.dumps(doc, ensure_ascii=False, indent=2, sort_keys=True, allow_nan=False)+'\n'


def compile_scene(root=ROOT, check=False):
    docs, inputs = load_inputs(root)
    outputs = {name: serialized(doc) for name, doc in compile_data(docs).items()}
    manifest = {'schema':'compiled-scene/1', 'generator':'compile_scene.py', 'generator_sha256':hashlib.sha256(Path(__file__).read_bytes()).hexdigest(), 'inputs':{os.path.relpath(p,root):hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(inputs.values())}, 'outputs':{name:hashlib.sha256(text.encode()).hexdigest() for name,text in outputs.items()}}
    outputs['authoring.manifest.json'] = serialized(manifest)
    stale = [name for name, text in outputs.items() if not (root/name).exists() or (root/name).read_text()!=text]
    if check and stale:
        raise ValueError('stale generated files; run compile_scene.py: '+', '.join(stale))
    if not check:
        for name, text in outputs.items():
            temporary = root/(name+'.tmp')
            temporary.write_text(text); temporary.replace(root/name)
    print('PASS: declarative sources validated; '+('generated files current' if check else 'runtime JSON compiled'))
    return outputs


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    compile_scene(check=parser.parse_args().check)
