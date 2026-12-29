// birthdayOS · 0.1.13 beta · Scriptable
// Variables used by Scriptable.
// icon-color: pink; icon-glyph: birthday-cake;
function darkInitial(e){
  const rgb=[1,3,5].map(i=>parseInt(e.color.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4))
  return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]>.18
}
function engine(){
 const categories=['Cumpleaños','Aniversario','Boda','Graduación','Viaje','Fecha importante','Santo','Cumpleaños de mascota','Cita médica','Reunión','Examen','Concierto','Reserva','Renovación','Celebración']
 const colors=['#ed5478','#ad72eb','#e28a45','#467ee5','#159a89','#62718d','#bb80dd','#df9052','#2d9aab','#7186df','#e3a23b','#d468aa','#508fea','#439a79','#d96477']
 const stamp=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000
 const key=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')
 const date=(e,y)=>new Date(y,e.m-1,Math.min(e.d,new Date(y,e.m,0).getDate()),12)
 function next(e,now=new Date()){
  let y=Math.max(now.getFullYear(),e.y||0)
  if(!e.repeat)y=e.y
  else if(stamp(date(e,y))<stamp(now))y++
  let at=date(e,y)
  return {...e,at,days:stamp(at)-stamp(now),age:e.y?y-e.y:null,checked:e.done===key(at)}
 }
 const list=(db,now)=>db.events.map(e=>next(e,now)).filter(e=>e.days>=0).sort((a,b)=>a.days-b.days||Number(b.star)-Number(a.star)||a.name.localeCompare(b.name))
 const label=e=>e.days===0?'Hoy':e.days===1?'Mañana':e.days+' días'
 const when=d=>d.getDate()+' '+ 'ene feb mar abr may jun jul ago sep oct nov dic'.split(' ')[d.getMonth()]
 const detail=e=>e.age>0&&categories.slice(0,2).includes(e.cat)?e.age+(e.age===1?' año':' años'):e.cat
 const clock=s=>typeof s==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(s)
 function validate(db){
  const check=b=>{if(!b)throw Error('Datos inválidos. Revisa las fechas, el año y los avisos.')}
  check(db.v===1&&clock(db.time)&&typeof db.enabled==='boolean'&&Array.isArray(db.events)&&db.views&&['auto','dark','light'].includes(db.theme))
  for(let size of ['small','medium','large'])check(['next','agenda','calendar'].includes(db.views[size])&&!(size!=='large'&&db.views[size]==='calendar'))
  if(db.views.xl===undefined)db.views.xl='agenda'
  check(['next','agenda','calendar'].includes(db.views.xl))
  if(!db.pins)db.pins=Object.fromEntries(['small','medium','large','xl'].map(k=>[k,db.pin||'']))
  check(['small','medium','large','xl'].every(k=>typeof db.pins[k]==='string'))
  let ids=new Set()
  for(let e of db.events){
   check(/^[a-zA-Z0-9_-]{1,60}$/.test(e.id)&&typeof e.id==='string'&&!ids.has(e.id));ids.add(e.id)
   check(typeof e.repeat==='boolean'&&(e.y===null&&e.repeat||Number.isInteger(e.y)&&e.y>=1000&&e.y<=9999)&&Number.isInteger(e.m)&&e.m>=1&&e.m<=12&&Number.isInteger(e.d)&&e.d>0&&date(e,e.y||2000).getDate()===e.d)
   check(['name','cat','note','gift','phone','photo','time','color','done'].every(k=>typeof e[k]==='string')&&e.name.trim()&&e.cat.trim()&&/^#[a-f0-9]{6}$/i.test(e.color)&&(!e.time||clock(e.time))&&(!e.photo||(/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(e.photo)&&e.photo.length<100000)))
   check(Array.isArray(e.offsets)&&e.offsets.every(n=>Number.isInteger(n)&&n>=0&&n<=365))
  }
  return db
 }
 function plan(db,now=new Date()){
  let groups=new Map()
  if(db.enabled)for(let e of db.events){
   let [h,m]=(e.time||db.time).split(':').map(Number)
   let first=next(e,now).at.getFullYear()
   for(let y=first;y<first+(e.repeat?4:1);y++){
    let day=date(e,y)
    if(e.done===key(day))continue
    function add(n,hour,minute,late){
     let at=new Date(y,day.getMonth(),day.getDate()-n,hour,minute)
     if(at<=now)return
     let title=(late?'Pendiente · ':n?'En '+n+(n===1?' día':' días')+' · ':'Hoy · ')+e.name
     let desc=title+' — '+detail({...e,age:e.y?y-e.y:null})
     if(!groups.has(+at))groups.set(+at,new Set())
     groups.get(+at).add(desc)
    }
    for(let n of new Set(e.offsets))add(n,h,m,false)
    if(e.late&&e.offsets.includes(0)&&h<19)add(0,19,0,true)
   }
  }
  return [...groups].sort((a,b)=>a[0]-b[0]).map(([t,s])=>({t,lines:[...s]}))
 }
 return {categories,colors,stamp,key,date,next,list,label,when,detail,clock,validate,plan}
}
const fresh=()=>({v:1,time:'09:00',theme:'dark',skin:1,enabled:false,views:{small:'next',medium:'agenda',large:'calendar',xl:'agenda'},pin:'',pins:{small:'',medium:'',large:'',xl:''},events:[],ready:true})
function blank(name=''){
 return {id:Date.now().toString(36)+Math.random().toString(36).slice(2),name,cat:'Cumpleaños',d:1,m:1,y:null,repeat:true,color:'#ed5478',note:'',gift:'',phone:'',photo:'',time:'',offsets:[0],done:'',late:false,star:false}
}
function page(db,demo,status){
 const dark='color-scheme:dark;--bg:#101117;--card:#1d1e29;--ink:#faf8ff;--sub:#bcb8ca;--accent:#ff94b1;--soft:#442737'
 return String.raw`<!doctype html><html lang="es" data-theme="dark"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>birthdayOS</title><style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
:root,[data-theme=light]{color-scheme:light;--bg:#f4f3f8;--card:white;--ink:#201e32;--sub:#706e80;--accent:#ac2c57;--soft:#ffe6ee;--border:#8883}
[data-theme=dark]{${dark}}
@media(prefers-color-scheme:dark){[data-theme=auto]{${dark}}}
body{margin:0;background:var(--bg);color:var(--ink);font:16px -apple-system,BlinkMacSystemFont,Arial,sans-serif}
main,#sheet,nav{max-width:560px;margin:auto}main{padding:24px 18px 130px}
header,.flex,.line,.row,nav{display:flex;align-items:center;gap:12px}
header,.line,nav{justify-content:space-between}header{margin:8px 0 22px}
h1,h2,h3,p{margin:0}h1{font-size:37px;letter-spacing:-1.6px}h2{font-size:23px;letter-spacing:-.7px}h3{font-size:19px;margin:25px 3px 12px}
p,small,label{color:var(--sub);line-height:1.45;font-size:14px}p,label{display:block;margin:12px 0}small{display:block;margin-top:3px;font-size:13px}
button,input,select{font:inherit;border:0;border-radius:15px;min-width:0}button{background:transparent;color:var(--accent);font-weight:600;cursor:pointer;padding:11px 8px}button:active{opacity:.65}
.plus,.primary{background:var(--accent);color:var(--card)}.plus{font-size:26px;border-radius:50%;height:46px;width:46px;padding:0}
.over{font-size:11px;letter-spacing:1.8px;font-weight:750;margin-bottom:5px;color:var(--accent)}
.hero{background:radial-gradient(circle at 105% 112%,#fff3 0 31%,transparent 31.4% 39%,#fff2 39.5% 48%,transparent 48.5%),linear-gradient(120deg,#66244f,#b83462 60%,#eb715d);padding:22px;border-radius:28px;color:white;width:100%;text-align:left;box-shadow:0 12px 26px #9e29551c}
.hero .over{color:#ffdee7;margin-bottom:19px}.hero .avatar{width:58px;height:58px;color:white;background:#fff2;border:1px solid #fff5}.hero .grow{font-size:14px;font-weight:400}.hero h2{margin-bottom:4px}.count{margin-top:19px;font-size:32px;letter-spacing:-1px}
.avatar{display:grid;place-items:center;flex:none;width:43px;height:43px;border-radius:50%;background:color-mix(in srgb,var(--c) 15%,var(--card));color:var(--c);font-weight:700;overflow:hidden}.avatar img{width:100%;height:100%;object-fit:cover}
.grow{flex:1;min-width:0;overflow-wrap:anywhere}
section,.wide{background:var(--card);border-radius:22px;padding:16px;margin:10px 0}section{padding:6px 16px}section h2{margin-top:12px}
.row{width:100%;color:inherit;text-align:left;padding:13px 0;font-weight:400}.row+.row{border-top:1px solid var(--border)}strong,.active,.warn{font-size:13px;background:var(--soft);color:var(--accent);padding:7px 10px;border-radius:20px}.warn{margin-top:15px}
nav{position:fixed;bottom:calc(10px + env(safe-area-inset-bottom));left:6px;right:6px;border-radius:26px;background:color-mix(in srgb,var(--card) 90%,transparent);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);box-shadow:0 5px 25px #1711261c;padding:6px;gap:0}
nav button,nav .active{flex:1;font-size:clamp(9px,2.55vw,12px);padding:8px 0;display:grid;justify-items:center;gap:5px;color:var(--sub)}nav .active{color:var(--accent)}
.grid{display:grid;grid-template-columns:repeat(7,1fr);text-align:center;margin:10px 0}.grid button{color:inherit;padding:9px 0}.grid .now{background:var(--accent);color:var(--card)}.chosen{background:var(--soft)}em{display:inline-block;width:5px;height:5px;border-radius:50%;margin:1px}.grid button div{height:8px;line-height:8px}
input,select{display:block;font-size:16px;padding:12px;background:var(--bg);color:var(--ink);margin:7px 0;width:100%;height:46px;border:1px solid var(--border)}main>input,main>select{background:var(--card)}input[type=checkbox]{width:22px;height:22px;accent-color:var(--accent);flex:none}.flex label{min-width:0;flex:1}.primary,.wide{display:block;width:100%;margin:12px 0;padding:15px}.danger{color:#ee4959}
#toast:not(:empty){position:fixed;z-index:5;bottom:110px;left:50%;transform:translateX(-50%);background:var(--ink);color:var(--card);padding:14px;border-radius:20px;width:min(90%,400px);text-align:center;pointer-events:none}
.busy{pointer-events:none}.busy:after{content:'Procesando…';position:fixed;top:10px;left:30%;background:var(--card);padding:12px;z-index:10}
:root{--top:max(116px,calc(env(safe-area-inset-top,0px) + 56px));--bottom:max(12px,env(safe-area-inset-bottom,0px));-webkit-text-size-adjust:100%}
html,body{height:100%;overflow:hidden;background:var(--bg)}
body{display:flex;flex-direction:column;padding-top:var(--top);padding-bottom:var(--bottom);height:100dvh;background:radial-gradient(ellipse at 82% 0%,color-mix(in srgb,var(--accent) 10%,transparent),transparent 40%),var(--bg)}
.brand{position:absolute;top:calc(var(--top) - 46px);width:100%;text-align:center;letter-spacing:1.6px;font-size:12px;font-weight:700;color:var(--sub);pointer-events:none}
.brand b{color:var(--accent)}
main{flex:1;min-height:0;width:100%;margin:0 auto;overflow-y:auto;overscroll-behavior:contain;padding:7px 17px 18px;scroll-padding:14px}
header{margin:0 0 16px;min-height:44px}h1{font-size:32px;letter-spacing:-1.3px}h3{margin:19px 2px 10px;font-size:18px}
.plus{display:grid;place-items:center;width:42px;height:42px;font-size:24px}
[hidden],nav:empty{display:none!important}
nav{flex:none;position:relative;inset:auto;width:calc(100% - 20px);margin:7px auto 0;border:1px solid var(--border);padding:4px;border-radius:24px}
nav button,nav .active{font-size:clamp(9px,2.52vw,11px);font-weight:550;gap:4px}
nav button,nav .active{font-size:11px}
.filters{display:grid;grid-template-columns:minmax(0,1fr) 98px;gap:8px;align-items:center}
.filters select,.filters button{background:var(--card);border:1px solid var(--border);height:44px;font-size:14px;margin:0}
.filters button{padding:0 6px}
.importBirthdays{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin:12px 0;background:var(--soft);font-size:14px;min-height:44px}
#results .line{margin:8px 0;font-size:13px;color:var(--sub)}
#results .line button{font-size:13px}
@media(max-width:355px){.filters{grid-template-columns:minmax(0,1fr) 78px}.filters select,.filters button,.importBirthdays{font-size:12px}.filters select{padding-inline:6px}}
section,.wide{border:1px solid var(--border);border-radius:20px}
button,input,select{max-width:100%;touch-action:manipulation}
input,select,input[type=time]{box-sizing:border-box!important;min-width:0!important;max-width:100%!important;width:100%;height:44px;padding:0 12px;border-radius:13px}
input[type=time]{appearance:none;-webkit-appearance:none;text-align:center;line-height:42px;margin:0;width:108px;flex:none;font-weight:600;font-variant-numeric:tabular-nums}
input::-webkit-date-and-time-value{text-align:center;margin:0;line-height:42px;min-height:0}
label:has(input[type=time]),label:has(input[type=checkbox]){display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;color:var(--ink);font-weight:500;font-size:15px;margin:9px 0}
input[type=checkbox]{appearance:none;-webkit-appearance:none;position:relative;width:48px;height:28px;border:none;padding:0;background:#79798988;border-radius:16px;margin:0}
input[type=checkbox]:before{content:'';position:absolute;top:3px;left:3px;background:white;width:22px;height:22px;border-radius:50%;box-shadow:0 1px 3px #0003}
input[type=checkbox]:checked{background:var(--accent)}
input[type=checkbox]:checked:before{transform:translateX(20px)}
input[type=file]{padding:10px;font-size:13px}
input[type=color]{padding:5px}
.primary,.wide{min-height:46px;padding:13px 10px;border-radius:15px;margin:10px 0}
.primary{font-weight:700}
.hero,.welcome{border-radius:24px;background:radial-gradient(ellipse at 100% 0%,#be517b88,transparent 58%),linear-gradient(115deg,#49244c,#722f5a 65%,#913354);color:#fff;box-shadow:none;border:1px solid #ffffff16;position:relative;overflow:hidden}
.hero:after{content:'';width:190px;height:190px;border:1px solid #ffffff28;box-shadow:0 0 0 24px #ffffff08,0 0 0 48px #ffffff08;position:absolute;bottom:-105px;right:-60px;border-radius:100%;pointer-events:none}
.welcome{padding:22px;margin-bottom:14px;isolation:isolate}
.welcome h2{max-width:68%;font-size:clamp(21px,6.1vw,27px);line-height:1.1;letter-spacing:-.7px}
.welcome p{color:#f8ddec;width:66%;margin:9px 0 0;font-size:14px}
.welcome svg{position:absolute;right:1%;width:35%;top:50%;transform:translateY(-50%) rotate(9deg);z-index:-1}
.welcome button{background:#ffdeeb;color:#562544;font-size:14px;margin-top:18px;padding:11px 15px;border-radius:20px}
.week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:2px;margin:0 0 17px}
.week button{font-size:16px;padding:7px 0 5px;color:var(--ink);font-weight:600;line-height:1.4;border-radius:15px;background:var(--card)}
.week small{color:inherit;opacity:.8;font-size:11px;margin:0 0 3px}
.week .now,.grid .now{color:var(--bg);background:var(--accent)}
.week em{display:block;margin:3px auto 0}
.actions{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.action{display:flex;flex-direction:column;align-items:flex-start;text-align:left;background:var(--card);border:1px solid var(--border);padding:16px 13px;border-radius:20px;font-size:15px;color:var(--ink);gap:10px}
.action svg,.link svg{color:var(--accent)}
.action small{font-weight:400;font-size:12px;margin:0;line-height:1.3}
.link{display:flex;align-items:center;text-align:left;gap:12px;width:100%;color:var(--ink);font-size:15px;min-height:51px;padding:9px 0}
.link+.link{border-top:1px solid var(--border)}
.link:after{content:'›';margin-left:auto;color:var(--sub);font-size:22px}
.link span{flex:none;background:var(--soft);border-radius:11px;padding:7px;display:grid;place-items:center;color:var(--accent)}
.grid .chosen,.grid .marked{outline:2px solid var(--accent);outline-offset:-3px;background:var(--soft);color:var(--accent)}
.grid .now.marked{background:var(--accent);color:var(--bg);box-shadow:inset 0 0 0 4px var(--bg)}
.grid button{font-size:15px;height:43px;line-height:20px;padding:6px 0 3px}
.grid small{margin-bottom:5px}
.line>b:first-letter{text-transform:uppercase}
.line>button{min-width:40px}
.caption{font-size:12px;text-align:center;margin:5px auto 13px}
#sheet h2{margin:0}
#sheet input[type=file]{height:auto}
#sheet .wide{color:var(--accent)}
#sheet .danger{color:#ff677a}
.busy:after{top:var(--top);left:50%;transform:translateX(-50%);border-radius:14px}
@media(max-height:700px){:root{--top:max(88px,calc(env(safe-area-inset-top,0px) + 56px))}.brand{display:none}.welcome{padding:16px}}
@media(max-width:355px){main{padding-inline:12px}nav{width:calc(100% - 10px)}.tabs button{font-size:12px}.action{font-size:14px}}
#toast:not(:empty){background:var(--card);color:var(--ink);border:1px solid var(--accent);box-shadow:0 6px 24px #0005;font-size:14px;bottom:calc(82px + var(--bottom))}
.filepick{display:block;cursor:pointer;background:var(--soft);color:var(--accent);font-weight:600;position:relative;text-align:center;padding:11px 6px;border-radius:13px;overflow:hidden}
.filepick input[type=file],#sheet .filepick input[type=file]{opacity:0;position:absolute;inset:0;height:100%;margin:0;cursor:pointer}
#sheet .flex>button[hidden]{display:none}
#portrait .avatar:empty:after{content:'＋';font-size:21px}
.avatar{color:color-mix(in srgb,var(--c) 65%,var(--ink))}
.hero .avatar{color:#fff}
#sheet #color{width:55px;flex:none;margin:0}
label:has(#color){display:flex;align-items:center;justify-content:space-between;font-size:15px;color:var(--ink)}
.settingsCard{border-radius:20px;overflow:hidden;border:1px solid var(--border);background:var(--card)}
.settingRow{display:flex;align-items:center;gap:10px;padding:15px 14px;width:100%;text-align:left;border-bottom:1px solid var(--border)}
.settingRow:last-child{border-bottom:0}
.sizeIcon{width:43px;display:grid;place-items:center;color:var(--accent)}
.sizeIcon i{display:block;border:1.5px solid currentColor;border-radius:6px}
.settingText{flex:1;min-width:0}
.settingText h3{font-size:15px;margin-bottom:3px}
.settingText p{font-size:12px;color:var(--sub)}
.chevron{font-size:22px;color:#777888}
#overlay{display:none;position:fixed;inset:0;overflow:hidden;background:rgba(0,0,0,var(--sheet-dim,.6));z-index:3;padding:var(--top) 0 0;align-items:flex-end;justify-content:center;transition:background-color .26s ease}
#overlay.show{display:flex}
#overlay.closing{--sheet-dim:0;pointer-events:none}
#overlay.dragging{transition:none}
#overlay.opening{animation:sheetFadeIn .26s ease}
.sheetBody{background:var(--card);border:1px solid #30313d;border-radius:28px 28px 0 0;padding:7px 18px calc(24px + env(safe-area-inset-bottom));width:100%;max-width:550px;max-height:100%;overflow:hidden;box-shadow:0 -10px 40px #0007;display:flex;flex-direction:column;transform:translateY(0);transition:transform .28s cubic-bezier(.22,.85,.25,1)}
.sheetBody.enter{animation:sheetSlideIn .3s cubic-bezier(.22,.85,.25,1)}
#overlay.closing .sheetBody{transform:translateY(108%)}
#overlay.dragging .sheetBody{transition:none;will-change:transform}
.sheetTop{flex:0 0 auto;touch-action:none}
.sheetGrab{height:16px;display:grid;place-items:start center;cursor:grab;touch-action:none}
.sheetGrab:before{content:"";width:35px;height:4px;border-radius:5px;background:#565762}
.sheetContent{min-height:0;flex:0 1 auto;overflow-y:auto;overflow-x:hidden;overscroll-behavior-y:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y}
.sheetHead{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;gap:12px}
.sheetHead h2{font-size:23px;letter-spacing:-.5px}
.close{width:32px;height:32px;flex-shrink:0;background:#2c2d36;border-radius:50%;color:#e1e1e9;font-size:21px}
.currentView{display:flex;align-items:center;justify-content:center;gap:8px;min-height:48px;color:var(--accent);background:#26242a;border:1px solid #453c32;border-radius:16px;font-size:14px;font-weight:650}
.currentView svg{width:17px;height:17px;flex:0 0 17px}
@keyframes sheetSlideIn{from{transform:translateY(105%)}to{transform:translateY(0)}}
@keyframes sheetFadeIn{from{background:transparent}to{background:rgba(0,0,0,.6)}}
.segment{display:flex;background:#282932;padding:4px;gap:4px;border-radius:13px;margin:12px 0 18px}
.segment button{flex:1;padding:10px 4px;border-radius:10px;font-size:13px;color:var(--sub);font-weight:650}
.segment .on{background:#46434a;color:var(--accent)}
.previewWrap{display:flex;justify-content:center;margin:15px 0 20px}
.previewWidget{width:100%;max-width:330px;border-radius:22px;background:linear-gradient(150deg,#24242e,#121217);padding:11px;aspect-ratio:2.08/1;display:flex;flex-direction:column;overflow:hidden;border:1px solid #393944}
.previewWidget.small{width:180px;aspect-ratio:1/1}
.previewWidget.large{aspect-ratio:1/1}
.previewWidget.xl{aspect-ratio:2/3}
#sheet{margin:0 auto;width:100%;position:relative;inset:auto;overflow:hidden}
.sheetContent{scroll-padding-bottom:16px}
.close{padding:0;display:grid;place-items:center;line-height:1;font-weight:400}
.sheetHead{margin:3px 0 10px}
.sheetGrab{height:20px;padding-top:3px}
.settingRow{color:var(--ink);border-radius:0}
.settingText h3{margin:0 0 3px}.settingText p{margin:0;font-weight:400}
details{margin:12px 0 22px;font-size:14px;color:var(--accent)}
.segment{background:var(--bg)}.segment .on,.currentView{background:var(--soft);border-color:var(--border)}
.segment button{font-size:clamp(11px,3.2vw,14px)}
.previewWidget{justify-content:space-evenly;pointer-events:none;color:var(--ink);background:var(--bg);border-color:var(--border);gap:3px}
.previewWidget .over{font-size:10px;margin:0}
.previewWidget.next{padding:0}
.previewWidget .hero{border-radius:21px;height:100%;padding:14px;display:flex;flex-direction:column;justify-content:space-around;align-items:flex-start}
.previewWidget .hero h2{font-size:18px}
.previewWidget .hero .flex{width:100%}
.previewWidget .count{font-size:24px;margin-top:3px}
.previewWidget .avatar{width:30px;height:30px;font-size:12px}
.previewWidget .hero .avatar{width:39px;height:39px}
.previewWidget.small .hero .avatar{margin-bottom:5px}
.previewWidget .grow b,.previewWidget .grow h2,.previewWidget .grow small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.previewWidget .grow{max-width:100%}
.miniRow{display:flex;align-items:center;gap:7px;min-width:0;font-size:13px;line-height:1.2}
.miniRow small{font-size:11px;margin:1px 0 0}
.miniRow>span:last-child{font-size:12px;color:var(--accent);font-weight:600}
.previewWidget section{margin:0;padding:0;background:none;border:none}
.previewWidget .grid{margin:4px 0}.previewWidget .grid button{font-size:12px;height:24px;padding:0;line-height:15px}
.previewWidget .line{font-size:15px}
.previewWidget.xl{max-width:295px}
@media(max-width:360px){.previewWidget{padding:8px}.previewWidget .grid button{height:20px}.previewWidget .miniRow{font-size:12px}.previewWidget .miniRow small{font-size:10px}.previewWidget .hero{padding:9px}}
@media(prefers-reduced-motion:reduce){.sheetBody,#overlay,.sheetBody.enter,#overlay.opening{animation:none;transition:none}}
.previewWidget.small.next .flex{display:block}
.previewWidget.small.next .hero{padding:10px 13px}
.previewWidget.small.next .avatar{width:30px;height:30px;margin-bottom:4px}
.previewWidget.small.next .hero h2{font-size:16px;margin-bottom:1px}
.previewWidget.small.next .hero .grow{font-size:12px}
.previewWidget.small.next .over{letter-spacing:1.2px}
.previewWidget.small.next .count{font-size:22px}
.dateFields{display:grid;grid-template-columns:0.65fr 1.35fr 1.05fr;gap:8px}
.dateFields label{margin:0;min-width:0;font-size:13px}
.dateFields select{padding-inline:7px;min-width:0;width:100%;font-size:16px}
#dateHint:empty{display:none}
.candidate{padding:9px 0;border-top:1px solid var(--border)}
.candidate label{overflow-wrap:anywhere;margin:0!important}
.candidate small{margin-bottom:6px}
.candidate select{font-size:15px}
@media(max-width:365px){.dateFields{grid-template-columns:1fr 2fr}.dateFields label:last-child{grid-column:span 2}}
#daysRail{display:flex;width:100%;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;overscroll-behavior-x:contain;scrollbar-width:none;-webkit-overflow-scrolling:touch;margin-bottom:16px}
#daysRail::-webkit-scrollbar{display:none}
#daysRail .week{flex:0 0 100%;min-width:0;margin:0;scroll-snap-align:start;scroll-snap-stop:always}
.week button{touch-action:auto}
.week button.today{box-shadow:inset 0 0 0 1px var(--accent);color:var(--accent)}
.week button span{display:flex;height:6px;gap:2px;justify-content:center;margin:3px 0 1px}
.week button em{margin:0}
.week button.now em{background:currentColor!important}
.range,.dayHeading{display:flex;align-items:center;justify-content:space-between;gap:5px}
.range{margin:-8px 0 5px 2px;color:var(--sub);font-size:13px;font-variant-numeric:tabular-nums}
.range button,.dayHeading button{flex:none;padding:9px 10px;font-size:13px}
.dayHeading h3{margin:0;font-size:17px}
.dayHeading h3:first-letter{text-transform:uppercase}
.freeDay{display:grid;place-items:center;gap:11px;padding:32px 8px;color:var(--sub);font-size:15px}
.freeDay svg{color:var(--accent);width:30px;height:30px}
.dayCards{display:flex;flex-direction:column;gap:12px;margin:12px 0}
.featured{position:relative;isolation:isolate}
#cardRail{display:flex;gap:12px;width:100%;overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch}
#cardRail::-webkit-scrollbar,.pageDots::-webkit-scrollbar{display:none}
#cardRail .hero{flex:0 0 100%;min-width:0;scroll-snap-align:start;scroll-snap-stop:always;touch-action:auto;padding-bottom:34px}
.pageDots{position:absolute;bottom:0;left:50%;transform:translateX(-50%);display:flex;max-width:85%;overflow:auto;scrollbar-width:none;z-index:1}
.pageDots button{flex:none;padding:0;width:20px;height:31px;display:grid;place-items:center}
.pageDots button:before{content:'';background:#ffffff69;border-radius:50%;width:7px;height:7px;transition:background .16s,transform .16s}
.pageDots button[aria-current=true]:before{background:white;transform:scale(1.18)}
.dayCards .hero,.featured .hero{overflow-wrap:anywhere}
.previewWidget{position:relative;container-type:inline-size}
.previewWidget.next{padding:13px 15px;background:linear-gradient(130deg,#39213f,#733157 58%,#a43b64);color:white}
.previewWidget.next .over,.previewWidget.next .miniRow>span:last-child{color:white}
.previewWidget.next small,.previewWidget.next .counter span{color:#ffdae9}
.previewWidget .lead,.previewWidget .counter{display:flex;align-items:center;gap:12px}
.previewWidget .lead h2{font-size:clamp(16px,7cqw,23px)}
.previewWidget .lead small{font-size:clamp(11px,4cqw,14px)}
.previewWidget .lead .avatar{width:21cqw;height:21cqw;font-size:9cqw}
.previewWidget .lead>b{font-size:7cqw}
.previewWidget .counter{justify-content:space-between;font-size:12px}
.previewWidget .counter b{font-size:clamp(23px,10cqw,34px)}
.previewWidget .miniRow .near{background:var(--soft);border-radius:8px;padding:4px 6px}
.previewWidget.next .miniRow .near{background:#ffffff24}
.previewWidget.small .miniRow .near{padding:0;background:transparent}
.previewWidget.small .lead{display:grid;grid-template-columns:30px minmax(0,1fr);gap:7px;position:relative;margin-bottom:20px}
.previewWidget.small .lead small{position:absolute;top:31px;left:0;width:100%}
.previewWidget.small .lead .avatar{width:30px;height:30px}
.previewWidget.small .miniRow .avatar{width:23px;height:23px}
.previewWidget.small .miniRow>span:last-child{font-size:10px}
.previewWidget .week{margin:0;gap:4px}
.previewWidget .week button{font-size:12px;border-radius:10px;padding:4px 0}
.previewWidget .week small{margin:0;font-size:9px}
.previewWidget .week span{display:flex;height:4px;justify-content:center;gap:2px}
.previewWidget .week em{height:4px;width:4px;margin:0}
.previewWidget .week .now em,.previewWidget .grid .now em{background:currentColor!important}
.previewWidget .grid button{border-radius:9px;min-height:0;line-height:14px;height:7.6cqw}
.previewWidget .grid button div{height:6px;line-height:4px}
.previewWidget.xl .grid button{height:10cqw}
.previewWidget.xl .lead .avatar{width:28cqw;height:28cqw}
.previewWidget.xl .counter b{font-size:34px}
.previewWidget.xl .miniRow .avatar,.previewWidget.large.agenda:has(.week) .avatar{height:36px;width:36px;font-size:15px}
.previewWidget .over:first-child,.previewWidget.calendar .line{display:flex;justify-content:space-between;align-items:center}
.previewWidget .over:first-child:after,.previewWidget.calendar .line:after{content:'↻';color:#449aff;background:#438eff26;font-size:16px;border-radius:50%;display:grid;place-items:center;line-height:24px;width:24px;height:24px}
@media(max-width:360px){.previewWidget .miniRow .avatar{width:25px;height:25px}.previewWidget .miniRow small{font-size:9px}.previewWidget .miniRow{font-size:11px}.previewWidget .week button{padding:2px 0}.previewWidget .grid button{font-size:10px}.previewWidget .grid small{margin:0}.previewWidget .lead,.previewWidget .counter{gap:7px}}
.noticeSummary{margin:12px 0;padding:13px;border-radius:15px;background:var(--bg);font-size:14px}
.noticeSummary b:before{content:'';display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--sub);margin-right:7px}
.noticeSummary b.enabled:before{background:#30b979}.noticeSummary b.warning:before{background:#ed9736}
.noticeSummary p{margin:9px 0 0;color:var(--accent);font-weight:600}
</style><body><div class="brand">inside<b>IOS</b></div><main><section><h2>birthdayOS</h2><p>Iniciando el panel…</p></section></main><nav></nav><div hidden id="overlay"><div id="sheet" class="sheetBody" role="dialog" aria-modal="true" aria-labelledby="sheetTitle"><div class="sheetTop"><div class="sheetGrab"></div><div class="sheetHead"><h2 id="sheetTitle"></h2><button type="button" class="close" aria-label="Cerrar" onclick="closeSheet()">×</button></div></div><div class="sheetContent"></div></div></div><div id="toast"></div>
<script>
window.birthdayReady=false
window.birthdayError=''
window.addEventListener('error',function(event){
 window.birthdayError=String(event.message||'Error de interfaz')+' · línea '+event.lineno
 var msg=document.getElementById('toast')
 if(msg)msg.textContent=window.birthdayError
})
</script>
<script>
(function(){
function darkInitial(e){
  const rgb=[1,3,5].map(i=>parseInt(e.color.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4))
  return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]>.18
}
function engine(){
 const categories=['Cumpleaños','Aniversario','Boda','Graduación','Viaje','Fecha importante','Santo','Cumpleaños de mascota','Cita médica','Reunión','Examen','Concierto','Reserva','Renovación','Celebración']
 const colors=['#ed5478','#ad72eb','#e28a45','#467ee5','#159a89','#62718d','#bb80dd','#df9052','#2d9aab','#7186df','#e3a23b','#d468aa','#508fea','#439a79','#d96477']
 const stamp=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000
 const key=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')
 const date=(e,y)=>new Date(y,e.m-1,Math.min(e.d,new Date(y,e.m,0).getDate()),12)
 function next(e,now=new Date()){
  let y=Math.max(now.getFullYear(),e.y||0)
  if(!e.repeat)y=e.y
  else if(stamp(date(e,y))<stamp(now))y++
  let at=date(e,y)
  return {...e,at,days:stamp(at)-stamp(now),age:e.y?y-e.y:null,checked:e.done===key(at)}
 }
 const list=(db,now)=>db.events.map(e=>next(e,now)).filter(e=>e.days>=0).sort((a,b)=>a.days-b.days||Number(b.star)-Number(a.star)||a.name.localeCompare(b.name))
 const label=e=>e.days===0?'Hoy':e.days===1?'Mañana':e.days+' días'
 const when=d=>d.getDate()+' '+ 'ene feb mar abr may jun jul ago sep oct nov dic'.split(' ')[d.getMonth()]
 const detail=e=>e.age>0&&categories.slice(0,2).includes(e.cat)?e.age+(e.age===1?' año':' años'):e.cat
 const clock=s=>typeof s==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(s)
 function validate(db){
  const check=b=>{if(!b)throw Error('Datos inválidos. Revisa las fechas, el año y los avisos.')}
  check(db.v===1&&clock(db.time)&&typeof db.enabled==='boolean'&&Array.isArray(db.events)&&db.views&&['auto','dark','light'].includes(db.theme))
  for(let size of ['small','medium','large'])check(['next','agenda','calendar'].includes(db.views[size])&&!(size!=='large'&&db.views[size]==='calendar'))
  if(db.views.xl===undefined)db.views.xl='agenda'
  check(['next','agenda','calendar'].includes(db.views.xl))
  if(!db.pins)db.pins=Object.fromEntries(['small','medium','large','xl'].map(k=>[k,db.pin||'']))
  check(['small','medium','large','xl'].every(k=>typeof db.pins[k]==='string'))
  let ids=new Set()
  for(let e of db.events){
   check(/^[a-zA-Z0-9_-]{1,60}$/.test(e.id)&&typeof e.id==='string'&&!ids.has(e.id));ids.add(e.id)
   check(typeof e.repeat==='boolean'&&(e.y===null&&e.repeat||Number.isInteger(e.y)&&e.y>=1000&&e.y<=9999)&&Number.isInteger(e.m)&&e.m>=1&&e.m<=12&&Number.isInteger(e.d)&&e.d>0&&date(e,e.y||2000).getDate()===e.d)
   check(['name','cat','note','gift','phone','photo','time','color','done'].every(k=>typeof e[k]==='string')&&e.name.trim()&&e.cat.trim()&&/^#[a-f0-9]{6}$/i.test(e.color)&&(!e.time||clock(e.time))&&(!e.photo||(/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(e.photo)&&e.photo.length<100000)))
   check(Array.isArray(e.offsets)&&e.offsets.every(n=>Number.isInteger(n)&&n>=0&&n<=365))
  }
  return db
 }
 function plan(db,now=new Date()){
  let groups=new Map()
  if(db.enabled)for(let e of db.events){
   let [h,m]=(e.time||db.time).split(':').map(Number)
   let first=next(e,now).at.getFullYear()
   for(let y=first;y<first+(e.repeat?4:1);y++){
    let day=date(e,y)
    if(e.done===key(day))continue
    function add(n,hour,minute,late){
     let at=new Date(y,day.getMonth(),day.getDate()-n,hour,minute)
     if(at<=now)return
     let title=(late?'Pendiente · ':n?'En '+n+(n===1?' día':' días')+' · ':'Hoy · ')+e.name
     let desc=title+' — '+detail({...e,age:e.y?y-e.y:null})
     if(!groups.has(+at))groups.set(+at,new Set())
     groups.get(+at).add(desc)
    }
    for(let n of new Set(e.offsets))add(n,h,m,false)
    if(e.late&&e.offsets.includes(0)&&h<19)add(0,19,0,true)
   }
  }
  return [...groups].sort((a,b)=>a[0]-b[0]).map(([t,s])=>({t,lines:[...s]}))
 }
 return {categories,colors,stamp,key,date,next,list,label,when,detail,clock,validate,plan}
}
const fresh=()=>({v:1,time:'09:00',theme:'dark',skin:1,enabled:false,views:{small:'next',medium:'agenda',large:'calendar',xl:'agenda'},pin:'',pins:{small:'',medium:'',large:'',xl:''},events:[],ready:true})
function blank(name=''){
 return {id:Date.now().toString(36)+Math.random().toString(36).slice(2),name,cat:'Cumpleaños',d:1,m:1,y:null,repeat:true,color:'#ed5478',note:'',gift:'',phone:'',photo:'',time:'',offsets:[0],done:'',late:false,star:false}
}
function client(db,demo,status){
 engine().validate(db)
 if(demo){try{let stored=localStorage.getItem('moments-demo');if(stored)db=engine().validate(JSON.parse(stored))}catch{}}
 const {categories,colors,stamp,key,date,next,list,label,when,detail,clock,validate,plan}=engine()
 const $=s=>document.querySelector(s), esc=x=>String(x??'').replace(/[&<>"']/g,k=>'&#'+k.charCodeAt(0)+';')
 let today=new Date(),month=new Date(today.getFullYear(),today.getMonth(),1),tab=0,filter='',day='',timer
 const names=['Inicio','Calendario','Eventos','Ajustes']
 let query='',alpha=false
 const paths=['M3 10L12 3L21 10V21H15V14H9V21H3Z','M3 5H21V21H3ZM7 3V7M17 3V7M3 10H21','M16 8A4 4 0 1 1 8 8A4 4 0 1 1 16 8M4 21Q4 14 12 14T20 21','M8 6H21M8 12H21M8 18H21M3 6H4M3 12H4M3 18H4','M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z','M3 6H8M12 6H21M3 18H12M16 18H21M8 3H12V9H8ZM12 15H16V21H12Z']
 const icon=i=>'<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>'
 const btn=(txt,act,cls='')=>'<button type="button" class="'+cls+'" onclick="'+act+'">'+txt+'</button>'
 const opts=(a,v)=>a.map(x=>'<option '+(x===v?'selected':'')+'>'+esc(x)+'</option>').join('')
 const toggle=(id,text,val)=>'<label class="line">'+text+'<input type="checkbox" id="'+id+'" '+(val?'checked':'')+'></label>'
 const field=(id,text,v,type='text',more='')=>'<label>'+text+'<input id="'+id+'" type="'+type+'" value="'+esc(v)+'" '+more+'></label>'
 const avatar=e=>'<span class="avatar" style="--c:'+e.color+'">'+(e.photo?'<img src="'+e.photo+'">':esc(e.name.trim().split(/\s+/).slice(0,2).map(p=>Array.from(p)[0]).join('').toUpperCase()))+'</span>'
 const row=e=>btn(avatar(e)+'<span class="grow"><b>'+(e.star?'★ ':'')+esc(e.name)+'</b><small>'+when(e.at)+' · '+esc(detail(e))+'</small></span><strong>'+(e.checked?'Hecho':e.days<0?'Pasado':label(e))+'</strong>',"edit('"+e.id+"')",'row')
 const rows=a=>'<section>'+ (a.map(row).join('')||'<p>Sin eventos para mostrar.</p>')+'</section>'
 const hero=(e,selected=false)=>e?btn('<div class="over">'+(e.days?(selected?'FECHA SELECCIONADA':'PRÓXIMA FECHA'):'✦  HOY ES EL DÍA')+'</div><div class="flex">'+avatar(e)+'<div class="grow"><h2>'+esc(e.name)+'</h2>'+esc(detail(e))+' · '+when(e.at)+'</div></div><div class="count">'+(e.checked?'Hecho ✓':e.days<0?'Pasado':label(e))+'</div>',"edit('"+e.id+"')",'hero'):btn('＋ Añadir mi primera fecha','edit()','hero')
 function toast(t){clearTimeout(timer);$('#toast').textContent=t;timer=setTimeout(()=>$('#toast').textContent='',t.length>50?5500:1800)}
 let queue=[],waiting
 window.take=cb=>{if(queue.length)cb(queue.shift());else waiting=cb}
 let resolveRequest
 async function request(action,data){
  if(demo){
   if(action==='save'){try{localStorage.setItem('moments-demo',JSON.stringify(data))}catch{}return 'Vista de prueba · Sin avisos reales'}
   throw Error('Esta función requiere Scriptable en iPhone.')
  }
  if(resolveRequest)throw Error('Espera a que termine el guardado.')
  document.body.classList.add('busy')
  try{
   let r=await new Promise(resolve=>{resolveRequest=resolve;let msg=JSON.stringify({action,data});if(waiting){let cb=waiting;waiting=null;cb(msg)}else queue.push(msg)})
   if(r.error)throw Error(r.error)
   return r.value
  }finally{resolveRequest=null;document.body.classList.remove('busy')}
 }
 window.receive=r=>resolveRequest(r)
 async function save(change,notice='Guardado'){
  try{
   const updated=validate({...db,...change})
   status=await request('save',updated);db=updated
   closeSheet();render();toast(status.startsWith('⚠')?status:notice)
   return true
  }catch(e){toast(e.message);return false}
 }
 const overlay=$('#overlay'),box=$('#sheet')
 let sheetDrag=null,sheetClosing=false,closeTimer,widgetDraft=null
 function resetSheetDrag(){
  sheetDrag=null
  overlay.classList.remove('dragging')
  box.style.removeProperty('transform')
  overlay.style.removeProperty('--sheet-dim')
 }
 function sheet(html,title){
  const opening=!overlay.classList.contains('show')||sheetClosing
  clearTimeout(closeTimer);sheetClosing=false;resetSheetDrag()
  $('#toast').textContent=''
  const content=$('.sheetContent')
  const pos=opening?0:content.scrollTop
  content.innerHTML=html
  const head=content.firstElementChild
  if(!title){
   title=head?.querySelector('h2')?.textContent||'Importar copia'
   if(head?.matches('.line,button'))head.remove()
  }
  $('#sheetTitle').textContent=title
  overlay.hidden=false;overlay.classList.remove('closing');overlay.classList.add('show')
  if(opening){overlay.classList.add('opening');box.classList.add('enter')}
  content.scrollTop=pos
  $('main').inert=true;$('nav').inert=true
 }
 function closeSheet(){
  if(sheetClosing||overlay.hidden||resolveRequest)return
  widgetDraft=null;sheetClosing=true;sheetDrag=null
  document.activeElement?.blur()
  overlay.classList.remove('opening','dragging');box.classList.remove('enter')
  overlay.classList.add('closing');resetSheetDrag()
  closeTimer=setTimeout(()=>{
   overlay.hidden=true;overlay.className='';sheetClosing=false
   $('.sheetContent').replaceChildren()
   $('main').inert=false;$('nav').inert=false
  },290)
 }
 overlay.addEventListener('click',e=>{if(e.target===overlay)closeSheet()})
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()})
document.addEventListener('touchstart',function(e){
 if(resolveRequest||sheetClosing||!overlay.classList.contains('show')||e.touches.length!==1)return;
 const body=overlay.querySelector('.sheetBody'), scroller=overlay.querySelector('.sheetContent');
 const target=e.target;
 if(!body||!target||!body.contains(target)||target.closest('button,input,select,textarea,a,[contenteditable="true"]'))return;
 const fromHeader=!!target.closest('.sheetTop');
 if(!fromHeader&&scroller&&scroller.scrollTop>1)return;
 const t=e.touches[0];
 sheetDrag={body,scroller,fromHeader,x:t.clientX,y:t.clientY,start:Date.now(),offset:0,active:false,id:t.identifier};
},{passive:true});
document.addEventListener('touchmove',function(e){
 const g=sheetDrag;if(!g||sheetClosing)return;
 if(e.touches.length!==1){resetSheetDrag();return}
 const t=e.touches[0];if(t.identifier!==g.id){resetSheetDrag();return}
 const dy=t.clientY-g.y, dx=t.clientX-g.x;
 if(!g.active){
  if(dy<-5||Math.abs(dx)>Math.max(7,Math.abs(dy))||(!g.fromHeader&&g.scroller&&g.scroller.scrollTop>1)){resetSheetDrag();return}
  if(dy<6)return;
  if(!e.cancelable){resetSheetDrag();return}
  g.active=true;overlay.classList.remove('opening');g.body.classList.remove('enter');overlay.classList.add('dragging');
 }
 if(e.cancelable)e.preventDefault();
 g.offset=Math.max(0,dy);
 g.body.style.transform='translateY('+g.offset+'px)';
 overlay.style.setProperty('--sheet-dim',String(Math.max(0,.6*(1-g.offset/Math.max(1,g.body.offsetHeight)))));
},{passive:false});
document.addEventListener('touchend',function(e){
 const g=sheetDrag;if(!g)return;
 if(!g.active){sheetDrag=null;return}
 if(e.cancelable)e.preventDefault();
 const threshold=Math.min(120,Math.max(76,g.body.offsetHeight*.23));
 const velocity=g.offset/Math.max(1,Date.now()-g.start);
 if(g.offset>=threshold||(g.offset>45&&velocity>.65))closeSheet();
 else resetSheetDrag();
},{passive:false});
document.addEventListener('touchcancel',resetSheetDrag,{passive:true});
 const sizes={small:['Pequeño',22,22],medium:['Mediano',35,17],large:['Grande',31,31],xl:['XL vertical',26,38]}
 const modes={next:'Cuenta atrás',agenda:'Agenda',calendar:'Calendario'}
 function widgetSettings(){
  return '<h3>Widgets</h3><div class="settingsCard">'+Object.entries(sizes).map(([k,[name,w,h]])=>btn('<span class="sizeIcon"><i style="width:'+w+'px;height:'+h+'px"></i></span><div class="settingText"><h3>'+name+'</h3><p>'+modes[db.views[k]]+'</p></div><span class="chevron">›</span>',"openWidget('"+k+"')",'settingRow')).join('')+'</div><p class="caption">La vista se aplica a todos los widgets del mismo tamaño. XL depende del dispositivo.</p><details><summary>Cómo añadir el widget</summary><p>Mantén pulsada la pantalla de inicio y añade un widget de Scriptable. En Editar widget, selecciona este script. Tras guardar la vista, pulsa ↻ en la esquina superior derecha del widget para recargarlo.</p></details>'
 }
 function drawDraft(){
  const {size,mode,pin}=widgetDraft,real=list(db),pool=real.length?real:samples(),e=pool.find(x=>x.id===pin)||pool[0]
  const applied=db.views[size]===mode&&(mode!=='next'||pin===db.pins[size])
  let body='<div class="segment">'+Object.keys(modes).filter(v=>v!=='calendar'||['large','xl'].includes(size)).map(v=>'<button type="button" class="'+(mode===v?'on':'')+'" aria-pressed="'+(mode===v)+'" onclick="draftMode(\''+v+'\')">'+modes[v]+'</button>').join('')+'</div>'
  const rowCount={small:2,medium:3,large:6,xl:8}
  const portrait=x=>avatar(x).replace('style="--c:', 'style="background:'+x.color+';color:'+(darkInitial(x)?'#1b1120':'#fff')+';--c:')
  const small=size==='small',medium=size==='medium',big=!small&&!medium,tall=size==='xl'
  const cards=(a)=>a.map(x=>'<div class="miniRow">'+portrait(x)+'<div class="grow"><b>'+esc((x.star?'★ ':'')+x.name)+'</b><small>'+when(x.at)+(small?'':' · '+esc(detail(x)))+'</small></div><span class="'+(x.days<2||x.checked?'near':'')+'">'+(x.checked?'✓':small&&x.days>1?x.days+' d':label(x))+'</span></div>').join('')
  let inside=''
  if(mode==='calendar'){
   inside=cal(true)+cards(real.slice(0,tall?4:2))
  }else if(mode==='agenda'){
   const week=big&&pool.length<=(tall?7:4)?weekPart(0,pool):''
   inside='<div class="over">birthdayOS</div>'+week+cards(pool.slice(0,rowCount[size]))
  }else{
   const more=pool.filter(x=>x.id!==e.id).slice(0,tall?5:3)
   const title=e.days?(e.id===pin?'DESTACADO':'PRÓXIMA FECHA'):'✦ HOY ES EL DÍA ✦'
   inside='<div class="over">'+title+'</div><div class="lead">'+portrait(e)+'<div class="grow"><h2>'+esc((e.star?'★ ':'')+e.name)+'</h2><small>'+when(e.at)+' · '+esc(detail(e))+'</small></div>'+(medium?'<b>'+esc(e.checked?'Hecho ✓':label(e))+'</b>':'')+'</div>'
   if(!medium)inside+='<div class="counter"><b>'+esc(e.checked?'Hecho ✓':label(e))+'</b>'+(big&&detail(e)!==e.cat?'<span>'+esc(e.cat)+'</span>':'')+'</div>'
   if(big&&more.length)inside+='<div class="over">OTRAS FECHAS</div>'+cards(more)
  }
  body+='<div class="previewWrap"><div inert class="previewWidget '+size+' '+mode+'">'+inside+'</div></div><p class="caption">'+(!real.length&&mode!=='calendar'?'Vista previa con datos de ejemplo':'Vista previa aproximada')+'</p>'
  if(mode==='next'&&real.length)body+='<label>Fecha destacada<select onchange="draftPin(this.value)"><option value="">La más próxima</option>'+real.map(x=>'<option value="'+x.id+'" '+(pin===x.id?'selected':'')+'>'+esc(x.name)+' · '+when(x.at)+'</option>').join('')+'</select></label>'
  body+=applied?'<div class="currentView" role="status">✓ &nbsp; Vista actual</div>':btn('Usar esta vista','applyWidget()','primary')
  sheet(body,'Widget '+sizes[size][0])
 }
 function openWidget(size){
  widgetDraft={size,mode:db.views[size],pin:db.pins[size]}
  drawDraft()
 }
 async function applyWidget(){
  if(!widgetDraft||resolveRequest)return
  const {size,mode,pin}=widgetDraft
  const prefs=[$('#enabled').checked,$('#time').value,$('#theme').value]
  if(await save({views:{...db.views,[size]:mode},pins:{...db.pins,[size]:pin}},'Vista guardada. Pulsa ↻ en el widget.')){
   $('#enabled').checked=prefs[0];$('#time').value=prefs[1];$('#theme').value=prefs[2]
  }
 }
 function cal(compact=false){
  let y=month.getFullYear(),m=month.getMonth(),cells='<i></i>'.repeat((month.getDay()+6)%7)
  for(let n=1;n<=new Date(y,m+1,0).getDate();n++){
   let d=new Date(y,m,n),a=db.events.filter(e=>(e.repeat?(!e.y||e.y<=y):e.y===y)&&key(date(e,y))===key(d))
   cells+=btn(n+'<div>'+a.slice(0,3).map(e=>'<em style="background:'+e.color+'"></em>').join('')+'</div>',"pick('"+key(d)+"')",(key(today)===key(d)?'now':'')+(day===key(d)?' marked':''))
  }
  return '<section><div class="line">'+(compact?'':btn('‹','move(-1)'))+'<b>'+month.toLocaleDateString('es-ES',{month:'long',year:'numeric'})+'</b>'+(compact?'':btn('›','move(1)'))+'</div><div class="grid">'+[...'LMXJVSD'].map(x=>'<small>'+x+'</small>').join('')+cells+'</div></section>'
 }
 function catalog(){
  query=$('#search').value
  const norm=x=>x.trim().toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  const q=norm(query)
  const a=db.events.filter(e=>(!filter||e.cat===filter)&&norm(e.name).includes(q)).map(e=>next(e))
  const byName=(x,y)=>x.name.localeCompare(y.name,'es',{sensitivity:'base'})
  a.sort((x,y)=>alpha?byName(x,y)||x.days-y.days:(x.days<0)-(y.days<0)||x.days-y.days||byName(x,y))
  $('#order').textContent=alpha?'A → Z':'Por fecha'
  if(!db.events.length&&!filter&&!q){$('#results').innerHTML=emptyCatalog();return}
  $('#results').innerHTML='<div class="line"><span>'+a.length+(a.length===1?' evento':' eventos')+'</span>'+(q||filter?btn('Quitar filtros','clearFilters()'):'')+'</div>'+(a.length?rows(a):'<section><p>'+(filter&&!q?'Aún no hay eventos en «'+esc(filter)+'».':'No hay coincidencias para esta búsqueda.')+'</p>'+(filter&&!q?btn('＋ Añadir evento','edit()','wide'):'')+'</section>')
 }
 function welcome(title,copy,action=''){
  return '<div class="welcome"><svg aria-hidden="true" viewBox="0 0 124 132"><g fill="#ffc795"><path d="M23 15l3 8 8 3-8 3-3 8-3-8-8-3 8-3zM106 80l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><circle cx="89" cy="12" r="3"/><circle cx="17" cy="105" r="3"/></g><g stroke="#ffb5c3" stroke-width="6" fill="none" stroke-linecap="round"><path d="M61 49C20 48 32 11 50 30Q57 37 61 49C95 50 101 14 78 28Q69 34 61 49"/><path d="M105 34l5-8M12 61l-7-3M91 115l7 6"/></g><rect x="28" y="58" width="68" height="48" rx="9" fill="#ec7995"/><rect x="28" y="58" width="68" height="14" fill="#bf5276"/><rect x="21" y="48" width="82" height="19" rx="6" fill="#ffb0bf"/><path d="M55 48h14v58H55z" fill="#ffdcaa"/></svg><h2>'+title+'</h2><p>'+copy+'</p>'+action+'</div>'
 }
 let weekPage=0,homeDay=null
 function dateAt(n){return new Date(today.getFullYear(),today.getMonth(),today.getDate()+n,12)}
 function occurrences(t){
  const y=t.getFullYear(),k=key(t)
  return db.events.filter(x=>x.m===t.getMonth()+1&&(x.repeat?(!x.y||x.y<=y):x.y===y)&&key(date(x,y))===k)
   .map(x=>({...next(x,t),days:stamp(t)-stamp(today)}))
   .sort((a,b)=>Number(b.star)-Number(a.star)||a.name.localeCompare(b.name,'es'))
 }
 function rangeTitle(p){
  const a=dateAt(7*p),b=dateAt(7*p+6),y=a.getFullYear(),z=b.getFullYear()
  if(y!==z)return when(a)+' '+y+' – '+when(b)+' '+z
  return (a.getMonth()===b.getMonth()?a.getDate():when(a))+' – '+when(b)+' '+z
 }
 function weekPart(p,preview=null){
  let h='<div class="week">'
  for(let n=p*7;n<p*7+7;n++){
   const t=dateAt(n),items=preview?preview.filter(x=>x.days===n):occurrences(t),selected=n===(preview?0:homeDay??0)
   const dots=items.slice(0,3).map(e=>'<em style="background:'+e.color+'"></em>').join('')
   const title=t.toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long',year:'numeric'})
   h+='<button type="button" class="'+(selected?'now':n===0?'today':'')+'" aria-pressed="'+selected+'" aria-label="'+title+' · '+items.length+' eventos" onclick="selectHomeDay('+n+')"><small>'+('DLMXJVS'[t.getDay()])+'</small>'+t.getDate()+'<span>'+dots+'</span></button>'
  }
  return h+'</div>'
 }
 function week(){
  return '<div class="range"><b id="rangeTitle">'+rangeTitle(weekPage)+'</b>'+btn('Hoy','selectHomeDay(0)','toToday')+'</div><div id="daysRail" aria-label="Fechas de inicio">'+Array.from({length:weekPage+5},(_,i)=>weekPart(i)).join('')+'</div>'
 }
 function mountRail(){
  const rail=$('#daysRail')
  if(!rail)return
  rail.scrollLeft=rail.clientWidth*weekPage
  rail.onscroll=()=>{
   if(!rail.isConnected||!rail.clientWidth)return
   const p=Math.max(0,Math.min(rail.children.length-1,Math.round(rail.scrollLeft/rail.clientWidth)))
   if(p===weekPage)return
   weekPage=p
   $('#rangeTitle').textContent=rangeTitle(p)
   if(p>=rail.children.length-2){
    let more=''
    for(let i=0;i<5;i++)more+=weekPart(rail.children.length+i)
    rail.insertAdjacentHTML('beforeend',more)
   }
  }
 }
 let featuredId=''
 function featuredCards(group){
  if(group.length===1)return hero(group[0])
  const dots=group.map((e,i)=>'<button type="button" aria-label="Evento '+(i+1)+' de '+group.length+' · '+esc(e.name)+'" aria-current="'+(i===0)+'"></button>').join('')
  return '<div class="featured" role="region" aria-label="Eventos del '+when(group[0].at)+'"><div id="cardRail">'+group.map(e=>hero(e)).join('')+'</div><div class="pageDots">'+dots+'</div></div>'
 }
 function mountCards(group){
  const rail=$('#cardRail')
  if(!rail){if(homeDay===null)featuredId=group[0]?.id||'';return}
  const strip=$('.pageDots'),dots=Array.from(strip.children)
  let current=-1
  const step=()=>rail.children[1].offsetLeft-rail.children[0].offsetLeft
  function highlight(i){
   if(current===i||!group[i])return
   current=i;featuredId=group[i].id
   dots.forEach((b,j)=>b.setAttribute('aria-current',String(i===j)))
   strip.scrollLeft=dots[i].offsetLeft+(dots[i].offsetWidth-strip.clientWidth)/2
  }
  const initial=Math.max(0,group.findIndex(e=>e.id===featuredId))
  rail.scrollLeft=initial*step()
  highlight(initial)
  rail.onscroll=()=>{if(rail.isConnected)highlight(Math.round(rail.scrollLeft/step()))}
  dots.forEach((b,i)=>b.onclick=()=>rail.scrollTo({left:i*step(),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}))
 }
 function stackedCards(events){
  return '<div class="dayCards">'+events.map(e=>hero(e,true)).join('')+'</div>'
 }
 function selectedDay(){
  const t=dateAt(homeDay),events=occurrences(t)
  const title=t.toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long',year:'numeric'})
  return '<div id="dayView" aria-live="polite"><div class="dayHeading"><h3>'+title+'</h3>'+btn('Ver resumen','showSummary()')+'</div>'+
   (events.length?stackedCards(events):'<section class="freeDay">'+icon(1)+'<b>Sin eventos para este día</b></section>')+
   btn('＋ Añadir para el '+when(t),'edit()','wide')+'</div>'
 }
 function samples(){
  return ['Laura Martín','Aniversario','Carlos Ruiz','Viaje a Roma','Marta García','Cena familiar'].map((name,i)=>{
   let d=new Date(today.getFullYear(),today.getMonth(),today.getDate()+[2,5,9,13,17,22][i]),k=[0,1,0,4,0,5][i]
   return next({...blank(name),d:d.getDate(),m:d.getMonth()+1,y:d.getFullYear()-[26,4,29,0,24,0][i],cat:categories[k],color:colors[i]})
  })
 }
 function quick(i,title,desc,action){return btn(icon(i)+title+'<small>'+desc+'</small>',action,'action')}
 function link(i,title,action){return btn('<span>'+icon(i)+'</span>'+title,action,'link')}
 function allCategories(){return [...new Set([...categories,...db.events.map(e=>e.cat)])]}
 function emptyCatalog(){
  return welcome('Fechas especiales','Elige una categoría para empezar.')+'<section>'+categories.map((x,i)=>link([2,1,1,3,4,5,1,2,1,2,3,4,1,3,2][i],x,'preset('+i+')')).join('')+'</section>'
 }
 function noticeSummary(){
  const birthdays=db.events.filter(e=>e.cat==='Cumpleaños').length
  const other=db.events.length-birthdays
  const summary=[birthdays?birthdays+' cumpleaños':'',other?other+(other===1?' evento adicional':' eventos adicionales'):''].filter(Boolean).join(' · ')
  const warning=status.startsWith('⚠')
  const text=warning?'Revisa los avisos':db.enabled?'Notificaciones activadas':'Notificaciones desactivadas'
  return '<div class="noticeSummary"><b class="'+(warning?'warning':db.enabled?'enabled':'')+'">'+text+'</b><small>'+esc(summary||'Sin fechas guardadas')+'</small>'+(db.enabled||warning?'<p>'+esc(status)+'</p>':'')+'</div>'
 }
 function render(){
  if(stamp(today)!==stamp(new Date())){weekPage=0;homeDay=null}
  today=new Date()
  document.documentElement.dataset.theme=db.theme
  let a=list(db),first=a[0],cats=allCategories()
  if(!cats.includes(filter))filter=''
  $('nav').innerHTML=names.map((n,i)=>btn(icon([0,1,3,5][i])+n,'go('+i+')',tab===i?'active':'')).join('')
  let h='<header><div><h1>'+(tab?names[tab]:'birthdayOS')+'</h1></div>'+btn('＋','edit()','plus')+'</header>'
  if(demo&&tab===3)h+='<p>Demo local con datos ficticios. Evita introducir información personal.</p>'+btn('Reiniciar demo','resetDemo()','wide')
  const featured=!tab&&first?a.filter(e=>e.days===first.days):[]
  if(!tab){
   h+=week()
   if(homeDay!==null)h+=selectedDay()
   else{
   const rest=a.slice(featured.length)
   h+=(first?featuredCards(featured):welcome(db.events.length?'Tu agenda está al día':'Tu primera fecha',db.events.length?'No hay próximas fechas.':'Empieza con un cumpleaños o aniversario.',btn('＋ Añadir fecha','edit()')))+(!db.enabled||status.startsWith('⚠')?btn(esc(db.enabled?status:'Avisos desactivados · Configurar ›'),'go(3)','warn'):'')
   if(a.length<=1)h+='<h3>Accesos rápidos</h3><div class="actions">'+quick(2,'Contactos','Importar cumpleaños','contacts()')+quick(4,'Mi widget','Elegir diseño','go(3)')+'</div><section>'+link(5,'Avisos · '+(db.enabled?db.time:'Desactivados'),'go(3)')+'</section>'
   for(let [title,group] of [['Próximos 7 días',rest.filter(e=>e.days&&e.days<=7)],['Del día 8 al 30',rest.filter(e=>e.days>7&&e.days<=30)],['Más adelante',rest.filter(e=>e.days>30).slice(0,4)]])if(group.length)h+='<h3>'+title+'</h3>'+rows(group)
   if(a.length>1)h+=btn('Ver todas las fechas · '+db.events.length,'go(2)','wide')
   }
  }else if(tab===1){
   let y=month.getFullYear(),m=month.getMonth()
   let events=db.events.filter(e=>e.m===m+1&&(e.repeat?(!e.y||e.y<=y):e.y===y)&&(!day||key(date(e,y))===day)).map(e=>({...next(e,date(e,y)),days:stamp(date(e,y))-stamp(today)})).sort((a,b)=>a.days-b.days)
   h+=cal()+'<h3>'+(day?'Día '+day.split('-')[2]:'Este mes')+'</h3>'+(events.length?(day?stackedCards(events):rows(events)):btn(day?'＋ Añadir para el día '+day.split('-')[2]:'＋ Añadir una fecha este mes','edit()','wide'))+btn('Volver a hoy','go(1)','wide')
  }else if(tab===2){
   h+='<input type="search" id="search" placeholder="Buscar por nombre" aria-label="Buscar por nombre" value="'+esc(query)+'" oninput="catalog()"><div class="filters"><select id="categoryFilter" aria-label="Filtrar por categoría" onchange="setFilter(this.value)"><option value="">Todas las categorías</option>'+opts(cats,filter)+'</select>'+btn('Por fecha','sortEvents()','order').replace('<button ','<button id="order" aria-label="Cambiar orden por fecha o nombre" ')+'</div>'
   h+=btn(icon(2)+'Importar cumpleaños de Contactos','contacts()','importBirthdays')
   h+='<div id="results"></div>'
  }else{
   h+=widgetSettings()
   h+='<section><h2>Avisos</h2>'+noticeSummary()+toggle('enabled','Activar notificaciones',db.enabled)+field('time','Hora predeterminada',db.time,'time')+'<p>Al abrir birthdayOS se renuevan los avisos. Los que coinciden a la misma hora se agrupan.</p><label>Apariencia<select id="theme">'+['auto','light','dark'].map((t,i)=>'<option value="'+t+'" '+(db.theme===t?'selected':'')+'>'+['Sistema','Clara','Oscura'][i]+'</option>').join('')+'</select></label>'+btn('Guardar ajustes','settings()','primary')+'</section><h3>Datos locales</h3>'+btn('Importar cumpleaños','contacts()','wide')+btn('Exportar copia JSON','backup()','wide')+'<label class="wide filepick">Añadir eventos de una copia<input type="file" accept=".json,application/json" onchange="restore(this)"></label><p>La copia contiene datos personales sin cifrar. La importación conserva los ajustes y omite identificadores repetidos.</p>'
  }
  $('main').innerHTML=h
  if(!tab){mountRail();mountCards(featured)}
  if($('#results'))catalog();if(tab===3)$('.plus').hidden=true
 }
 let current,available=[]
 function choices(e){
  const cats=allCategories()
  const months='Enero Febrero Marzo Abril Mayo Junio Julio Agosto Septiembre Octubre Noviembre Diciembre'.split(' ')
  let y=today.getFullYear(),years=Array.from({length:y-1899},(_,i)=>y-i)
  if(e.y&&e.y<1900)years.push(e.y)
  const future=Array.from({length:101},(_,i)=>y+1+i)
  if(e.y&&e.y>y+101)future.push(e.y)
  const options=arr=>arr.map(n=>'<option value="'+n+'" '+(n===e.y?'selected':'')+'>'+n+'</option>').join('')
  return '<label>Categoría<select id="cat" onchange="category()">'+opts(cats,e.cat)+'<option value="">＋ Otra categoría…</option></select></label><label id="otherCat" hidden>Nombre de la categoría<input id="newCat" maxlength="60" placeholder="Ej. Partido de pádel"></label>'+
   '<div class="dateFields"><label>Día<select id="d"></select></label><label>Mes<select id="m">'+months.map((v,i)=>'<option value="'+(i+1)+'" '+(e.m===i+1?'selected':'')+'>'+v+'</option>').join('')+'</select></label><label>Año opcional<select id="y"><option value="">Sin año</option><optgroup label="Este año y anteriores">'+options(years)+'</optgroup><optgroup label="Próximos años">'+options(future)+'</optgroup></select></label></div><small id="dateHint"></small>'
 }
 function updateDays(wanted){
  const y=+$('#y').value,m=+$('#m').value,max=new Date(y||2000,m,0).getDate(),d=Math.min(max,wanted||+$('#d').value||1)
  $('#d').innerHTML=Array.from({length:max},(_,i)=>'<option value="'+(i+1)+'" '+(d===i+1?'selected':'')+'>'+(i+1)+'</option>').join('')
  $('#dateHint').textContent=!y&&!$('#repeat').checked?'Sin año se guardará la próxima fecha disponible.':m===2&&d===29&&$('#repeat').checked?'En años no bisiestos se avisará el 28 de febrero.':''
 }
 function edit(id){
  let e=current={...(db.events.find(x=>x.id===id)||{...blank(),d:today.getDate(),m:today.getMonth()+1})}
  if(!id&&!tab&&homeDay!==null){
   const t=dateAt(homeDay)
   e.m=t.getMonth()+1;e.d=t.getDate()
   if(t.getFullYear()!==today.getFullYear())e.y=t.getFullYear()
  }
  if(!id&&tab===1){
   if(day)[e.y,e.m,e.d]=day.split('-').map(Number)
   else if(month.getMonth()!==today.getMonth()||month.getFullYear()!==today.getFullYear()){e.y=month.getFullYear();e.m=month.getMonth()+1;e.d=1}
  }
  let n=next(e),tel=e.phone.replace(/\D/g,'')
  sheet('<div class="line"><h2>'+(id?'Editar fecha':'Nueva fecha')+'</h2>'+btn('Cerrar','closeSheet()')+'</div>'+
   (id&&n.days===0?btn(n.checked?'Desmarcar':e.cat==='Cumpleaños'?'Ya he felicitado':'Marcar como hecho','done()','wide'):'')+
   (tel?btn('WhatsApp','call(true)')+btn('Llamar','call(false)'):'')+
   '<form id="form"><div class="flex"><span id="portrait">'+avatar(e)+'</span><label class="grow filepick">Elegir foto<input type="file" accept="image/*" onchange="photo(this)"></label>'+btn('Quitar','clearPic()')+'</div>'+
   field('name','Nombre',e.name,'text','required maxlength="80"')+
   choices(e)+toggle('repeat','Repetir cada año',e.repeat)+toggle('star','Favorito',e.star)+field('color','Color',e.color,'color')+
   '<h3>Avisar con antelación</h3>'+field('offsets','Días antes · 0 indica el mismo día',e.offsets.join(', '),'text','placeholder="30, 7, 3, 1, 0"')+'<small>Separa los días con comas. Vacío para silenciar.</small>'+field('custom','Hora propia · opcional',e.time,'time')+toggle('late','Repetir a las 19:00 si sigue pendiente',e.late)+'<small>Requiere aviso el mismo día antes de las 19:00.</small>'+
   field('phone','Teléfono con prefijo internacional',e.phone,'tel')+field('gift','Ideas, presupuesto e historial de regalos',e.gift)+field('note','Notas',e.note)+'<button class="primary" id="commit">Guardar fecha</button>'+(id?btn('Eliminar evento','removeEvent()','wide danger'):'')+'</form>')
  if(!id&&tab===2&&filter){$('#cat').value=filter;window.category()}
  updateDays(e.d)
  for(const id of ['#y','#m','#d','#repeat'])$(id).onchange=()=>updateDays()
  $('#portrait').parentNode.querySelector('button').hidden=!e.photo
  $('#name').oninput=()=>{if(!e.photo)$('#portrait').innerHTML=avatar({...e,name:$('#name').value})}
  $('#form').onsubmit=async ev=>{
   ev.preventDefault()
   let v=k=>$('#'+k).value.trim(),a=v('offsets')
   if(a&&!/^\d+(\s*,\s*\d+)*$/.test(a))return toast('Ejemplo válido · 7, 1, 0')
   let item={...e,name:v('name'),cat:v('cat')||v('newCat'),d:+v('d'),m:+v('m'),y:+v('y')||null,repeat:$('#repeat').checked,star:$('#star').checked,color:v('color'),time:v('custom'),late:$('#late').checked,phone:v('phone'),gift:v('gift'),note:v('note'),offsets:a?[...new Set(a.split(',').map(Number))]:[]}
   if(!item.cat)return toast('Escribe el nombre de la categoría.')
   if(!item.repeat&&!item.y){
    let year=today.getFullYear()
    while(new Date(year,item.m-1,item.d).getMonth()!==item.m-1||stamp(new Date(year,item.m-1,item.d))<stamp(today))year++
    item.y=year
   }
   if(!item.repeat&&next(item).days<0&&(!id||item.y!==e.y||item.d!==e.d||item.m!==e.m))return toast('La fecha ya ha pasado.')
   const commit=async()=>{
    if(await save({events:[...db.events.filter(x=>x.id!==id),item]})&&tab===2&&!id){
     if(filter&&filter!==item.cat)filter=''
     query='';render()
     const r=[...document.querySelectorAll('#results .row')].find(el=>el.getAttribute('onclick')==="edit('"+item.id+"')")
     if(r)r.scrollIntoView({block:'nearest'})
    }
   }
   if(!id&&db.events.some(x=>x.name.toLowerCase()===item.name.toLowerCase()&&x.cat===item.cat&&x.d===item.d&&x.m===item.m&&x.y===item.y))return confirmAction('Ya existe una fecha igual. ¿Guardar otra copia?',commit)
   await commit()
  }
 }
 function confirmAction(question,action){
  let box=document.createElement('section')
  box.innerHTML='<b>'+esc(question)+'</b><div class="line">'+btn('Cancelar','this.closest("section").remove()')+'<button type="button" class="danger">Confirmar</button></div>'
  box.querySelector('.danger').onclick=()=>{box.remove();action()}
  $('.sheetContent').prepend(box);$('.sheetContent').scrollTop=0
 }
 async function contacts(){
  try{
   const entries=await request('contacts')
   available=[]
   for(const e of entries){
    const same=db.events.filter(x=>x.cat==='Cumpleaños'&&x.m===e.m&&x.d===e.d&&(!x.y||!e.y||x.y===e.y)&&x.name.trim().toLowerCase()===e.name.trim().toLowerCase())
    const old=db.events.find(x=>e.cid&&x.cid===e.cid&&x.cat==='Cumpleaños')||(same.length===1&&(!same[0].cid||same[0].cid===e.cid)?same[0]:null)
    if(old&&old.photo&&(old.phone||!e.numbers.length))continue
    available.push({...e,old})
   }
   let html='<p>'+(available.length?'Se copiarán la foto y el número disponibles. En fichas existentes solo se rellenan los campos vacíos. Los números españoles de 9 cifras reciben +34.':'No hay cumpleaños nuevos que importar. Revisa el acceso a Contactos si echas alguno en falta.')+'</p>'
   available.forEach((e,i)=>{
    const label=esc(e.name)+' · '+e.d+'/'+e.m+(e.y?'/'+e.y:'')
    const numbers=e.numbers.map(x=>'<option value="'+esc(x.n)+'">'+esc((x.label?x.label+' · ':'')+x.n)+'</option>').join('')
    html+='<div class="candidate">'+toggle('c'+i,label,false)+(e.old?'<small>Completar ficha existente</small>':'')+(e.old?.phone?'<small>Se conserva el teléfono guardado</small>':numbers?'<select aria-label="Teléfono de '+esc(e.name)+'" id="num'+i+'">'+numbers+'<option value="">No importar teléfono</option></select>':'<small>Sin teléfono disponible</small>')+'</div>'
   })
   if(available.length)html+=btn('Importar selección','addContacts()','primary')
   sheet(html,'Importar cumpleaños')
  }catch(e){toast(e.message)}
 }
 async function addContacts(){
  const selected=available.map((e,i)=>({...e,checked:$('#c'+i).checked,phone:$('#num'+i)?.value||''})).filter(e=>e.checked)
  if(!selected.length)return toast('Selecciona al menos un cumpleaños.')
  try{
   let events=db.events.slice(),count=0
   const missing=selected.filter(e=>!e.old?.photo)
   const pics=new Map()
   for(let i=0;i<missing.length;i+=8){
    const batch=missing.slice(i,i+8)
    const images=await request('pictures',batch.map(e=>e.id))
    batch.forEach((e,j)=>pics.set(e.id,images[j]||''))
   }
   for(const entry of selected){
    const {old,numbers,checked,...e}=entry
    const photo=pics.get(e.id)||''
    if(old){
     const idx=events.findIndex(x=>x.id===old.id),prev=events[idx]
     if(prev.cid&&prev.cid!==e.cid)continue
     if((prev.photo||!photo)&&(prev.phone||!e.phone))continue
     events[idx]={...prev,cid:e.cid,photo:prev.photo||photo,phone:prev.phone||e.phone}
    }else events.push({...e,photo})
    count++
   }
   if(!count)return toast('No se encontraron fotos ni teléfonos nuevos para añadir.')
   if(await save({events},count===1?'1 ficha guardada':count+' fichas guardadas')){
    available=[]
    if(tab===2){filter='Cumpleaños';query='';render();$('main').scrollTop=0}
   }
  }catch(err){toast(err.message)}
 }
 Object.assign(window,{resetDemo:()=>{try{localStorage.removeItem("moments-demo")}catch{}location.reload()},edit,closeSheet,catalog,contacts,
  go:i=>{homeDay=null;weekPage=0;$('#toast').textContent='';tab=i;filter='';query='';day='';month=new Date(today.getFullYear(),today.getMonth(),1);render();$('main').scrollTop=0},
  selectHomeDay:n=>{homeDay=n;weekPage=Math.floor(n/7);render();$('main').scrollTop=0},
  showSummary:()=>{homeDay=null;weekPage=0;render();$('main').scrollTop=0},
  preset:i=>{edit();$('#cat').value=categories[i];window.category()},
  move:n=>{month.setMonth(month.getMonth()+n);day='';render()},
  pick:k=>{tab=1;day=day===k?'':k;render()},
  sortEvents:()=>{alpha=!alpha;catalog()},
  clearFilters:()=>{filter='';$('#search').value='';$('#categoryFilter').value='';catalog()},
  setFilter:v=>{filter=v;catalog()},openWidget,applyWidget,
  draftMode:m=>{widgetDraft.mode=m;drawDraft()},draftPin:v=>{widgetDraft.pin=v;drawDraft()},
  settings:()=>save({enabled:$('#enabled').checked,time:$('#time').value,theme:$('#theme').value}),
  done:()=>save({events:db.events.map(x=>x.id===current.id?{...x,done:next(x).checked?'':key(today)}:x)}),
  removeEvent:()=>confirmAction('¿Eliminar esta fecha y sus avisos?',()=>save({events:db.events.filter(e=>e.id!==current.id)})),
  category:()=>{
   const value=$('#cat').value,i=categories.indexOf(value)
   $('#otherCat').hidden=!!value;$('#newCat').required=!value
   if(i>=0)$('#color').value=colors[i]
   if(value)$('#repeat').checked=['Cumpleaños','Aniversario','Santo','Cumpleaños de mascota'].includes(value)
   updateDays()
  },
  call:async wa=>{try{await request(wa?'wa':'tel',$('#phone').value)}catch(e){toast(e.message)}},
  clearPic:()=>{current.photo='';$('.filepick input').value='';$('#portrait').parentNode.querySelector('button').hidden=true;$('#name').oninput()},
  photo:async input=>{
   let file=input.files[0];if(!file)return
   let target=current,img=new Image(),url=URL.createObjectURL(file),button=$('#commit');button.disabled=true
   try{img.src=url;await img.decode();let c=document.createElement('canvas'),s=Math.min(img.width,img.height);c.width=c.height=160;c.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,160,160);target.photo=c.toDataURL('image/jpeg',.76);if(target===current){$('#portrait').innerHTML=avatar(target);$('#portrait').parentNode.querySelector('button').hidden=false}}
   catch{toast('No se pudo leer la foto.')}finally{URL.revokeObjectURL(url);button.disabled=false}
  },
  addContacts,
  backup:async()=>{try{await request('backup')}catch(e){toast(e.message)}},
  restore:async input=>{try{
   let other=validate(JSON.parse(await input.files[0].text())),extra=other.events.filter(x=>!db.events.some(e=>e.id===x.id))
   if(!extra.length)return toast('No hay eventos nuevos.')
   sheet(btn('Cerrar','closeSheet()'));confirmAction('¿Añadir '+extra.length+' eventos de la copia?',()=>save({events:db.events.concat(extra)}))
  }catch{toast('Copia no válida.')}finally{input.value=''}}
 })
 render()
}

client.apply(null,${JSON.stringify([db,demo,status]).replace(/</g,'\\u003c')})
window.birthdayReady=!!document.querySelector('main header')&&typeof window.take==='function'
})();
</script></body></html>`
}
// Adaptador de Scriptable
// Se conservan la ruta y los identificadores originales para actualizar las instalaciones anteriores.
const core=engine(),fm=FileManager.local(),path=fm.joinPath(fm.documentsDirectory(),'insideIOS-Moments-v1.json')
const prefix='insideIOS.moments.v1.'
function readDB(){
 const db=fm.fileExists(path)?core.validate(JSON.parse(fm.readString(path))):fresh()
 db.ready=true
 if(!db.skin){db.theme='dark';db.skin=1}
 return db
}
function persist(data){
 core.validate(data)
 const str=JSON.stringify(data)
 if(fm.fileExists(path))fm.writeString(path+'.bak',fm.readString(path))
 fm.writeString(path,str)
}
async function schedule(db){
 let all=await Notification.allPending(),ours=all.filter(n=>n.identifier.startsWith(prefix))
 let room=Math.max(0,Math.min(48,58-(all.length-ours.length)))
 let plan=core.plan(db),cut=plan.length>room
 let jobs=plan.slice(0,cut?Math.max(0,room-1):room)
 let stop=cut?plan[jobs.length].t:null
 let wanted=jobs.map(({t,lines})=>({t,id:prefix+t,title:lines.length>1?lines.length+' fechas · birthdayOS':'birthdayOS',body:lines.slice(0,3).join('\n')+(lines.length>3?'\nY '+(lines.length-3)+' más':'')}))
 if(jobs.length){
  let t=Math.max(jobs[0].t+60000,(stop||jobs[jobs.length-1].t)-7*86400000)
  if(cut||db.events.some(e=>e.repeat&&e.offsets.length)){
   if(!cut||t<stop)wanted.push({id:prefix+'renew',t,title:'birthdayOS',body:'Abre birthdayOS para renovar los próximos avisos.'})
  }
 }
 let obsolete=ours.filter(n=>!wanted.some(x=>x.id===n.identifier)).map(n=>n.identifier)
 if(obsolete.length)await Notification.removePending(obsolete)
 let url=URLScheme.forRunningScript()
 for(let x of wanted){
  let old=ours.find(n=>n.identifier===x.id)
  if(old&&old.body===x.body&&old.title===x.title&&old.openURL===url&&old.nextTriggerDate&&Math.abs(+old.nextTriggerDate-x.t)<1500)continue
  let n=new Notification()
  n.identifier=x.id;n.title=x.title;n.body=x.body;n.openURL=url;n.sound='default'
  n.setTriggerDate(new Date(x.t));await n.schedule()
 }
 if(!db.enabled)return 'Avisos desactivados.'
 let check=await Notification.allPending()
 if(wanted.some(x=>!check.some(n=>n.identifier===x.id)))return '⚠ No se han confirmado todos los avisos. Revisa permisos y vuelve a abrir birthdayOS.'
 const fmt=t=>{
  const d=new Date(t),now=new Date(),days=core.stamp(d)-core.stamp(now)
  const day=days===0?'Hoy':days===1?'Mañana':d.toLocaleDateString('es-ES',{day:'numeric',month:'long',...(now.getFullYear()===d.getFullYear()?{}:{year:'numeric'})})
  return day+' a las '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')
 }
 const next=jobs.length?'Próximo aviso · '+fmt(jobs[0].t):'Sin avisos pendientes'
 if(cut)return '⚠ '+(jobs.length?next+'. ':'')+'Falta espacio para más avisos. Abre birthdayOS de nuevo antes de esta fecha · '+fmt(stop)+'.'
 return next
}
async function sync(db){
 try{return await schedule(db)}catch(e){return '⚠ Revisa los permisos de avisos y vuelve a abrir birthdayOS. '+String(e)}
}
function monthGrid(w,themeName,start,last,byDay,nowDay,portrait){
 const dark=themeName==='dark'||(themeName==='auto'&&Device.isUsingDarkAppearance())
 const rows=Math.ceil((start+last)/7)
 const width=308,column=width/7,head=20
 const step=portrait?(rows===6?32:36):(rows===6?24:28)
 const height=head+step*rows
 const ctx=new DrawContext()
 ctx.size=new Size(width,height)
 ctx.respectScreenScale=true
 ctx.opaque=false
 ctx.setTextAlignedCenter()
 const accent=dark?'#ff99b8':'#a72b52',activeInk=dark?'#301427':'#ffffff'
 const ink=dark?'#fffafa':'#221e31',muted=dark?'#ccc6d7':'#665e74'
 ctx.setFont(Font.boldSystemFont(11))
 ctx.setTextColor(new Color(muted))
 for(let i=0;i<7;i++)ctx.drawTextInRect('LMXJVSD'[i],new Rect(i*column,1,column,16))
 const font=portrait?15:13
 ctx.setFont(Font.boldSystemFont(font))
 for(let d=1;d<=last;d++){
  const pos=start+d-1,mid=(pos%7+.5)*column,top=head+Math.floor(pos/7)*step
  const active=d===nowDay,markers=(byDay[d]||[]).slice(0,3)
  if(active){
   const diameter=Math.min(step-1,34)
   ctx.setFillColor(new Color(accent))
   ctx.fillEllipse(new Rect(mid-diameter/2,top+(step-diameter)/2,diameter,diameter))
  }
  ctx.setTextColor(new Color(active?activeInk:ink))
  const y=top+Math.floor((step-font*1.2)/2)-(markers.length?2:0)
  ctx.drawTextInRect(String(d),new Rect(mid-column/2,y,column,Math.ceil(font*1.35)))
  for(let i=0;i<markers.length;i++){
   const radius=portrait?2:1.55
   const x=mid+(i-(markers.length-1)/2)*(portrait?6:4.5)
   ctx.setFillColor(new Color(active?activeInk:markers[i].color))
   ctx.fillEllipse(new Rect(x-radius,top+step/2+(portrait?9:7)-radius,2*radius,2*radius))
  }
 }
 const image=w.addImage(ctx.getImage())
 image.imageSize=new Size(width,height)
 image.applyFittingContentMode()
 image.centerAlignImage()
}
function widget(db){
 let w=new ListWidget(),size=['extraLarge','extraLargePortrait'].includes(config.widgetFamily)?'xl':config.widgetFamily||'medium',view=db.views[size]||'next',today=new Date(),a=core.list(db),e=a.find(x=>x.id===db.pins[size])||a[0]
 w.url=URLScheme.forRunningScript();w.refreshAfterDate=new Date(today.getFullYear(),today.getMonth(),today.getDate()+1,0,1)
 function theme(l,d){return db.theme==='auto'?Color.dynamic(new Color(l),new Color(d)):new Color(db.theme==='dark'?d:l)}
 let ink=theme('#221e31','#fffafa'),sub=theme('#716981','#ccc6d7'),rose=theme('#a72b52','#ff99b8')
 w.backgroundColor=theme('#fffafa','#1d1e29')
 function txt(box,s,n,c=ink,b=true){
  let t=box.addText(String(s));t.font=b?Font.boldSystemFont(n):Font.systemFont(n);t.textColor=c;t.lineLimit=1;t.minimumScaleFactor=.65;return t
 }
 function picture(box,e,n){
  if(e.photo)try{let i=box.addImage(Image.fromData(Data.fromBase64String(e.photo.split(',')[1])));i.imageSize=new Size(n,n);i.cornerRadius=n/2;return}catch{}
  const dark=darkInitial(e)
  let st=box.addStack();st.backgroundColor=new Color(e.color);st.size=new Size(n,n);st.cornerRadius=n/2;st.centerAlignContent();st.addSpacer();txt(st,Array.from(e.name)[0].toUpperCase(),n*.46,dark?new Color("#1b1120"):Color.white());st.addSpacer()
 }
 if(size.startsWith('accessory')){
  txt(w,e?e.name+' · '+core.label(e):'birthdayOS',12)
  return w
 }
 function header(title,n,color){
  const r=w.addStack()
  r.centerAlignContent()
  txt(r,title,n,color)
  r.addSpacer()
  if(typeof r.addRefreshButton==='function'){
   try{r.addRefreshButton('↻')}catch{}
  }
 }
 const small=size==='small',medium=size==='medium',compact=small||medium,tall=config.widgetFamily==='extraLargePortrait'
 const white=Color.white(),blush=new Color('#ffdae9'),soft=theme('#f3e8ee','#302633')
 const count=x=>x.checked?'Hecho ✓':core.label(x)
 const details=x=>core.when(x.at)+' · '+core.detail(x)
 const name=x=>(x.star?'★ ':'')+x.name
 function center(parent,value,n,c,b=true){
  const r=parent.addStack();r.addSpacer();txt(r,value,n,c,b);r.addSpacer()
 }
 function marks(box,items,active){
  let r=box.addStack();r.size=new Size(25,4);r.addSpacer()
  for(let i=0;i<Math.min(items.length,3);i++){
   if(i)r.addSpacer(2)
   let dot=r.addStack();dot.size=new Size(4,4);dot.cornerRadius=2
   dot.backgroundColor=active?theme('#ffffff','#34162a'):new Color(items[i].color)
  }
  r.addSpacer()
 }
 function strip(){
  let r=w.addStack()
  for(let j=0;j<7;j++){
   if(j)r.addSpacer()
   const t=new Date(today.getFullYear(),today.getMonth(),today.getDate()+j)
   let cell=r.addStack();cell.layoutVertically();cell.size=new Size(tall?36:31,tall?53:43);cell.cornerRadius=11
   cell.backgroundColor=j?theme('#f4edf1','#292a38'):rose
   let c=j?ink:theme('#ffffff','#301427')
   cell.addSpacer();center(cell,'DLMXJVS'[t.getDay()],10,j?sub:c)
   center(cell,t.getDate(),tall?16:13,c)
   cell.addSpacer(2)
   let row=cell.addStack();row.addSpacer();marks(row,a.filter(x=>x.days===j),!j);row.addSpacer()
   cell.addSpacer()
  }
 }
 function line(x,n,avatarN,onPink=false){
  const r=w.addStack();r.centerAlignContent()
  picture(r,x,avatarN);r.addSpacer(small?5:9)
  const col=r.addStack();col.layoutVertically()
  txt(col,name(x),n,onPink?white:ink)
  txt(col,small?core.when(x.at):details(x),Math.max(10,n-3),onPink?blush:sub,false)
  r.addSpacer(4);r.addSpacer()
  let badge=r.addStack();badge.centerAlignContent()
  if(!small&&(x.days<2||x.checked)){
   badge.setPadding(3,7,3,7);badge.cornerRadius=10
   badge.backgroundColor=onPink?new Color('#ffffff',.16):soft
  }
  const short=small?(x.checked?'✓':x.days>1?x.days+' d':core.label(x)):count(x)
  txt(badge,short,small?10:Math.min(14,n-1),onPink?white:rose)
 }
 w.setPadding(compact?7:12,compact?12:15,compact?10:14,compact?12:15)
 if(!e&&view!=='calendar'){header('birthdayOS',18,rose);w.addSpacer();txt(w,'Añade una fecha',14);w.addSpacer();return w}
 if(view==='next'){
  const g=new LinearGradient()
  g.colors=[new Color('#39213f'),new Color('#733157'),new Color('#a43b64')];g.locations=[0,.58,1];g.startPoint=new Point(0,0);g.endPoint=new Point(1,1);w.backgroundGradient=g
  const pinned=e.id===db.pins[size]
  header(!e.days?(small?'HOY ES EL DÍA':'✦ HOY ES EL DÍA ✦'):pinned?'DESTACADO':'PRÓXIMA FECHA',small?10:12,white)
  const others=a.filter(x=>x.id!==e.id).slice(0,tall?5:3)
  w.addSpacer()
  if(small){
   const r=w.addStack();r.centerAlignContent();picture(r,e,32);r.addSpacer(6);txt(r,name(e),17,white)
   w.addSpacer(4);txt(w,details(e),12,blush,false)
   w.addSpacer();txt(w,count(e),23,white)
  }else{
   const r=w.addStack();r.centerAlignContent()
   const big=tall&&others.length<5
   picture(r,e,medium?62:big?94:others.length?69:98);r.addSpacer(medium?11:15)
   const col=r.addStack();col.layoutVertically()
   txt(col,name(e),medium?20:big?28:23,white);col.addSpacer(3)
   txt(col,details(e),medium?13:15,blush,false)
   if(medium){r.addSpacer();txt(r,count(e),e.days>1?22:26,white)}
   else{
    w.addSpacer()
    let status=w.addStack();status.centerAlignContent()
    txt(status,count(e),big?44:34,white);status.addSpacer()
    if(core.detail(e)!==e.cat)txt(status,e.cat,14,blush)
    if(others.length){
     w.addSpacer()
     txt(w,'OTRAS FECHAS',10,blush)
     for(const x of others){
      w.addSpacer()
      line(x,big?17:14,big?44:29,true)
     }
    }
   }
   if(medium||!others.length)w.addSpacer()
  }
  return w
 }
 const calendar=view==='calendar'
 const shown=a.slice(0,calendar?(tall?4:2):small?2:medium?3:tall?8:6)
 if(calendar){
  const y=today.getFullYear(),m=today.getMonth(),start=(new Date(y,m,1).getDay()+6)%7,last=new Date(y,m+1,0).getDate()
  const month=today.toLocaleDateString('es-ES',{month:'long',year:'numeric'})
  const weeks=Math.ceil((last+start)/7),height=tall?33:weeks===6?24:28
  header(month[0].toUpperCase()+month.slice(1),17,rose);w.addSpacer(4)
  const byDay={}
  for(const x of db.events){
   if(x.m!==m+1||(x.repeat?x.y&&x.y>y:x.y!==y))continue
   const d=core.date(x,y).getDate()
   if(!byDay[d])byDay[d]=[]
   byDay[d].push(x)
  }
  if(size==='xl')monthGrid(w,db.theme,start,last,byDay,today.getDate(),tall)
  else for(let i=-1;i<weeks;i++){
   const r=w.addStack()
   for(let j=0;j<7;j++){
    if(j)r.addSpacer()
    const cell=r.addStack();cell.layoutVertically();cell.size=new Size(29,i<0?17:height);cell.cornerRadius=9
    const d=i*7+j-start+1
    if(i<0){center(cell,'LMXJVSD'[j],11,sub);continue}
    if(d<1||d>last)continue
    const active=d===today.getDate()
    if(active)cell.backgroundColor=rose
    cell.addSpacer()
    center(cell,d,tall?15:13,active?theme('#ffffff','#301427'):ink)
    const dots=cell.addStack();dots.addSpacer();marks(dots,byDay[d]||[],active);dots.addSpacer()
    cell.addSpacer()
   }
  }
 }else{
  header('birthdayOS',small?11:13,rose)
  if(!compact&&shown.length<=(tall?7:4)){w.addSpacer();strip()}
 }
 const n=shown.length
 const font=small?12:medium?13:calendar?(tall?16:14):tall?(n<=5?18:15):n<=4?16:14
 const diameter=small?24:medium?26:calendar?(tall?37:30):tall?(n<=5?49:37):n<=4?38:31
 for(const x of shown){w.addSpacer();line(x,font,diameter)}
 if(n<2)w.addSpacer()
 return w
}
let phase='Datos locales'
async function main(){
 const db=readDB()
 if(config.runsInWidget){Script.setWidget(widget(db));return}
 if(config.runsWithSiri||config.runsInActionExtension){Script.setShortcutOutput(db.ready?await sync(db):'Abre birthdayOS en Scriptable');return}
 await panel(db,db.enabled?await sync(db):'Avisos desactivados.')
}
function normalizePhone(raw){
 const s=String(raw||'').trim().split(/[,;]|(?:ext\.?|x)\s*\d/i)[0].trim()
 let digits=s.replace(/\D/g,'')
 if(digits.startsWith('00'))return '+'+digits.slice(2)
 if(s.startsWith('+'))return '+'+digits
 if(/^[6789]\d{8}$/.test(digits))return '+34'+digits
 return digits
}
function phoneList(c){
 try{
  const nums=(c.phoneNumbers||[]).map(x=>{
   const n=normalizePhone(x.value)
   let label=String(x.localizedLabel||x.label||'').replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ ]/g,'').trim()
   let rank=/whatsapp/i.test(label)?3:/mobile|iphone|móvil|movil|celular/i.test(label+' '+x.label)?2:/^\+34[67]/.test(n)?1:0
   return {n,label,rank}
  }).filter(x=>/^\+?[1-9]\d{5,14}$/.test(x.n)).sort((a,b)=>b.rank-a.rank)
  return nums.filter((x,i)=>nums.findIndex(y=>y.n===x.n)===i)
 }catch{return []}
}
function thumbnail(c){
 try{
  const img=c.image
  if(!img)return ''
  const w=img.size.width,h=img.size.height
  if(!(w>0&&h>0))return ''
  const ctx=new DrawContext(),n=144,scale=n/Math.min(w,h)
  ctx.size=new Size(n,n);ctx.respectScreenScale=false;ctx.opaque=true
  ctx.drawImageInRect(img,new Rect((n-w*scale)/2,(n-h*scale)/2,w*scale,h*scale))
  const src=Data.fromJPEG(ctx.getImage()).toBase64String().replace(/\s/g,'')
  return src&&src.length<99970?'data:image/jpeg;base64,'+src:''
 }catch{return ''}
}
async function panel(db,status){
 const sources=new Map()
 phase='Carga de la interfaz'
 let web=new WebView()
 await web.loadHTML(page(db,false,status))
 phase='Inicio del panel'
 const result=await web.evaluateJavaScript("window.birthdayReady ? 'OK' : (window.birthdayError || 'El panel no se inicializó')",false)
 if(result!=='OK')throw new Error(String(result))
 phase='Conexión con el panel'
 async function handle({action,data}){
  if(action==='save'){persist(data);db=data;sources.clear();return await sync(db)}
  if(action==='contacts'){
   sources.clear();let contacts=await Contact.all(await ContactsContainer.all()),out=[]
   for(let c of contacts){
    let d=c.birthday,name=[c.givenName,c.familyName].filter(Boolean).join(' ').trim()
    if(!name||!d||isNaN(+d))continue
    let y=d.getFullYear()
    let e={...blank(name),d:d.getDate(),m:d.getMonth()+1,y:y>=1000&&y<=new Date().getFullYear()?y:null}
    e.cid=String(c.identifier||'')
    if(out.some(x=>e.cid?x.cid===e.cid:x.name===name&&x.d===e.d&&x.m===e.m))continue
    e.numbers=phoneList(c)
    sources.set(e.id,c);out.push(e)
   }
   return out.sort((x,y)=>x.name.localeCompare(y.name))
  }
  if(action==='pictures')return data.map(id=>thumbnail(sources.get(id)))
  if(action==='backup'){await DocumentPicker.exportString(JSON.stringify(db),'birthdayOS.json');return true}
  if(action==='tel'||action==='wa'){
   const digits=normalizePhone(data).replace(/^\+/,'')
   if(!/^[1-9]\d{5,14}$/.test(digits))throw Error('Revisa el teléfono y su prefijo internacional.')
   Safari.open((action==='wa'?'https://wa.me/':'tel:+')+digits);return true
  }
  throw Error('Acción no disponible. Revisa el número con prefijo internacional.')
 }
 let closed=false
 let visible=web.present(true).then(()=>{closed=true})
 async function listen(){
  await new Promise(resolve=>Timer.schedule(650,false,()=>resolve()))
  while(!closed){
   let raw=await web.evaluateJavaScript('window.take(function(msg){completion(msg)});void 0',true)
   if(!raw||closed)return
   let reply
   try{reply={value:await handle(JSON.parse(raw))}}catch(err){reply={error:String(err)}}
   if(!closed)await web.evaluateJavaScript('window.receive('+JSON.stringify(reply)+');void 0',false)
  }
 }
 await Promise.race([visible,listen().catch(async err=>{
  if(closed)return
  const msg='Error de conexión · '+String(err)
  await web.evaluateJavaScript("document.body.classList.remove('busy');document.getElementById('toast').textContent="+JSON.stringify(msg)+";void 0",false)
  await visible
 })])
}
try{
 await main()
}catch(err){
 if(config.runsInWidget)throw err
 const alert=new Alert()
 alert.title='birthdayOS · 0.1.13'
 alert.message=phase+' · '+String(err).slice(0,350)
 alert.addAction('Cerrar')
 await alert.presentAlert()
}
Script.complete()
