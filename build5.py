from pathlib import Path
import shutil,re,json,hashlib,base64,zipfile,html,math
out=Path('dist');shutil.rmtree(out,ignore_errors=True);out.mkdir()
root='https://avtobus.kremenetsapp.workers.dev/'
page=Path('original.html').read_text()
head,r=page.split('<div id="root"></div><script>')
r=r.split('</script></body>')[0]
def rep(a,b):
 global r
 assert r.count(a)==1,(a[:45],r.count(a))
 r=r.replace(a,b)
def splice(a,b,replace,start=0):
 global r
 i=r.index(a,start);j=r.index(b,i);r=r[:i]+replace+r[j:]
def esc(s):return "".join(chr(92)+"u"+format(ord(c),"04X") if ord(c)>127 else c for c in s)
rep('function Pne(){',Path('account.js').read_text().replace('PUBLIC_KEY',Path('public-key.txt').read_text().strip())+'\nfunction Pne(){')
a='z==="Профіль"?(0,q.jsxs)(q.Fragment,{children:['
rep(esc(a),a+'(0,q.jsx)(AccountPanel,{name:P,setName:x,saved:p,setSaved:v}),')
rep(esc('Українська')+r' \xB7 '+esc('без реєстрації'),'Ім’я зберігається на цьому пристрої')
splice('(0,q.jsxs)("a",{className:"row",href:"/admin/"','(0,q.jsx)("button",{className:"row",onClick:()=>{if(confirm', '''(0,q.jsx)("a",{className:"row",href:"/legal.html",children:"Приватність та умови"}),''')
rep('return Be&&nn.has(Be)&&At(Be),!window.__portable','''const params=new URLSearchParams(location.search),route=C.find(x=>x.num===params.get("route"));if(params.has("code")||params.has("error"))Ce("Профіль");else if(Be&&nn.has(Be))At(Be);else if(route){Te({r:route,t:-1});Ce("Розклад рейсів");ke({points:fitTrips(C.filter(v=>v.num===route.num))});Q([route.num])}return !window.__portable''')
splice('navigator.serviceWorker.register("/sw.js")',',()=>clearInterval(ue)','navigator.serviceWorker.register("/sw.js",{updateViaCache:"none"}).catch(()=>ft("Офлайн-режим недоступний"))')
splice('async()=>{if(location.protocol==="file:")',',children:[(0,A.jsx)(Lp,{}),','()=>sharePlace(e)')
rep('r+i.min+.28<e.now','Math.ceil(r+i.min)+1<=e.now')
rep('o+Jr(t).min+.28>e.now','Math.ceil(o+Jr(t).min)+1>e.now')
rep('r+Jr(t).min>e.now?', 'Math.ceil(r+Jr(t).min)+1>e.now&&r+Jr(t).min<=e.now?"Прибуття за розкладом":r+Jr(t).min>e.now?')
rep(esc('Супутниковий шар вимкнено до перевірки прав.'),'Contains modified Copernicus Sentinel data (2025).')
rep(esc('Обране, розклади, налаштування і чернетки залишаються у браузері.'),'Ім’я й обране можна зберегти в акаунті вручну. Чернетки залишаються у браузері.')
rep(esc('Розклад r1'),'Архів · збірка 30.12.2026')
rep('n===4?(0,A.jsx)("p",{children:', '''!window.__portable&&!t&&(0,A.jsx)("a",{className:"link",href:"/routes/",children:"Таблиці всіх маршрутів"}),n===4?(0,A.jsx)("p",{children:''')
rep('Hoe=Hx.map(e=>zM(e));','Hoe=[];')
splice('Hx=[[1,','});','Hx=[]')

splice('Tu=e=>e.trim()', ';PM=transitV4',r'''Tu=e=>String(e??"").normalize("NFKC").toLowerCase().replace(/^(маршрут|автобус|зупинка|no\.?\s*|вул\.)\s*/u,"").replace(/[№#\s.,:–—‑\-’'()]/gu,"").replaceAll("a","а").replaceAll("b","б").replaceAll("i","і").replaceAll("вмлинів","великімлинів").replaceAll("вбереж","великібереж")''')
rep('i=a.filter(u=>u.toLowerCase().includes(t))','i=a.filter(u=>Tu(u).includes(Tu(t)))')
rep('children:[[["light",','children:[[["sat","Супутник",Go],["light",')
splice('(0,He.jsx)("small",{children:', ',n&&(0,He.jsx)("a"', '(0,He.jsx)("small",{children:"Sentinel-2 · 22.09.2025 · 10 м/піксель. Доступно офлайн."})',r.index('className:"layers pop"'))
splice('let H=en.default.latLngBounds(n.unproject([4679','},[n,p,b,a])','''let H=en.default.latLngBounds([50.04,25.607],[50.18,25.807]),J=g.current??=en.default.imageOverlay("SAT_FILE",H,{pane:"tilePane",interactive:false,attribution:"Contains modified Copernicus Sentinel data (2025)"});const fail=()=>{if(z){g.current=null;v("local");x("Не вдалося завантажити знімок. Відкрито вулиці.")}};J.on("error",fail).addTo(n);return()=>{z=false;J.off("error",fail);J.remove()}''')
rep('e===5?"Google Maps":','e===5?"Google Maps":e===0||e===6?"Сайт громади":')
rep('n===5?(0,Re.jsx)(EN,{city:t}):','''n===5?(0,Re.jsx)(EN,{city:t}):n===0||n===6?(0,Re.jsxs)("div",{className:"box",children:[(0,Re.jsx)("small",{children:"Зовнішні посилання · Кременецька громада"}),...(n===0?[["Новини громади","novini-11-52-58-03-02-2026/"]]:[["Електронне звернення","elektronne-zvernennya-15-15-40-17-06-2026/"],["Звернення громадян","zvernennya-gromadyan-15-11-22-17-06-2026/"],["Розклад на сайті громади","rozklad-ruhu-avtobusiv-14-42-37-10-04-2019/"],["Міська рада",""]]).map(([title,path])=>(0,Re.jsx)("a",{className:"row",href:"https://kremenetska-gromada.gov.ua/"+path,rel:"noreferrer",target:"_blank",children:title+" ↗"},title))]}):''')
rep('window.__portable=!0;', 'window.__portable=location.protocol==="file:";')
head=head.replace('</style>',Path('extra.css').read_text()+'</style>',1)
def b64(data):return base64.b64encode(data).decode()
exec(Path('fix51.py').read_text())
exec(Path('fix52.py').read_text())
portable=r.replace('SAT_FILE','data:image/jpeg;base64,'+b64(Path('sat.jpg').read_bytes()))
Path('Kremenets-v5.2.html').write_text(re.sub('sha256-[A-Za-z0-9/+=]+','sha256-'+b64(hashlib.sha256(portable.encode()).digest()),head,count=1)+'<div id="root"></div><script>'+portable+'</script></body></html>')
for f in Path('vendor').iterdir():
 if f.name!='auth-license':shutil.copy(f,out/f.name)
shutil.copy('sat.jpg',out/'sat.jpg')
rep('SAT_FILE','/sat.jpg')
def extract(m):
 data=base64.b64decode(m[2]);file=hashlib.sha256(data).hexdigest()[:14]+'.'+m[1].split('/')[-1].split('+')[0]
 (out/file).write_bytes(data)
 return '/'+file
def separate(s):return re.sub(r'data:(image/webp|font/woff2|image/png|image/svg\+xml);base64,([A-Za-z0-9+/=]{180,})',extract,s)
head=separate(head);r=separate(r)
# Store each shape and source bundle in its own cacheable file.
i=r.index('PM=transitV4(')+len('PM=transitV4(');j=r.index(',zr)',i)
data=json.loads(r[i:j])
(out/'timetable.js').write_text('window.kmTrips='+r[i:j]+';')
r=r[:i]+'window.kmTrips'+r[j:]
(out/'app.js').write_text(r)
css='\n'.join(re.findall(r'<style>(.*?)</style>',head,re.S))
(out/'app.css').write_text(css)
head=re.sub(r'<style>.*?</style>','',head,flags=re.S)
csp="default-src 'none'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; script-src 'self'; connect-src 'self' https://mvlbhpvgnvqzhrpliydv.supabase.co; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'self'; object-src 'none'"
head=re.sub('<meta http-equiv="Content-Security-Policy" content="[^"]+">','<meta http-equiv="Content-Security-Policy" content="'+csp+'">',head)
head,notice=head.split('<body>')
notice=notice.replace('<body>','').replace('Увімкніть JavaScript у браузері, щоб переглянути розклад та карту.', '<a href="/routes/">Відкрити розклад без JavaScript</a>')
head+='''<link rel="stylesheet" href="/app.css"><link rel="icon" href="/192.png"><link rel="apple-touch-icon" href="/180.png"><link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#2563eb">'''
(out/'index.html').write_text(head+'<body>'+notice+'''<div id="root"><p style="padding:20px">Завантажуємо розклад…</p><a href="/routes/">Розклади автобусів Кременця</a></div><script defer src="/timetable.js"></script><script defer src="/app.js"></script></body></html>''')
(out/'_headers').write_text(Path('_headers').read_text().rstrip()+'''\n  Content-Security-Policy: '''+csp+'''; frame-ancestors 'none'
  Cross-Origin-Opener-Policy: same-origin
  Strict-Transport-Security: max-age=31536000
  Cache-Control: no-cache
''')
for file in ['robots.txt','googled2a9f55b7962c11f.html']:shutil.copy(file,out/file)
legal=Path('legal.html').read_text().replace('29.12.2026','30.12.2026').replace('Поточна версія не створює серверних акаунтів.', '''Для розкладу акаунт не потрібен. За бажанням реєстрація та вхід здійснюються через Supabase Auth (проєкт у ЄС). Supabase обробляє email, пароль для перевірки, IP і технічні записи входу. Пароль не записується у сховищі застосунку. Токени сесії зберігаються в межах вкладки. Під час підтвердження пошти або зміни пароля браузер тимчасово зберігає код PKCE. Ім’я і список обраного передаються в акаунт лише за кнопкою збереження. Копія доступна до видалення у профілі. Для видалення акаунта зверніться до власника, не надсилайте пароль. Після виходу на спільному пристрої окремо очистіть локальні дані. Офлайн-кеш містить публічні файли, карти та розклади.''').replace('Супутниковий шар тимчасово вимкнено.','Contains modified Copernicus Sentinel data (2025). Sentinel-2B, 22.09.2025, S2B_35UMR_20250922_0_L2A. Вирізка та перепроєкція з архіву Sentinel COGs.').replace('Контакт власника має бути опублікований до широкого запуску.','Власник проєкту · <a href="https://t.me/Pidgurnyy">Telegram @Pidgurnyy</a> або <a href="https://instagram.com/Pidgurnyy">Instagram @Pidgurnyy</a>.')
(out/'legal.html').write_text(legal)
(out/'licenses.html').write_text(Path('licenses.html').read_text().replace('</html>','')+'<h2>Supabase JS</h2><pre style="white-space:pre-wrap">'+html.escape(Path('vendor/auth-license').read_text())+'</pre></html>')
exec(Path('seo.py').read_text())
