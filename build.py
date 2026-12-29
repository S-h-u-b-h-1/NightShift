from pathlib import Path
import re
def src(f):
 return re.sub('^import .*?;','',Path(f).read_text(),flags=re.M).replace('export ','')
p=src('index.html').replace('<script type="module">','<script>\n'+src('planner.mjs')+src('site-actions.js')+src('runtime.js'))
p=p[:p.index('const config=await')]+'const config='+src('agent-manifest.json')+';const network='+src('shift.network.json')+';</script></html>'
Path('../NightShift.html').write_text(p)
