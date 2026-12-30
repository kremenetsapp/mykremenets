const pw=require("playwright"),chrome=require("@sparticuz/chromium"),fs=require("fs"),assert=require("assert")
const host='http://127.0.0.1:8645'
const server=require("http").createServer((req,res)=>{
 let path=new URL(req.url,host).pathname;if(path.endsWith('/'))path+='index.html'
 const ext=path.split('.').pop()
 if(!fs.existsSync('dist'+path)){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':({js:'text/javascript',html:'text/html; charset=utf-8',webmanifest:'application/manifest+json',css:'text/css',jpg:'image/jpeg',png:'image/png',svg:'image/svg+xml',webp:'image/webp'})[ext]||'application/octet-stream'})
 res.end(fs.readFileSync('dist'+path))
}).listen(8645,'127.0.0.1')
;(async()=>{
let b=await pw.chromium.launch({args:chrome.args.filter(x=>x!=='--single-process'),executablePath:await chrome.executablePath(),headless:true})
try{
const p=await b.newPage({viewport:{width:390,height:844},timezoneId:'Europe/Kyiv',isMobile:true,hasTouch:true});p.setDefaultTimeout(9000)
const errs=[]
p.on('pageerror',e=>{errs.push(e.message);console.log('ERROR',e.message.slice(0,185),e.stack.slice(0,270))});p.on('console',m=>{if(m.type()==='error')console.log('console',m.text().slice(0,160))})
const click=async name=>p.getByRole('button',{name,exact:true}).last().click()
await p.route('**/auth/v1/settings',async route=>{
 const url=route.request().url()
 const key=route.request().headers().apikey
 assert.equal(url,'https://mvlbhpvgnvqzhrpliydv.supabase.co/auth/v1/settings')
 const live=require('child_process').execFileSync('curl',['-fsSL','--max-time','10','-H','apikey: '+key,url],{encoding:'utf8'})
 console.log('Live settings via curl, email:',JSON.parse(live).external.email)
 await route.fulfill({status:200,contentType:'application/json',body:live,headers:{'Access-Control-Allow-Origin':host}})
})
await p.goto(host);await p.locator(".hero").waitFor()
await p.getByText('KREMENETS GO',{exact:true}).first().waitFor()
console.log('main, branding')
await p.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.active)
console.log('sw',await p.evaluate(async()=>await caches.keys()))
await click("Шари карти");await p.getByText('Супутник',{exact:true}).first().click()
await p.waitForFunction(()=>document.querySelector('img[src$="sat.jpg"]')?.naturalWidth>1000)
console.log('sat')
await click('Профіль');await p.waitForFunction(()=>!!window.supabase)
await click('Створити акаунт');await p.getByText('Зареєструватися',{exact:true}).waitFor()
await p.locator('.account input[type=email]').fill('not-an-email')
assert.equal(await p.locator('.account form').evaluate(f=>f.checkValidity()),false)
console.log('registration UI')
await p.goto(host+'/?stop='+encodeURIComponent('Іква'));await p.getByText('Поділитися',{exact:true}).first().waitFor()
await p.evaluate(()=>Object.defineProperty(navigator,'share',{value:async x=>window.shared=x.url}))
await click('Поділитися')
assert.equal(new URL(await p.evaluate(()=>window.shared)).searchParams.get('stop'),'Іква')
console.log('share')
await p.context().setOffline(true)
await p.goto(host+'/?route=13Б-2')
await p.getByText('№ 13Б-2 · Відправлення',{exact:true}).waitFor()
console.log('offline schedule')
await p.goto(host+'/');await p.locator('.hero').waitFor()
for(const [width,height] of [[320,640],[375,812],[390,844],[414,896],[430,932],[768,1024],[844,390],[1024,768],[1280,800],[1440,900],[1920,1080]]){
 await p.setViewportSize({width,height});await p.waitForTimeout(440)
 const dim=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,document.querySelector('.leaf').clientHeight,document.querySelector('.sheet').clientWidth])
 console.log('layout',width,dim);assert(dim[1]<=width&&dim[2]>90&&dim[3]>180)
}
assert.equal(errs.length,0)
}finally{await b.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
