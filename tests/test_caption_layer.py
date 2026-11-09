import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from videocaptionlayer import intervals

def test_caption_intervals_cover_exact_frames_and_preserve_silence():
    spans=intervals([{'start':.5,'end':1.5,'text':'Привет'},{'start':2,'end':3,'text':'Пока'}],30,120)
    assert spans==[(0,15,''),(15,45,'Привет'),(45,60,''),(60,90,'Пока'),(90,120,'')]
    assert sum(b-a for a,b,_ in spans)==120
