"""Normalize FBX/glTF material defaults without touching vendor source files.

glTF defaults to metallic=1 if a factor is absent. These Unity diffuse wood,
paint and fabric slots must explicitly be nonmetallic, not black mirrors.
"""
import hashlib
import json
from pathlib import Path
import struct

LIB=Path(__file__).resolve().parents[1]
def convert(row):
    path=Path(row['private_glb'])
    if row.get('material_policy')=='diffuse-nonmetal-v1':return
    blob=path.read_bytes();offset=12;chunks=[];doc=None
    while offset<len(blob):
        size,kind=struct.unpack_from('<II',blob,offset)
        payload=blob[offset+8:offset+8+size]
        if kind==0x4E4F534A:doc=json.loads(payload)
        else:chunks.append((kind,payload))
        offset+=8+size
    for material in doc.get('materials',[]):
        name=material.get('name','').lower()
        pbr=material.setdefault('pbrMetallicRoughness',{})
        pbr['metallicFactor']=.65 if 'metal_' in name else 0.0
        pbr['roughnessFactor']=.35 if 'low_rough' in name else .9 if 'high_rough' in name else .75
        pbr.pop('metallicRoughnessTexture',None)
        if 'glass' in name:
            material['alphaMode']='BLEND';material['doubleSided']=True
            pbr['baseColorFactor']=[.55,.75,.83,.18];pbr['roughnessFactor']=.25
    raw=json.dumps(doc,separators=(',',':')).encode();raw+=b' '*((-len(raw))%4)
    content=struct.pack('<II',len(raw),0x4E4F534A)+raw+b''.join(struct.pack('<II',len(p),kind)+p for kind,p in chunks)
    output=struct.pack('<III',0x46546C67,2,12+len(content))+content
    target=path.with_name(path.stem+'-pbr.glb');target.write_bytes(output)
    row.update(private_glb=str(target),glb_sha256=hashlib.sha256(output).hexdigest(),material_policy='diffuse-nonmetal-v1')
index=LIB/'catalog/nas-visual.json';data=json.loads(index.read_text())
for row in data['assets']:convert(row)
index.write_text(json.dumps(data,indent=2)+'\n')
for name in ['room-adaptations.json','pantry-adaptation.json']:
    p=LIB/'catalog'/name;metadata=json.loads(p.read_text())
    if 'private_glb' in metadata:convert(metadata)
    else:
        for row in metadata.values():convert(row)
    p.write_text(json.dumps(metadata,indent=2)+'\n')
print('Material policy normalized for',len(data['assets']),'source previews and curated adaptations')
