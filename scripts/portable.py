"""Локальная копия для file://. В режиме HTTP этот файл не запрашивается."""
import json
from pathlib import Path
payload={k:json.loads((Path('data')/(k+'.json')).read_text(encoding='utf8')) for k in ('sales','suburbs','regions','factors')}
icon=Path('images/icons.svg').read_text(encoding='utf8')
Path('js/portable.js').write_text('window.localData='+json.dumps(payload,ensure_ascii=False,separators=(',',':'))+';\nwindow.localIcons='+json.dumps(icon,ensure_ascii=False)+';\n',encoding='utf8')
