"""Пересобирает автономные версии сайта в порядке их зависимостей."""
from pathlib import Path
from runpy import run_path

src = Path(__file__).resolve().parents[1] / 'src'
for stage in ('wireframe', 'design', 'styles', 'mono', 'mix', 'edition'):
    run_path(str(src / stage / 'build.py'), run_name='__main__')
    print(stage, 'OK')
