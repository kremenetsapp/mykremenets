const pw=require('playwright'),chrome=require('@sparticuz/chromium'),fs=require('fs'),assert=require('assert');
(async()=>{let b=await pw.chromium.launch({args:chrome.args.filter(x=>x!=='--single-process'),executablePath:await chrome.executablePath(),headless:true})
try{let p=await b.newPage({viewport:{width:390,height:844},timezoneId:'Europe/Kyiv',isMobile:true,hasTouch:true});p.setDefaultTimeout(13000)
let errors=[]
let html=fs.readFileSync('Kremenets-v5.2.html','utf8')
const crypto=require('crypto'),hash=h=>crypto.createHash("sha256").update(h.split('<div id="root"></div><script>')[1].split('</script></body>')[0]).digest("base64")
const old=hash(html);assert(html.includes('sha256-'+old))
html=html.replace('window.__portable=location.protocol==="file:"','window.fleetTest=()=>({PM,Ks,_d,Ws,Ho,AM,bi,zr,bl,Pk,fitTrips,routeMatches});window.__portable=location.protocol==="file:"')
html=html.replace(old,hash(html))
await p.route('**/*',r=>r.fulfill({contentType:'text/html',body:html}))
await p.goto('https://avtobus.kremenetsapp.workers.dev/');await p.locator('.hero').waitFor()
console.log(await p.evaluate(()=>{
const {PM,Ks,_d,Ws,Ho,AM,bi,zr,bl,Pk,fitTrips,routeMatches}=window.fleetTest(), by=id=>PM.find(x=>x.trip.id===id)
function check(v,label){if(!v)throw Error(label)}
const names=['2-1','2-2','2-3','13А-1','13А-3','13А-4','13Б-1','13Б-2','13Б-3','13Б-4']
check(bl(PM).map(r=>r.num).join()===names.join(),'ten variants')
for(const num of names){
 const subset=PM.filter(r=>routeMatches(r,'№ '+num))
 check(subset.length>0&&subset.every(r=>r.num===num),'match '+num)
 for(const day of [0,1])for(const dir of [0,1]){
 const a=Pk(PM,num,dir,day)
 check(a.length===subset.filter(v=>v.trip.we===day&&v.trip.dir===dir).length,'direction '+num)
 check(a.every(v=>v.num===num&&v.trip.we===day&&v.trip.dir===dir),'mixed '+num)
 }
 check(fitTrips(subset).some(([lat,lng])=>Math.abs(lat-50.127252332146504)<1e-7&&Math.abs(lng-25.658040169188933)<1e-7)===(num==='13Б-2'),'ikva '+num)
}
check(PM.filter(v=>routeMatches(v,'іква')).length===2,'ikva query')
let count=0,total=0
for(const [we,day] of [[0,'2026-12-30'],[1,'2027-01-02']]){
const midnight=Ho(day,'00:00')
for(let m=0;m<1440;m++){
let now=midnight+m,a=Ks(PM,now)
check(new Set(a.map(t=>t.r.num+'-'+t.r.trip.run)).size===a.length,'overlap '+day+m)
for(const {r,t,v} of a){
check(r.trip.we===we,'week')
if(v)check(v.p.every(Number.isFinite),'invalid point')
}
count++
}
for(const r of PM.filter(r=>r.trip.we===we)){
const t=midnight+r.trip.start;
check(!Ws(r,t,t-.01)&&!Ws(r,t,midnight+r.trip.finish+(r.trip.layover||0)),'bounds')
for(const [j,s] of r.stops.entries()){
if(j)check(s.min>r.stops[j-1].min,'sequence '+r.trip.id)
let at=Math.ceil(t+s.min)
check(_d(r,s.name,at-0.01,0)?.start===t&&_d(r,s.name,at+0.98,0)?.wait===0,'eta '+r.trip.id)
check(_d(r,s.name,at+1,0)?.start!==t,'late '+r.trip.id);total++
}
}}
check(PM.filter(r=>r.stops.some(s=>s.code==='zeb')).length===2,'only one loop')
check(PM.filter(r=>r.trip.source===6).every(r=>r.stops.some(s=>s.code==='kor1')),'kor1')
check(PM.some(r=>r.trip.source===10&&r.trip.start===425&&r.stops[0].code==='bon'),'bon')
check(by(57).trip.finish===1027&&by(58).trip.start===1028,'Ikva')
for(const id of [57,58]){
 const r=by(id);check(r.trip.gaps.length===0,'Ikva gap')
 const a=r.stops.findIndex(s=>s.code==='ik'), k=r.stops.findIndex(s=>s.code==='sug'),lo=Math.min(r.stops[a].min,r.stops[k].min),hi=Math.max(r.stops[a].min,r.stops[k].min)
 check(Math.abs(r.stops[a].platform[0]-50.127252332146504)<1e-9,'Ikva stop exact')
 const pts=r.path.slice(Math.min(r.stops[a].index,r.stops[k].index),Math.max(r.stops[a].index,r.stops[k].index)+1)
 check(pts.length===33,'Ikva geometry')
 for(let sec=lo*60+1;sec<hi*60;sec++){const prev=Ws(r,0,(sec-1)/60),cur=Ws(r,0,sec/60);check(cur&&prev&&zr(cur.p,prev.p)<20,'Ikva continuous '+id+' '+sec)}
}
check(by(1).trip.start===445&&by(16).trip.finish===1080,'Berezhci schedule')
for(const id of [1,16]){
 const r=by(id),a=r.stops.findIndex(s=>s.name==='Великі Бережці'),b=r.stops.findIndex(s=>s.code==='sug'),lo=Math.min(r.stops[a].min,r.stops[b].min),hi=Math.max(r.stops[a].min,r.stops[b].min)
 check(!r.trip.gaps.includes(Math.min(a,b)),'Berezhci gap')
 check(Math.abs(r.stops[a].platform[0]-50.09812540888501)<1e-9&&Math.abs(r.stops[a].platform[1]-25.610580804637895)<1e-9,'Berezhci platform')
 const pts=r.path.slice(Math.min(r.stops[a].index,r.stops[b].index),Math.max(r.stops[a].index,r.stops[b].index)+1)
 check(pts.length===89,'Berezhci shape')
 for(let sec=lo*60+1;sec<hi*60;sec++){const prev=Ws(r,0,(sec-1)/60),cur=Ws(r,0,sec/60);check(cur&&prev&&zr(cur.p,prev.p)<20,'Berezhci continuous '+id+' '+sec)}
}
check(PM.filter(v=>routeMatches(v,'Великі Бережці')).length===2,'Berezhci search')
check(by(25).trip.finish===538,'Mlynivtsi')
check(by(193).path===by(194).path,'loop')
const v=by(193),u=by(194)
check(v.stops.some(s=>s.code==='vy-o'&&s.min===30),'vy 07:50')
check(v.stops.at(-1).index===u.stops[0].index,'zeb')
for(let sec=1;sec<5100;sec++){
let f=m=>m<50?Ws(v,0,m):Ws(u,50,m)
let pt=f(sec/60);check(pt&&zr(pt.p,f((sec-1)/60).p)<22,'jump '+sec)
if(sec>=2400&&sec<3000)check(pt.standing,'hold')
}
check(PM.filter(r=>r.trip.source===7).every(r=>!r.stops.some(s=>s.code.startsWith('vy'))),'ver')
check(!bi(PM).has('Корнії 3 · розворот'),'nonstop')
return {count,total,rows:PM.length,weekdays:PM.filter(r=>!r.trip.we).length,stops:bi(PM).size,segments:AM(PM).length,partial:PM.filter(r=>r.trip.gaps.length).length}
}))
}finally{await b.close()}})()
