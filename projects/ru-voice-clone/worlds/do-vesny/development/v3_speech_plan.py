"""Speech is authored as drama, independently of the frame/renderer adapter."""
import json
from pathlib import Path
P=Path(__file__).resolve().parents[1]
# start, speaker, words, delivery; the next cue or scene boundary sets the available slot.
scenes=[
('Июль',0,24,[
(.5,'narrator','Мир готовился к потеплению. В Петербурге ждали жаркого июля. Снег пошёл после обеда.','low, restrained'),
(9,'nika','Мам, лёд... Он с нашей стороны.','uneasy'),
(13,'lena','Отойди от окна.','quiet, firm'),
(16,'anton','Прогноз всё ещё плюс двадцать четыре.','disbelieving'),
(20,'lena','Антон, потрогай батарею.','tense')]),
('Дом остывает',24,50,[
(24.4,'narrator','К вечеру мороз пришёл во все города. В их квартире погас свет.','low, restrained'),
(30,'nika','А ботинки где?','worried'),
(32.4,'lena','На даче. Мы же на три дня приехали.','quiet, tense'),
(37.2,'anton','В машине печка. Я спущусь, прогрею салон.','trying to reassure'),
(42,'lena','Один не ходи. Пойдём вместе.','firm'),
(46,'anton','Телефон не работает. Даже экстренный вызов.','strained')]),
('Зеркало',50,78,[
(50.5,'anton','Назад. Ступени во льду.','urgent'),
(54,'lena','Ника, ко мне.','firm'),
(57,'nika','Папа... Ты уже повернулся.','frightened'),
(60.5,'anton','Что?','quiet, confused'),
(62.5,'nika','В зеркале. Раньше тебя.','insistent'),
(68,'lena','От двери отойдите. Оба.','quiet, urgent'),
(72,'narrator','В тот раз Антон решил, что им показалось.','low, restrained')]),
('Ночь',78,108,[
(78.4,'narrator','К ночи они перестали искать выход. Лена всё время говорила с Никой.','low, restrained'),
(85,'lena','Ника, на меня смотри. Пальцы чувствуешь?','quiet, urgent'),
(89.5,'nika','Мам, пальцы не чувствую.','quiet, frightened'),
(92.5,'anton','Я ещё раз проверю батарею.','strained'),
(96,'lena','Сядь к нам.','quiet, firm'),
(100,'nika','Пап... Это опять ты.','frightened')]),
('Тепло за стеной',108,138,[
(108.3,'narrator','В зеркале он уже стоял. Настоящий Антон ещё не поднялся с пола.','low, restrained'),
(116,'anton','Лена. Здесь тепло.','quiet, shaken'),
(120,'lena','Там же наружная стена.','disbelieving'),
(124,'anton','Я знаю.','quiet'),
(127,'nika','Там люди... Мам, видишь?','quiet, surprised'),
(131,'lena','Я вижу.','quiet, shaken')]),
('Порог',138,162,[
(138.4,'lena','А если назад нельзя?','quiet, worried'),
(142,'anton','Здесь мы до утра не доживём.','low, strained'),
(147,'nika','Только не отпускайте.','frightened'),
(150,'lena','Не отпустим.','firm, tender'),
(153,'anton','Держу. Переступай.','quiet, encouraging'),
(158.5,'lena','Ну-ка... Пальцы чувствуешь?','soft, caring')]),
('До утра',162,180,[
(163.5,'nika','Да. Мам, тёплые.','relieved, quiet'),
(169,'lena','Я рядом.','soft, tender'),
(172,'narrator','До утра они дожили. Кто оставил им эту комнату, так никто и не узнал.','low, restrained')])]
rows=[]
for title,a,b,lines in scenes:
 for i,(t,voice,text,delivery) in enumerate(lines):
  rows.append({'id':f'line_{len(rows)+1:02d}','scene':title,'start':t,'slot_end':(lines[i+1][0]-.18 if i+1<len(lines) else b-.18),'voice':voice,'text':text,'delivery':delivery})
(P/'development/v3-speech-plan.json').write_text(json.dumps({'scenes':[{'title':n,'start':a,'end':b} for n,a,b,_ in scenes],'speech':rows},ensure_ascii=False,indent=2)+'\n')
md='# До весны — v3 speech extraction\n\n## Cast\n| voice | who |\n|---|---|\n| narrator | Рассказчик |\n| nika | Ника, дочь |\n| lena | Лена, мать |\n| anton | Антон, отец |\n\n## Реплики для монтажа\n'
md+='\n'.join(f"- {r['voice']}: [{r['delivery']}] {r['text']}" for r in rows)+'\n'
(P/'development/v3-dialogue.md').write_text(md)
print(len(rows),'cues;',sum(len(r['text'].split()) for r in rows),'spoken words')
