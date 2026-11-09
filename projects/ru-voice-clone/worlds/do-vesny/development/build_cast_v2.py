"""World-owned cast artwork on the shared proto skeleton; no stock character identities."""
import json
from pathlib import Path
P=Path(__file__).resolve().parents[1]

def appearance(face,side,hair,hairside,front,profile,**extra):
 return dict(faceFront=face,faceSide=side,hairFront=hair,hairSide=hairside,front=front,profile=profile,boxFront=[-56,-122,112,114],boxSide=[-56,-122,112,114],**extra)
cast={
'anton':dict(look='paper',body='adult_m',style='serious',build='average',skin='#d3b095',hair='#4a423b',top='#4c5e67',pants='#42474c',shoe='#55534c',hands='fingers',prop={'lw':.88,'handk':.88},appearance=appearance(
'M-39,-65 C-41,-101 -23,-114 0,-114 C28,-114 42,-97 40,-65 L35,-38 Q29,-20 13,-15 L-11,-15 Q-30,-20 -36,-40Z',
'M-31,-65 C-36,-98 -15,-115 8,-111 Q32,-109 34,-87 L33,-70 L46,-57 Q47,-53 35,-51 L36,-42 L31,-38 Q33,-24 15,-17 L-8,-16 Q-29,-29 -31,-65Z',
'M-41,-60 C-50,-96 -26,-122 6,-120 Q39,-120 45,-89 L41,-53 L33,-56 L31,-83 Q19,-91 9,-94 L-3,-88 L-10,-96 L-24,-89 L-31,-75 L-32,-54 L-40,-53Z',
'M-34,-48 Q-47,-77 -32,-101 Q-13,-124 14,-118 Q35,-116 37,-96 L33,-81 L24,-83 L13,-96 L-6,-91 L-19,-72 L-21,-44Z',
{'eye':[[-18,-66,8,4],[18,-66,8,4]],'nose':'M-1,-62 L7,-47 L-5,-46 L-7,-49Z','mouth':[1,-32,9]},
{'eye':[[25,-68,6,3.8]],'nose':'M33,-70 L46,-57 L34,-52Z','mouth':[29,-40,5]},
shadowFront='M29,-90 Q45,-72 34,-38 Q27,-21 12,-15 L4,-15 Q30,-39 26,-62Z',shadowSide='M-20,-69 Q-11,-45 15,-17 L-8,-16 Q-30,-29 -31,-65Z',garment='halfzip',temple='M-39,-67 L-33,-75 L-33,-57 L-39,-53Z M34,-68 L40,-73 L39,-55 L34,-57Z')),
'lena':dict(look='paper',body='adult_f',style='serious',build='average',skin='#ddbaa1',hair='#3e3534',top='#a68858',pants='#55565a',shoe='#655a50',hands='fingers',prop={'lw':.9,'handk':.88},appearance=appearance(
'M-38,-67 C-40,-98 -19,-113 2,-112 C26,-112 40,-96 38,-67 L33,-45 L22,-27 Q13,-17 0,-16 Q-18,-18 -29,-35Z',
'M-33,-67 C-37,-96 -16,-113 7,-112 Q32,-111 34,-88 L32,-71 Q36,-64 40,-57 Q42,-51 32,-50 L33,-43 L29,-40 Q29,-25 12,-18 L-9,-19 Q-30,-30 -33,-67Z',
'M-41,-45 Q-52,-76 -35,-105 Q-17,-125 10,-118 Q42,-115 43,-83 L37,-50 L31,-51 L32,-85 Q15,-93 5,-102 Q-8,-88 -28,-82 L-30,-43Z',
'M-34,-39 Q-49,-55 -45,-81 Q-47,-116 -11,-121 Q23,-125 37,-99 L33,-84 Q15,-87 2,-101 Q-18,-92 -23,-68 L-23,-38Z',
{'eye':[[-17,-65,7.8,4],[17,-65,7.8,4]],'nose':'M1,-62 Q10,-51 5,-48 L-3,-49Z','mouth':[1,-34,8]},
{'eye':[[23,-68,6.5,3.8]],'nose':'M32,-70 Q36,-63 40,-57 Q41,-52 32,-50Z','mouth':[27,-41,5]},
shadowFront='M30,-88 Q41,-66 31,-44 L21,-27 Q11,-17 0,-16 L-3,-19 Q23,-35 23,-62Z',shadowSide='M-24,-70 Q-13,-39 12,-18 L-9,-19 Q-30,-30 -33,-67Z',hairBack='M-39,-56 Q-60,-49 -50,-29 Q-36,-17 -24,-29 L-21,-48Z',hairBackSide='M-34,-57 Q-59,-57 -57,-34 Q-48,-15 -27,-27 L-19,-47Z',garment='cardigan',under='#d9d4c5')),
'nika':dict(look='paper',body='child',style='serious',build='slim',skin='#e2bfa8',hair='#66503f',top='#ba957d',pants='#5b7280',shoe='#9d9b8b',hands='fingers',prop={'lw':.91,'handk':.85},appearance=appearance(
'M-37,-66 C-39,-94 -24,-111 0,-112 C24,-111 39,-94 37,-66 Q36,-41 22,-27 Q12,-17 0,-17 Q-16,-19 -27,-34 Q-37,-48 -37,-66Z',
'M-31,-64 C-35,-93 -18,-111 5,-112 Q29,-112 31,-87 L30,-71 L38,-59 Q40,-54 30,-52 L31,-44 L27,-40 Q27,-25 11,-19 L-8,-20 Q-29,-30 -31,-64Z',
'M-40,-55 Q-46,-95 -28,-110 Q-6,-126 17,-116 Q43,-108 42,-77 L38,-52 L31,-55 L30,-84 L20,-80 L13,-88 L5,-82 L-5,-89 L-15,-81 L-28,-86 L-29,-54Z',
'M-34,-44 Q-45,-72 -35,-97 Q-19,-122 8,-119 Q32,-115 35,-97 L31,-81 L21,-84 L16,-93 L7,-88 L-3,-94 L-19,-80 L-22,-44Z',
{'eye':[[-16,-64,8,4.8],[16,-64,8,4.8]],'nose':'M0,-60 L5,-49 L-4,-48Z','mouth':[0,-34,7]},
{'eye':[[22,-67,6,4.3]],'nose':'M30,-71 L38,-59 Q39,-54 30,-52Z','mouth':[25,-41,4.5]},
shadowFront='M30,-87 Q39,-68 34,-47 Q29,-28 11,-20 L0,-17 Q22,-36 24,-63Z',shadowSide='M-23,-70 Q-14,-35 11,-19 L-8,-20 Q-29,-30 -31,-64Z',hairBack='M-34,-60 L-46,-53 L-43,-38 L-49,-31 L-42,-18 L-33,-22 L-36,-36 L-30,-48Z M34,-60 L46,-53 L43,-38 L49,-31 L42,-18 L33,-22 L36,-36 L30,-48Z',hairBackSide='M-29,-60 L-43,-49 L-40,-36 L-46,-29 L-39,-17 L-29,-22 L-33,-36 L-25,-47Z',garment='summer'))}
(P/'video/v2/cast.json').write_text(json.dumps(cast,indent=2)+'\n')
