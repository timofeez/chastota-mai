import base64
from html import escape
from io import BytesIO
from pathlib import Path
from string import Template
import wave


STORIES = (
    (
        'relay', (0.25, 1.25), '08:54', 'Лабораторный стенд', 'Пока горит лампа', 'Одиночный щелчок реле',
        'Перед первой парой я осталась у стенда проверить, работает ли индикатор. Нажала кнопку и наклонилась к лампе, а щелчок пришёл сбоку, из маленькой коробки под панелью.',
        'Я попросила соседа нажать ещё раз, закрыла глаза и сразу услышала, откуда идёт звук. После этого коробку на схеме я находила без подсказки.',
    ),
    (
        'relay', (1.75, 2.90), '12:17', 'Практикум по электронике', 'Пауза между щелчками', 'Короткая серия щелчков реле',
        'На практикуме мы засекали время между двумя срабатываниями реле. Я смотрел на секундомер, а соседка отвернулась от стенда и поднимала руку каждый раз, когда слышала щелчок.',
        'На третьей попытке она угадала момент раньше меня. Мы поменялись местами, и я наконец услышал второй, более тихий щелчок.',
    ),
    (
        'keys', (0.20, 1.85), '16:28', 'Компьютерный класс', 'Восьмая версия', 'Короткая очередь нажатий клавиш',
        'За пять минут до сдачи мы поняли, что в имени файла каждый написал свою версию. У меня было «финал», на соседнем экране «финал2», а в общей папке уже лежало семь таких копий.',
        'Саша открыл список, быстро набрал нормальное имя и показал нам новое правило: сначала номер группы, потом версия. Так появилась восьмая, которую преподаватель смог найти с первого раза.',
    ),
)


def encode_excerpt(source: Path, bounds: tuple[float, float]) -> str:
    output = BytesIO()
    with wave.open(str(source), 'rb') as original, wave.open(output, 'wb') as excerpt:
        rate = original.getframerate()
        start, end = (round(second * rate) for second in bounds)
        original.setpos(start)
        excerpt.setparams(original.getparams())
        excerpt.writeframes(original.readframes(end - start))
    return base64.b64encode(output.getvalue()).decode('ascii')


def render_archive(base: Path, audio_dir: Path) -> str:
    template = Template((base / 'archive-entry.html').read_text(encoding='utf8'))
    entries = []
    for stem, bounds, time, place, title, caption, first, second in STORIES:
        clip = encode_excerpt(audio_dir / 'source' / f'{stem}.wav', bounds)
        entries.append(template.substitute(
            time=escape(time), place=escape(place), title=escape(title), caption=escape(caption),
            first=escape(first), second=escape(second), audio=clip,
        ))
    return '''
<section id="field-notes" class="field-notes" aria-labelledby="field-notes-title">
  <h3 id="field-notes-title">Ещё звуки кампуса</h3>
  <p>Послушай отдельный щелчок, серию срабатываний и короткую очередь клавиш. Это звуковые фрагменты из исходных демозаписей проекта. Время, места действия и события трёх историй придуманы.</p>
  <div class="field-notes-grid">
''' + '\n'.join(entries) + '''
  </div>
</section>
'''
