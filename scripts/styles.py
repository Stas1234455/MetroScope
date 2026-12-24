"""В корне проекта: python scripts/styles.py"""
from pathlib import Path
links=[]
for name in 'page nav hero button section card form report modal'.split():
    p=Path('blocks')/name
    links += [p/(name+'.css'),p/'elements'/(name+'__elements.css'),p/'modifiers'/(name+'--states.css')]
Path('style.css').write_text('/* Собрано scripts/styles.py из модулей Nested БЭМ. */\n'+'\n'.join('/* '+p.as_posix()+' */\n'+p.read_text(encoding='utf-8') for p in links),encoding='utf-8')
