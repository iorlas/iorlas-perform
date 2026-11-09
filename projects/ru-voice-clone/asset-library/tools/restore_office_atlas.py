"""Restore the shared Unity material on Office FBXs that have no material slots.

Rebuilds only derived GLBs, never vendor files. The pack's UVs are preserved.
"""
import hashlib
import json
from pathlib import Path
import struct

LIB=Path(__file__).resolve().parents[1]
index=LIB/'catalog/nas-visual.json'
data=json.loads(index.read_text())
texture=Path('/Volumes/nas/local/workspaces/lifesim-assets/raw/ithappy/Office_2/Textures/Texture.png').read_bytes()
changed=0
for row in data['assets']:
    if row['pack']!='Office_2' or row['material_slots']:
        continue
    source=Path(row['private_glb'])
    if row.get('material_recovery')=='shared-office-atlas':
        continue
    blob=source.read_bytes()
    offset=12
    chunks={}
    while offset<len(blob):
        size,kind=struct.unpack_from('<II',blob,offset)
        chunks[kind]=blob[offset+8:offset+8+size]
        offset+=8+size
    doc=json.loads(chunks[0x4E4F534A])
    binary=chunks.get(0x004E4942,b'')
    binary+=b'\0'*((-len(binary))%4)
    view=len(doc.setdefault('bufferViews',[]))
    doc['bufferViews'].append({'buffer':0,'byteOffset':len(binary),'byteLength':len(texture)})
    binary+=texture
    binary+=b'\0'*((-len(binary))%4)
    image=len(doc.setdefault('images',[]))
    doc['images'].append({'bufferView':view,'mimeType':'image/png','name':'ITHappy Office 2 original colour atlas'})
    tex=len(doc.setdefault('textures',[]))
    doc['textures'].append({'source':image})
    material=len(doc.setdefault('materials',[]))
    doc['materials'].append({'name':'Color','pbrMetallicRoughness':{'baseColorTexture':{'index':tex},'metallicFactor':0,'roughnessFactor':.8}})
    for mesh in doc['meshes']:
        for primitive in mesh['primitives']:
            if 'material' not in primitive:
                if 'TEXCOORD_0' not in primitive['attributes']:
                    raise ValueError(row['id']+': no UVs for original shared atlas')
                primitive['material']=material
    doc['buffers'][0]['byteLength']=len(binary)
    raw=json.dumps(doc,separators=(',',':')).encode()
    raw+=b' '*((-len(raw))%4)
    output=struct.pack('<III',0x46546C67,2,12+8+len(raw)+8+len(binary))+struct.pack('<II',len(raw),0x4E4F534A)+raw+struct.pack('<II',len(binary),0x004E4942)+binary
    target=source.with_name(source.stem+'-atlas.glb')
    target.write_bytes(output)
    row.update(private_glb=str(target),glb_sha256=hashlib.sha256(output).hexdigest(),material_slots=['Color'],material_recovery='shared-office-atlas')
    changed+=1
index.write_text(json.dumps(data,indent=2)+'\n')
print('Restored original shared atlas on',changed,'Office models')
