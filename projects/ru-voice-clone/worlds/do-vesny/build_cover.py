"""A static cover composition using the episode's verified cast and set assets."""
from pathlib import Path
import json,copy,subprocess
P=Path(__file__).resolve().parent
KIT=Path('/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale')
scene=json.loads((P/'renders/preflight/scenes/s01/shots.json').read_text())
scene['duration']=1;scene['captions']=[];scene['tracks']=[]
for actor in scene['actors']:actor.pop('mouth',None)
shot=copy.deepcopy(scene['shots'][0]);shot['t0']=0;shot['camera']={'viewBox':[492,310,126,224]}
shot['cast'][0]['expr']='worried'
shot['light']={'state':'night','gains':{'set':[.18,.25,.34],'cast':[.74,.78,.83],'props':[.2,.28,.38]}}
shot['overlays']=[{'kind':'svg','t0':0,'t1':1,'rect':[.08,.13,.74,.19],'viewBox':[0,0,760,360],'fade':False,
 'svg':'<text x="0" y="125" font-family="Arial" font-size="120" font-weight="700" fill="#f2eee4" stroke="#263f4c" stroke-width="6" paint-order="stroke">ДО</text><text x="0" y="280" font-family="Arial" font-size="120" font-weight="700" fill="#f2eee4" stroke="#263f4c" stroke-width="6" paint-order="stroke">ВЕСНЫ</text>'}]
scene['shots']=[shot]
folder=P/'video/cover';folder.mkdir(exist_ok=True);(folder/'shots.json').write_text(json.dumps(scene,ensure_ascii=False,indent=2))
subprocess.run(['node',str(KIT/'video/engine/demo/render_frames.mjs'),str(folder),str(folder/'svg'),'1'],check=True,cwd=KIT)
subprocess.run(['rsvg-convert',str(folder/'svg/0000.svg'),'-o',str(P/'renders/cover.png')],check=True)
print(P/'renders/cover.png')
