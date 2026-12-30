from ikva import change
i=r.index('PM=transitV4(')+len('PM=transitV4(');j=r.index(',zr)',i)
d=change(json.loads(r[i:j]))
r=r[:i]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+r[j:]
for old,new in [('Мій Кременець','Кременець GO'),('МІЙ КРЕМЕНЕЦЬ','КРЕМЕНЕЦЬ GO'),('My Kremenets','Kremenets GO'),('"KREMENETS"','"KREMENETS GO"')]:
 head=head.replace(old,new);r=r.replace(old,new).replace(esc(old),new)
rep('x0(-3800,4100)','x0(-5000,4100)')
# Embed extended local maps, with road-only western coverage.
a=r.index('data:image/webp;base64,');b=r.index('data:image/webp;base64,',a+1)
for start,kind in [(b,'light'),(a,'dark')]:
 m=re.match(r'data:image/webp;base64,[A-Za-z0-9+/=]+',r[start:])
 assert m
 r=r[:start]+'data:image/webp;base64,'+base64.b64encode(Path('west-'+kind+'.webp').read_bytes()).decode()+r[start+len(m[0]):]
rep('Дорога від Цукрового уточнюється.','Траєкторія від Цукрового через Великі Млинівці (О-200912) розрахункова; фактичний проїзд потребує підтвердження перевізником.')
rep('Цукровий → 17:07 Іква · назад о 17:08','Цукровий → 17:07 Іква · назад о 17:08 · дорога орієнтовна')
rep('t.trip.gaps.length>0&&','[57,58].includes(t.trip.id)&&(0,A.jsx)("p",{children:"Іква: траєкторія за автомобільною дорогою O-200912 через Великі Млинівці. Потребує підтвердження перевізником."}),t.trip.gaps.length>0&&')
