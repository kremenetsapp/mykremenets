from urllib.parse import quote
directory={}
for row in data['rows']:
 key=row[1].replace('-','')+'-'+str(row[2])
 directory.setdefault(key,[]).append(row)
def emit(name,title,content):
 folder=out/name;folder.mkdir(parents=True,exist_ok=True)
 (folder/'index.html').write_text(f'''<!doctype html><html lang="uk"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="canonical" href="{root}{name}/"><title>{title} | Кременець GO</title><style>body{{font:16px/1.6 system-ui;color:#101828;max-width:800px;margin:auto;padding:18px;background:#f5f7fa}}a{{display:block;color:#184dc2;text-decoration:none;font-weight:600;padding:10px 0}}h1{{line-height:1.18}}details,article{{background:white;border-radius:14px;padding:14px;margin-bottom:8px}}summary{{cursor:pointer}}li{{padding:4px}}span{{float:right}}</style><a href="/">← Кременець GO</a><h1>{title}</h1><p>Архівний розклад · Київський час · Без GPS. Чинність потребує уточнення. ≈ означає розрахунковий час.</p>{content}<a href="/routes/">Усі графіки</a><a href="/legal.html">Джерела та приватність</a></html>''')
def hh(t):return f'{t//60:02}:{t%60:02}'
links=''
for key,rows in sorted(directory.items(),key=lambda item:(len(item[0]),item[0])):
 name='routes/'+key.replace('А','a').replace('Б','b')
 title=re.search("'"+key+r"':\['([^']+)'",Path('variants.js').read_text())[1]
 links+=f'<article><a href="/{name}/">№{key} · {title}</a></article>'
 body=f'<a href="/?route={quote(key)}">Відкрити №{key} на карті та в розкладі →</a>'
 if key=='13Б-3':body+='<p>Великі Бережці: у будні відправлення о 07:25, прибуття о 18:00. Дорога О-200912 / С200904 за OSM, фактична траєкторія потребує підтвердження.</p>'
 for day,label in enumerate(['Будні','Вихідні']):
  body+=f'<h2>{label}</h2>'
  trips=sorted([v for v in rows if v[3]==day],key=lambda x:x[6])
  if not trips:body+='<p>Графік відсутній.</p>'
  for row in trips:
   stops=row[8]
   end=stops[-1]['name']+({275:' → Жолоби (час невідомий)',281:' → Жолоби (час невідомий)',162:' → Райлікарня (час невідомий)'}).get(row[0],'')
   body+=f'<details><summary><b>{hh(row[6])}</b> · {stops[0]["name"]} → {end}</summary><ol>'
   for stop in stops:
    body+=f'<li><span>{"≈ " if stop["est"] else ""}{hh(row[6]+math.ceil(stop["min"]))}</span>{stop["name"]}</li>'
   body+='</ol></details>'
 emit(name,'Автобус №'+key+' у Кременці · '+title,body)
emit('routes','Розклад міських автобусів Кременця',links)
urls=['/']+sorted('/'+str(p.parent.relative_to(out))+'/' for p in (out/'routes').rglob('index.html'))
(out/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+root+u[1:]+'</loc></url>' for u in urls)+'</urlset>')
(out/'_headers').open('a').write('\n/sitemap.xml\n  Content-Type: application/xml; charset=utf-8\n/robots.txt\n  Content-Type: text/plain; charset=utf-8\n')
assets=urls+sorted('/'+p.name for p in out.iterdir() if p.is_file() and p.name not in ('sw.js','index.html','_headers','robots.txt','sitemap.xml') and not p.name.startswith('google'))
rev=hashlib.sha256(b''.join(p.read_bytes() for p in sorted(out.rglob('*')) if p.is_file() and p.name!='sw.js')+Path('sw-template.js').read_bytes()).hexdigest()[:14]
(out/'sw.js').write_text(Path('sw-template.js').read_text().replace('REV',rev).replace('ASSETS',json.dumps(assets)))
with zipfile.ZipFile('Kremenets-Transport-v5.2.zip','w',8) as z:
 for p in out.rglob('*'):
  if p.is_file():z.write(p,p.relative_to(out))
