# Shapes follow fixed OSM road geometry; route course awaits operator confirmation.
import json
from ikva import distance
data=json.loads(r[r.index('PM=transitV4(')+len('PM=transitV4('):r.index(',zr)',r.index('PM=transitV4('))])
ext=json.loads(Path('berezhci-candidate.json').read_text())['path']
morning=next(x for x in data['rows'] if x[0]==1);evening=next(x for x in data['rows'] if x[0]==16)
p=data['paths'][morning[10]];q=data['paths'][evening[10]]
assert p[0]==q[-1] and distance(p[0],ext[0])<.01
ext[0]=p[0]
assert distance(ext[-1],morning[8][0]['platform'])<10
assert all(distance(a,b)>0 for a,b in zip(ext,ext[1:]))
shift=len(ext)-1
data['paths']['berezhci-in']=ext[::-1]+p[1:]
data['paths']['berezhci-out']=q+ext[1:]
morning[10]='berezhci-in';morning[9].remove(0)
morning[8][0]['index']=0
for s in morning[8][1:]:
 if s['index']>=0:s['index']+=shift
evening[10]='berezhci-out';evening[9].remove(9);evening[8][-1]['index']=len(q)+shift-1
i=r.index('PM=transitV4(')+len('PM=transitV4(');j=r.index(',zr)',i)
r=r[:i]+json.dumps(data,ensure_ascii=False,separators=(',',':'))+r[j:]
# Keep existing center raster untouched. Extend map with separate offline strip.
rep('x0(-5000,4100)','x0(-8500,4100)')
i=r.index('let W=a?h:f,ge=W.current')
j=r.index('},[n,p,b,a])',i)
part=r[i:j]
assert part.count('",C,{className:"base"')==1
part=part.replace('",C,{className:"base"','",en.default.latLngBounds(x0(-5000,4100),x0(4e3,-4400)),{className:"base"')
part=part.replace('return ge.on("error",Q).addTo(n),','''let west=en.default.imageOverlay(a?"data:image/webp;base64,'''+b64(Path('berezhci-dark.webp').read_bytes())+'''":"data:image/webp;base64,'''+b64(Path('berezhci-light.webp').read_bytes())+'''",en.default.latLngBounds(x0(-8500,4100),x0(-5000,-4400)),{className:"base",pane:"tilePane",interactive:!1});return west.addTo(n),ge.on("error",Q).addTo(n),''')
assert 'west.addTo' in part
part=part.replace('ge.remove()','ge.remove(),west.remove()')
r=r[:i]+part+r[j:]
rep('У будні також Великі Бережці, Корнії та Млинівці','У будні також Великі Бережці, Корнії та Млинівці · дорога до Бережців орієнтовна')
rep('Повернення у Великі Бережці о 18:00.','Повернення у Великі Бережці о 18:00. Геометрія через О-200912 та С200904 за OSM, фактичний проїзд потребує підтвердження.')
rep('[57,58].includes(t.trip.id)&&','[1,16].includes(t.trip.id)&&(0,A.jsx)("p",{children:"Великі Бережці: орієнтовна траєкторія за автомобільними дорогами О-200912 та С200904, потребує підтвердження перевізником."}),[57,58].includes(t.trip.id)&&')
