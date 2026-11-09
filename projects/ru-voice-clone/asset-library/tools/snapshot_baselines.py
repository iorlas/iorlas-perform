"""Keep immutable baseline geometry in content-addressed private storage.

Storage locations are separate from frozen design records. Rebuilding an
adaptation's working GLB can never overwrite the baseline's saved mesh.
"""
import hashlib
import json
from pathlib import Path
import shutil

LIB=Path(__file__).resolve().parents[1]
DEST=Path('/Users/iorlas/Library/Caches/ru-film-assets/baselines')
DEST.mkdir(parents=True,exist_ok=True)
index=LIB/'catalog/artifact-locations.json'
locations=json.loads(index.read_text()) if index.exists() else {}
for file in sorted((LIB/'baselines').glob('*.json')):
    baseline=json.loads(file.read_text())
    signature=baseline['glb_sha256']
    target=DEST/(signature+'.glb')
    if target.exists():
        if hashlib.sha256(target.read_bytes()).hexdigest()!=signature:
            raise ValueError('Content-addressed baseline changed: '+str(target))
    else:
        source=Path(baseline['private_glb'])
        if hashlib.sha256(source.read_bytes()).hexdigest()!=signature:
            raise ValueError('Working artifact differs from frozen design: '+baseline['id'])
        shutil.copyfile(source,target)
    locations[signature]=str(target)
index.write_text(json.dumps(locations,indent=2)+'\n')
print('Protected',len(locations),'baseline meshes in private content-addressed storage')
