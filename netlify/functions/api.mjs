import crypto from "node:crypto";
import { Redis } from "@upstash/redis";
import { createClient } from "redis";

function hx(a){return Array.prototype.map.call(a,function(x){return("0"+x.toString(16)).slice(-2)}).join("")}
function ux(h){var a=new Uint8Array(h.length/2),i;for(i=0;i<a.length;i++)a[i]=parseInt(h.substr(i*2,2),16);return a}
function norm(u){return String(u||"").trim().toLowerCase()}
function strn(v,n){return String(v||"").trim().slice(0,n)}
function cleanLearn(a){if(!Array.isArray(a)||!a.length)return null;var tb=["dash","tx","bal","cf","bud","inv","plan","lend","wish","task","fc","calc","learn","set"],ids={};
 function sid(v,f){v=strn(v,40).replace(/[^\w-]/g,"")||f;while(ids[v])v+="_";ids[v]=1;return v}
 var out=a.slice(0,20).map(function(c,ci){c=c||{};var cid=sid(c.id,"c"+ci);
  return{id:cid,cat:c.cat=="app"?"app":"money",t:strn(c.t,80)||"Untitled course",d:strn(c.d,300),lv:strn(c.lv,20),ls:(Array.isArray(c.ls)?c.ls:[]).slice(0,40).map(function(l,li){l=l||{};var lid=sid(l.id,cid+"l"+li);
   return{id:lid,t:strn(l.t,100)||"Untitled lesson",m:Math.min(120,Math.max(1,Math.round(Number(l.m))||5)),b:strn(l.b,8000),k:strn(l.k,400),go:tb.indexOf(l.go)>=0?l.go:"",q:(Array.isArray(l.q)?l.q:[]).slice(0,6).map(function(q){q=q||{};var o=(Array.isArray(q.o)?q.o:[]).slice(0,5).map(function(x){return strn(x,150)}),k=Math.round(Number(q.a));return o.length>=2&&o.every(Boolean)&&k>=0&&k<o.length&&strn(q.q,300)?{q:strn(q.q,300),o:o,a:k}:null}).filter(Boolean)}})}});
 if(JSON.stringify(out).length>180000)throw Object.assign(new Error("The learning content is too large to save. Please shorten some lessons."),{code:413});return out}
function cleanTax(t){if(!t||!Array.isArray(t.bands)||t.bands.length!=7)return null;function nm(v,a,z,d){v=Number(v);return v>=a&&v<=z?v:d}
 return{asOf:strn(t.asOf,300),bands:t.bands.map(function(b,i){b=b||[];return[i==6?null:nm(b[0],0,1e9,0),nm(b[1],0,100,0)]}),ssnit:nm(t.ssnit,0,100,5.5),provCap:nm(t.provCap,0,100,16.5),bonusRate:nm(t.bonusRate,0,100,5),bonusCap:nm(t.bonusCap,0,100,15),bonusNon:nm(t.bonusNon,0,100,20),casual:nm(t.casual,0,100,5),nonres:nm(t.nonres,0,100,25),cgtFlat:nm(t.cgtFlat,0,100,25),stamp:nm(t.stamp,0,100,1),vat:nm(t.vat,0,100,20),
  wht:(Array.isArray(t.wht)?t.wht:[]).slice(0,20).map(function(w){w=w||[];return[strn(w[0],80)||"Payment",nm(w[1],0,100,0),w[2]?1:0]})}}
function cleanCfg(b){function lst(x,n,m){return(Array.isArray(x)?x:[]).map(function(t){return strn(t,n).replace(/[\\'"<>]/g,"")}).filter(Boolean).slice(0,m)}
 function cl(v,a,z,d){v=Math.round(Number(v));return v>=a&&v<=z?v:d}
 return{note:strn(b.note,600),tip:strn(b.tip,1000),learn:cleanLearn(b.learn),cur:strn(b.cur,5),closed:!!b.closed,cats:lst(b.cats,24,12),icats:lst(b.icats,24,8),name:strn(b.name,30),tag:strn(b.tag,50),logo:strn(b.logo,4),accent:/^#[0-9a-f]{6}$/i.test(b.accent)?b.accent:"",font:["modern","classic","mono"].indexOf(b.font)>=0?b.font:"modern",motion:b.motion!==false,hide:(Array.isArray(b.hide)?b.hide:[]).filter(function(x){return["tx","bal","cf","bud","inv","plan","lend","wish","task","fc","calc","learn","set"].indexOf(x)>=0}),logoImg:/^data:image\/(png|jpeg|webp|gif|svg\+xml);base64,[A-Za-z0-9+\/=]+$/.test(b.logoImg||"")&&b.logoImg.length<250000?b.logoImg:"",tax:cleanTax(b.tax),gseUrl:/^https:\/\/[^\s"'<>]+$/.test(b.gseUrl||"")?strn(b.gseUrl,300):"",approval:!!b.approval,maint:!!b.maint,maintMsg:strn(b.maintMsg,160),welcome:strn(b.welcome,200),support:strn(b.support,120),minPw:cl(b.minPw,8,16,8),sessHours:cl(b.sessHours,1,72,12),rememberDays:cl(b.rememberDays,1,90,30)}}
var SQ=["What was the name of your first school?","What is your mother's first name?","In which town or city were you born?","What was the name of your first pet?","What was your childhood nickname?","What is the name of your favourite teacher?"];
function normAns(a){return String(a||"").toLowerCase().replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim()}
async function engine(env,p,m,b,TOKEN){
 m=m||"GET";b=b||{};
 var db=await env.getDb();if(!db||!Array.isArray(db.users))db={users:[],cfg:{},sv:0,audit:[]};
 var CF=db.cfg||{},users=db.users,now=Date.now(),mp=CF.minPw||8,DEF={cur:"GH₵",tx:[],bud:{},inv:[]};
 function E(x,c){throw Object.assign(new Error(x),{code:c||400})}
 function byN(u){return users.filter(function(x){return x.u==u})[0]}
 function byI(i){return users.filter(function(x){return x.id==i})[0]}
 function isOwner(u){return!!u&&(!!u.owner||(!!users[0]&&users[0].id==u.id&&!users.some(function(x){return x.owner})))}
 function pubU(u){return{id:u.id,n:u.n,u:u.u,role:u.role,owner:isOwner(u),created:u.created,last:u.last,blocked:!!u.blocked,pending:!!u.pending,pic:u.pic||"",mc:!!u.mc,sq:!!u.sq}}
 async function DD(id){return(await env.getData(id))||Object.assign({},DEF)}
 function tok(u,rem){return env.seal(u.id+"."+(db.sv||0)+"."+(now+(rem?(CF.rememberDays||30)*864e5:(CF.sessHours||12)*36e5)))}
 function lim(k){var r=db.lim&&db.lim[k];return!!r&&r.c>=5&&now-r.t<9e5}
 async function save(){await env.setDb(db)}
 function ulog(u,a){u.log=u.log||[];u.log.unshift({t:now,act:a});u.log=u.log.slice(0,60)}
 async function fail(k){db.lim=db.lim||{};var r=db.lim[k]||{c:0,t:0};db.lim[k]={c:now-r.t>9e5?1:r.c+1,t:now};await save()}
 async function mkh(pw){var s=hx(env.rnd(16));return{s:s,h:await env.hash(pw,s)}}
 async function chk(pw,o){return!!o&&(await env.hash(pw,o.s,o.h))==o.h}
 var maintMsg=CF.maintMsg||"The site is under maintenance. Please try again later.";
 if(p=="config"&&m=="GET")return{cfg:CF,hasUsers:users.length>0,server:!!env.server,sqs:SQ};
 if(p=="register"&&m=="POST"){
  if(CF.maint)E(maintMsg,503);
  var n=strn(b.n,40),u=norm(b.u),qi=Math.round(Number(b.sq)),an=normAns(b.sa);
  if(CF.closed&&users.length)E("Registration is closed. Please contact the admin.",403);
  if(!n)E("Please enter your full name.");
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(u)&&!/^[a-z0-9._-]{3,30}$/.test(u))E("Enter a valid email, or a username of 3 to 30 letters and numbers.");
  if(typeof b.p!="string"||b.p.length<mp)E("Use at least "+mp+" characters for your password.");
  if(!(qi>=0&&qi<SQ.length))E("Choose a security question.");
  if(an.length<2)E("Enter an answer to your security question.");
  if(byN(u))E("That email or username is already registered.",409);
  var id=hx(env.rnd(12)),first=!users.length,pend=!!CF.approval&&!first,pw=await mkh(b.p),sqh=await mkh(an);
  var us={id:id,n:n,u:u,role:first?"admin":"member",owner:first,created:now,last:now,blocked:pend,pending:pend,pw:pw,sq:{i:qi,h:sqh}},dt=Object.assign({},DEF,{cur:strn(b.cur||CF.cur||"GH₵",5)});
  ulog(us,first?"Account created (super admin)":"Account created");users.push(us);await env.setData(id,dt);await save();
  if(pend)return{pending:true};
  return{token:tok(us,false),user:pubU(us),data:dt}}
 if(p=="login"&&m=="POST"){
  var lu=norm(b.u),k="lim:"+lu;if(lim(k))E("Too many attempts. Please wait 15 minutes.",429);
  var ul=byN(lu);
  if(!ul||!(await chk(String(b.p||""),ul.pw))){if(ul)ulog(ul,"Failed sign-in attempt");await fail(k);E("Incorrect email, username or password.",401)}
  if(ul.pending)E("Your account is waiting for admin approval.",403);
  if(ul.blocked)E("This account has been disabled by the admin.",403);
  if(CF.maint&&ul.role!="admin")E(maintMsg,503);
  if(db.lim)delete db.lim[k];ul.last=now;ulog(ul,b.remember?"Signed in (kept signed in)":"Signed in");await save();
  return{token:tok(ul,!!b.remember),user:pubU(ul),data:await DD(ul.id)}}
 if(p=="reset-q"&&m=="POST"){var qu=norm(b.u),qx=byN(qu);
  if(qx&&qx.sq)return{q:SQ[qx.sq.i]};if(qx)return{q:null};
  var hh=0,ii;for(ii=0;ii<qu.length;ii++)hh=(hh*31+qu.charCodeAt(ii))>>>0;return{q:SQ[hh%SQ.length]}}
 if(p=="reset"&&m=="POST"){
  var ru=norm(b.u),rk="lim:"+ru;if(lim(rk))E("Too many attempts. Please wait 15 minutes.",429);
  if(typeof b.p!="string"||b.p.length<mp)E("Use at least "+mp+" characters for the new password.");
  var rx=byN(ru);
  if(!rx||!rx.sq||!(await chk(normAns(b.a),rx.sq.h))){await fail(rk);E("The email, username or answer is not correct.",401)}
  ulog(rx,"Password reset with security question");rx.pw=await mkh(b.p);rx.mc=false;if(db.rr)delete db.rr[ru];if(db.lim)delete db.lim[rk];await save();return{ok:true}}
 if(p=="reset-request"&&m=="POST"){var qn=norm(b.u),qr=byN(qn);
  if(qr&&!qr.pending){db.rr=db.rr||{};db.rr[qn]=now;ulog(qr,"Asked the admin for password help");var ks=Object.keys(db.rr);if(ks.length>100)delete db.rr[ks[0]];await save()}return{ok:true}}
 var raw=env.unseal(String(TOKEN||"")),tk=raw?raw.split("."):[],me=tk.length==3&&byI(tk[0]);
 if(!me||me.blocked||+tk[1]!==(db.sv||0)||!(+tk[2]>now))E("Your session has expired. Please sign in again.",401);
 if(CF.maint&&me.role!="admin")E(maintMsg,503);
 function audit(a,to){db.audit=db.audit||[];db.audit.unshift({t:now,by:me.n,act:a,to:to||""});db.audit=db.audit.slice(0,100)}
 if(p=="me"&&m=="GET")return{user:pubU(me),data:await DD(me.id)};
 if(p=="data"&&m=="PUT"){if(JSON.stringify(b).length>900000)E("Your data is too large to save.",413);b._act=now;await env.setData(me.id,b);return{ok:true}}
 if(p=="profile"&&m=="POST"){if(b.n!==undefined){var pn=strn(b.n,40);if(!pn)E("Please enter a name.");me.n=pn}if(b.pic!==undefined)me.pic=/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+$/.test(b.pic||"")&&b.pic.length<80000?b.pic:"";ulog(me,"Profile updated");await save();return{ok:true}}
 if(p=="password"&&m=="POST"){
  if(!(await chk(String(b.cur||""),me.pw)))E("Your current password is incorrect.",401);
  if(typeof b.p!="string"||b.p.length<mp)E("Use at least "+mp+" characters.");
  me.pw=await mkh(b.p);me.mc=false;ulog(me,"Password changed");await save();return{ok:true}}
 if(p=="security"&&m=="POST"){
  if(!(await chk(String(b.cur||""),me.pw)))E("Your current password is incorrect.",401);
  var sqi=Math.round(Number(b.sq)),san=normAns(b.sa);
  if(!(sqi>=0&&sqi<SQ.length))E("Choose a security question.");
  if(san.length<2)E("Enter an answer to your security question.");
  me.sq={i:sqi,h:await mkh(san)};ulog(me,"Security question changed");await save();return{ok:true}}
 if(p=="account"&&m=="DELETE"){
  if(isOwner(me)&&users.length>1)E("The super admin account cannot be deleted while other accounts exist.");
  if(me.role=="admin"&&users.length>1&&!users.some(function(x){return x.role=="admin"&&x.id!=me.id}))E("Make another person an admin before deleting this account.");
  db.gone=db.gone||[];db.gone.unshift({t:now,n:me.n,u:me.u,reason:strn(b.reason,400),days:Math.round((now-me.created)/864e5)});db.gone=db.gone.slice(0,100);db.users=users.filter(function(x){return x.id!=me.id});await env.delData(me.id);await save();return{ok:true}}
 if(p.indexOf("admin/")==0){
  if(me.role!="admin")E("Admins only.",403);
  if(p=="admin/users"&&m=="GET")return{users:users.slice().sort(function(a,c){return a.created-c.created}).map(pubU)};
  if(p=="admin/deleted"&&m=="GET")return{gone:db.gone||[]};
  if(p=="admin/detail"&&m=="POST"){var dt=byI(String(b.id||""));if(!dt)E("Account not found.",404);var d2=await DD(dt.id),cn=function(k){return(d2[k]||[]).length};
   return{user:pubU(dt),log:dt.log||[],audit:(db.audit||[]).filter(function(a){return a.to==dt.n}).slice(0,30),stats:{tx:cn("tx"),budgets:Object.keys(d2.bud||{}).length,goals:cn("goals"),bills:cn("bills"),debts:cn("debts"),inv:cn("inv"),trades:cn("stocks"),loans:cn("loans"),wish:cn("wish"),tasks:cn("tasks"),lessons:Object.keys((d2.learn&&d2.learn.done)||{}).length,lastTx:(d2.tx||[]).reduce(function(a,x){return x.d>a?x.d:a},""),lastActive:d2._act||0}}}
  if(p=="admin/requests"&&m=="GET"){var rr=db.rr||{};return{reqs:Object.keys(rr).map(function(k2){var x=byN(k2);return x?{id:x.id,n:x.n,u:x.u,t:rr[k2]}:null}).filter(Boolean)}}
  if(p=="admin/config"&&m=="PUT"){var cf=cleanCfg(b);db.cfg=cf;audit("Updated site settings");await save();return{cfg:cf}}
  if(p=="admin/stats"&&m=="GET"){var rec={tx:0,loans:0,wish:0,tasks:0},xi,dd;for(xi=0;xi<users.length;xi++){dd=await DD(users[xi].id);rec.tx+=(dd.tx||[]).length;rec.loans+=(dd.loans||[]).length;rec.wish+=(dd.wish||[]).length;rec.tasks+=(dd.tasks||[]).length}
   return{users:users.length,admins:users.filter(function(x){return x.role=="admin"}).length,disabled:users.filter(function(x){return x.blocked&&!x.pending}).length,pending:users.filter(function(x){return x.pending}).length,active30:users.filter(function(x){return now-x.last<2592e6}).length,new7:users.filter(function(x){return now-x.created<6048e5}).length,resets:Object.keys(db.rr||{}).length,rec:rec}}
  if(p=="admin/audit"&&m=="GET")return{log:(db.audit||[]).slice(0,60)};
  if(p=="admin/signout-all"&&m=="POST"){db.sv=(db.sv||0)+1;audit("Signed out all users");await save();return{token:tok(me,false)}}
  if(p=="admin/user"&&m=="POST"){
   var t=byI(String(b.id||""));if(!t||t.id==me.id)E("That action is not allowed.");
   if(isOwner(t))E("The super admin account cannot be changed.",403);
   if(t.role=="admin"&&!isOwner(me))E("Only the super admin can change another admin.",403);
   if(b.action=="role"){t.role=t.role=="admin"?"member":"admin";audit("Changed role to "+t.role,t.n);ulog(t,"Role changed to "+t.role+" by "+me.n)}
   else if(b.action=="dis"){t.blocked=!t.blocked;audit(t.blocked?"Disabled account":"Enabled account",t.n);ulog(t,(t.blocked?"Disabled":"Enabled")+" by "+me.n)}
   else if(b.action=="approve"){t.blocked=false;t.pending=false;audit("Approved account",t.n);ulog(t,"Approved by "+me.n)}
   else if(b.action=="rp"){if(typeof b.p!="string"||b.p.length<mp)E("Use at least "+mp+" characters.");t.pw=await mkh(b.p);t.mc=true;if(db.rr)delete db.rr[t.u];audit("Set a temporary password",t.n);ulog(t,"Temporary password set by "+me.n)}
   else if(b.action=="dismiss"){if(db.rr)delete db.rr[t.u]}
   else if(b.action=="del"){db.users=users.filter(function(x){return x.id!=t.id});await env.delData(t.id);audit("Deleted account",t.n)}
   else E("Unknown action.");
   await save();return{ok:true}}}
 E("Not found.",404)}

/* ---------- storage: Upstash REST or any Redis URL ---------- */
const REST_URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const REST_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const TCP = process.env.REDIS_URL || (Object.entries(process.env).find(([k, v]) => /REDIS_URL$/.test(k) && v) || [])[1];
let rc = null;
async function conn() { if (!rc) { rc = createClient({ url: TCP }); rc.on("error", () => {}); } if (!rc.isOpen) await rc.connect(); return rc; }
const kvRedis = REST_URL && REST_TOKEN ? (() => {
  const r = new Redis({ url: REST_URL, token: REST_TOKEN, automaticDeserialization: false });
  return { get: (k) => r.get(k), set: (k, v) => r.set(k, v), del: (k) => r.del(k), setnx: async (k, v, ms) => (await r.set(k, v, ms ? { nx: true, px: ms } : { nx: true })) === "OK" };
})() : TCP ? {
  get: async (k) => (await conn()).get(k), set: async (k, v) => (await conn()).set(k, v), del: async (k) => (await conn()).del(k),
  setnx: async (k, v, ms) => (await (await conn()).set(k, v, ms ? { NX: true, PX: ms } : { NX: true })) === "OK",
} : null;

/* ---------- storage: Supabase (Postgres via its REST API) ---------- */
const SB_URL = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const SB_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_KEY || "";
const sbq = async (method, query, body, prefer) => {
  const headers = { apikey: SB_KEY, "content-type": "application/json" };
  if (/^eyJ/.test(SB_KEY)) headers.authorization = "Bearer " + SB_KEY;
  if (prefer) headers.prefer = prefer;
  const r = await fetch(SB_URL + "/rest/v1/wt_kv" + query, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text();
  if (!r.ok) throw new Error("wt_kv storage error " + r.status + ": " + t.slice(0, 200));
  return t ? JSON.parse(t) : null;
};
const sbKey = (k) => "?key=eq." + encodeURIComponent(k);
const kvSb = SB_URL && SB_KEY ? {
  get: async (k) => { const a = await sbq("GET", sbKey(k) + "&select=value"); return a && a[0] ? a[0].value : null; },
  set: async (k, v) => { await sbq("POST", "?on_conflict=key", { key: k, value: v, exp: null }, "resolution=merge-duplicates"); },
  del: async (k) => { await sbq("DELETE", sbKey(k)); },
  setnx: async (k, v, ms) => {
    if (ms) await sbq("DELETE", sbKey(k) + "&exp=lt." + Date.now());
    const a = await sbq("POST", "?on_conflict=key", { key: k, value: v, exp: ms ? Date.now() + ms : null }, "resolution=ignore-duplicates,return=representation");
    return Array.isArray(a) && a.length > 0;
  },
} : null;
const kv = process.env.WT_STORAGE === "redis" ? kvRedis : process.env.WT_STORAGE === "supabase" ? kvSb : (kvSb || kvRedis);

const hash = (pw, saltHex) => new Promise((res, rej) => crypto.pbkdf2(String(pw), Buffer.from(saltHex, "hex"), 150000, 32, "sha256", (e, k) => (e ? rej(e) : res(k.toString("hex")))));
let SECRET = process.env.JWT_SECRET || "";
async function secret() {
  if (SECRET) return SECRET;
  let s = await kv.get("wt:secret");
  if (!s) { await kv.setnx("wt:secret", crypto.randomBytes(32).toString("hex")); s = await kv.get("wt:secret"); }
  return (SECRET = s);
}
const sig = (x) => crypto.createHmac("sha256", SECRET).update(x).digest("base64url");
const seal = (x) => x + "." + sig(x);
const unseal = (t) => { const i = t.lastIndexOf("."); if (i < 0) return null; const x = t.slice(0, i), g = t.slice(i + 1), e = sig(x); if (g.length !== e.length || !crypto.timingSafeEqual(Buffer.from(g), Buffer.from(e))) return null; return x; };
const env = {
  server: true,
  getDb: async () => { const r = await kv.get("wt:db"); return r ? JSON.parse(r) : null; },
  setDb: async (d) => { await kv.set("wt:db", JSON.stringify(d)); },
  getData: async (id) => { const r = await kv.get("wt:d:" + id); return r ? JSON.parse(r) : null; },
  setData: async (id, v) => { await kv.set("wt:d:" + id, JSON.stringify(v)); },
  delData: async (id) => { await kv.del("wt:d:" + id); },
  hash, rnd: (n) => new Uint8Array(crypto.randomBytes(n)), seal, unseal,
};
async function lock() {
  const id = crypto.randomBytes(8).toString("hex");
  for (let i = 0; i < 60; i++) {
    if (await kv.setnx("wt:lock", id, 10000)) return async () => { if ((await kv.get("wt:lock")) === id) await kv.del("wt:lock"); };
    await new Promise((r) => setTimeout(r, 100));
  }
  throw Object.assign(new Error("The server is busy. Please try again."), { code: 503 });
}

async function ratesRoute() {
  const raw = await kv.get("wt:rates");
  let d = raw ? JSON.parse(raw) : null;
  const now = Date.now();
  if (!d || now - d.t > 3600e3) {
    try {
      const r = await fetch("https://open.er-api.com/v6/latest/USD");
      const j = await r.json();
      if (j && j.result === "success" && j.rates && typeof j.rates.USD === "number") { d = { t: now, updated: j.time_last_update_utc || "", rates: j.rates }; await kv.set("wt:rates", JSON.stringify(d)); }
    } catch {}
  }
  if (!d) return { status: 502, body: { error: "Exchange rates are not available right now. Please try again later." } };
  return { status: 200, body: { base: "USD", rates: d.rates, updated: d.updated, fetched: d.t, stale: now - d.t > 6 * 3600e3 } };
}
async function serve(method, path, auth, bodyText) {
  // Safe operational probe: confirms server-side configuration and a real storage read
  // without returning credentials, key names, or stored financial data.
  if (path === "health" && method === "GET") {
    const selected = process.env.WT_STORAGE === "redis" ? "redis" : process.env.WT_STORAGE === "supabase" ? "supabase" : (kvSb ? "supabase" : "redis");
    const configured = !!kv;
    if (!configured) return { status: 503, body: { server: true, storageConfigured: false, storage: selected, connected: false, message: "Storage provider is not configured for this deployment." } };
    try {
      await kv.get("wt:health:probe");
      return { status: 200, body: { server: true, storageConfigured: true, storage: selected, connected: true } };
    } catch (e) {
      return { status: 503, body: { server: true, storageConfigured: true, storage: selected, connected: false, errorType: e && e.name ? e.name : "StorageError", message: "The configured storage service could not be reached or rejected the request. Verify the matching database URL and token in Netlify." } };
    }
  }
  if (!kv) return { status: 500, body: { error: "Storage is not connected. Connect Supabase or a Redis database to this project (see the README), then redeploy." } };
  let b = {};
  if (method !== "GET" && bodyText) { try { b = JSON.parse(bodyText); } catch {} }
  if (path === "rates" && method === "GET") { try { return await ratesRoute(); } catch (e) { console.error("BudgetSpring backend operation failed:", e && e.name ? e.name : "Error"); return { status: 502, body: { error: "Exchange rates are not available right now. Please try again later." } }; } }
  let unlock = null;
  try {
    await secret();
    if (method !== "GET" && !(path === "data" && method === "PUT")) unlock = await lock();
    return { status: 200, body: await engine(env, path, method, b, String(auth || "").replace(/^Bearer /, "")) };
  } catch (e) {
    if (e && typeof e.code === "number") return { status: e.code, body: { error: e.message } };
    console.error("BudgetSpring backend operation failed:", e && e.name ? e.name : "Error");
    if (/wt_kv/.test(String(e && e.message))) return { status: 500, body: { error: "The storage table is missing or not reachable. Run the one-time SQL from the README in your Supabase SQL editor, then try again." } };
    return { status: 500, body: { error: "Server error. Please try again." } };
  } finally { if (unlock) await unlock(); }
}

export default async (request) => {
  const path = new URL(request.url).pathname.replace(/^\/api\/?/, "").replace(/\/$/, "");
  const bodyText = request.method === "GET" ? "" : await request.text();
  const r = await serve(request.method, path, request.headers.get("authorization") || "", bodyText);
  return new Response(JSON.stringify(r.body), { status: r.status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
};
export const config = { path: "/api/*" };
