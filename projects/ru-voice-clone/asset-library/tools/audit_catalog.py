"""Check coverage and visible model content in the actual rendered catalog sheets."""
import hashlib
import json
from pathlib import Path
from PIL import Image,ImageStat

ROOT=Path(__file__).resolve().parents[2]
folder=ROOT/'worlds/asset-catalog'
data=json.loads((folder/'catalog.json').read_text())
assert data['complete'] and len(data['assets'])==data['expected']==3199
assert len({row['id'] for row in data['assets']})==3199
pages={}
cells=set()
empty=[]
for row in data['assets']:
    assert 'preview' in row and 'preview_error' not in row
    p=row['preview'];key=(p['page'],p['column'],p['row'])
    assert key not in cells;cells.add(key)
    if p['page'] not in pages:
        image=Image.open(folder/p['page']).convert('RGB')
        assert image.size==(1600,1080),image.size
        pages[p['page']]=image
    image=pages[p['page']]
    x,y=p['column']*320,p['row']*270
    model=image.crop((x,y,x+320,y+235))
    deviation=sum(ImageStat.Stat(model).stddev)/3
    if deviation<.05:empty.append(row['id'])
assert len(pages)==160
report={'source_files':3199,'sheets':len(pages),'unique_preview_cells':len(cells),'missing_previews':0,'render_errors':0,'uniform_model_tiles':empty,'sheet_sha256':{name:hashlib.sha256((folder/name).read_bytes()).hexdigest() for name in pages},'semantic_scope':'All files have visual previews. Only annotated selections were classified and saved as reusable designs.'}
(ROOT/'asset-library/reviews/catalog-verification.json').write_text(json.dumps(report,indent=2)+'\n')
print({k:v for k,v in report.items() if k!='sheet_sha256'})
if empty:raise SystemExit(1)
