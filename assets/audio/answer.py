"""Монтаж эскиза «Ответ» из двух трёхсекундных демонстрационных WAV."""
from array import array
from pathlib import Path
import wave

base = Path(__file__).parent
hits = {}
for name, start, length in [('relay', 506, 225), ('keys', 292, 120), ('keys', 2172, 190)]:
    with wave.open(str(base / (name + '-campus.wav'))) as f:
        assert f.getparams()[:3] == (2, 2, 48000)
        f.setpos(start * 48)
        data = array('h', f.readframes(length * 48))
    peak = max(map(abs, data))
    hits[start] = [v / peak * min(1, i / 192, (len(data)-1-i) / 1920)
                   for i, v in enumerate(data)]

# В такте 16 шестнадцатых. Один шаг при 96 BPM занимает 7500 кадров.
score = [
    ('R...............', '........k.kk....'),
    ('R.......r.......', '....k.kk....S...'),
    ('R.......R.......', '....S.....kkS...'),
    ('R.....r.R.......', '..k.S..k..kkS.k.'),
    ('R...r...R...r...', '..k.S..k..kkS.k.'),
    ('R...r...R..r....', '..kkS.k...k.S.kk'),
    ('R.......R.......', '....S...k.kk....'),
    ('R...............', '........k.kk....'),
]
sounds = {'R': (506, .78), 'r': (506, .38), 'k': (292, .56), 'S': (2172, .61)}
mix = array('f', [0]) * (20 * 48000 * 2)
for bar, parts in enumerate(score):
    for line in parts:
        assert len(line) == 16
        for step, note in enumerate(line):
            if note == '.':
                continue
            start, volume = sounds[note]
            pos = (16 * bar + step) * 7500 * 2
            for i, sample in enumerate(hits[start]):
                mix[pos+i] += sample * volume
gain = 27500 / max(map(abs, mix))
with wave.open(str(base / 'answer-demo.wav'), 'wb') as out:
    out.setparams((2, 2, 48000, 0, 'NONE', ''))
    out.writeframes(array('h', (round(x * gain) for x in mix)).tobytes())
