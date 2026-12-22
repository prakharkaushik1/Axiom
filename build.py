import sys
sys.stdout.reconfigure(encoding="utf-8")
import base64,pathlib,re
P=pathlib.Path
d=P('.')
def src(f):return (d/f).read_text(encoding="utf-8")
def url(f,t):return 'data:'+t+';base64,'+base64.b64encode((d/f).read_bytes()).decode()
css=src("style.css")
for f in ['400Regular.woff','700Bold.woff']: css=css.replace(f,url(f,'font/woff'))
s=src('index.html').replace('logo.svg',url('logo.svg','image/svg+xml')).replace('<link rel="stylesheet" href="style.css" />','<style>\n'+css+'\n</style>')
s=re.sub(r'    <script defer .*?</script>\n','',s)
s=s.replace('<head>','''<head>
    <!-- Axiom, a browser-based study planner. Standalone prototype.
    ChatGPT (Codex) generated the base and expanded implementation, including the
    scheduling engine, interface, and fictional sample assignments.
    The application uses local JavaScript and no AI service at runtime.
    The bundled font licenses follow the application code. -->''')
s=s.replace('</body>', '\n'.join('<script>\n/* '+f+' */\n'+src(f)+'\n</script>' for f in ('engine.js','app.js'))+'\n<!--\n'+src('font-license.txt')+'\n-->\n</body>')
assert not re.search(r'(?:href|src)="(?!data:)',s)
out=P('standalone/index.html')
out.parent.mkdir(exist_ok=True)
out.write_text(s,encoding="utf-8")
print('Created', out)
