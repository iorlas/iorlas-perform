"""Check measured floor contact against independently rasterized source shoe geometry."""
import json
from pathlib import Path
import shutil
import subprocess
import sys
import xml.etree.ElementTree as ET
import numpy as np
import pytest

ROOT=Path(__file__).resolve().parents[1]

@pytest.mark.skipif(not shutil.which('rsvg-convert'),reason='rsvg-convert unavailable')
def test_native_walk_floor_matches_drawn_rotated_shoes(tmp_path):
    source="""import fs from 'node:fs';import {loadProto} from './video/rigs/proto/0.1.0/golden/harness/load.mjs';
const H=loadProto('./video/rigs/proto/0.1.0'),rows=[];
for(const look of ['mama','mihalych'])for(const name of ['sit_front','sit_side',...Array.from({length:8},(_,i)=>'walk_f'+i)]){
const ch={look},p=H.PROTO.resolvePose(ch,name),G=H.PROTO.geometry(ch,p);G.pose=p;G.uid=look+name;
rows.push({look,name,floor:H.PROTO.measure(ch,p).dim.floor,svg:H.LOOKS[look].parts.legs(G,ch)});
}console.log(JSON.stringify(rows));"""
    rows=json.loads(subprocess.check_output(['node','--input-type=module','-e',source],cwd=ROOT,text=True))
    for row in rows:
        root=ET.fromstring('<svg xmlns="http://www.w3.org/2000/svg">'+row['svg']+'</svg>')
        shoes=[n for n in root.iter() if 'data-native-sole' in n.attrib]
        assert len(shoes)==2
        svg='<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1600" viewBox="-100 0 200 400">'+''.join(ET.tostring(n,encoding='unicode') for n in shoes)+'</svg>'
        file=tmp_path/'shoes.svg';image=tmp_path/'shoes.png';file.write_text(svg)
        subprocess.run(['rsvg-convert','-o',str(image),str(file)],check=True)
        # PNG parsing uses the repository's existing ffmpeg dependency; no image package needed.
        raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(image),'-f','rawvideo','-pix_fmt','rgba','-'])
        alpha=np.frombuffer(raw,dtype=np.uint8).reshape(1600,800,4)[:,:,3]
        bottom=(np.where(alpha>32)[0].max()+1)/4
        assert abs(bottom-row['floor'])<.5,(row['look'],row['name'],bottom,row['floor'])
