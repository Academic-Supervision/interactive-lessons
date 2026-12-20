import base64, json, os, re, sys
R = sys.argv[1].rstrip('/') + '/'  # usage: python bundle_single_html.py <site_dir> <out.html>
MIME = {'jpg': 'image/jpeg', 'webp': 'image/webp', 'png': 'image/png', 'mp4': 'video/mp4', 'mp3': 'audio/mpeg', 'js': 'text/javascript'}
def b64(p): return base64.b64encode(open(R + p, 'rb').read()).decode()
def durl(p): return 'data:%s;base64,%s' % (MIME[p.rsplit('.', 1)[1]], b64(p))
def js(p): return open(R + p, encoding='utf-8').read().replace('</script', '<\\/script')

# ---- intro (self-contained video + images loaded via blob URL)
intro_path = R + ('intro/intro.html' if os.path.exists(R + 'intro/intro.html') else 'intro.html')
intro_dir = os.path.dirname(intro_path) + '/'
intro = open(intro_path, encoding='utf-8').read()
intro = re.sub(r'<script src="(js/[^"]+)"></script>', lambda m: '<script>' + js(m.group(1)) + '</script>', intro)
# the lesson's portal settings (intro/intro-config.js, next to the shared portal page)
intro = re.sub(r'<script src="(intro-config\.js)"></script>',
               lambda m: '<script>' + open(intro_dir + m.group(1), encoding='utf-8').read().replace('</script', '<\\/script') + '</script>', intro)
for p in set(re.findall(r'(?:img|assets)/[A-Za-z0-9_./-]+|[A-Za-z0-9_-]+\.mp4', intro)):
    cand = os.path.normpath(os.path.join(intro_dir, p))
    if os.path.isfile(cand):
        ext = cand.rsplit('.', 1)[1].lower()
        b = base64.b64encode(open(cand, 'rb').read()).decode()
        intro = intro.replace(p, f'data:{MIME[ext]};base64,{b}')

h = open(R + 'index.html', encoding='utf-8').read()
used = set()
# scripts
def scr(m):
    return '<script>' + js(m.group(1)) + '</script>'
h = re.sub(r'<script src="(js/[^"]+)"></script>', scr, h)
# static img attr
h = h.replace('src="img/logo.webp"', 'src="' + durl('img/logo.webp') + '"')
# IMG/VID concatenations
h = re.sub(r"\$\{IMG\}([A-Za-z0-9_.]+)", lambda m: (used.add('img/' + m.group(1)), "${__U('img/%s')}" % m.group(1))[1], h)
h = re.sub(r"\$\{VID\}([A-Za-z0-9_.]+)", lambda m: (used.add('vid/' + m.group(1)), "${__U('vid/%s')}" % m.group(1))[1], h)
h = re.sub(r"VID\+'([A-Za-z0-9_.]+)'", lambda m: (used.add('vid/' + m.group(1)), "__U('vid/%s')" % m.group(1))[1], h)
h = re.sub(r"IMG\+'([A-Za-z0-9_.]+)'", lambda m: (used.add('img/' + m.group(1)), "__U('img/%s')" % m.group(1))[1], h)
# voice map
h = re.sub(r'"(vo/\d{3}\.mp3)"', lambda m: (used.add(m.group(1)), '__U("%s")' % m.group(1))[1], h)
# intro iframe
h = h.replace('<iframe id="introF" src="intro.html"', '<iframe id="introF" src="about:blank"')
data = {p: [MIME[p.rsplit('.', 1)[1]], b64(p)] for p in sorted(used)}
boot = ('<script>window.__D=' + json.dumps(data) + ';const __UC={};function __U(p){if(__UC[p])return __UC[p];const d=__D[p];if(!d)return p;'
        'const s=atob(d[1]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return __UC[p]=URL.createObjectURL(new Blob([u],{type:d[0]}))}</script>')
introTag = ''
introJs = ('<script>(function(){const f=document.getElementById("introF");if(!f)return;const s=atob("' + base64.b64encode(intro.encode()).decode() + '"),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);'
           'f.src=URL.createObjectURL(new Blob([u],{type:"text/html;charset=utf-8"}))})()</script>')
# Put data boot first in head, intro source + loader right after iframe
h = h.replace('<head>', '<head>' + boot, 1)
i = h.index('<iframe id="introF"'); j = h.index('</iframe>', i) + len('</iframe>')
h = h[:j] + introTag + introJs + h[j:]
# leftovers
left = set(re.findall(r'(?<![\w/])(?:img|vid|vo|js)/[A-Za-z0-9_.]+\.(?:jpg|webp|png|mp4|mp3|js)', re.sub(r'data:[^"\']+', '', h)))
print('used', len(used), 'leftover refs:', left)
out = sys.argv[2]
open(out, 'w', encoding='utf-8').write(h)
print(out, os.path.getsize(out) // 1024, 'KB')
