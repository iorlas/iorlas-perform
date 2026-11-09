"""Targeted staging repairs discovered on the first storyboard."""
from pathlib import Path
import json
P=Path(__file__).resolve().parents[1]
f=json.loads((P/'video/v2/fragments.json').read_text())
# Hand inserts include forearms and sleeves, so contacts have visible physical context.
arm='<path d="M500,390 L630,390 L654,410 L630,444 H500Z" fill="#4c5e67"/><path d="M625,397 L673,397 Q688,397 695,408 L753,408 Q766,414 752,422 H693 Q685,443 661,441 L625,435Z" fill="#d3b095"/><path d="M626,430 L661,435 Q684,439 693,419 H750 L752,423 H693 Q683,445 659,441 L625,436Z" fill="#b99b84"/>'
child_arm='<path d="M743,250 H804 L784,350 L747,352 L728,331Z" fill="#ba957d"/><path d="M748,334 L780,342 L758,386 L728,376Z" fill="#e2bfa8"/>'
loose='<path d="M728,370 Q745,362 757,381 L757,413 Q752,420 748,412 L748,392 L741,418 Q735,423 733,416 L738,390 L730,411 Q723,414 723,406 L728,383 L717,397 Q708,401 711,392Z" fill="#e2bfa8"/>'
closed='<path d="M727,371 Q746,366 760,383 L760,412 Q757,423 746,428 L720,429 Q709,426 712,419 L737,416 L736,411 L713,415 Q705,412 710,407 L737,401 L738,393 L724,398 Q714,397 719,389Z" fill="#e2bfa8"/><path d="M715,413 L737,408 M718,421 L739,417 M727,384 L743,390" stroke="#c3a18d" stroke-width="2.3" stroke-linecap="round" fill="none"/>'
base=lambda warm:'<rect x="530" y="260" width="300" height="300" fill="'+('#b59b75' if warm else '#64717b')+'"/>'
f['weak_grip']=base(False)+arm.replace('#4c5e67','#a68858')+child_arm+loose
f['grip_open_warm']=base(True)+arm+child_arm+loose
f['strong_grip']=base(True)+arm+child_arm+closed
# A second adult hand rests against the child's supported wrist, not in empty space.
f['connected']=base(True)+arm+child_arm+closed+'<path d="M830,440 L783,440 L753,426 Q746,417 753,411 Q762,410 777,420 L793,420 L830,416Z" fill="#ddbaa1"/><path d="M830,438 L783,438 L756,425" stroke="#bd9e88" stroke-width="4" fill="none"/>'
f['supported_wrist']=f['weak_grip']+'<path d="M830,326 L792,327 L773,339 L778,371 L804,368 L830,377Z" fill="#4c5e67"/><path d="M791,332 L772,335 Q755,338 751,351 L749,374 Q752,382 758,376 L762,354 L769,352 L765,379 Q769,387 775,380 L782,357 L792,357Z" fill="#d3b095"/>'

# Wall/window inserts also include wrists and sleeves.
f['frost_hand']='<rect x="540" y="300" width="280" height="230" fill="#c4d7db"/><path d="M555,310 L590,390 L568,465 M805,322 L752,408 L797,502" fill="none" stroke="#e6eef0" stroke-width="5"/><ellipse cx="680" cy="405" rx="50" ry="78" fill="#8dabb5"/><path d="M645,560 L654,450 L684,449 L694,560Z" fill="#ba957d"/><path d="M654,455 L650,408 L641,375 Q641,367 647,369 L661,398 L659,351 Q661,343 667,350 L672,389 L677,340 Q682,335 686,343 L686,390 L697,350 Q703,346 705,354 L699,400 L712,376 Q719,371 721,380 L705,423 L684,455Z" fill="#e2bfa8"/>'
for name,color in [('warm_hand','#4c5e67'),('warm_hand_lena','#a68858')]:
 f[name]='<rect x="530" y="260" width="300" height="300" fill="#7b8387"/><path d="M715,265 V550" stroke="#d6b778" stroke-width="6"/>'+f['frost_hand'][f['frost_hand'].index('<path d="M645,560'):].replace('#ba957d',color)
(P/'video/v2/fragments.json').write_text(json.dumps(f))
