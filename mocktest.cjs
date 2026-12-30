const pw=require("playwright"),chrome=require("@sparticuz/chromium"),fs=require("fs"),assert=require("assert")
const host='http://127.0.0.1:8646'
const server=require("http").createServer((req,res)=>{
 let path=new URL(req.url,host).pathname;if(path.endsWith('/'))path+='index.html'
 const ext=path.split('.').pop()
 if(!fs.existsSync('dist'+path)){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':({js:'text/javascript',html:'text/html; charset=utf-8',webmanifest:'application/manifest+json',css:'text/css',jpg:'image/jpeg',png:'image/png',svg:'image/svg+xml',webp:'image/webp'})[ext]||'application/octet-stream'})
 res.end(fs.readFileSync('dist'+path))
}).listen(8646,'127.0.0.1')
;(async()=>{
let b=await pw.chromium.launch({args:chrome.args.filter(x=>x!=='--single-process'),executablePath:await chrome.executablePath(),headless:true})
try{
const p=await b.newPage({viewport:{width:390,height:844},timezoneId:'Europe/Kyiv',isMobile:true,hasTouch:true});p.setDefaultTimeout(9000)
const errs=[]
p.on('pageerror',e=>{errs.push(e.message);console.log('ERROR',e.message.slice(0,185),e.stack.slice(0,270))});p.on('console',m=>{if(m.type()==='error')console.log('console',m.text().slice(0,160))})
const click=async name=>p.getByRole('button',{name,exact:true}).last().click()
let row,signup=false
const user={id:'00000000-0000-4000-8000-000000000001',email:'demo@example.invalid',aud:'authenticated',app_metadata:{},user_metadata:{}}
await p.route('https://mvlbhpvgnvqzhrpliydv.supabase.co/**',async r=>{
 const req=r.request(),url=new URL(req.url()),path=url.pathname
 const headers={'access-control-allow-origin':host,'access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,DELETE,OPTIONS,PUT','content-type':'application/json'}
 if(req.method()==='OPTIONS')return r.fulfill({headers,status:204})
 assert(req.headers().apikey.startsWith('sb_publishable_'))
 let result={}
 if(path.endsWith('signup')){signup=true;result=user}
 if(path.endsWith('/token'))result={access_token:'unit-test-access',refresh_token:'unit-test-refresh',expires_in:3600,token_type:'bearer',user}
 if(path.endsWith('/user'))result=user
 if(path.includes('kremenets_preferences')){
 assert(req.headers().authorization==='Bearer unit-test-access')
 if(req.method()==='POST')row=req.postDataJSON()
 if(req.method()==='GET')result=[row]
 }
 return r.fulfill({headers,json:result})
})
await p.goto(host);await click('Профіль');await click('Створити акаунт')
const fill=async()=>{await p.locator('.account input[type=email]').fill(user.email);await p.locator('.account input[type=password]').fill('not-real-session-548')}
await fill();await click('Зареєструватися');await p.getByText('Увійти',{exact:true}).waitFor();assert(signup)
await fill();await click('Увійти')
await p.getByText('Мій акаунт',{exact:true}).waitFor()
p.on('dialog',d=>d.accept())
await click('Зберегти ім’я й обране')
await p.getByText('Збережено в акаунті.',{exact:true}).waitFor()
assert.equal(row.user_id,user.id)
await click('Відновити з акаунта');await p.getByText("Ім’я та обране відновлено.",{exact:true}).waitFor()
await click('Вийти');await p.getByText('Увійти',{exact:true}).waitFor()
assert.equal(errs.length,0);console.log('MOCK: signup login profile save restore logout OK')
}finally{await b.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
