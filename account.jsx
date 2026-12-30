const siteRoot="https://avtobus.kremenetsapp.workers.dev/"
let authReady
function connectAccount(){
 if(!authReady)authReady=new Promise((resolve,reject)=>{
 const tag=document.createElement("script")
 tag.src="/auth.js"
 tag.onload=()=>{
 try{
 const client=window.supabase.createClient("https://mvlbhpvgnvqzhrpliydv.supabase.co","PUBLIC_KEY",{auth:{flowType:"pkce",storageKey:"km-auth-v5",storage:{
 getItem:k=>(k.endsWith("code-verifier")?localStorage:sessionStorage).getItem(k),
 setItem:(k,v)=>(k.endsWith("code-verifier")?localStorage:sessionStorage).setItem(k,v),
 removeItem:k=>(k.endsWith("code-verifier")?localStorage:sessionStorage).removeItem(k)
 },detectSessionInUrl:false}})
 resolve(client)
 }catch(e){reject(e)}}
 tag.onerror=reject
 document.head.appendChild(tag)
 }).catch(e=>{authReady=null;throw e})
 return authReady
}
function AccountPanel({name,setName,saved,setSaved}){
 const [mode,change]=tn.useState('login'),[user,who]=tn.useState(null),[busy,lock]=tn.useState(false),[msg,say]=tn.useState(''),[email,setEmail]=tn.useState('')
 const [providers,setProviders]=tn.useState([])
 const isLocal=location.protocol==='file:'
 const labels={login:'Увійти',signup:'Зареєструватися',reset:'Надіслати лист',change:'Оновити пароль'}
 const switchTo=m=>{say('');change(m)}
 tn.useEffect(()=>{
 if(isLocal)return
 let sub,alive=true
 const controller=new AbortController()
 fetch('https://mvlbhpvgnvqzhrpliydv.supabase.co/auth/v1/settings',{headers:{apikey:'PUBLIC_KEY'},cache:'no-store',signal:controller.signal})
 .then(r=>r.ok?r.json():null).then(v=>{if(alive)setProviders(['google','facebook'].filter(p=>v?.external?.[p]))}).catch(()=>{})
 connectAccount().then(async db=>{
 if(!alive)return
 sub=db.auth.onAuthStateChange((ev,s)=>{if(alive)who(s?.user||null)}).data.subscription
 const query=new URLSearchParams(location.search)
 if(query.has('code')||query.has('error')){
 const code=query.get('code')
 history.replaceState(null,'','/')
 if(!code){say('Посилання недійсне. Запросіть новий лист.');return}
 const {data,error}=await db.auth.exchangeCodeForSession(code)
 if(error){say('Відкрийте лист у тому ж браузері, де зробили запит. Якщо пошту вже підтверджено, увійдіть із паролем.');return}
 who(data.user)
 if(data.redirectType==='recovery'||data.redirectType==='PASSWORD_RECOVERY'||query.get('recover')==='1')change('change')
 say('Вхід виконано. Тут можна змінити пароль.')
 }else{const {data}=await db.auth.getSession();if(alive)who(data.session?.user||null)}
 }).catch(()=>say('Не вдалося завантажити вхід. Перевірте інтернет.'))
 return()=>{alive=false;controller.abort();sub?.unsubscribe()}
 },[])
 async function run(op,form){
 if(busy)return
 if(!navigator.onLine){say('Потрібен інтернет. Розклад доступний офлайн.');return}
 lock(true);say('')
 try{
 const db=await connectAccount(),a=db.auth,pass=form?.elements.password?.value
 const redirect=location.origin+'/'
 const ok=async p=>{const {data,error}=await p;if(error)throw error;return data}
 if(providers.includes(op)){
 await ok(a.signInWithOAuth({provider:op,options:{redirectTo:redirect}}))
 }else if(op==='signup'){
 const data=await ok(a.signUp({email:email.trim(),password:pass,options:{emailRedirectTo:redirect}}))
 change('login');say(data.session?'Вхід виконано.':'Перевірте пошту. Відкрийте лист підтвердження у цьому ж браузері. Якщо вже маєте акаунт, увійдіть.')
 }else if(op==='login'){
 const data=await ok(a.signInWithPassword({email:email.trim(),password:pass}));who(data.user);say('Ви увійшли.')
 }else if(op==='reset'){
 await ok(a.resetPasswordForEmail(email.trim(),{redirectTo:redirect+'?recover=1'}));change('login');say('Якщо акаунт існує, перевірте пошту в цьому браузері.')
 }else if(op==='change'){
 await ok(a.updateUser({password:pass}));change('login');say('Пароль оновлено.')
 }else if(op==='logout'){
 await ok(a.signOut({scope:'local'}));who(null);setEmail('');change('login');say('Ви вийшли. Локальне обране зберігається на пристрої.')
 }else{
 const me=(await ok(a.getUser())).user
 if(!me||me.id!==user.id)throw Error()
 const table=db.from('kremenets_preferences')
 if(op==='save'){
 if(!confirm('Замінити хмарну копію імені й обраного даними з цього браузера?'))return
 await ok(table.upsert({user_id:me.id,display_name:name.trim(),favorites:saved,updated_at:new Date().toISOString()}))
 say('Збережено в акаунті.')
 }else if(op==='restore'){
 const data=await ok(table.select('display_name,favorites').eq('user_id',me.id).maybeSingle())
 if(!data){say('В акаунті ще немає збереженої копії.');return}
 if(!confirm('Замінити ім’я й обране на цьому пристрої копією з акаунта?'))return
 setName(data.display_name);setSaved(data.favorites.filter(f=>typeof f==='string'&&f.length<150));say('Ім’я та обране відновлено.')
 }else if(op==='erase'&&confirm('Видалити хмарну копію імені та обраного? Акаунт залишиться.')){
 await ok(table.delete().eq('user_id',me.id));say('Хмарну копію видалено.')
 }
 }
 form?.reset()
 }catch(e){
 say(({invalid_credentials:'Перевірте пошту та пароль.',email_not_confirmed:'Спершу підтвердьте пошту.',weak_password:'Виберіть складніший пароль.',over_email_send_rate_limit:'Ліміт листів вичерпано. Спробуйте пізніше.',email_address_not_authorized:'Листи на зовнішні адреси поки недоступні.',same_password:'Вкажіть новий пароль.'})[e.code]||(e.status===429?'Забагато спроб. Спробуйте пізніше.':'Не вдалося виконати дію. Перевірте з’єднання або спробуйте пізніше.'))
 }finally{lock(false)}
 }
 if(isLocal)return <div className="box">Локальний перегляд. Для входу відкрийте сайт через HTTPS.</div>
 const action=(label,op)=><button type="button" disabled={busy} onClick={()=>run(op)}>{label}</button>
 return <section className="box account">
 <h2>{user?'Мій акаунт':'Вхід і реєстрація'}</h2>
 {user&&<p>{user.email}</p>}
 {user&&mode!=='change'?<div className="accountBtns">
 <small>Синхронізація вручну · {saved.length} в обраному на пристрої</small>
 {action('Зберегти ім’я й обране','save')}{action('Відновити з акаунта','restore')}
 <button onClick={()=>switchTo('change')}>Змінити пароль</button>{action('Видалити хмарну копію','erase')}{action('Вийти','logout')}
 </div>:<form key={mode} onSubmit={e=>{e.preventDefault();run(mode,e.currentTarget)}}>
 {mode!=='change'&&<label>Електронна пошта<input autoComplete="email" type="email" maxLength="254" required value={email} onChange={e=>setEmail(e.target.value)}/></label>}
 {mode!=='reset'&&<label>{mode==='login'?'Пароль':'Пароль · від 10 символів'}<input name="password" type="password" required minLength={mode==='login'?1:10} maxLength="128" autoComplete={mode==='login'?'current-password':'new-password'}/></label>}
 <button className="primary" disabled={busy}>{busy?'Зачекайте…':labels[mode]}</button>
 {mode==='login'?<div className="actions"><button type="button" onClick={()=>switchTo('signup')}>Створити акаунт</button><button type="button" onClick={()=>switchTo('reset')}>Забули пароль?</button></div>:<button type="button" onClick={()=>switchTo('login')}>Назад</button>}
 </form>}
 {!user&&mode==="login"&&providers.map(p=><button type="button" disabled={busy} key={p} onClick={()=>run(p)}>Увійти через {p==="google"?"Google":"Facebook"}</button>)}
 {msg&&<p role="status">{msg}</p>}
 <small>Транспорт доступний без входу. Сесія діє у цій вкладці. <a href="/legal.html">Приватність</a></small>
 </section>
}
async function sharePlace(e){
 const url=new URL(location.protocol==='file:'?siteRoot:location.origin+'/')
 url.searchParams.set('stop',e.selected)
 const link=url.href
 if(navigator.share)try{await navigator.share({title:e.selected+' · Кременець GO',url:link});return}catch(err){if(err.name==='AbortError')return}
 try{await navigator.clipboard.writeText(link);e.toast('Посилання скопійовано')}catch{window.prompt('Скопіюйте посилання на зупинку',link)}
}
