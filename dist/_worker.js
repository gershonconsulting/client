var ri=Object.defineProperty;var bs=e=>{throw TypeError(e)};var ii=(e,t,n)=>t in e?ri(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n;var z=(e,t,n)=>ii(e,typeof t!="symbol"?t+"":t,n),xa=(e,t,n)=>t.has(e)||bs("Cannot "+n);var L=(e,t,n)=>(xa(e,t,"read from private field"),n?n.call(e):t.get(e)),te=(e,t,n)=>t.has(e)?bs("Cannot add the same private member more than once"):t instanceof WeakSet?t.add(e):t.set(e,n),q=(e,t,n,a)=>(xa(e,t,"write to private field"),a?a.call(e,n):t.set(e,n),n),re=(e,t,n)=>(xa(e,t,"access private method"),n);var vs=(e,t,n,a)=>({set _(s){q(e,t,s,n)},get _(){return L(e,t,a)}});var xs=(e,t,n)=>(a,s)=>{let o=-1;return r(0);async function r(l){if(l<=o)throw new Error("next() called multiple times");o=l;let i,c=!1,p;if(e[l]?(p=e[l][0][0],a.req.routeIndex=l):p=l===e.length&&s||void 0,p)try{i=await p(a,()=>r(l+1))}catch(m){if(m instanceof Error&&t)a.error=m,i=await t(m,a),c=!0;else throw m}else a.finalized===!1&&n&&(i=await n(a));return i&&(a.finalized===!1||c)&&(a.res=i),a}},li=Symbol(),ci=async(e,t=Object.create(null))=>{const{all:n=!1,dot:a=!1}=t,o=(e instanceof No?e.raw.headers:e.headers).get("Content-Type");return o!=null&&o.startsWith("multipart/form-data")||o!=null&&o.startsWith("application/x-www-form-urlencoded")?di(e,{all:n,dot:a}):{}};async function di(e,t){const n=await e.formData();return n?pi(n,t):{}}function pi(e,t){const n=Object.create(null);return e.forEach((a,s)=>{t.all||s.endsWith("[]")?mi(n,s,a):n[s]=a}),t.dot&&Object.entries(n).forEach(([a,s])=>{a.includes(".")&&(ui(n,a,s),delete n[a])}),n}var mi=(e,t,n)=>{e[t]!==void 0?Array.isArray(e[t])?e[t].push(n):e[t]=[e[t],n]:t.endsWith("[]")?e[t]=[n]:e[t]=n},ui=(e,t,n)=>{let a=e;const s=t.split(".");s.forEach((o,r)=>{r===s.length-1?a[o]=n:((!a[o]||typeof a[o]!="object"||Array.isArray(a[o])||a[o]instanceof File)&&(a[o]=Object.create(null)),a=a[o])})},Io=e=>{const t=e.split("/");return t[0]===""&&t.shift(),t},gi=e=>{const{groups:t,path:n}=fi(e),a=Io(n);return hi(a,t)},fi=e=>{const t=[];return e=e.replace(/\{[^}]+\}/g,(n,a)=>{const s=`@${a}`;return t.push([s,n]),s}),{groups:t,path:e}},hi=(e,t)=>{for(let n=t.length-1;n>=0;n--){const[a]=t[n];for(let s=e.length-1;s>=0;s--)if(e[s].includes(a)){e[s]=e[s].replace(a,t[n][1]);break}}return e},zn={},yi=(e,t)=>{if(e==="*")return"*";const n=e.match(/^\:([^\{\}]+)(?:\{(.+)\})?$/);if(n){const a=`${e}#${t}`;return zn[a]||(n[2]?zn[a]=t&&t[0]!==":"&&t[0]!=="*"?[a,n[1],new RegExp(`^${n[2]}(?=/${t})`)]:[e,n[1],new RegExp(`^${n[2]}$`)]:zn[a]=[e,n[1],!0]),zn[a]}return null},Za=(e,t)=>{try{return t(e)}catch{return e.replace(/(?:%[0-9A-Fa-f]{2})+/g,n=>{try{return t(n)}catch{return n}})}},bi=e=>Za(e,decodeURI),Ao=e=>{const t=e.url,n=t.indexOf("/",t.indexOf(":")+4);let a=n;for(;a<t.length;a++){const s=t.charCodeAt(a);if(s===37){const o=t.indexOf("?",a),r=t.slice(n,o===-1?void 0:o);return bi(r.includes("%25")?r.replace(/%25/g,"%2525"):r)}else if(s===63)break}return t.slice(n,a)},vi=e=>{const t=Ao(e);return t.length>1&&t.at(-1)==="/"?t.slice(0,-1):t},ln=(e,t,...n)=>(n.length&&(t=ln(t,...n)),`${(e==null?void 0:e[0])==="/"?"":"/"}${e}${t==="/"?"":`${(e==null?void 0:e.at(-1))==="/"?"":"/"}${(t==null?void 0:t[0])==="/"?t.slice(1):t}`}`),Mo=e=>{if(e.charCodeAt(e.length-1)!==63||!e.includes(":"))return null;const t=e.split("/"),n=[];let a="";return t.forEach(s=>{if(s!==""&&!/\:/.test(s))a+="/"+s;else if(/\:/.test(s))if(/\?/.test(s)){n.length===0&&a===""?n.push("/"):n.push(a);const o=s.replace("?","");a+="/"+o,n.push(a)}else a+="/"+s}),n.filter((s,o,r)=>r.indexOf(s)===o)},wa=e=>/[%+]/.test(e)?(e.indexOf("+")!==-1&&(e=e.replace(/\+/g," ")),e.indexOf("%")!==-1?Za(e,Lo):e):e,To=(e,t,n)=>{let a;if(!n&&t&&!/[%+]/.test(t)){let r=e.indexOf("?",8);if(r===-1)return;for(e.startsWith(t,r+1)||(r=e.indexOf(`&${t}`,r+1));r!==-1;){const l=e.charCodeAt(r+t.length+1);if(l===61){const i=r+t.length+2,c=e.indexOf("&",i);return wa(e.slice(i,c===-1?void 0:c))}else if(l==38||isNaN(l))return"";r=e.indexOf(`&${t}`,r+1)}if(a=/[%+]/.test(e),!a)return}const s={};a??(a=/[%+]/.test(e));let o=e.indexOf("?",8);for(;o!==-1;){const r=e.indexOf("&",o+1);let l=e.indexOf("=",o);l>r&&r!==-1&&(l=-1);let i=e.slice(o+1,l===-1?r===-1?void 0:r:l);if(a&&(i=wa(i)),o=r,i==="")continue;let c;l===-1?c="":(c=e.slice(l+1,r===-1?void 0:r),a&&(c=wa(c))),n?(s[i]&&Array.isArray(s[i])||(s[i]=[]),s[i].push(c)):s[i]??(s[i]=c)}return t?s[t]:s},xi=To,wi=(e,t)=>To(e,t,!0),Lo=decodeURIComponent,ws=e=>Za(e,Lo),yn,ze,bt,Po,Do,Ra,It,wo,No=(wo=class{constructor(e,t="/",n=[[]]){te(this,bt);z(this,"raw");te(this,yn);te(this,ze);z(this,"routeIndex",0);z(this,"path");z(this,"bodyCache",{});te(this,It,e=>{const{bodyCache:t,raw:n}=this,a=t[e];if(a)return a;const s=Object.keys(t)[0];return s?t[s].then(o=>(s==="json"&&(o=JSON.stringify(o)),new Response(o)[e]())):t[e]=n[e]()});this.raw=e,this.path=t,q(this,ze,n),q(this,yn,{})}param(e){return e?re(this,bt,Po).call(this,e):re(this,bt,Do).call(this)}query(e){return xi(this.url,e)}queries(e){return wi(this.url,e)}header(e){if(e)return this.raw.headers.get(e)??void 0;const t={};return this.raw.headers.forEach((n,a)=>{t[a]=n}),t}async parseBody(e){var t;return(t=this.bodyCache).parsedBody??(t.parsedBody=await ci(this,e))}json(){return L(this,It).call(this,"text").then(e=>JSON.parse(e))}text(){return L(this,It).call(this,"text")}arrayBuffer(){return L(this,It).call(this,"arrayBuffer")}blob(){return L(this,It).call(this,"blob")}formData(){return L(this,It).call(this,"formData")}addValidatedData(e,t){L(this,yn)[e]=t}valid(e){return L(this,yn)[e]}get url(){return this.raw.url}get method(){return this.raw.method}get[li](){return L(this,ze)}get matchedRoutes(){return L(this,ze)[0].map(([[,e]])=>e)}get routePath(){return L(this,ze)[0].map(([[,e]])=>e)[this.routeIndex].path}},yn=new WeakMap,ze=new WeakMap,bt=new WeakSet,Po=function(e){const t=L(this,ze)[0][this.routeIndex][1][e],n=re(this,bt,Ra).call(this,t);return n&&/\%/.test(n)?ws(n):n},Do=function(){const e={},t=Object.keys(L(this,ze)[0][this.routeIndex][1]);for(const n of t){const a=re(this,bt,Ra).call(this,L(this,ze)[0][this.routeIndex][1][n]);a!==void 0&&(e[n]=/\%/.test(a)?ws(a):a)}return e},Ra=function(e){return L(this,ze)[1]?L(this,ze)[1][e]:e},It=new WeakMap,wo),ki={Stringify:1},Ro=async(e,t,n,a,s)=>{typeof e=="object"&&!(e instanceof String)&&(e instanceof Promise||(e=e.toString()),e instanceof Promise&&(e=await e));const o=e.callbacks;return o!=null&&o.length?(s?s[0]+=e:s=[e],Promise.all(o.map(l=>l({phase:t,buffer:s,context:a}))).then(l=>Promise.all(l.filter(Boolean).map(i=>Ro(i,t,!1,a,s))).then(()=>s[0]))):Promise.resolve(e)},Ei="text/plain; charset=UTF-8",ka=(e,t)=>({"Content-Type":e,...t}),Un,Bn,gt,bn,ft,_e,Fn,vn,xn,Ht,Kn,Gn,At,cn,ko,Si=(ko=class{constructor(e,t){te(this,At);te(this,Un);te(this,Bn);z(this,"env",{});te(this,gt);z(this,"finalized",!1);z(this,"error");te(this,bn);te(this,ft);te(this,_e);te(this,Fn);te(this,vn);te(this,xn);te(this,Ht);te(this,Kn);te(this,Gn);z(this,"render",(...e)=>(L(this,vn)??q(this,vn,t=>this.html(t)),L(this,vn).call(this,...e)));z(this,"setLayout",e=>q(this,Fn,e));z(this,"getLayout",()=>L(this,Fn));z(this,"setRenderer",e=>{q(this,vn,e)});z(this,"header",(e,t,n)=>{this.finalized&&q(this,_e,new Response(L(this,_e).body,L(this,_e)));const a=L(this,_e)?L(this,_e).headers:L(this,Ht)??q(this,Ht,new Headers);t===void 0?a.delete(e):n!=null&&n.append?a.append(e,t):a.set(e,t)});z(this,"status",e=>{q(this,bn,e)});z(this,"set",(e,t)=>{L(this,gt)??q(this,gt,new Map),L(this,gt).set(e,t)});z(this,"get",e=>L(this,gt)?L(this,gt).get(e):void 0);z(this,"newResponse",(...e)=>re(this,At,cn).call(this,...e));z(this,"body",(e,t,n)=>re(this,At,cn).call(this,e,t,n));z(this,"text",(e,t,n)=>!L(this,Ht)&&!L(this,bn)&&!t&&!n&&!this.finalized?new Response(e):re(this,At,cn).call(this,e,t,ka(Ei,n)));z(this,"json",(e,t,n)=>re(this,At,cn).call(this,JSON.stringify(e),t,ka("application/json",n)));z(this,"html",(e,t,n)=>{const a=s=>re(this,At,cn).call(this,s,t,ka("text/html; charset=UTF-8",n));return typeof e=="object"?Ro(e,ki.Stringify,!1,{}).then(a):a(e)});z(this,"redirect",(e,t)=>{const n=String(e);return this.header("Location",/[^\x00-\xFF]/.test(n)?encodeURI(n):n),this.newResponse(null,t??302)});z(this,"notFound",()=>(L(this,xn)??q(this,xn,()=>new Response),L(this,xn).call(this,this)));q(this,Un,e),t&&(q(this,ft,t.executionCtx),this.env=t.env,q(this,xn,t.notFoundHandler),q(this,Gn,t.path),q(this,Kn,t.matchResult))}get req(){return L(this,Bn)??q(this,Bn,new No(L(this,Un),L(this,Gn),L(this,Kn))),L(this,Bn)}get event(){if(L(this,ft)&&"respondWith"in L(this,ft))return L(this,ft);throw Error("This context has no FetchEvent")}get executionCtx(){if(L(this,ft))return L(this,ft);throw Error("This context has no ExecutionContext")}get res(){return L(this,_e)||q(this,_e,new Response(null,{headers:L(this,Ht)??q(this,Ht,new Headers)}))}set res(e){if(L(this,_e)&&e){e=new Response(e.body,e);for(const[t,n]of L(this,_e).headers.entries())if(t!=="content-type")if(t==="set-cookie"){const a=L(this,_e).headers.getSetCookie();e.headers.delete("set-cookie");for(const s of a)e.headers.append("set-cookie",s)}else e.headers.set(t,n)}q(this,_e,e),this.finalized=!0}get var(){return L(this,gt)?Object.fromEntries(L(this,gt)):{}}},Un=new WeakMap,Bn=new WeakMap,gt=new WeakMap,bn=new WeakMap,ft=new WeakMap,_e=new WeakMap,Fn=new WeakMap,vn=new WeakMap,xn=new WeakMap,Ht=new WeakMap,Kn=new WeakMap,Gn=new WeakMap,At=new WeakSet,cn=function(e,t,n){const a=L(this,_e)?new Headers(L(this,_e).headers):L(this,Ht)??new Headers;if(typeof t=="object"&&"headers"in t){const o=t.headers instanceof Headers?t.headers:new Headers(t.headers);for(const[r,l]of o)r.toLowerCase()==="set-cookie"?a.append(r,l):a.set(r,l)}if(n)for(const[o,r]of Object.entries(n))if(typeof r=="string")a.set(o,r);else{a.delete(o);for(const l of r)a.append(o,l)}const s=typeof t=="number"?t:(t==null?void 0:t.status)??L(this,bn);return new Response(e,{status:s,headers:a})},ko),Ce="ALL",$i="all",Ci=["get","post","put","delete","options","patch"],Oo="Can not add a route since the matcher is already built.",jo=class extends Error{},Ii="__COMPOSED_HANDLER",Ai=e=>e.text("404 Not Found",404),ks=(e,t)=>{if("getResponse"in e){const n=e.getResponse();return t.newResponse(n.body,n)}return console.error(e),t.text("Internal Server Error",500)},Xe,Ie,_o,Qe,Ut,aa,sa,wn,Mi=(wn=class{constructor(t={}){te(this,Ie);z(this,"get");z(this,"post");z(this,"put");z(this,"delete");z(this,"options");z(this,"patch");z(this,"all");z(this,"on");z(this,"use");z(this,"router");z(this,"getPath");z(this,"_basePath","/");te(this,Xe,"/");z(this,"routes",[]);te(this,Qe,Ai);z(this,"errorHandler",ks);z(this,"onError",t=>(this.errorHandler=t,this));z(this,"notFound",t=>(q(this,Qe,t),this));z(this,"fetch",(t,...n)=>re(this,Ie,sa).call(this,t,n[1],n[0],t.method));z(this,"request",(t,n,a,s)=>t instanceof Request?this.fetch(n?new Request(t,n):t,a,s):(t=t.toString(),this.fetch(new Request(/^https?:\/\//.test(t)?t:`http://localhost${ln("/",t)}`,n),a,s)));z(this,"fire",()=>{addEventListener("fetch",t=>{t.respondWith(re(this,Ie,sa).call(this,t.request,t,void 0,t.request.method))})});[...Ci,$i].forEach(o=>{this[o]=(r,...l)=>(typeof r=="string"?q(this,Xe,r):re(this,Ie,Ut).call(this,o,L(this,Xe),r),l.forEach(i=>{re(this,Ie,Ut).call(this,o,L(this,Xe),i)}),this)}),this.on=(o,r,...l)=>{for(const i of[r].flat()){q(this,Xe,i);for(const c of[o].flat())l.map(p=>{re(this,Ie,Ut).call(this,c.toUpperCase(),L(this,Xe),p)})}return this},this.use=(o,...r)=>(typeof o=="string"?q(this,Xe,o):(q(this,Xe,"*"),r.unshift(o)),r.forEach(l=>{re(this,Ie,Ut).call(this,Ce,L(this,Xe),l)}),this);const{strict:a,...s}=t;Object.assign(this,s),this.getPath=a??!0?t.getPath??Ao:vi}route(t,n){const a=this.basePath(t);return n.routes.map(s=>{var r;let o;n.errorHandler===ks?o=s.handler:(o=async(l,i)=>(await xs([],n.errorHandler)(l,()=>s.handler(l,i))).res,o[Ii]=s.handler),re(r=a,Ie,Ut).call(r,s.method,s.path,o)}),this}basePath(t){const n=re(this,Ie,_o).call(this);return n._basePath=ln(this._basePath,t),n}mount(t,n,a){let s,o;a&&(typeof a=="function"?o=a:(o=a.optionHandler,a.replaceRequest===!1?s=i=>i:s=a.replaceRequest));const r=o?i=>{const c=o(i);return Array.isArray(c)?c:[c]}:i=>{let c;try{c=i.executionCtx}catch{}return[i.env,c]};s||(s=(()=>{const i=ln(this._basePath,t),c=i==="/"?0:i.length;return p=>{const m=new URL(p.url);return m.pathname=m.pathname.slice(c)||"/",new Request(m,p)}})());const l=async(i,c)=>{const p=await n(s(i.req.raw),...r(i));if(p)return p;await c()};return re(this,Ie,Ut).call(this,Ce,ln(t,"*"),l),this}},Xe=new WeakMap,Ie=new WeakSet,_o=function(){const t=new wn({router:this.router,getPath:this.getPath});return t.errorHandler=this.errorHandler,q(t,Qe,L(this,Qe)),t.routes=this.routes,t},Qe=new WeakMap,Ut=function(t,n,a){t=t.toUpperCase(),n=ln(this._basePath,n);const s={basePath:this._basePath,path:n,method:t,handler:a};this.router.add(t,n,[a,s]),this.routes.push(s)},aa=function(t,n){if(t instanceof Error)return this.errorHandler(t,n);throw t},sa=function(t,n,a,s){if(s==="HEAD")return(async()=>new Response(null,await re(this,Ie,sa).call(this,t,n,a,"GET")))();const o=this.getPath(t,{env:a}),r=this.router.match(s,o),l=new Si(t,{path:o,matchResult:r,env:a,executionCtx:n,notFoundHandler:L(this,Qe)});if(r[0].length===1){let c;try{c=r[0][0][0][0](l,async()=>{l.res=await L(this,Qe).call(this,l)})}catch(p){return re(this,Ie,aa).call(this,p,l)}return c instanceof Promise?c.then(p=>p||(l.finalized?l.res:L(this,Qe).call(this,l))).catch(p=>re(this,Ie,aa).call(this,p,l)):c??L(this,Qe).call(this,l)}const i=xs(r[0],this.errorHandler,L(this,Qe));return(async()=>{try{const c=await i(l);if(!c.finalized)throw new Error("Context is not finalized. Did you forget to return a Response object or `await next()`?");return c.res}catch(c){return re(this,Ie,aa).call(this,c,l)}})()},wn),Uo=[];function Ti(e,t){const n=this.buildAllMatchers(),a=((s,o)=>{const r=n[s]||n[Ce],l=r[2][o];if(l)return l;const i=o.match(r[0]);if(!i)return[[],Uo];const c=i.indexOf("",1);return[r[1][c],i]});return this.match=a,a(e,t)}var ua="[^/]+",Nn=".*",Pn="(?:|/.*)",dn=Symbol(),Li=new Set(".\\+*[^]$()");function Ni(e,t){return e.length===1?t.length===1?e<t?-1:1:-1:t.length===1||e===Nn||e===Pn?1:t===Nn||t===Pn?-1:e===ua?1:t===ua?-1:e.length===t.length?e<t?-1:1:t.length-e.length}var Wt,zt,et,Zt,Pi=(Zt=class{constructor(){te(this,Wt);te(this,zt);te(this,et,Object.create(null))}insert(t,n,a,s,o){if(t.length===0){if(L(this,Wt)!==void 0)throw dn;if(o)return;q(this,Wt,n);return}const[r,...l]=t,i=r==="*"?l.length===0?["","",Nn]:["","",ua]:r==="/*"?["","",Pn]:r.match(/^\:([^\{\}]+)(?:\{(.+)\})?$/);let c;if(i){const p=i[1];let m=i[2]||ua;if(p&&i[2]&&(m===".*"||(m=m.replace(/^\((?!\?:)(?=[^)]+\)$)/,"(?:"),/\((?!\?:)/.test(m))))throw dn;if(c=L(this,et)[m],!c){if(Object.keys(L(this,et)).some(g=>g!==Nn&&g!==Pn))throw dn;if(o)return;c=L(this,et)[m]=new Zt,p!==""&&q(c,zt,s.varIndex++)}!o&&p!==""&&a.push([p,L(c,zt)])}else if(c=L(this,et)[r],!c){if(Object.keys(L(this,et)).some(p=>p.length>1&&p!==Nn&&p!==Pn))throw dn;if(o)return;c=L(this,et)[r]=new Zt}c.insert(l,n,a,s,o)}buildRegExpStr(){const n=Object.keys(L(this,et)).sort(Ni).map(a=>{const s=L(this,et)[a];return(typeof L(s,zt)=="number"?`(${a})@${L(s,zt)}`:Li.has(a)?`\\${a}`:a)+s.buildRegExpStr()});return typeof L(this,Wt)=="number"&&n.unshift(`#${L(this,Wt)}`),n.length===0?"":n.length===1?n[0]:"(?:"+n.join("|")+")"}},Wt=new WeakMap,zt=new WeakMap,et=new WeakMap,Zt),ha,Hn,Eo,Di=(Eo=class{constructor(){te(this,ha,{varIndex:0});te(this,Hn,new Pi)}insert(e,t,n){const a=[],s=[];for(let r=0;;){let l=!1;if(e=e.replace(/\{[^}]+\}/g,i=>{const c=`@\\${r}`;return s[r]=[c,i],r++,l=!0,c}),!l)break}const o=e.match(/(?::[^\/]+)|(?:\/\*$)|./g)||[];for(let r=s.length-1;r>=0;r--){const[l]=s[r];for(let i=o.length-1;i>=0;i--)if(o[i].indexOf(l)!==-1){o[i]=o[i].replace(l,s[r][1]);break}}return L(this,Hn).insert(o,t,a,L(this,ha),n),a}buildRegExp(){let e=L(this,Hn).buildRegExpStr();if(e==="")return[/^$/,[],[]];let t=0;const n=[],a=[];return e=e.replace(/#(\d+)|@(\d+)|\.\*\$/g,(s,o,r)=>o!==void 0?(n[++t]=Number(o),"$()"):(r!==void 0&&(a[Number(r)]=++t),"")),[new RegExp(`^${e}`),n,a]}},ha=new WeakMap,Hn=new WeakMap,Eo),Ri=[/^$/,[],Object.create(null)],oa=Object.create(null);function Bo(e){return oa[e]??(oa[e]=new RegExp(e==="*"?"":`^${e.replace(/\/\*$|([.\\+*[^\]$()])/g,(t,n)=>n?`\\${n}`:"(?:|/.*)")}$`))}function Oi(){oa=Object.create(null)}function ji(e){var c;const t=new Di,n=[];if(e.length===0)return Ri;const a=e.map(p=>[!/\*|\/:/.test(p[0]),...p]).sort(([p,m],[g,d])=>p?1:g?-1:m.length-d.length),s=Object.create(null);for(let p=0,m=-1,g=a.length;p<g;p++){const[d,u,h]=a[p];d?s[u]=[h.map(([y])=>[y,Object.create(null)]),Uo]:m++;let f;try{f=t.insert(u,m,d)}catch(y){throw y===dn?new jo(u):y}d||(n[m]=h.map(([y,v])=>{const x=Object.create(null);for(v-=1;v>=0;v--){const[S,w]=f[v];x[S]=w}return[y,x]}))}const[o,r,l]=t.buildRegExp();for(let p=0,m=n.length;p<m;p++)for(let g=0,d=n[p].length;g<d;g++){const u=(c=n[p][g])==null?void 0:c[1];if(!u)continue;const h=Object.keys(u);for(let f=0,y=h.length;f<y;f++)u[h[f]]=l[u[h[f]]]}const i=[];for(const p in r)i[p]=n[r[p]];return[o,i,s]}function tn(e,t){if(e){for(const n of Object.keys(e).sort((a,s)=>s.length-a.length))if(Bo(n).test(t))return[...e[n]]}}var Mt,Tt,ya,Fo,So,_i=(So=class{constructor(){te(this,ya);z(this,"name","RegExpRouter");te(this,Mt);te(this,Tt);z(this,"match",Ti);q(this,Mt,{[Ce]:Object.create(null)}),q(this,Tt,{[Ce]:Object.create(null)})}add(e,t,n){var l;const a=L(this,Mt),s=L(this,Tt);if(!a||!s)throw new Error(Oo);a[e]||[a,s].forEach(i=>{i[e]=Object.create(null),Object.keys(i[Ce]).forEach(c=>{i[e][c]=[...i[Ce][c]]})}),t==="/*"&&(t="*");const o=(t.match(/\/:/g)||[]).length;if(/\*$/.test(t)){const i=Bo(t);e===Ce?Object.keys(a).forEach(c=>{var p;(p=a[c])[t]||(p[t]=tn(a[c],t)||tn(a[Ce],t)||[])}):(l=a[e])[t]||(l[t]=tn(a[e],t)||tn(a[Ce],t)||[]),Object.keys(a).forEach(c=>{(e===Ce||e===c)&&Object.keys(a[c]).forEach(p=>{i.test(p)&&a[c][p].push([n,o])})}),Object.keys(s).forEach(c=>{(e===Ce||e===c)&&Object.keys(s[c]).forEach(p=>i.test(p)&&s[c][p].push([n,o]))});return}const r=Mo(t)||[t];for(let i=0,c=r.length;i<c;i++){const p=r[i];Object.keys(s).forEach(m=>{var g;(e===Ce||e===m)&&((g=s[m])[p]||(g[p]=[...tn(a[m],p)||tn(a[Ce],p)||[]]),s[m][p].push([n,o-c+i+1]))})}}buildAllMatchers(){const e=Object.create(null);return Object.keys(L(this,Tt)).concat(Object.keys(L(this,Mt))).forEach(t=>{e[t]||(e[t]=re(this,ya,Fo).call(this,t))}),q(this,Mt,q(this,Tt,void 0)),Oi(),e}},Mt=new WeakMap,Tt=new WeakMap,ya=new WeakSet,Fo=function(e){const t=[];let n=e===Ce;return[L(this,Mt),L(this,Tt)].forEach(a=>{const s=a[e]?Object.keys(a[e]).map(o=>[o,a[e][o]]):[];s.length!==0?(n||(n=!0),t.push(...s)):e!==Ce&&t.push(...Object.keys(a[Ce]).map(o=>[o,a[Ce][o]]))}),n?ji(t):null},So),Lt,ht,$o,Ui=($o=class{constructor(e){z(this,"name","SmartRouter");te(this,Lt,[]);te(this,ht,[]);q(this,Lt,e.routers)}add(e,t,n){if(!L(this,ht))throw new Error(Oo);L(this,ht).push([e,t,n])}match(e,t){if(!L(this,ht))throw new Error("Fatal error");const n=L(this,Lt),a=L(this,ht),s=n.length;let o=0,r;for(;o<s;o++){const l=n[o];try{for(let i=0,c=a.length;i<c;i++)l.add(...a[i]);r=l.match(e,t)}catch(i){if(i instanceof jo)continue;throw i}this.match=l.match.bind(l),q(this,Lt,[l]),q(this,ht,void 0);break}if(o===s)throw new Error("Fatal error");return this.name=`SmartRouter + ${this.activeRouter.name}`,r}get activeRouter(){if(L(this,ht)||L(this,Lt).length!==1)throw new Error("No active router has been determined yet.");return L(this,Lt)[0]}},Lt=new WeakMap,ht=new WeakMap,$o),An=Object.create(null),Nt,De,Vt,kn,Te,yt,Bt,En,Bi=(En=class{constructor(t,n,a){te(this,yt);te(this,Nt);te(this,De);te(this,Vt);te(this,kn,0);te(this,Te,An);if(q(this,De,a||Object.create(null)),q(this,Nt,[]),t&&n){const s=Object.create(null);s[t]={handler:n,possibleKeys:[],score:0},q(this,Nt,[s])}q(this,Vt,[])}insert(t,n,a){q(this,kn,++vs(this,kn)._);let s=this;const o=gi(n),r=[];for(let l=0,i=o.length;l<i;l++){const c=o[l],p=o[l+1],m=yi(c,p),g=Array.isArray(m)?m[0]:c;if(g in L(s,De)){s=L(s,De)[g],m&&r.push(m[1]);continue}L(s,De)[g]=new En,m&&(L(s,Vt).push(m),r.push(m[1])),s=L(s,De)[g]}return L(s,Nt).push({[t]:{handler:a,possibleKeys:r.filter((l,i,c)=>c.indexOf(l)===i),score:L(this,kn)}}),s}search(t,n){var i;const a=[];q(this,Te,An);let o=[this];const r=Io(n),l=[];for(let c=0,p=r.length;c<p;c++){const m=r[c],g=c===p-1,d=[];for(let u=0,h=o.length;u<h;u++){const f=o[u],y=L(f,De)[m];y&&(q(y,Te,L(f,Te)),g?(L(y,De)["*"]&&a.push(...re(this,yt,Bt).call(this,L(y,De)["*"],t,L(f,Te))),a.push(...re(this,yt,Bt).call(this,y,t,L(f,Te)))):d.push(y));for(let v=0,x=L(f,Vt).length;v<x;v++){const S=L(f,Vt)[v],w=L(f,Te)===An?{}:{...L(f,Te)};if(S==="*"){const C=L(f,De)["*"];C&&(a.push(...re(this,yt,Bt).call(this,C,t,L(f,Te))),q(C,Te,w),d.push(C));continue}const[k,T,D]=S;if(!m&&!(D instanceof RegExp))continue;const _=L(f,De)[k],$=r.slice(c).join("/");if(D instanceof RegExp){const C=D.exec($);if(C){if(w[T]=C[0],a.push(...re(this,yt,Bt).call(this,_,t,L(f,Te),w)),Object.keys(L(_,De)).length){q(_,Te,w);const O=((i=C[0].match(/\//))==null?void 0:i.length)??0;(l[O]||(l[O]=[])).push(_)}continue}}(D===!0||D.test(m))&&(w[T]=m,g?(a.push(...re(this,yt,Bt).call(this,_,t,w,L(f,Te))),L(_,De)["*"]&&a.push(...re(this,yt,Bt).call(this,L(_,De)["*"],t,w,L(f,Te)))):(q(_,Te,w),d.push(_)))}}o=d.concat(l.shift()??[])}return a.length>1&&a.sort((c,p)=>c.score-p.score),[a.map(({handler:c,params:p})=>[c,p])]}},Nt=new WeakMap,De=new WeakMap,Vt=new WeakMap,kn=new WeakMap,Te=new WeakMap,yt=new WeakSet,Bt=function(t,n,a,s){const o=[];for(let r=0,l=L(t,Nt).length;r<l;r++){const i=L(t,Nt)[r],c=i[n]||i[Ce],p={};if(c!==void 0&&(c.params=Object.create(null),o.push(c),a!==An||s&&s!==An))for(let m=0,g=c.possibleKeys.length;m<g;m++){const d=c.possibleKeys[m],u=p[c.score];c.params[d]=s!=null&&s[d]&&!u?s[d]:a[d]??(s==null?void 0:s[d]),p[c.score]=!0}}return o},En),qt,Co,Fi=(Co=class{constructor(){z(this,"name","TrieRouter");te(this,qt);q(this,qt,new Bi)}add(e,t,n){const a=Mo(t);if(a){for(let s=0,o=a.length;s<o;s++)L(this,qt).insert(e,a[s],n);return}L(this,qt).insert(e,t,n)}match(e,t){return L(this,qt).search(e,t)}},qt=new WeakMap,Co),Xa=class extends Mi{constructor(e={}){super(e),this.router=e.router??new Ui({routers:[new _i,new Fi]})}},Ki=e=>{const n={...{origin:"*",allowMethods:["GET","HEAD","PUT","POST","DELETE","PATCH"],allowHeaders:[],exposeHeaders:[]},...e},a=(o=>typeof o=="string"?o==="*"?()=>o:r=>o===r?r:null:typeof o=="function"?o:r=>o.includes(r)?r:null)(n.origin),s=(o=>typeof o=="function"?o:Array.isArray(o)?()=>o:()=>[])(n.allowMethods);return async function(r,l){var p;function i(m,g){r.res.headers.set(m,g)}const c=await a(r.req.header("origin")||"",r);if(c&&i("Access-Control-Allow-Origin",c),n.credentials&&i("Access-Control-Allow-Credentials","true"),(p=n.exposeHeaders)!=null&&p.length&&i("Access-Control-Expose-Headers",n.exposeHeaders.join(",")),r.req.method==="OPTIONS"){n.origin!=="*"&&i("Vary","Origin"),n.maxAge!=null&&i("Access-Control-Max-Age",n.maxAge.toString());const m=await s(r.req.header("origin")||"",r);m.length&&i("Access-Control-Allow-Methods",m.join(","));let g=n.allowHeaders;if(!(g!=null&&g.length)){const d=r.req.header("Access-Control-Request-Headers");d&&(g=d.split(/\s*,\s*/))}return g!=null&&g.length&&(i("Access-Control-Allow-Headers",g.join(",")),r.res.headers.append("Vary","Access-Control-Request-Headers")),r.res.headers.delete("Content-Length"),r.res.headers.delete("Content-Type"),new Response(null,{headers:r.res.headers,status:204,statusText:"No Content"})}await l(),n.origin!=="*"&&r.header("Vary","Origin",{append:!0})}},Gi=/^\s*(?:text\/(?!event-stream(?:[;\s]|$))[^;\s]+|application\/(?:javascript|json|xml|xml-dtd|ecmascript|dart|postscript|rtf|tar|toml|vnd\.dart|vnd\.ms-fontobject|vnd\.ms-opentype|wasm|x-httpd-php|x-javascript|x-ns-proxy-autoconfig|x-sh|x-tar|x-virtualbox-hdd|x-virtualbox-ova|x-virtualbox-ovf|x-virtualbox-vbox|x-virtualbox-vdi|x-virtualbox-vhd|x-virtualbox-vmdk|x-www-form-urlencoded)|font\/(?:otf|ttf)|image\/(?:bmp|vnd\.adobe\.photoshop|vnd\.microsoft\.icon|vnd\.ms-dds|x-icon|x-ms-bmp)|message\/rfc822|model\/gltf-binary|x-shader\/x-fragment|x-shader\/x-vertex|[^;\s]+?\+(?:json|text|xml|yaml))(?:[;\s]|$)/i,Es=(e,t=Wi)=>{const n=/\.([a-zA-Z0-9]+?)$/,a=e.match(n);if(!a)return;let s=t[a[1]];return s&&s.startsWith("text")&&(s+="; charset=utf-8"),s},Hi={aac:"audio/aac",avi:"video/x-msvideo",avif:"image/avif",av1:"video/av1",bin:"application/octet-stream",bmp:"image/bmp",css:"text/css",csv:"text/csv",eot:"application/vnd.ms-fontobject",epub:"application/epub+zip",gif:"image/gif",gz:"application/gzip",htm:"text/html",html:"text/html",ico:"image/x-icon",ics:"text/calendar",jpeg:"image/jpeg",jpg:"image/jpeg",js:"text/javascript",json:"application/json",jsonld:"application/ld+json",map:"application/json",mid:"audio/x-midi",midi:"audio/x-midi",mjs:"text/javascript",mp3:"audio/mpeg",mp4:"video/mp4",mpeg:"video/mpeg",oga:"audio/ogg",ogv:"video/ogg",ogx:"application/ogg",opus:"audio/opus",otf:"font/otf",pdf:"application/pdf",png:"image/png",rtf:"application/rtf",svg:"image/svg+xml",tif:"image/tiff",tiff:"image/tiff",ts:"video/mp2t",ttf:"font/ttf",txt:"text/plain",wasm:"application/wasm",webm:"video/webm",weba:"audio/webm",webmanifest:"application/manifest+json",webp:"image/webp",woff:"font/woff",woff2:"font/woff2",xhtml:"application/xhtml+xml",xml:"application/xml",zip:"application/zip","3gp":"video/3gpp","3g2":"video/3gpp2",gltf:"model/gltf+json",glb:"model/gltf-binary"},Wi=Hi,zi=(...e)=>{let t=e.filter(s=>s!=="").join("/");t=t.replace(new RegExp("(?<=\\/)\\/+","g"),"");const n=t.split("/"),a=[];for(const s of n)s===".."&&a.length>0&&a.at(-1)!==".."?a.pop():s!=="."&&a.push(s);return a.join("/")||"."},Ko={br:".br",zstd:".zst",gzip:".gz"},Vi=Object.keys(Ko),qi="index.html",Yi=e=>{const t=e.root??"./",n=e.path,a=e.join??zi;return async(s,o)=>{var p,m,g,d;if(s.finalized)return o();let r;if(e.path)r=e.path;else try{if(r=decodeURIComponent(s.req.path),/(?:^|[\/\\])\.\.(?:$|[\/\\])/.test(r))throw new Error}catch{return await((p=e.onNotFound)==null?void 0:p.call(e,s.req.path,s)),o()}let l=a(t,!n&&e.rewriteRequestPath?e.rewriteRequestPath(r):r);e.isDir&&await e.isDir(l)&&(l=a(l,qi));const i=e.getContent;let c=await i(l,s);if(c instanceof Response)return s.newResponse(c.body,c);if(c){const u=e.mimes&&Es(l,e.mimes)||Es(l);if(s.header("Content-Type",u||"application/octet-stream"),e.precompressed&&(!u||Gi.test(u))){const h=new Set((m=s.req.header("Accept-Encoding"))==null?void 0:m.split(",").map(f=>f.trim()));for(const f of Vi){if(!h.has(f))continue;const y=await i(l+Ko[f],s);if(y){c=y,s.header("Content-Encoding",f),s.header("Vary","Accept-Encoding",{append:!0});break}}}return await((g=e.onFound)==null?void 0:g.call(e,l,s)),s.body(c)}await((d=e.onNotFound)==null?void 0:d.call(e,l,s)),await o()}},Ji=async(e,t)=>{let n;t&&t.manifest?typeof t.manifest=="string"?n=JSON.parse(t.manifest):n=t.manifest:typeof __STATIC_CONTENT_MANIFEST=="string"?n=JSON.parse(__STATIC_CONTENT_MANIFEST):n=__STATIC_CONTENT_MANIFEST;let a;t&&t.namespace?a=t.namespace:a=__STATIC_CONTENT;const s=n[e]||e;if(!s)return null;const o=await a.get(s,{type:"stream"});return o||null},Zi=e=>async function(n,a){return Yi({...e,getContent:async o=>Ji(o,{manifest:e.manifest,namespace:e.namespace?e.namespace:n.env?n.env.__STATIC_CONTENT:void 0})})(n,a)},Xi=e=>Zi(e);const Ss={"2026-10":[{no:229,account:"Alexandre",label:"Alexandre Rouleau",sent:475,accepted:109,messages:109,opportunities:2,followups:74,inmails:75,opps:[{name:"Jérôme Laberge",title:"Directeur des ventes",company:"Canac",date:"2026-10-28"},{name:"Clayton Blakeley",title:"Director of Sales and Operations Ontario",company:"Southern Glazer's Wine & Spirits",date:"2026-10-22"}]},{no:229,account:"Anne",label:"Anne Bougel",sent:700,accepted:252,messages:252,opportunities:1,followups:479,inmails:163,opps:[{name:"Victor Hwangbo",title:"Marketing Programs Specialist",company:"Pharmasave Canada",date:"2026-10-08"}]},{no:175,account:"Steve",label:"Steve Gauthier",sent:704,accepted:231,messages:231,opportunities:13,followups:351,inmails:90,opps:[{name:"Marco Sales",title:"Global Director RE Operations",company:"Hipoges",date:"2026-10-28"},{name:"Sheila Hie",title:"Head of Banks (Singapore & Thailand)",company:"ANZ",date:"2026-10-23"},{name:"Julio Castro Zuazo",title:"Managing Director - Head of FX Continental Europe Risk Solutions Group",company:"Santander Corporate & Investment Banking",date:"2026-10-22"},{name:"Kanika Berry",title:"Managing Director, Head of FX Structuring and Solutions",company:"Citi",date:"2026-10-22"},{name:"Yoshiharu (Yoshi) Kamo",title:"Chief Financial Officer at Assurant Japan",company:"Assurant",date:"2026-10-22"},{name:"Matthew Allen",title:"Managing Director, Asia Pacific, Perpetual",company:"Perpetual Limited",date:"2026-10-20"},{name:"SHILADITYA CHOUDHURI",title:"Managing Director",company:"Indosuez Wealth Management",date:"2026-10-19"},{name:"Daan Spoelstra",title:"Managing Director",company:"AB Bernstein",date:"2026-10-19"},{name:"Stephanie D. Miller",title:"Chief Operating Officer",company:"Juniper Square",date:"2026-10-15"},{name:"Abbas A. Rangwala",title:"Managing Director, Head of M&A",company:"Natixis Corporate & Investment Banking",date:"2026-10-13"},{name:"Timothy Tan",title:"Associate Director, Cash Service Strategy & Transformation",company:"Standard Chartered",date:"2026-10-08"},{name:"Erwin Van Geyte",title:"Managing Director",company:"Aon",date:"2026-10-01"},{name:"Claire-Louise Deanfield",title:"Managing Director",company:"PJT Partners",date:"2026-10-01"}]},{no:175,account:"Noza",label:"Noza Mutalova",sent:550,accepted:152,messages:152,opportunities:12,followups:204,inmails:68,opps:[{name:"Santiago Cuarterola",title:"Director of Business Development - International Markets -",company:"Capital One",date:"2026-10-28"},{name:"Francesca Mauger",title:"Sales & Relationship Manager",company:"Alter Domus",date:"2026-10-20"},{name:"Chris Fiscalini",title:"Director | Growth & Strategy",company:"Moody's Analytics",date:"2026-10-20"},{name:"Anup Singh",title:"Head of Markets Critical Operations Change & SEA Operations",company:"ANZ",date:"2026-10-19"},{name:"Kaushik Kadayam",title:"Executive Director, Global Transformation",company:"Standard Chartered",date:"2026-10-15"},{name:"Binayak Dutta",title:"Senior Managing Director and Group Chief Business Operations Officer",company:"FWD Insurance",date:"2026-10-14"},{name:"Toyokazu Kido",title:"Managing Director, Head of Asia Pacific Market & Liquidity Risk Management",company:"Mizuho",date:"2026-10-13"},{name:"Abbas A. Rangwala",title:"Managing Director, Head of M&A",company:"Natixis Corporate & Investment Banking",date:"2026-10-13"},{name:"Hyunmi Park",title:"Global Head of New Business & Underwriting Operations",company:"Chubb Life",date:"2026-10-08"},{name:"Vineet Mehta",title:"Managing Director",company:"UBS",date:"2026-10-07"},{name:"Virendra Dhir",title:"Managing Director",company:"Standard Chartered",date:"2026-10-07"},{name:"Vikram Sinha",title:"Managing Director",company:"Citi",date:"2026-10-02"}]},{no:200,account:"",label:"Vincent Puard",sent:654,accepted:263,messages:244,opportunities:10,followups:526,inmails:25,opps:[{name:"Radia Johnson",title:"Senior Director, Computational Discovery Science",company:"Tempus AI",date:"2026-10-29"},{name:"Shyam Kannan",title:"Research Associate - Antibody Development",company:"Antibodies Incorporated",date:"2026-10-28"},{name:"Harold Jerome Coyne III",title:"Principal Scientist - Antibodies",company:"BBI Solutions",date:"2026-10-28"},{name:"Aynaz Seta",title:"CMC & Development Programs Manager",company:"Starpharma",date:"2026-10-21"},{name:"Giulio Russo",title:"Associate Director, Early Discovery",company:"Genmab",date:"2026-10-19"},{name:"Laurence Tessier",title:"Head of Informatics and Antibody Engineering",company:"Immune Biosolutions inc.",date:"2026-10-15"},{name:"Chloé Reynas",title:"R&D Scientist Recombinant antibodies development",company:"Medix Biochemica",date:"2026-10-09"},{name:"Mina Daoud",title:"Head of Early Stage Development",company:"UGA Biopharma GmbH",date:"2026-10-07"},{name:"Yensin Ang",title:"Executive Director, Head of Preclinical Research",company:"Lexeo Therapeutics",date:"2026-10-06"},{name:"Roy Ehling",title:"Principal Scientist - Biologics Development Lead",company:"Botnar Institute of Immune Engineering – BIIE",date:"2026-10-02"}]},{no:233,account:"",label:"Dmitri Petratchenko",sent:632,accepted:92,messages:92,opportunities:1,followups:227,inmails:163,opps:[{name:"Ali Ashrafzadeh",title:"Vice President Clinical Development",company:"Electra Therapeutics",date:"2026-10-16"}]},{no:245,account:"",label:"Tunahan Cakir",sent:757,accepted:256,messages:247,opportunities:6,followups:492,inmails:30,opps:[{name:"Aamir Ali",title:"Chief Medical Officer",company:"TrilliumBiO",date:"2026-10-27"},{name:"Madeline Allen",title:"Genetic Counselor Manager",company:"NxGen MDx",date:"2026-10-19"},{name:"Kristin Rand",title:"Senior Director, Genomics Product",company:"Truveta",date:"2026-10-13"},{name:"Shawn Walters",title:"Director of Laboratory Services",company:"Golden Valley Memorial Healthcare",date:"2026-10-08"},{name:"Carrie Cibulskis",title:"Director, Cancer Genomics",company:"Broad Clinical Labs",date:"2026-10-05"},{name:"Steven Bray",title:"Principal Clinical Geneticist",company:"Fountain Life",date:"2026-10-02"}]},{no:246,account:"",label:"David Liese",sent:629,accepted:305,messages:295,opportunities:9,followups:365,inmails:65,opps:[{name:"Andrew Ratcliffe",title:"Chief Scientific Officer",company:"Domainex",date:"2026-10-28"},{name:"Reto Muller",title:"Senior Scientist II",company:"Miltenyi Biotec",date:"2026-10-22"},{name:"Andrew Stewart",title:"Head of Process Development - Director",company:"Invaio",date:"2026-10-20"},{name:"Fabrice Berrué",title:"Director of Research Development",company:"National Research Council Canada",date:"2026-10-19"},{name:"Stefan Gajewski",title:"Principal Scientist",company:"Nurix Therapeutics",date:"2026-10-16"},{name:"Ramzahn Alizadeh",title:"Associate Director, Strategic Operations",company:"Siegfried",date:"2026-10-13"},{name:"Ivan Kovacik",title:"Principal Scientist",company:"Alnylam Pharmaceuticals",date:"2026-10-06"},{name:"Curtis Sprouse",title:"Co-Founder",company:"Amplio Pharma BV",date:"2026-10-01"},{name:"Filippo Cipriani",title:"Senior Scientist at The Jackson Laboratory",company:"JAX-NYSCF Collaborative",date:"2026-10-01"}]},{no:247,account:"",label:"Charles Gachet-Dieuzeide",sent:530,accepted:99,messages:99,opportunities:3,followups:240,inmails:85,opps:[{name:"Steven Davenport",title:"Head of US Production & Partnerships",company:"Fís Éireann/Screen Ireland",date:"2026-10-26"},{name:"Josh Levine",title:"Head of Production, Vox Creative",company:"Vox Media",date:"2026-10-23"},{name:"Harry Karidis",title:"Director/Executive Producer",company:"Karidis Productions, Inc.",date:"2026-10-06"}]},{no:248,account:"",label:"Amos Lee",sent:626,accepted:253,messages:253,opportunities:8,followups:438,inmails:45,opps:[{name:"Chinh Duong",title:"Principal Scientist, R&D",company:"Decoy Therapeutics Inc.",date:"2026-10-26"},{name:"Su Hong",title:"Chief Executive Officer",company:"Psomagen",date:"2026-10-19"},{name:"Guido Furlotti",title:"Drug Substance Development Science Lead",company:"Angelini Pharma",date:"2026-10-19"},{name:"Eric T. Dawson",title:"Founder",company:"Phileal",date:"2026-10-15"},{name:"Joon-Yong Lee",title:"Director of Bioinformatics",company:"PrognomiQ Inc",date:"2026-10-15"},{name:"Katherine Chacón Vargas",title:"R&D Scientist III",company:"Synbiotic Health",date:"2026-10-14"},{name:"Panagiotis Mantas",title:"Director of Bioinformatics",company:"Pythia BioSciences",date:"2026-10-06"},{name:"Clémence Yumie Hurni",title:"Research Scientist - 3D Spatial Biology",company:"Wyss Geneva",date:"2026-10-05"}]},{no:250,account:"",label:"Amphasys AG",sent:425,accepted:55,messages:55,opportunities:0,followups:30,inmails:57,opps:[]}]},nn={promote:!0,network:!0,engage:!0},$s={promote:!1,network:!0,engage:!0},Qi={promote:!0,network:!1,engage:!1},he=[{no:175,name:"Finance Montreal",reportTo:"steve.gauthier@finance-montreal.com, noza.mutalova@finance-montreal.com",keys:["finance-montreal","finance-montreal-noza"],socialId:"cmp0eqm9o000rbqj3ayeto7zp",services:$s,campaigns:["Steve","Noza"],accountKeys:{"finance-montreal":"Steve","finance-montreal-noza":"Noza"}},{no:200,name:"MAbSilico",reportTo:"vincent.puard@mabsilico.com",keys:["mabsilico"],socialId:"cmnzg13dn0000j4oeke3nh3ko",services:$s,linalysis:["vincent.puard@gmail.com"]},{no:212,name:"Wallix",reportTo:"ldescormiers@wallix.com",keys:["wallix"],socialId:"cmp0eqlsx000dbqj3hmvwldbe",services:Qi},{no:229,name:"Altavia",reportTo:"abougel@altavia.co, arouleau@altavia.co",keys:["altavia","altavia-alexandre"],socialId:"cmp0eqm3y000mbqj321j14ksw",services:nn,accountPromote:["Alexandre"],campaigns:["Anne","Alexandre"],accountKeys:{altavia:"Anne","altavia-alexandre":"Alexandre"},linalysis:["abougel@altavia.co"]},{no:233,name:"Valos",reportTo:"dmitri.petratchenko@valos.it",keys:["valos"],socialId:"cmp0eqlp4000abqj325ow1eyf",services:nn,linalysis:["dmitri.petratchenko@valos.it"]},{no:248,name:"Meteor Biotech",reportTo:"amos.lee@meteorbiotech.com",keys:["meteor-biotech"],socialId:"cmrnkoevh0005q7qosaedk2ox",services:nn,linalysis:["amoslee89@gmail.com"]},{no:250,name:"Amphasys",reportTo:"markus.bernasconi@amphasys.com",keys:["amphasys"],socialId:"cmv6rya4i0001nh4l1a92cf48",socialExtra:["cmwjfoooj0001y1s5k9gimhjd"],services:nn,pipeline:"agxzfm1haWxmb29nYWVyPAsSDE9yZ2FuaXphdGlvbiIVZ2Vyc2hvbmNvbnN1bHRpbmcuY29tDAsSCFdvcmtmbG93GICAldSgjJUIDA",linalysis:["markus.bernasconi@amphasys.com"]},{no:251,name:"Kiwa Digital",keys:["kiwa-digital"],socialId:null,services:nn,reportsFrom:"2027-01"},{no:252,name:"DUKE Analytics",keys:["duke-analytics"],socialId:null,services:nn,reportsFrom:"2027-01"}],Go=(e,t)=>!e.reportsFrom||t>=e.reportsFrom,Vn=e=>he.filter(t=>Go(t,e)),Ho=["manoeuvre-group","urban-factory","apm-music","phitech-bioinformatics","enzymicals-ag","flying-secoya"];function ct(e){return he.find(t=>String(t.no)===String(e))||null}const ra=e=>`#${e.no} ${e.name}`,Oa=["fullName","linkedinUrl","streakUrl","straightinUrl","linalysis","notes"],On=e=>{const t=String(e||"").trim(),n=t.match(/\/pipelines\/([A-Za-z0-9_-]{20,})/);return n?n[1]:/^[A-Za-z0-9_-]{40,}$/.test(t)?t:""},ia=e=>(String(e||"").match(/crp_[A-Za-z0-9_-]+/)||[""])[0];function Cn(e,t){const n=((t==null?void 0:t.accounts)||{})[String(e.no)]||[];return(e.campaigns||[]).map(a=>{const s=n.find(r=>r&&r.name===a)||{},o={name:a};for(const r of Oa)o[r]=String(s[r]||"").trim();return o})}const ja={promoteTarget:5,promoteUnit:"day",promoteTargets:{},acceptTarget:20,leadsPerMonth:10,internalEmail:"report@gershonconsulting.com",straightinEmail:"",clientEmails:{},autoSendClients:!1,approverEmails:{aina:"aina.rama@gershonconsulting.com",olivier:"olivier@gershonconsulting.com"},approvalMode:"either",services:{},linalysis:{},accounts:{}};function Qa(e,t){const n=((t==null?void 0:t.linalysis)||{})[String(e.no)],a=n?n.split(/[,;\s]+/).map(o=>o.trim().toLowerCase()).filter(o=>o.includes("@")):e.linalysis||[],s=Cn(e,t).map(o=>o.linalysis.toLowerCase()).filter(o=>o.includes("@"));return[...new Set([...a,...s])]}const el=/@(gershonconsulting\.(com|net)|gershon\.ai|gershoncrm\.com)$/i;function Pt(e,t){const n=String(((t==null?void 0:t.clientEmails)||{})[String(e.no)]||"").split(/[,;\s]+/).map(a=>a.trim()).filter(a=>a.includes("@")&&!el.test(a));return n.length?n.join(", "):String(e.reportTo||"")}function Ot(e,t){return{...e.services,...((t==null?void 0:t.services)||{})[String(e.no)]||{}}}async function ve(e){try{const t=await e.get("v3:settings");if(t)return{...ja,...JSON.parse(t)}}catch{}return{...ja}}async function tl(e,t){const n=await ve(e),a={...n,...t};a.promoteTarget=Math.max(.1,Math.min(50,Number(a.promoteTarget)||5)),a.promoteUnit=a.promoteUnit==="week"?"week":"day",a.acceptTarget=Math.max(1,Math.min(100,Number(a.acceptTarget)||20)),a.leadsPerMonth=Math.max(1,Math.min(500,Number(a.leadsPerMonth)||10)),a.approvalMode=a.approvalMode==="both"?"both":"either",a.approverEmails={...ja.approverEmails,...n.approverEmails||{},...t.approverEmails||{}};const s=t.linalysis&&typeof t.linalysis=="object"?t.linalysis:n.linalysis||{};a.linalysis={};for(const l of he){const i=String(s[String(l.no)]||"").trim();i&&i!==(l.linalysis||[]).join(", ")&&(a.linalysis[String(l.no)]=i)}const o=t.accounts&&typeof t.accounts=="object"?t.accounts:n.accounts||{};a.accounts={};for(const l of he){const i=Array.isArray(o[String(l.no)])?o[String(l.no)]:[],c=(l.campaigns||[]).map(p=>{const m=i.find(d=>d&&d.name===p)||{},g={name:p};for(const d of Oa)g[d]=String(m[d]||"").trim().slice(0,500);return g}).filter(p=>Oa.some(m=>p[m]));c.length&&(a.accounts[String(l.no)]=c)}const r=t.services&&typeof t.services=="object"?t.services:n.services||{};a.services={};for(const l of he){const i=r[String(l.no)];if(!i)continue;const c={};for(const p of["promote","network","engage"])typeof i[p]=="boolean"&&i[p]!==l.services[p]&&(c[p]=i[p]);Object.keys(c).length&&(a.services[String(l.no)]=c)}return await e.put("v3:settings",JSON.stringify(a)),a}const Cs=["January","February","March","April","May","June","July","August","September","October","November","December"];function de(){return new Date().toLocaleDateString("en-CA",{timeZone:"America/New_York"})}const Dt=(e,t)=>{const n=new Date(e+"T12:00:00Z");return n.setUTCDate(n.getUTCDate()+t),n.toISOString().slice(0,10)},Dn=(e,t)=>Math.round((new Date(t+"T12:00:00Z").getTime()-new Date(e+"T12:00:00Z").getTime())/864e5);function nl(e,t){let n=0;for(let a=e;a<=t;a=Dt(a,1)){const s=new Date(a+"T12:00:00Z").getUTCDay();s!==0&&s!==6&&n++}return n}function Ze(){const e=de(),t=+e.slice(0,4),n=+e.slice(5,7);return n===1?`${t-1}-12`:`${t}-${String(n-1).padStart(2,"0")}`}function ye(e){const t=de(),n=e&&/^\d{4}-\d{2}$/.test(e)?e:t.slice(0,7),a=+n.slice(0,4),s=+n.slice(5,7),o=`${n}-01`,r=new Date(Date.UTC(a,s,0)).toISOString().slice(0,10),l=t.slice(0,7)===n,i=l?t:r,c=s===1?`${a-1}-12`:`${a}-${String(s-1).padStart(2,"0")}`;return{key:n,label:`${Cs[s-1]} ${a}`,short:`${Cs[s-1].slice(0,3)} ${a}`,start:o,end:i,monthEnd:r,isCurrent:l,days:Dn(o,i)+1,workingDays:nl(o,i),prevKey:c}}const ga=[{col:"social",label:"Social posts",service:"promote"},{col:"weeks",label:"Straight-in weeks",service:"network"},{col:"opps",label:"Named opportunities",service:"network"},{col:"profile",label:"LinkedIn profile (Linalysis)",service:"network"},{col:"pipeline",label:"Streak pipeline",service:"engage"},{col:"fields",label:"Streak fields",service:"engage"},{col:"recipient",label:"Report recipient",service:null}],Mn="https://client.gershoncrm.com";function Wo(e,t){switch(e){case"social":return{place:"socialtracking.gershon.ai → the client → the content we post",url:"https://socialtracking.gershon.ai",who:"Account team"};case"weeks":return{place:"Straight-in links page → paste the week's report links",url:`${Mn}/straightin`,who:"Nicolette (Straight-in)"};case"opps":return{place:"Straight-in links page → paste every week's links (each week names its own opportunities)",url:`${Mn}/straightin`,who:"Nicolette (Straight-in)"};case"profile":return{place:"Linalysis → the campaign's LinkedIn user connects (extension). Company-page figures: a Page admin adds that user as Analyst on LinkedIn",url:"https://linalysis.net/admin",who:"Account team + client"};case"pipeline":return{place:"Admin → the company → Engage (Streak) link",url:`${Mn}/admin`,who:"Aina"};case"fields":return{place:"Streak pipeline → fill Fit, Interest and Next Steps on every active account",url:t.streakUrl||"https://www.streak.com",who:"Aina, Juliana"};case"recipient":return{place:"Settings → Client report recipients",url:`${Mn}/settings`,who:"Olivier (send the emails) → set in Settings"};case"goal":return{place:"Settings → targets (decision on what counts as a qualified lead)",url:`${Mn}/settings`,who:"Olivier"}}}function zo(e){const t=e.services||{promote:!0,network:!0,engage:!0},n={};for(const a of ga){if(a.service&&!t[a.service]){n[a.col]="off";continue}if((e.unchecked||[]).includes(a.col)){n[a.col]="unknown";continue}const s=(e.gaps||[]).filter(o=>o.col===a.col||a.col==="fields"&&o.col==="pipeline"&&o.level==="missing");n[a.col]=s.some(o=>o.level==="missing")?"red":s.some(o=>o.level==="partial")?"orange":"green"}return n}const st=e=>Math.round(e*10)/10,we=(e,t)=>t>0?Math.round(e/t*100):0;function es(e,t,n){var s;const a=Number((s=e.promoteTargets)==null?void 0:s[String(t)])||e.promoteTarget;return e.promoteUnit==="week"?{target:Math.max(1,Math.round(a*n.days/7)),label:`${a} posts / week`,perUnit:a}:{target:Math.max(1,Math.round(a*n.workingDays)),label:`${a} posts / working day`,perUnit:a}}function Vo(e){return e.replace(/&#(\d+);/g,(t,n)=>{try{return String.fromCodePoint(+n)}catch{return""}}).replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/�/g,"'").replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}]/gu,"").replace(/\s+/g," ").trim()}async function un(e,t){try{const n=await e.socialFetch(t);return n.ok?await n.json():null}catch{return null}}async function al(e,t,n,a,s,o={v:""}){if(!t.socialId||!Ot(t,s).promote)return null;const r=[t.socialId,...t.socialExtra||[]];if(r.length===1)return Is(e,t,t.socialId,n,a,s,o);const l=r.map(()=>({v:""})),i=(await Promise.all(r.map((u,h)=>Is(e,t,u,n,a,s,l[h])))).filter(Boolean);if(!i.length)return o.v=l[0].v,null;if(i.length===1)return i[0];const c=u=>i.reduce((h,f)=>h+(f[u]||0),0),p=es(s,t.no,n),m=c("posts"),g=i[0].daily.map((u,h)=>({date:u.date,posts:i.reduce((f,y)=>{var v;return f+(((v=y.daily[h])==null?void 0:v.posts)||0)},0)})),d=i.map(u=>u.topPost).filter(Boolean);return d.sort((u,h)=>(h.engagement||0)-(u.engagement||0)),{posts:m,prevPosts:c("prevPosts"),target:p.target,pct:we(m,p.target),perDay:n.workingDays?st(m/n.workingDays):0,targetLabel:p.label,likes:c("likes"),comments:c("comments"),shares:c("shares"),engagement:c("engagement"),followers:c("followers"),followersGrowth:c("followersGrowth"),platforms:[...new Set(i.flatMap(u=>u.platforms))],daily:g,topPost:d[0]||null}}const sl="2026-12-01";async function ol(e,t,n,a,s,o,r){var T,D,_,$,C,O;const l=(F,E)=>un(e,`/api/promote/published?clientId=${n}&from=${F}&to=${E}`),[i,c,p]=await Promise.all([l(a.start,a.end),l(s.start,s.end),un(e,`/api/followers?clientId=${n}`)]);if(!(i!=null&&i.data))return r.v="social.gershon.ai did not answer for posts published through Publish (Promote key refused or client id not found).",null;const m=i.data,g=m.postsByDay||[],d=[];for(let F=a.start;F<=a.end;F=Dt(F,1)){const E=g.find(I=>I.date===F);d.push({date:F,posts:E&&E.total||0})}const u=m.totals||{},h=u.posts||0,f=Object.keys(m.byPlatform||{}).map(F=>F==="TWITTER"?"X":F==="LINKEDIN"?"LinkedIn":F.charAt(0)+F.slice(1).toLowerCase());let y=0,v=0;const x=((T=p==null?void 0:p.data)==null?void 0:T.snapshots)||[],S=((D=p==null?void 0:p.data)==null?void 0:D.summary)||{};for(const F of new Set([...Object.keys(S),...x.map(E=>E.platform)])){const E=x.filter(j=>j.platform===F).sort((j,b)=>String(j.snapshotDateLocal).localeCompare(String(b.snapshotDateLocal))),I=j=>{let b=null;for(const A of E)A.snapshotDateLocal<=j&&(b=A.followerCount||0);return b},P=I(a.end)??(((_=S[F])==null?void 0:_.count)||0),R=I(Dt(a.start,-1))??(($=E.find(j=>j.snapshotDateLocal>=a.start))==null?void 0:$.followerCount)??P;y+=P||0,v+=(P||0)-(R||0)}const w=(m.topPosts||[])[0],k=es(o,t.no,a);return h||(r.v=`No post published through Publish in ${a.label} yet (Promote counts Publish posts only since December 2026).`),{posts:h,prevPosts:((O=(C=c==null?void 0:c.data)==null?void 0:C.totals)==null?void 0:O.posts)||0,target:k.target,pct:we(h,k.target),perDay:a.workingDays?st(h/a.workingDays):0,targetLabel:k.label,likes:u.likes||0,comments:u.comments||0,shares:u.shares||0,engagement:u.engagement||0,followers:y,followersGrowth:v,platforms:f,daily:d,topPost:w&&w.engagement>0?{snippet:Vo(String(w.snippet||"")).slice(0,220),url:w.postUrl||"",engagement:w.engagement,date:w.date||"",platform:w.platform||""}:null}}async function Is(e,t,n,a,s,o,r={v:""}){var N,G,B,J,H,me,Ne,ue,le,Ee,oe,ae;if(a.start>=sl)return ol(e,t,n,a,s,o,r);const l=de(),i=Dn(a.start,l)+1,c=Math.min(365,Dn(s.start,l)+1),p=a.isCurrent?0:Dn(Dt(a.monthEnd,1),l)+1,[m,g,d,u]=await Promise.all([un(e,`/api/analytics/summary?clientId=${n}&days=${c}`),un(e,`/api/analytics/summary?clientId=${n}&days=${Math.min(365,i)}`),p>0?un(e,`/api/analytics/summary?clientId=${n}&days=${Math.min(365,p)}`):Promise.resolve(null),un(e,`/api/followers?clientId=${n}`)]);if(!m&&!g)return r.v="social.gershon.ai did not answer for this client (Promote key refused or client id not found).",null;if(!(((N=m==null?void 0:m.data)==null?void 0:N.postsByDay)||[]).reduce((V,ge)=>V+(ge.total||0),0)&&!Object.keys(((G=m==null?void 0:m.data)==null?void 0:G.byPlatform)||{}).length)return r.v=`social.gershon.ai answers for this client but has no connected LinkedIn/X account and no post since ${s.start}. Connect the client's accounts in socialtracking.gershon.ai.`,null;const f=((B=m==null?void 0:m.data)==null?void 0:B.postsByDay)||[],y=V=>V>=a.start&&V<=a.end,v=V=>V>=s.start&&V<=s.end,x=[];for(let V=a.start;V<=a.end;V=Dt(V,1)){const ge=f.find(_t=>_t.date===V);x.push({date:V,posts:ge&&ge.total||0})}const S=f.filter(V=>y(V.date)).reduce((V,ge)=>V+(ge.total||0),0),w=f.filter(V=>v(V.date)).reduce((V,ge)=>V+(ge.total||0),0),k=((J=g==null?void 0:g.data)==null?void 0:J.totals)||{},T=((H=d==null?void 0:d.data)==null?void 0:H.totals)||{},D=V=>Math.max(0,(k[V]||0)-(T[V]||0)),_=D("likes"),$=D("comments"),C=D("shares"),O=Object.keys(((me=g==null?void 0:g.data)==null?void 0:me.byPlatform)||((Ne=m==null?void 0:m.data)==null?void 0:Ne.byPlatform)||{}).map(V=>V==="TWITTER"?"X":V==="LINKEDIN"?"LinkedIn":V.charAt(0)+V.slice(1).toLowerCase());let F=0,E=0;const I=((ue=u==null?void 0:u.data)==null?void 0:ue.snapshots)||[],P=((le=u==null?void 0:u.data)==null?void 0:le.summary)||{},R=new Set([...Object.keys(P),...I.map(V=>V.platform)]);for(const V of R){const ge=I.filter(ot=>ot.platform===V).sort((ot,en)=>String(ot.snapshotDateLocal).localeCompare(String(en.snapshotDateLocal))),_t=ot=>{let en=null;for(const Wn of ge)Wn.snapshotDateLocal<=ot&&(en=Wn.followerCount||0);return en},Qt=_t(a.end)??(((Ee=P[V])==null?void 0:Ee.count)||0),va=_t(Dt(a.start,-1))??((oe=ge.find(ot=>ot.snapshotDateLocal>=a.start))==null?void 0:oe.followerCount)??Qt;F+=Qt||0,E+=(Qt||0)-(va||0)}const b=(((ae=g==null?void 0:g.data)==null?void 0:ae.topPosts)||[]).filter(V=>y(String(V.publishedDateLocal||"")))[0],A=es(o,t.no,a);return{posts:S,prevPosts:w,target:A.target,pct:we(S,A.target),perDay:a.workingDays?st(S/a.workingDays):0,targetLabel:A.label,likes:_,comments:$,shares:C,engagement:_+$+C,followers:F,followersGrowth:E,platforms:O,daily:x,topPost:b?{snippet:Vo(String(b.textSnippet||b.postTextSnippet||"")).slice(0,220),url:b.postUrl||"",engagement:b.totalEngagement||(b.likeCount||0)+(b.commentCount||0)+(b.shareCount||0),date:b.publishedDateLocal||"",platform:b.platform||""}:null}}async function rl(e){var t;try{const n=await fetch(`https://prospecthub.straight-in.com/api/retain/public/campaign-reports/${e}`);if(!n.ok)return null;const a=await n.json(),s=(a==null?void 0:a.snapshot)||{};return{traj:Array.isArray(s.trajectory)?s.trajectory:[],opps:Array.isArray(s.opportunities)?s.opportunities:[],period:s.periodLabel||`${(a==null?void 0:a.periodStart)||""} – ${(a==null?void 0:a.periodEnd)||""}`,account:Array.isArray(s.accounts)&&((t=s.accounts[0])==null?void 0:t.account_name)||(String((a==null?void 0:a.title)||"").match(/—\s*(.+?)\s*\(/)||[])[1]||""}}catch{return null}}async function il(e,t,n,a,s=[]){const o=(await Promise.all(e.map(async E=>({r:E,d:await rl(E.reportId)})))).filter(E=>E.d),r=E=>E.r.account||s.find(I=>String(E.d.account||E.r.label).toLowerCase().includes(I.toLowerCase()))||"",l=E=>E.d.traj.map(I=>String(I.weekStart||"")).sort().pop()||"",i={};for(const E of o){if(E.r.oppsOnly)continue;const I=r(E);I&&(!i[I]||l(E)>l(i[I])||l(E)===l(i[I])&&E.r.account&&!i[I].r.account)&&(i[I]=E)}for(const E of o){const I=r(E);!E.r.oppsOnly&&I&&i[I]!==E&&(E.r={...E.r,oppsOnly:!0})}for(const E of Object.keys(i))i[E].r={...i[E].r,account:E};const c=o.filter(E=>!E.r.oppsOnly);if(!c.length)return null;const p=E=>I=>String(I.weekStart||"")>=E.start&&String(I.weekStart||"")<=E.monthEnd,m=(E,I)=>E.reduce((P,R)=>P+(Number(R[I])||0),0),g={};let d=0,u=0,h=0,f=0,y=0,v=0;const x=[],S=[];let w="";const k=[];let T="";for(const{r:E,d:I}of c){const P=I.traj.filter(p(t)),R=I.traj.filter(p(n)),j=m(P,"connectionsSent"),b=m(P,"accepted"),A=m(P,"opportunities");d+=j,u+=b,h+=m(P,"messages"),f+=A,y+=m(R,"connectionsSent"),v+=m(R,"accepted");const N=I.traj.map(B=>String(B.weekStart||"")).sort().pop()||"";N&&N<t.start&&k.push(I.account||E.label),x.push({label:I.account||E.label,account:E.account,sent:j,accepted:b,rate:j?st(b/j*100):0,opportunities:A});for(const B of P){const J=g[B.weekStart]||(g[B.weekStart]={weekStart:B.weekStart,sent:0,accepted:0,messages:0,opportunities:0});J.sent+=B.connectionsSent||0,J.accepted+=B.accepted||0,J.messages+=B.messages||0,J.opportunities+=B.opportunities||0}for(const B of I.opps){const J=String(B.loggedAt||"").slice(0,10);J>=t.start&&J<=t.end&&S.push({name:B.name||"",company:B.company||"",title:String(B.jobTitle||"").trim(),type:String(B.opportunityType||"").replace(/_/g," "),date:J})}const G=I.traj.map(B=>String(B.weekStart||"")).sort().pop()||"";G>T&&(T=G,w=I.period)}const D=new Set(S.map(E=>`${E.name}|${E.company}|${E.date}`));for(const{d:E}of o.filter(I=>I.r.oppsOnly))for(const I of E.opps){const P=String(I.loggedAt||"").slice(0,10),R=`${I.name||""}|${I.company||""}|${P}`;P>=t.start&&P<=t.end&&!D.has(R)&&(D.add(R),S.push({name:I.name||"",company:I.company||"",title:String(I.jobTitle||"").trim(),type:String(I.opportunityType||"").replace(/_/g," "),date:P}))}const _=d?st(u/d*100):0,$=y?st(v/y*100):0,C=Object.keys(g).length===0,O=x.map(E=>E.label.toLowerCase()),F=s.filter(E=>!x.some(I=>I.account===E)&&!O.some(I=>I.includes(E.toLowerCase())));return{pending:C,missingCampaigns:F,staleCampaigns:k,sent:d,accepted:u,rate:_,messages:h,opportunities:f,prevSent:y,prevAccepted:v,prevRate:$,pct:C?null:we(_,a.acceptTarget),weeks:Object.values(g).sort((E,I)=>E.weekStart.localeCompare(I.weekStart)),namedOpps:S,lastReport:w,campaigns:x}}const As=e=>String(e||"").toLowerCase().replace(/[^a-z0-9]+/g,"");function Ms(e,t){if(t.companyKey)return e.keys.includes(t.companyKey);const n=As(t.label),a=As(e.name);return!!n&&a.length>=5&&n.indexOf(a)===0}async function ll(e,t,n){const a=new Map;try{const o=(await e.list({prefix:"straightin:week:"})).keys.map(l=>l.name).sort(),r=o.pop();if(r){const l=JSON.parse(await e.get(r)||"{}");for(const i of l.entries||[])i.reportId&&Ms(t,i)&&a.set(i.reportId,{reportId:i.reportId,label:i.label||i.companyKey})}for(const l of o.slice(-8)){const i=JSON.parse(await e.get(l)||"{}");for(const c of i.entries||[])c.reportId&&Ms(t,c)&&!a.has(c.reportId)&&a.set(c.reportId,{reportId:c.reportId,label:c.label||c.companyKey,oppsOnly:!0})}}catch{}for(const s of n)s!=null&&s.straightInReportId&&!a.has(s.straightInReportId)&&a.set(s.straightInReportId,{reportId:s.straightInReportId,label:s.name||s.key});return[...a.values()]}const cl=["meeting","proposal","won"];async function dl(e,t,n,a,s,o=1){var _;const r=s.leadsPerMonth*Math.max(1,o),l=Date.parse(n.start+"T00:00:00-04:00"),i=Date.parse(n.end+"T23:59:59-04:00"),c=Date.parse(a.start+"T00:00:00-04:00"),p=Date.parse(a.monthEnd+"T23:59:59-04:00");let m=0,g=0,d=0,u=0,h=0,f=0,y=0;const v={contacted:0,connected:0,meeting:0,proposal:0,won:0,recycled:0},x={},S=[];let w=!1;const k=[];for(const $ of t){if(!($!=null&&$.pipelineKey))continue;const C={key:String($.key||""),newLeads:0,meetings:0,activeLeads:0},[O,F]=await Promise.all([e.callStreakAPI(`/pipelines/${$.pipelineKey}`).catch(()=>null),e.callStreakAPI(`/pipelines/${$.pipelineKey}/boxes`).catch(()=>null)]);if(!Array.isArray(F))continue;w=!0,k.push(C);const E=P=>{var R,j;return((j=(R=O==null?void 0:O.stages)==null?void 0:R[P])==null?void 0:j.name)||""},I=((O==null?void 0:O.fields)||[]).filter(P=>["fit","interest","next steps"].includes(String(P.name||"").toLowerCase()));for(const P of F){h++;const R=P.creationTimestamp||0;if(R>=l&&R<=i&&(m++,C.newLeads++,P.name&&S.push(String(P.name))),e.classifyStage(E(P.stageKey))!=="recycled")for(const b of I){const A=(_=P.fields)==null?void 0:_[b.key];(A==null||A===""||Array.isArray(A)&&!A.length)&&(x[b.name]=x[b.name]||[]).push(String(P.name||P.boxKey))}R>=c&&R<=p&&g++;const j=e.classifyStage(E(P.stageKey));if(v[j]=(v[j]||0)+1,j==="recycled"?f++:C.activeLeads++,j==="won"&&y++,cl.includes(j)){u++;const b=P.lastStageChangeTimestamp||0;b>=l&&b<=i&&(d++,C.meetings++)}}}if(!w)return null;const T=Dn(n.start,n.monthEnd)+1,D=n.isCurrent?r*n.days/T:r;return{newLeads:m,prevNewLeads:g,target:r,pct:we(m,D),meetings:d,meetingsTotal:u,activeLeads:h-f,totalLeads:h,funnel:v,won:y,fieldGaps:x,newNames:S,byCompany:k,soFar:D}}async function pl(e,t,n,a){const s=Qa(t,a);if(!e.linalysisFetch||!s.length)return null;const o=await e.linalysisFetch({emails:s,start:n.start,end:n.end}),r=((o==null?void 0:o.accounts)||[]).find(l=>l.ok&&l.to);return r?{email:r.email,days:r.days||0,from:r.from||null,to:r.to,missing:r.missing||[]}:null}function ml(e){const t=[];for(let n=e.start;n<=e.monthEnd;n=Dt(n,1))new Date(n+"T12:00:00Z").getUTCDay()===1&&t.push(n);return t}function ul(e,t,n,a,s,o,r,l){const i=[],c=Qa(e,a),p=t.network,m=t.engage,g=t.promote,d=t.profile,u=t.services||{network:!0,engage:!0};if(u.network)if(!s)i.push({col:"weeks",level:"missing",area:"Network",what:"No Straight-in report linked to this client.",effect:"No invitations, acceptance or opportunities in the report.",owner:"Straight-in links page"});else if(!p)i.push({col:"weeks",level:"missing",area:"Network",what:"The Straight-in report link did not answer.",effect:"No network numbers.",owner:"Straight-in links page"});else{const h=de(),f=k=>Dt(k,11),y=new Set(p.weeks.map(k=>k.weekStart)),v=ml(n).filter(k=>k<=h&&!y.has(k)),x=v.filter(k=>f(k)<=h),S=v.filter(k=>f(k)>h),w=k=>k.slice(5).replace("-","/");p.pending?i.push({col:"weeks",level:"missing",area:"Network",what:`No Straight-in week of ${n.label} received yet.`,effect:"No network numbers for the month.",owner:"Straight-in (weekly links)"}):v.length&&p.source!=="straightin-monthly"&&i.push({col:"weeks",level:"partial",area:"Network",what:[x.length?`Straight-in weeks late: ${x.map(w).join(", ")}.`:"",S.length?`Not in yet: ${S.map(k=>`${w(k)} (due about ${w(f(k))})`).join(", ")}.`:""].filter(Boolean).join(" "),effect:`Network covers ${p.weeks.length} of ${p.weeks.length+v.length} weeks; totals are understated until they arrive.`,owner:"Straight-in (weekly links)"});for(const k of p.missingCampaigns||[])i.push({col:"weeks",level:"partial",area:"Network",what:`No report for the ${k} campaign.`,effect:"That campaign is not counted.",owner:"Straight-in links page"});for(const k of p.staleCampaigns||[])i.push({col:"weeks",level:"partial",area:"Network",what:`${k}: last Straight-in week is before ${n.label}.`,effect:"Stale campaign numbers.",owner:"Straight-in (weekly links)"});p.opportunities>p.namedOpps.length&&i.push({col:"opps",level:p.namedOpps.length?"partial":"missing",area:"Network",what:`${p.opportunities-p.namedOpps.length} of ${p.opportunities} opportunities have no name or company.`,effect:"Each Straight-in link lists only its own week; older weeks need their own link kept.",owner:"Platform: keep every weekly link"})}if(u.engage)if(!o)i.push({col:"pipeline",level:"missing",area:"Engage",what:"No Streak pipeline linked.",effect:"No leads or pipeline in the report.",owner:"Admin (company pipeline key)"});else if(!m)i.push({col:"pipeline",level:"missing",area:"Engage",what:"Streak did not answer for this pipeline.",effect:"No leads or pipeline.",owner:"Streak API key"});else{for(const[h,f]of Object.entries(m.fieldGaps||{})){if(!f.length)continue;const y=f.length<=6?`: ${f.join(", ")}`:"";i.push({col:"fields",level:f.length>=m.activeLeads?"missing":"partial",area:"Engage",what:`Streak "${h}" empty on ${f.length} of ${m.activeLeads} active accounts${y}.`,effect:h.toLowerCase()==="next steps"?"No per-account next action in the report.":"Incomplete hot list (high fit, high interest).",owner:"Account team (Streak)"})}m.meetingsTotal===0&&(m.funnel.meeting||0)===0&&i.push({col:"fields",level:"partial",area:"Engage",what:"No account at a meeting stage, or the pipeline has no dated meeting field.",effect:"Meetings held cannot be reported.",owner:"Pipeline template"})}t.promoteInPlan&&!e.socialId?i.push({col:"social",level:"missing",area:"Promote",what:"No social.gershon.ai client linked.",effect:"No posts or engagement.",owner:"Registry"}):t.promoteInPlan&&!g&&i.push({col:"social",level:"missing",area:"Promote",what:"No social data for the month (no account collecting, or the Promote key was refused).",effect:"No posts or engagement in the report.",owner:"social.gershon.ai"}),u.network&&(c.length?r?d?d.missing.length&&i.push({col:"profile",level:"partial",area:"Profile",what:`Linalysis opening values missing: ${d.missing.map(h=>h.replace(/_/g," ")).join(", ")}.`,effect:"Those figures show a value but no monthly change.",owner:"Linalysis"}):i.push({col:"profile",level:"missing",area:"Profile",what:`Linalysis has no capture in ${n.label} for ${c.join(", ")}.`,effect:"No LinkedIn profile block.",owner:"Linalysis extension"}):i.push({col:"profile",level:"missing",area:"Profile",what:"LINALYSIS_REPORT_KEY is not set on this app.",effect:"No LinkedIn profile or company-page block.",owner:"Cloudflare Pages secret"}):i.push({col:"profile",level:"missing",area:"Profile",what:"No Linalysis account mapped to this client.",effect:"No LinkedIn profile or company-page block.",owner:"Registry (linalysis email)"})),gl(Pt(e,a)).length||i.push({col:"recipient",level:"missing",area:"Delivery",what:"No client recipient email set.",effect:`The report goes to ${a.internalEmail} only.`,owner:"Targets & recipients"}),m&&p&&!p.pending&&m.newLeads!==p.opportunities&&i.push({col:"goal",level:"decision",area:"Goal",what:`"Qualified lead" has two counts: ${m.newLeads} new Streak accounts vs ${p.opportunities} Straight-in opportunities.`,effect:`The ${m.target}/month goal reads ${we(m.newLeads,m.target)}% or ${we(p.opportunities,m.target)}% depending on the source.`,owner:"Olivier"});for(const h of i)h.col&&!h.fix&&(h.fix=Wo(h.col,{streakUrl:l,no:e.no}));return i}const gl=e=>e.split(/[,;\s]+/).map(t=>t.trim()).filter(t=>t.includes("@"));function fl(e,t,n,a,s={},o=!0){const r=e.campaigns||[];if(r.length<2)return;const l=(t==null?void 0:t.campaigns)||[],i=new Set;return r.map(c=>{const p=c.toLowerCase(),m=l.map((T,D)=>T.account===c&&!i.has(D)?D:-1).filter(T=>T>=0),g=m.length?m:l.map((T,D)=>!T.account&&T.label.toLowerCase().includes(p)&&!i.has(D)?D:-1).filter(T=>T>=0);g.forEach(T=>i.add(T));const d=g.map(T=>l[T]),u=d.reduce((T,D)=>T+D.sent,0),h=d.reduce((T,D)=>T+D.accepted,0),f=d.length?{label:d.map(T=>T.label).join(" + "),sent:u,accepted:h,rate:u?Math.round(h/u*1e3)/10:0,opportunities:d.reduce((T,D)=>T+D.opportunities,0)}:null,y=Object.keys(s).find(T=>s[T]===c)||Object.keys(e.accountKeys||{}).find(T=>e.accountKeys[T]===c),v=y?((n==null?void 0:n.byCompany)||[]).find(T=>T.key===y):void 0,x=a.leadsPerMonth,S=(n==null?void 0:n.soFar)!=null&&n.target?n.soFar*x/n.target:x,w=v?{newLeads:v.newLeads,target:x,pct:we(v.newLeads,S),meetings:v.meetings,activeLeads:v.activeLeads}:null,k=o&&(!e.accountPromote||e.accountPromote.includes(c));return{name:c,promote:k,network:f,engage:w}})}async function hl(e,t,n,a,s){var $;const o=s||await ve(e.COMPANIES_KV),r=ye(a),l=ye(r.prevKey),i=(await Promise.all(n.keys.map(C=>t.getCompany(e.COMPANIES_KV,C).catch(()=>null)))).filter(Boolean);n.pipeline&&!i.some(C=>C==null?void 0:C.pipelineKey)&&i.push({key:n.keys[0]||`client-${n.no}`,name:n.name,pipelineKey:n.pipeline,url:`https://www.streak.com/a/pipelines/${n.pipeline}`});const c=Ot(n,o),p=Cn(n,o),m={};for(const C of p){const O=On(C.streakUrl);O&&(m[O]=(m[O]||0)+1)}const g={},d=[];for(const C of Object.keys(m)){const O=p.filter(E=>On(E.streakUrl)===C),F=`acct-${n.no}-${O.map(E=>E.name.toLowerCase()).join("-")}`;O.length===1&&(g[F]=O[0].name),d.push({key:F,name:`${n.name} — ${O.map(E=>E.name).join(" + ")}`,pipelineKey:C,url:`https://www.streak.com/a/pipelines/${C}`})}const u=[...d,...i.filter(C=>!(C!=null&&C.pipelineKey)||!m[C.pipelineKey])];let h=c.network?await ll(e.COMPANIES_KV,n,i):[];if(c.network){const C=p.filter(F=>ia(F.straightinUrl)),O=new Set(C.map(F=>ia(F.straightinUrl)));h=[...C.map(F=>({reportId:ia(F.straightinUrl),label:F.fullName||F.name,account:F.name})),...h.filter(F=>!O.has(F.reportId))]}const f=[],y={v:""},[v,x,S,w]=await Promise.all([al(t,n,r,l,o,y).catch(C=>(f.push("promote: "+C.message),null)),h.some(C=>!C.oppsOnly)?il(h,r,l,o,n.campaigns||[]).catch(C=>(f.push("network: "+C.message),null)):Promise.resolve(null),c.engage?dl(t,u,r,l,o,(n.campaigns||[]).length||1).catch(C=>(f.push("engage: "+C.message),null)):Promise.resolve(null),c.network?pl(t,n,r,o).catch(C=>(f.push("profile: "+C.message),null)):Promise.resolve(null)]),k=c.network?yl(x,n,r,l,o):x,T=fl(n,k,S,o,g,c.promote),D={promoteWhy:c.promote&&!v&&y.v||void 0,accounts:T,no:n.no,name:n.name,keys:n.keys,promoteInPlan:c.promote,services:c,campaigns:n.campaigns||[],month:r.key,generatedAt:new Date().toISOString(),promote:v,network:k,engage:S,profile:w,gaps:[],errors:f},_=($=u.find(C=>C==null?void 0:C.pipelineKey))==null?void 0:$.pipelineKey;return D.gaps=ul(n,D,r,o,h.filter(C=>!C.oppsOnly).length>0,!!_,!!t.linalysisFetch,_?`https://www.streak.com/a/pipelines/${_}`:void 0),D}function yl(e,t,n,a,s){const o=(Ss[n.key]||[]).filter(c=>c.no===t.no),r=(Ss[a.key]||[]).filter(c=>c.no===t.no);if(!o.length&&!r.length)return e;const l=e?{...e}:{weeks:[],prevSent:0,prevAccepted:0,prevRate:0,staleCampaigns:[],missingCampaigns:[],namedOpps:[],campaigns:[],lastReport:""},i=(c,p)=>c.reduce((m,g)=>m+g[p],0);return o.length&&(l.sent=i(o,"sent"),l.accepted=i(o,"accepted"),l.messages=i(o,"messages"),l.opportunities=i(o,"opportunities"),l.followups=i(o,"followups"),l.inmails=i(o,"inmails"),l.rate=l.sent?st(l.accepted/l.sent*100):0,l.pending=!1,l.missingCampaigns=[],l.staleCampaigns=[],l.pct=we(l.rate,s.acceptTarget),l.campaigns=o.map(c=>({label:c.label,account:c.account||void 0,sent:c.sent,accepted:c.accepted,rate:c.sent?st(c.accepted/c.sent*100):0,opportunities:c.opportunities})),l.namedOpps=o.flatMap(c=>c.opps.map(p=>({name:p.name,company:p.company,title:p.title,type:"",date:p.date}))).sort((c,p)=>p.date.localeCompare(c.date)),l.lastReport=`Straight-in monthly report — ${n.label}`,l.source="straightin-monthly"),r.length&&(l.prevSent=i(r,"sent"),l.prevAccepted=i(r,"accepted"),l.prevRate=l.prevSent?st(l.prevAccepted/l.prevSent*100):0),l}async function dt(e,t,n,a,s={}){const o=ye(a),r=`v3:cm10:${o.key}:${n.no}`;if(!s.fresh)try{const i=await e.COMPANIES_KV.get(r);if(i)return JSON.parse(i)}catch{}const l=await hl(e,t,n,o.key,s.settings);try{await e.COMPANIES_KV.put(r,JSON.stringify(l),{expirationTtl:o.isCurrent?1800:43200})}catch{}return l}const bl=e=>e==null?"none":e>=80?"good":e>=40?"warn":"crit";function gn(e){var n,a,s;const t=[(n=e.promote)==null?void 0:n.pct,(a=e.network)==null?void 0:a.pct,(s=e.engage)==null?void 0:s.pct].filter(o=>o!=null);return t.length?Math.round(t.map(o=>Math.min(100,o)).reduce((o,r)=>o+r,0)/t.length):null}function vl(e,t,n){const a=t.filter(u=>u.promote),s=t.filter(u=>u.network&&!u.network.pending),o=t.filter(u=>u.engage),r=a.reduce((u,h)=>u+h.promote.posts,0),l=a.reduce((u,h)=>u+h.promote.target,0),i=s.reduce((u,h)=>u+h.network.sent,0),c=s.reduce((u,h)=>u+h.network.accepted,0),p=i?st(c/i*100):0,m=o.reduce((u,h)=>u+h.engage.newLeads,0),g=o.reduce((u,h)=>u+h.engage.target,0),d=t.map(gn).filter(u=>u!=null);return{month:e,clients:t,totals:{posts:r,postsTarget:l,postsPct:we(r,l),engagement:a.reduce((u,h)=>u+h.promote.engagement,0),sent:i,accepted:c,rate:p,ratePct:we(p,n.acceptTarget),opportunities:s.reduce((u,h)=>u+h.network.opportunities,0),newLeads:m,leadsTarget:g,leadsPct:we(m,g),meetings:o.reduce((u,h)=>u+h.engage.meetings,0),score:d.length?Math.round(d.reduce((u,h)=>u+h,0)/d.length):null}}}const ke={asOf:"2026-10-13",source:"Straight-in weekly sheet (Mar 2021 to Jun 2026), client.gershonCRM Straight-in reports (Jul to Sep 2026) and the Gershon finance roster (Invoices 2026, Old Clients)",clientsRun:71,totalOpportunities:5669,lifetimeMeanMonths:16.3,lifetimeMedianMonths:9.3,campaignMeanMonths:8.7,campaignMedianMonths:4.8,oppsPerClientMean:80,oppsPerClientMedian:25,oppsPerClientMonthMean:6.9,oppsPerClientMonthMedian:5,acceptanceRate:31.1,invitesPerClientMonth:579,retention:{1:1,2:.971,3:.956,6:.719,9:.554,12:.379,18:.274,24:.183,36:.133,48:.089,60:.089},survivalCurve:[[0,1],[1.63,.9853],[1.71,.9706],[2.93,.9557],[3.26,.94],[3.98,.9246],[4.1,.9089],[4.11,.8935],[4.13,.8781],[4.16,.8627],[4.21,.847],[4.74,.831],[4.77,.815],[4.93,.7994],[5,.7837],[5.43,.7674],[5.56,.751],[5.76,.7347],[5.94,.7187],[6.05,.7028],[6.17,.6868],[6.38,.6708],[6.45,.6545],[6.97,.6385],[7.01,.6221],[7.24,.6058],[7.78,.5889],[7.96,.5721],[8.38,.5542],[9.07,.5364],[9.13,.5017],[9.31,.4838],[9.49,.4665],[9.84,.4486],[10.76,.4307],[10.97,.4134],[11.05,.3962],[11.97,.379],[13.59,.3609],[14.57,.3437],[14.67,.3266],[15.97,.3094],[16.35,.2912],[16.51,.274],[19.13,.2569],[20.03,.2398],[21.02,.2213],[21.09,.2029],[23.09,.1826],[28.68,.1598],[30.71,.1332],[40.89,.0888]],rampOppsByMonth:[4.4,7.2,7.6,7.9,8.7,7.8,7.8,5.8,4,6.9,5.5,8.5],rampClients:[71,69,64,58,44,37,28,28,23,14,12,11],retentionSample:68,signingsByYear:{2021:9,2022:24,2023:17,2024:16,2025:10,2026:8}},qo={200:{name:"MAbSilico",start:"2020-05",campaignStart:"2021-04",months:[["2021-04",700,125,6],["2021-05",613,310,4],["2021-06",245,121,18],["2021-07",393,184,11],["2021-08",447,223,20],["2021-09",398,174,17],["2021-10",448,179,13],["2021-11",525,223,20],["2021-12",200,79,6],["2022-01",484,209,30],["2022-02",400,260,21],["2022-03",509,167,28],["2022-04",325,156,12],["2022-05",200,0,0],["2022-06",375,200,8],["2022-07",475,219,14],["2022-08",553,202,7],["2022-09",522,243,6],["2022-10",860,336,70],["2022-11",709,297,52],["2022-12",449,204,38],["2023-01",772,461,25],["2023-02",625,278,41],["2023-03",600,277,28],["2023-04",702,378,27],["2023-05",866,444,23],["2023-06",672,240,5],["2023-07",713,332,76],["2023-08",556,251,27],["2023-09",483,305,48],["2023-10",655,357,40],["2023-11",525,277,29],["2023-12",480,205,15],["2024-01",600,266,27],["2024-02",550,247,23],["2024-03",525,283,28],["2024-04",661,284,20],["2024-05",500,240,18],["2024-06",500,292,39],["2024-07",603,305,26],["2024-08",500,245,37],["2024-09",625,410,26],["2024-10",516,265,27],["2024-11",501,236,21],["2024-12",521,202,29],["2025-01",500,244,24],["2025-02",500,178,22],["2025-03",605,241,15],["2025-04",364,120,14],["2025-05",519,161,13],["2025-06",365,176,20],["2025-07",551,149,16],["2025-08",582,130,16],["2025-09",907,259,25],["2025-10",606,251,20],["2025-11",533,166,12],["2025-12",502,123,6],["2026-01",635,225,10],["2026-02",729,222,16],["2026-03",959,270,13],["2026-04",548,108,8],["2026-05",569,117,2],["2026-06",633,156,5]]},175:{name:"Finance Montreal",start:"2023-01",campaignStart:"2023-02",months:[["2023-02",481,0,0],["2023-03",608,225,0],["2023-04",451,540,35],["2023-05",600,319,41],["2023-06",400,215,18],["2023-07",648,310,31],["2023-08",526,188,27],["2023-09",472,186,8],["2023-10",625,327,3],["2023-11",525,269,3],["2023-12",450,229,2],["2024-01",625,302,4],["2024-02",606,280,4],["2024-03",570,293,7],["2024-04",595,268,10],["2024-05",475,250,4],["2024-06",500,201,4],["2024-07",551,269,9],["2024-08",875,306,13],["2024-09",1321,491,29],["2024-10",1047,330,19],["2024-11",1104,350,22],["2024-12",1220,386,26],["2025-01",1073,403,14],["2025-02",548,147,9],["2025-03",676,162,13],["2025-04",876,295,14],["2025-05",1007,377,15],["2025-06",1150,481,20],["2025-07",1001,358,9],["2025-08",1039,386,12],["2025-09",1411,293,14],["2025-10",1197,390,10],["2025-11",1101,441,12],["2025-12",1032,366,10],["2026-01",1484,379,13],["2026-02",1512,515,22],["2026-03",1633,539,34],["2026-04",1128,404,12],["2026-05",1225,429,14],["2026-06",1475,481,25]]},233:{name:"Valos",start:"2025-01",campaignStart:"2025-01",months:[["2025-01",250,49,0],["2025-02",525,131,2],["2025-03",650,232,11],["2025-04",500,174,13],["2025-05",560,178,11],["2025-06",470,130,3],["2025-07",494,99,8],["2025-08",469,53,3],["2025-09",526,189,9],["2025-10",606,127,11],["2025-11",596,160,6],["2025-12",474,151,8],["2026-01",650,143,14],["2026-02",529,163,12],["2026-03",787,236,14],["2026-04",559,98,11],["2026-05",479,80,6],["2026-06",469,92,4]]},229:{name:"Altavia",start:"2025-03",campaignStart:"2025-03",months:[["2025-03",625,168,3],["2025-04",500,135,8],["2025-05",500,186,7],["2025-06",626,256,8],["2025-07",500,168,8],["2025-08",500,188,8],["2025-09",570,157,5],["2025-10",666,209,0],["2025-11",551,150,4],["2025-12",539,86,2],["2026-01",692,145,0],["2026-02",428,171,5],["2026-03",500,110,5],["2026-04",550,157,2],["2026-05",600,195,4],["2026-06",750,222,4]]},212:{name:"WALLIX",start:"2024-05",campaignStart:"2024-06",months:[["2024-06",500,144,6],["2024-07",602,207,5],["2024-08",500,155,7],["2024-09",721,224,4],["2024-10",501,152,7],["2024-11",610,113,2],["2024-12",610,258,5],["2025-01",500,239,4],["2025-02",506,73,1],["2025-03",573,99,2]]},246:{name:"Enzymicals AG",start:"2026-07",campaignStart:"2026-07",months:[]},245:{name:"PhiTech Bioinformatics",start:"2026-06",campaignStart:"2026-06",months:[["2026-06",259,50,5]]},248:{name:"Meteor Biotech",start:"2026-07",campaignStart:"2026-07",months:[]},247:{name:"Flying Secoya",start:"2026-07",campaignStart:"2026-07",months:[]},250:{name:"Amphasys",start:null,campaignStart:null,months:[]}},_a="2026-07";function Yt(e){let t=1;for(const[n,a]of ke.survivalCurve)if(n<=e)t=a;else break;return t}const xl=(()=>{const e=Yt(12),t=Yt(36);return e>0&&t>0?1-Math.pow(t/e,1/24):.03})();function Ln(e,t){const n=Math.max(0,e),a=Yt(n);if(a<=0)return 0;const s=Math.min(1,Yt(n+t)/a),o=Math.pow(1-xl,t);return n>=12?Math.min(s,o):s}function Yo(e,t=12){let n=0;for(let a=1;a<=t;a++)n+=Ln(e,a);return Math.round(n*10)/10}function wl(e,t=60){return Math.round((e+Yo(e,t))*10)/10}const Ts=(e,t)=>{const[n,a]=e.split("-").map(Number),[s,o]=t.split("-").map(Number);return(s-n)*12+(o-a)},la=e=>Math.round(e*10)/10;function kl(e,t,n){const a=n.slice(0,7),s=e?Math.max(0,Ts(e.slice(0,7),a)+(Number(n.slice(8,10))-1)/30):null,o=t.filter(S=>S.sent>0||S.accepted>0||S.opportunities>0),r=o.filter(S=>!S.partial),l=o.reduce((S,w)=>S+w.opportunities,0),i=r.slice(-3),c=i.length?i.reduce((S,w)=>S+w.opportunities,0)/i.length:null,p=r.length,m=S=>ke.rampOppsByMonth[Math.min(ke.rampOppsByMonth.length-1,S)]??ke.oppsPerClientMonthMean,g=S=>{const w=Math.min(1,r.length/3);return w*(c??0)+(1-w)*m(p+S-1)},d=o.length?o[o.length-1].month:null,h=d!=null&&Ts(d,a)>3?"inactive":s==null&&!o.length?"none":r.length>=3?"run-rate":r.length===0?"ramp":"blend",f=s??0;let y=0,v=0,x=0;for(let S=1;S<=12&&h!=="inactive"&&h!=="none";S++){const w=g(S),k=Ln(f,S);S<=3&&(y+=w,v+=w*k),x+=w*k}return{tenureMonths:s==null?null:la(s),monthsWithData:o.length,totalOpportunities:l,avgPerMonth:o.length?la(l/o.length):0,last3Avg:c==null?null:la(c),vsBenchmarkPct:c==null?null:Math.round(c/ke.oppsPerClientMonthMean*100),stay3:s==null?null:Math.round(Ln(f,3)*100),stay6:s==null?null:Math.round(Ln(f,6)*100),stay12:s==null?null:Math.round(Ln(f,12)*100),expectedMonthsNext12:s==null?null:Yo(f,12),expectedLifetime:s==null?null:wl(f),next3RunRate:Math.round(y),next3Expected:Math.round(v),next12Expected:Math.round(x),basis:h,lastDataMonth:d,series:t}}function Ls(){let e=0,t=0;for(let a=1;a<=60;a++){const s=Yt(a-1);e+=s,t+=s*(ke.rampOppsByMonth[Math.min(ke.rampOppsByMonth.length-1,a-1)]??ke.oppsPerClientMonthMean)}const n=ke.rampOppsByMonth.slice(0,3).reduce((a,s)=>a+s,0);return{expectedMonths:la(e),expectedOpportunities:Math.round(t),firstQuarterOpps:Math.round(n),stay6:Math.round(Yt(6)*100),stay12:Math.round(Yt(12)*100)}}const El="1.4.56",Sl="<title>client.gershonCRM — Client Performance Dashboard</title>",$l="<title>Client by Gershon.AI — Client Performance Dashboard</title>",Cl=[[Sl,$l],['<span class="font-bold tracking-tight">client.gershonCRM</span>','<span class="font-bold tracking-tight">Client by Gershon.AI</span>'],[">Gershon Consulting — Internal Use Only</p>",">Client by Gershon.AI · v"+El+" · Internal use only</p>"]],Ns=[["<title>Straight-in Week Drop | client.gershonCRM</title>","<title>Straight-in Week Drop | Client by Gershon.AI</title>"],["<title>Campaign Effectiveness — client.gershonCRM</title>","<title>Campaign Effectiveness — Client by Gershon.AI</title>"],['<p class="font-bold text-sm leading-tight">client.gershonCRM</p>','<p class="font-bold text-sm leading-tight">Client by Gershon.AI</p>'],["Collected from social.gershonCRM.com","Collected from social.gershoncrm.com"],["Gershon Consulting — client reporting","Client reporting"],[" · client.gershonCRM</title>"," · Client by Gershon.AI</title>"],['<span>Gershon<span class="tag">Client results</span></span>','<span>Client<span class="tag">by Gershon.AI</span></span>']],Ea="#FE1B04",Ps="#D91600";function Il(e){return e.split("bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700").join("bg-["+Ea+"] hover:bg-["+Ps+"]").split("bg-gradient-to-br from-blue-600 to-indigo-600").join("bg-["+Ea+"]").split("bg-gradient-to-br from-blue-50 via-white to-indigo-50").join("bg-gradient-to-br from-red-50 via-white to-red-50").replace(/\b(bg|text)-(blue|indigo)-(500|600)\b/g,(t,n)=>n+"-["+Ea+"]").replace(/\b(bg|text)-(blue|indigo)-700\b/g,(t,n)=>n+"-["+Ps+"]").replace(/\b(bg|text)-(blue|indigo)-(50|100)\b/g,(t,n,a,s)=>n+"-red-"+s)}function Al(e){e.use("*",async(t,n)=>{if(await n(),!(t.res.headers.get("content-type")||"").includes("text/html"))return;const s=new URL(t.req.url).pathname==="/";let o=await t.res.text();for(const[l,i]of s?Cl.concat(Ns):Ns)o=o.split(l).join(i);s&&(o=Il(o));const r=new Headers(t.res.headers);r.delete("content-length"),t.res=new Response(o,{status:t.res.status,headers:r})})}const Ml=(e,t)=>{const[n,a]=e.split("-").map(Number);return new Date(Date.UTC(n,a-1+t,15)).toISOString().slice(0,7)};async function Ua(e,t,n,a){var p;const s=qo[n.no],o=Ot(n,a).network,r=o?((s==null?void 0:s.months)||[]).map(([m,g,d,u])=>({month:m,sent:g,accepted:d,opportunities:u,live:!1})):[],l=de().slice(0,7);if(o)for(let m=_a;m<=l;m=Ml(m,1))try{const d=(await dt(e,t,n,m,{settings:a})).network;d&&!d.pending&&(d.sent||d.accepted||d.opportunities)&&r.push({month:m,sent:d.sent,accepted:d.accepted,opportunities:d.opportunities,live:!0,partial:m===l||ye(m).isCurrent})}catch{}const i=((p=r.find(m=>m.sent||m.accepted||m.opportunities))==null?void 0:p.month)||null,c=(s==null?void 0:s.start)||i;return{no:n.no,name:n.name,start:c,...kl(c,r,de())}}function Tl(e,t){Al(e),e.get("/api/v3/history",async n=>{const a=await ve(n.env.COMPANIES_KV),s=`v3:hist2:${de()}`;if(n.req.query("fresh")!=="1")try{const c=await n.env.COMPANIES_KV.get(s);if(c)return n.json(JSON.parse(c))}catch{}const o=[];for(const c of he)o.push(await Ua(n.env,t,c,a));const r=o.filter(c=>c.monthsWithData>0&&c.basis!=="inactive"&&c.basis!=="none"),l={clients:r.length,next3Expected:r.reduce((c,p)=>c+p.next3Expected,0),next3RunRate:r.reduce((c,p)=>c+p.next3RunRate,0),next12Expected:r.reduce((c,p)=>c+p.next12Expected,0),expectedClientsIn6:Math.round(r.reduce((c,p)=>c+(p.stay6??0),0)/100*10)/10,expectedClientsIn12:Math.round(r.reduce((c,p)=>c+(p.stay12??0),0)/100*10)/10,paceVsHistoryPct:(()=>{const c=r.filter(p=>p.last3Avg!=null);return c.length?Math.round(c.reduce((p,m)=>p+m.last3Avg,0)/c.length/ke.oppsPerClientMonthMean*100):null})()},i={benchmarks:ke,newClient:Ls(),portfolio:l,clients:o.map(c=>({...c,series:c.series.slice(-24)})),generatedAt:new Date().toISOString()};try{await n.env.COMPANIES_KV.put(s,JSON.stringify(i),{expirationTtl:1800})}catch{}return n.json(i)}),e.get("/api/v3/history/:no",async n=>{const a=ct(n.req.param("no"));if(!a)return n.json({error:"Unknown client number"},404);const s=await ve(n.env.COMPANIES_KV),o=await Ua(n.env,t,a,s);return n.json({benchmarks:ke,newClient:Ls(),client:o})})}const Ds="__signing_key__",Ll="34957ce297ae507f5295009c67d998acec55edff9ab5343726ea734f8e7235bf",Nl="gershon-client-report",ts=e=>Array.from(new Uint8Array(e)).map(t=>t.toString(16).padStart(2,"0")).join(""),Ba=new TextEncoder;async function Pl(e){return ts(await crypto.subtle.digest("SHA-256",Ba.encode(e)))}async function Jo(e,t){const n=await crypto.subtle.importKey("raw",Ba.encode(e),{name:"HMAC",hash:"SHA-256"},!1,["sign"]);return ts(await crypto.subtle.sign("HMAC",n,Ba.encode(t)))}async function hn(e){if(!(typeof e!="string"||!e.trim()||e===Nl))return await Pl(e.trim().toLowerCase())===Ll?void 0:e}async function Dl(e){const t=String(e.AUTH_PASSWORD_HASH||"").trim().toLowerCase();return/^[0-9a-f]{64}$/.test(t)&&await hn(t)?t:null}const Rl=6e4,Rs=new WeakMap;async function Zo(e){const t=Rs.get(e);if(t&&Date.now()-t.at<Rl)return t.key;let n=await e.get(Ds);return(!n||!/^[0-9a-f]{64}$/.test(n))&&(n=ts(crypto.getRandomValues(new Uint8Array(32))),await e.put(Ds,n)),Rs.set(e,{key:n,at:Date.now()}),n}async function ns(e){const t=await hn(e.SESSION_SECRET);if(t)return t;const n=await hn(e.ENCRYPTION_KEY);return Jo(n||await Zo(e.COMPANIES_KV),"gershon-client/session-signing/v1")}async function Xo(e){return await hn(e.REPORT_LINK_SECRET)||await hn(e.SESSION_SECRET)||await hn(e.ENCRYPTION_KEY)||Jo(await Zo(e.COMPANIES_KV),"gershon-client/report-links/v1")}const pt="Client",fn=e=>String(e??"").replace(/[\r\n]+/g," ").replace(/\s+/g," ").trim();function mt(e,t,n,a=[]){const s=(Array.isArray(a)?a:[a]).filter(o=>o!==!1&&o!=null).map(fn).filter(Boolean).join(" · ");return[`${fn(e)} by Gershon.AI`,fn(t)||"Gershon Consulting",fn(n),s].filter(Boolean).join(" - ")}const Ol=e=>/ by Gershon\.AI - /.test(String(e||"")),jl=e=>e.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]);function _l(e,t){const n=`<div style="margin-top:18px;padding-top:8px;border-top:1px solid #e5e7eb;font-size:11px;color:#6b7280;font-family:Arial,Helvetica,sans-serif;">${jl(t)}</div>`;return/<\/body>/i.test(e)?e.replace(/<\/body>/i,`${n}</body>`):e+n}function Ul(e,t=""){let n=fn(e);const a=[];let s;for(;s=n.match(/^\[([^\]]*)\]\s*/);){const d=s[1].trim();a.push(/^\d+$/.test(d)?`Task #${d}`:d),n=n.slice(s[0].length)}/^TEST\b/i.test(n)&&(a.push("TEST"),n=n.replace(/^TEST\b\s*[-—:]?\s*/i,""));const o=a.length?a.join(" · "):null;if(Ol(n))return{subject:n,footer:o};const r=n.match(/^(\S+)?\s*(Weekly|Monthly) Report — (\d+)% of target · (\d+) (new leads|leads) — (.+)$/);if(r){const[,d,u,h,f,y,v]=r,x=d==="🔴"||d!=="🟢"&&d!=="🟡"&&Number(h)<75,S=u==="Weekly"?v.replace(/^Week of\s+/i,"week of "):v;return{subject:mt(pt,"All clients",`${u} report ${S}`,[`${x?"⚠ ":""}${h}% of target`,`${f} ${y}`]),footer:o}}const l=n.match(/^GC Pipeline Next Due Dates — (.+)$/);if(l)return{subject:mt(pt,"Gershon Consulting",`Pipeline next due dates ${l[1]}`),footer:o};const i=n.match(/^(.+?) — your (.+?) results with Gershon$/);if(i){const d=String(t||"").match(/This month: ([^<]+?)\. Every action builds on the last\./);return{subject:mt(pt,i[1],`${i[2]} results`,d?d[1].split(" · "):[]),footer:o}}const c=n.match(/^GC Monthly review — (.+?) — (\d+)% of plan$/);if(c)return{subject:mt(pt,"All clients",`${c[1]} monthly review`,[`${Number(c[2])<40?"⚠ ":""}${c[2]}% of plan`]),footer:o};const p=n.match(/^Gershon × Straight-in — (.+?): (leads [\d.]+% of goal) · (acceptance .+)$/);if(p)return{subject:mt(pt,"Straight-in",`${p[1]} results`,[p[2],p[3]]),footer:o};const m=n.match(/^GC Data gaps — (.+?) — (\d+) items? before the reports go out$/);if(m)return{subject:mt(pt,"All clients",`${m[1]} data gaps`,[Number(m[2])?`⚠ ${m[2]} item${m[2]==="1"?"":"s"} before the reports go out`:"all data in"]),footer:o};const g=n.match(/^Client reports (.+?): (\d+) sent, (\d+) held back$/);return g?{subject:mt(pt,"All clients",`Monthly client reports ${g[1]}`,[`${g[2]} sent`,Number(g[3])>0&&`⚠ ${g[3]} held back`]),footer:o}:{subject:fn(e),footer:null}}function Bl(e,t){return mt(pt,"Gershon Consulting",t?"Password reset":"Your login is ready",[e])}function Fl(e){return mt(pt,"Gershon Consulting","Your access to client results",[e])}const Qo="GC Client Report",Os="GC Client Reports <",rt="#12211d",Kl="#1f6f5c",js="#FE1B04";function Gl(e){const t=String(e||"").trim(),n=t.match(/<([^>]+)>/),a=(n?n[1]:t).trim();if(!a)return t;const s=n?t.slice(0,t.indexOf("<")).replace(/"/g,"").trim():"";return/^GC\s/.test(s)?t:`${Qo} <${a}>`}const Hl=/(^|\s)(Weekly|Monthly) Report — /,as="Gershon.AI · Promote · Network · Engage";function er(e){return!!e&&typeof e.subject=="string"&&Hl.test(e.subject)&&typeof e.html=="string"&&e.html.includes(as)}function Wl(e,t=new Date){let n=e;const a=(o,r)=>{n=n.split(o).join(r)},s=t.toLocaleString("en-US",{timeZone:"America/New_York",dateStyle:"medium",timeStyle:"short"});return a('<body style="margin:0;padding:0;background:#f1f5f9;','<body style="margin:0;padding:0;background:#ffffff;'),n=n.replace(/(<body style="[^"]*?)color:#1e293b;/,`$1color:${rt};`),a("max-width:960px;margin:0 auto;padding:20px 16px 40px;","max-width:680px;margin:0 auto;padding:0 16px 32px;background:#ffffff;"),a('<div style="background:linear-gradient(135deg,#4f46e5,#7c3aed);border-radius:14px;padding:26px 28px;color:#fff;">',`<div style="height:4px;background:${js};line-height:4px;font-size:0;">&nbsp;</div>
  <div style="padding:20px 0 16px;border-bottom:1px solid #e5e7eb;margin-bottom:6px;color:${rt};">`),a(`<div style="font-size:12px;color:rgba(255,255,255,.75);letter-spacing:2px;text-transform:uppercase;">${as}</div>`,`<div style="font-size:11px;color:${js};letter-spacing:2px;text-transform:uppercase;font-weight:700;">GC Client Report · Promote · Network · Engage</div>`),a('<h1 style="margin:6px 0 2px;font-size:24px;font-weight:800;">',`<h1 style="margin:6px 0 2px;font-size:23px;font-weight:800;color:${rt};">`),a('<div style="font-size:13px;color:rgba(255,255,255,.85);">','<div style="font-size:13px;color:#4b5563;">'),a('<td valign="top" style="width:33.33%;background:#fff;border:1px solid #e2e8f0;border-radius:8px;">','<td valign="top" style="display:block;width:auto;background:#fff;border:1px solid #e5e7eb;border-radius:8px;margin:0 0 8px;">'),a('<td style="width:10px;"></td>','<td style="display:block;height:0;"></td>'),a('style="width:33.33%;padding:14px 12px;background:#fff;border:1px solid #e2e8f0;border-radius:10px;"','style="width:33.33%;padding:12px 10px;background:#fff;border:1px solid #e5e7eb;"'),a("border-spacing:10px 14px;margin:2px 0 6px;","border-spacing:0;margin:12px 0 6px;table-layout:fixed;"),a("background:#eef2ff;color:#4f46e5;","background:#fff5f5;color:#d11200;"),a("color:#6366f1;",`color:${rt};`),a("color:#0ea5e9;",`color:${rt};`),a("color:#1e293b;",`color:${rt};`),a("color:#7c3aed;",`color:${rt};`),a("color:#8b5cf6;",`color:${rt};`),a('<div style="font-size:10px;color:#94a3b8;margin-top:1px;">likes+comments+shares</div>','<div style="font-size:10px;color:#94a3b8;margin-top:1px;">likes · comments · shares</div>'),a('font-size:10px;color:#fff;font-weight:700;" title=',`font-size:10px;color:${rt};font-weight:700;" title=`),a("background:#6366f1;","background:#a5b4fc;"),a("background:#8b5cf6;","background:#c4b5fd;"),a("background:#22c55e;","background:#86efac;"),n=n.replace(/(<div style="font-size:19px;font-weight:800;color:[^;"]+;line-height:1\.1;">)0(<\/div>\s*<div[^>]*>Followers<\/div>\s*<div[^>]*>)\+0 last (?:7|30)d(<\/div>)/g,"$1—$2not collected$3"),n=n.replace(/<div style="text-align:center;padding:24px 0 0;font-size:11px;color:#94a3b8;">[\s\S]*?<\/div>(\s*<\/div><\/body>)/,`<div style="border-top:1px solid #e5e7eb;margin-top:8px;padding:14px 0 0;font-size:11px;line-height:1.5;color:#64748b;">Source: <a href="https://client.gershoncrm.com" style="color:${Kl};">client.gershoncrm.com</a> — Promote (social.gershon.ai) · Network (Straight-in) · Engage (Streak CRM) · Data as of ${s} ET</div>$1`),n}function zl(e,t=new Date){return er(e)?{...e,from:Gl(e.from),html:Wl(e.html,t)}:e}function Vl(e){if(!e||typeof e.subject!="string")return e;const{subject:t,footer:n}=Ul(e.subject,typeof e.html=="string"?e.html:"");if(t===e.subject&&!n)return e;const a=n&&typeof e.html=="string"?_l(e.html,n):e.html;return{...e,subject:t,html:a}}function ql(){const e=globalThis;if(e.__gcReportEmailStyle||typeof e.fetch!="function")return;e.__gcReportEmailStyle=!0;const t=e.fetch.bind(e);e.fetch=function(n,a){try{if((typeof n=="string"?n:n&&n.url||"")==="https://api.resend.com/emails"&&a&&typeof a.body=="string"){let o=JSON.parse(a.body);const r=a.body;a.body.includes(as)&&er(o)?o=zl(o):typeof o.from=="string"&&o.from.startsWith(Os)&&(o={...o,from:Qo+o.from.slice(Os.length-2)}),o=Vl(o);const l=JSON.stringify(o);l!==r&&(a={...a,body:l})}}catch{}return t(n,a)}}ql();const pn=[{id:"aina",label:"Aina"},{id:"olivier",label:"Olivier"}],Yl=new Set(["gmail.com","googlemail.com","yahoo.com","yahoo.fr","yahoo.co.uk","yahoo.ca","ymail.com","rocketmail.com","hotmail.com","hotmail.fr","hotmail.co.uk","hotmail.ca","outlook.com","outlook.fr","live.com","live.fr","live.ca","msn.com","icloud.com","me.com","mac.com","aol.com","aol.fr","proton.me","protonmail.com","pm.me","gmx.com","gmx.net","gmx.de","gmx.fr","web.de","t-online.de","free.fr","orange.fr","wanadoo.fr","laposte.net","sfr.fr","neuf.fr","bbox.fr","numericable.fr","videotron.ca","sympatico.ca","bell.net","rogers.com","shaw.ca","telus.net","comcast.net","verizon.net","att.net","sbcglobal.net","yandex.com","yandex.ru","mail.ru","mail.com","zoho.com","zohomail.com","tutanota.com","tuta.io","fastmail.com","hey.com","qq.com","163.com","126.com","sina.com","naver.com","libero.it","virgilio.it","tiscali.it","bluewin.ch","skynet.be","telenet.be"]),Jl=e=>String(e||"").trim().toLowerCase().split("@")[1]||"",_s=e=>{const t=Jl(e);return!t||Yl.has(t)||/^(yahoo|hotmail|outlook|live|gmx|aol)\./.test(t)},Zl=e=>String(e||"").split(/[,;\s]+/).map(t=>t.trim()).filter(t=>/.+@.+\..+/.test(t));function Rn(e){const t=Zl(e);return{pro:t.filter(n=>!_s(n)),personal:t.filter(n=>_s(n))}}const ss=e=>String(e).padStart(2,"0"),Xl=e=>{const t=+e.slice(0,4),n=+e.slice(5,7);return n===12?`${t+1}-01`:`${t}-${ss(n+1)}`},Ql=e=>{const t=+e.slice(0,4),n=+e.slice(5,7);return n===1?`${t-1}-12`:`${t}-${ss(n-1)}`};function tr(e){for(let t=1;t<=7;t++){const n=`${e}-${ss(t)}`;if(new Date(n+"T12:00:00Z").getUTCDay()===5)return n}return`${e}-01`}const ec=e=>{const t=new Date(e+"T12:00:00Z");return t.setUTCDate(t.getUTCDate()-1),t.toISOString().slice(0,10)};function Us(e,t,n=0){const a=Date.UTC(+e.slice(0,4),+e.slice(5,7)-1,+e.slice(8,10),t,n),s=new Intl.DateTimeFormat("en-US",{timeZone:"America/New_York",hourCycle:"h23",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}).formatToParts(new Date(a)),o=l=>{var i;return+(((i=s.find(c=>c.type===l))==null?void 0:i.value)||0)},r=Date.UTC(o("year"),o("month")-1,o("day"),o("hour")%24,o("minute"));return new Date(a+(a-r))}function wt(e){const t=tr(Xl(e)),n=ec(t),a=Us(t,12,0),s=Us(t,13,0),r=new Date(t+"T12:00:00Z").toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",timeZone:"UTC"}),l=r+" at 12:00 PM Eastern",i=r+" at 1:00 PM Eastern";return{reportMonth:e,friday:t,thursday:n,deadline:a,deadlineLabel:l,sendAt:s,sendLabel:i}}function mn(e){const t=e.slice(0,7);return e<=tr(t)?Ql(t):t}const nr=(e,t)=>`v3:approval:${e}:${t}`,qn=(e,t)=>`v3:delivered:${e}:${t}`;async function Yn(e,t,n){try{return JSON.parse(await e.get(nr(t,n))||"{}")}catch{return{}}}function Sa(e,t,n){const a=s=>!!e[s]&&new Date(e[s]).getTime()<=n.getTime();return t==="both"?a("aina")&&a("olivier"):a("aina")||a("olivier")}async function ar(e,t,n){const a=new TextEncoder,s=await crypto.subtle.importKey("raw",a.encode(await Xo(e)),{name:"HMAC",hash:"SHA-256"},!1,["sign"]),o=await crypto.subtle.sign("HMAC",s,a.encode(`approve:${n}:${t}`));return Array.from(new Uint8Array(o)).slice(0,16).map(r=>r.toString(16).padStart(2,"0")).join("")}async function Jn(e,t,n,a){return`${t.replace(/\/$/,"")}/approve/${n}/${a}/${await ar(e,n,a)}`}async function Bs(e,t,n,a){if(!pn.some(r=>r.id===n))return!1;const s=await ar(e,t,n);if(s.length!==a.length)return!1;let o=0;for(let r=0;r<s.length;r++)o|=s.charCodeAt(r)^a.charCodeAt(r);return o===0}const Fa="v3:auto-send-paused",ca=e=>`v3:auto-hold:${e}`,Fs=3600*24*400,St=e=>String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),tc=()=>new Date().toLocaleString("en-US",{timeZone:"America/New_York",month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})+" ET";async function $a(e){const t=["straightin",...he.map(o=>String(o.no))],[n,...a]=await Promise.all([e.get(Fa),...t.map(o=>e.get(ca(o)))]),s={};return t.forEach((o,r)=>{a[r]&&(s[o]=a[r])}),{paused:n,holds:s}}function nc(e,t){return e.replace(/<tr style="border-top:1px solid #e5e7eb;vertical-align:top">[\s\S]*?<\/tr>/g,n=>{const a=n.match(/<b>#(\d+) /);return!a||!(t.paused||t.holds[a[1]])?n:n.replace('<span style="color:#057642;font-weight:800">● Ready — goes out Friday</span>','<span style="color:#b91c1c;font-weight:800">⛔ BLOCKED — will not be sent</span>').replace("✖ Will NOT be sent</span>","✖ Will NOT be sent — ⛔ BLOCKED</span>")})}function ac(e){const t=Object.keys(e.holds).map(a=>{var s;return a==="straightin"?"Straight-in monthly report":`#${a} ${((s=he.find(o=>String(o.no)===a))==null?void 0:s.name)||""}`}),n=e.paused?`<b style="color:#b91c1c">⛔ ALL automatic sending is paused</b> <span style="color:#6e6e73">(${St(e.paused)})</span>`:t.length?`<b style="color:#b91c1c">⛔ Blocked:</b> ${St(t.join(" · "))}`:'<span style="color:#057642;font-weight:700">● Automatic sending is on</span>';return`<div style="background:#fff;border:1px solid ${e.paused||t.length?"#b91c1c":"#e5e7eb"};border-radius:12px;padding:12px 16px;margin:0 0 14px;display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap"><div>${n}</div><a href="/delivery/blocks" style="background:#FE1B04;color:#fff;text-decoration:none;border-radius:999px;padding:8px 16px;font-weight:800;font-size:13px">⛔ Block / unblock sending</a></div>`}async function Ks(e,t,n){if(!(e.res.headers.get("content-type")||"").includes("text/html"))return;let s=await e.res.text();s=nc(s,t);const o=s.indexOf(n);o>=0&&(s=s.slice(0,o)+ac(t)+s.slice(o));const r=new Headers(e.res.headers);r.delete("content-length"),e.res=new Response(s,{status:e.res.status,headers:r})}function sc(e){e.use("/api/v3/monthly/*",async(a,s)=>{if(a.req.method!=="POST")return s();const o=new URL(a.req.url).pathname;if(o!=="/api/v3/monthly/deliver"&&o!=="/api/v3/monthly/run")return s();const r=a.env.COMPANIES_KV,l=await r.get(Fa);if(o==="/api/v3/monthly/deliver"){const i=String(a.req.query("no")||""),c=l||(i?await r.get(ca(i)):null);if(c){const p=/^\d{4}-\d{2}$/.test(a.req.query("month")||"")?a.req.query("month"):mn(de()),m=l?`automatic sending paused (${l})`:`blocked (${c})`;return i&&await r.put(`v3:delivery-block:${p}:${i}`,m,{expirationTtl:Fs}),a.json({ok:!0,sent:!1,skipped:!0,blocked:!0,no:i,reason:m})}}else{const i=String(a.req.query("part")||""),c=l||(i==="straightin"?await r.get(ca("straightin")):null);if(c)return a.json({ok:!0,skipped:!0,blocked:!0,reason:l?`automatic sending paused (${l})`:`blocked (${c})`})}return s()}),e.use("/delivery",async(a,s)=>{await s(),a.req.method==="GET"&&await Ks(a,await $a(a.env.COMPANIES_KV),'<div class="card" style="overflow:auto">')}),e.use("/approve/*",async(a,s)=>{await s(),a.req.method==="GET"&&await Ks(a,await $a(a.env.COMPANIES_KV),'<form method="post">')});const t=(a,s)=>{const o=(i,c)=>`<form method="post" style="margin:0"><input type="hidden" name="id" value="${St(i)}"><input type="hidden" name="on" value="${c?"0":"1"}"><button type="submit" style="border:0;border-radius:999px;padding:8px 16px;font-weight:800;cursor:pointer;${c?"background:#057642;color:#fff":"background:#FE1B04;color:#fff"}">${c?"Unblock":"⛔ Block"}</button></form>`,r=(i,c,p)=>{const m=!!a.holds[p]||p==="all"&&!!a.paused,g=p==="all"?a.paused?`<b style="color:#b91c1c">⛔ PAUSED</b> <span style="color:#6e6e73;font-size:12px">${St(a.paused)}</span>`:'<b style="color:#057642">● On</b>':m?`<b style="color:#b91c1c">⛔ BLOCKED</b> <span style="color:#6e6e73;font-size:12px">${St(a.holds[p])}</span>`:a.paused?'<span style="color:#b76b00;font-weight:700">Paused (global)</span>':'<span style="color:#057642;font-weight:700">● Sends automatically</span>';return`<tr style="border-top:1px solid #e5e7eb"><td style="padding:12px 10px"><b>${St(i)}</b><div style="font-size:12px;color:#6e6e73">${St(c)}</div></td><td style="padding:12px 10px">${g}</td><td style="padding:12px 10px;text-align:right">${o(p,m)}</td></tr>`},l=[r("ALL automatic sending","Stops the 1st-of-month emails and the first-Friday client delivery","all"),r("Straight-in monthly report","Provider report sent on the 1st","straightin"),...he.map(i=>r(`#${i.no} ${i.name}`,"Client monthly report — first-Friday delivery",String(i.no)))].join("");return`<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Block automatic sending · Gershon</title><link rel="icon" type="image/svg+xml" href="/static/clients-icon.svg"><link rel="stylesheet" href="/static/gershon.css?v=6"></head>
<body style="background:#f6f6f7"><div style="max-width:900px;margin:0 auto;padding:24px 16px;font-family:system-ui,-apple-system,Segoe UI,sans-serif">
<div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:900;color:#FE1B04;letter-spacing:.04em">GERSHON · CLIENT REPORTS</div><a href="/delivery" style="color:#FE1B04;font-weight:700">← Client delivery</a></div>
<h1 style="margin:6px 0 4px">Block automatic sending</h1>
<p style="color:#444;margin:0 0 14px">A blocked report is <b>never sent automatically</b>, even if it was validated, until you unblock it. Sending a report by hand from the Reports page still works.</p>
${s?`<div style="background:#ecfdf3;border:1px solid #057642;color:#057642;border-radius:10px;padding:10px 14px;margin-bottom:14px;font-weight:700">${St(s)}</div>`:""}
<div style="background:#fff;border:1px solid #e5e7eb;border-radius:12px;overflow:auto"><table style="width:100%;border-collapse:collapse;font-size:14px">${l}</table></div>
</div></body></html>`},n=a=>String(a.get("authUser")||"");e.get("/delivery/blocks",async a=>n(a)?a.html(t(await $a(a.env.COMPANIES_KV),a.req.query("saved")?"Saved.":"")):a.redirect("/",302)),e.post("/delivery/blocks",async a=>{const s=n(a);if(!s)return a.text("Sign in first.",401);const o=a.env.COMPANIES_KV,r=await a.req.parseBody(),l=String(r.id||""),i=String(r.on||"")==="1";if(!(l==="all"||l==="straightin"||he.some(m=>String(m.no)===l)))return a.text("Unknown report.",400);const p=l==="all"?Fa:ca(l);return i?await o.put(p,`by ${s}, ${tc()}`,{expirationTtl:Fs}):await o.delete(p),a.redirect("/delivery/blocks?saved=1",303)})}const sr=["High","Medium","Low","Other","Missing"],Zn=()=>({High:0,Medium:0,Low:0,Other:0,Missing:0}),an=e=>String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");function oc(e){const t=String(e||"").trim().toLowerCase();return t?/\b(high|hot|strong|very|excellent|top|élev|eleve|fort|haut)|^a\b|^3\b|^5\b|🔥/.test(t)?"High":/\b(med|medium|moy|moyen|warm|average|mid)|^b\b|^2\b/.test(t)?"Medium":/\b(low|cold|weak|faible|bas|poor|none)|^c\b|^1\b/.test(t)?"Low":"Other":"Missing"}function rc(e,t){var s,o;if(t==null||t===""||Array.isArray(t)&&!t.length)return"";const n=((s=e==null?void 0:e.dropdownSettings)==null?void 0:s.items)||((o=e==null?void 0:e.tagSettings)==null?void 0:o.tags)||[],a=r=>{const l=n.find(i=>String(i.key)===String(r));return String(l?l.name??l.tag??r:r)};return Array.isArray(t)?t.map(a).join(", "):a(t)}async function ic(e,t){var o;const n=await ve(e.COMPANIES_KV),a=[];for(const r of he){if(!Ot(r,n).engage)continue;const l={no:r.no,name:r.name,active:0,fieldsFound:{fit:!1,interest:!1},fit:Zn(),interest:Zn(),otherLabels:[],pipelines:[]},i=new Set;for(const p of r.keys){const m=await t.getCompany(e.COMPANIES_KV,p).catch(()=>null);m!=null&&m.pipelineKey&&i.add(String(m.pipelineKey))}for(const p of Cn(r,n)){const m=On(p.streakUrl);m&&i.add(m)}const c=new Set;for(const p of i){const[m,g]=await Promise.all([t.callStreakAPI(`/pipelines/${p}`).catch(()=>null),t.callStreakAPI(`/pipelines/${p}/boxes`).catch(()=>null)]);if(!Array.isArray(g)){l.error="Streak did not answer for one pipeline";continue}l.pipelines.push(`https://www.streak.com/a/pipelines/${p}`);const d=(m==null?void 0:m.fields)||[],u=d.find(y=>String(y.name||"").trim().toLowerCase()==="fit"),h=d.find(y=>String(y.name||"").trim().toLowerCase()==="interest");u&&(l.fieldsFound.fit=!0),h&&(l.fieldsFound.interest=!0);const f=y=>{var v,x;return((x=(v=m==null?void 0:m.stages)==null?void 0:v[y])==null?void 0:x.name)||""};for(const y of g)if(t.classifyStage(f(y.stageKey))!=="recycled"){l.active++;for(const[v,x]of[[u,l.fit],[h,l.interest]]){const S=v?rc(v,(o=y.fields)==null?void 0:o[v.key]):"",w=oc(S);x[w]++,w==="Other"&&c.add(S)}}}l.otherLabels=[...c].slice(0,12),(i.size||l.error)&&a.push(l)}const s={active:0,fit:Zn(),interest:Zn()};for(const r of a){s.active+=r.active;for(const l of sr)s.fit[l]+=r.fit[l],s.interest[l]+=r.interest[l]}return{clients:a,total:s,generatedAt:new Date().toISOString()}}const Gs={High:"#057642",Medium:"#B88300",Low:"#8E9196",Other:"#4A7BC0",Missing:"#D92D20"},Ca=(e,t)=>t>0?Math.round(e/t*100):0;function lc(e){const t=[{no:0,name:"All clients",active:e.total.active,fit:e.total.fit,interest:e.total.interest,fieldsFound:{fit:!0,interest:!0},otherLabels:[],pipelines:[]},...e.clients],n=sr.filter(p=>p!=="Other"||t.some(m=>m.fit.Other||m.interest.Other)),a={labels:t.map(p=>p.no?`#${p.no} ${p.name} (${p.active})`:`ALL CLIENTS (${p.active})`),fit:n.map(p=>({b:p,v:t.map(m=>Ca(m.fit[p],m.active)),n:t.map(m=>m.fit[p])})),interest:n.map(p=>({b:p,v:t.map(m=>Ca(m.interest[p],m.active)),n:t.map(m=>m.interest[p])})),colors:Gs},s=JSON.stringify(a).replace(/</g,"\\u003c"),o=(p,m,g)=>`<td style="text-align:right;padding:7px 8px;${g==="Missing"&&p[g]?"color:#D92D20;font-weight:800":""}">${Ca(p[g],m)}%<span style="color:#9a9aa0;font-size:11px"> ${p[g]}</span></td>`,r=t.map(p=>`<tr style="border-top:1px solid #e5e7eb;${p.no?"":"background:#fafafa;font-weight:800"}"><td style="padding:7px 8px;white-space:nowrap">${p.no?`<b>#${p.no}</b> ${an(p.name)}`:"All clients"}${p.pipelines.map((m,g)=>` <a href="${an(m)}" target="_blank" style="color:#FE1B04;font-size:11px">pipeline${p.pipelines.length>1?" "+(g+1):""}</a>`).join("")}${p.no&&(!p.fieldsFound.fit||!p.fieldsFound.interest)?`<div style="font-size:11px;color:#D92D20">No ${[!p.fieldsFound.fit&&'"Fit"',!p.fieldsFound.interest&&'"Interest"'].filter(Boolean).join(" / ")} field in the pipeline</div>`:""}${p.error?`<div style="font-size:11px;color:#b76b00">${an(p.error)}</div>`:""}</td><td style="text-align:right;padding:7px 8px">${p.active}</td>${n.map(m=>o(p.fit,p.active,m)).join("")}<td style="width:10px"></td>${n.map(m=>o(p.interest,p.active,m)).join("")}</tr>`).join(""),l=n.map(p=>`<th style="text-align:right;padding:6px 8px;color:${Gs[p]}">${p}</th>`).join(""),i=e.clients.filter(p=>p.otherLabels.length).map(p=>`#${p.no} ${an(p.name)}: ${p.otherLabels.map(an).join(", ")}`).join(" · "),c=Math.max(260,t.length*34+70);return`<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>CRM quality — Fit &amp; Interest · Gershon</title><link rel="icon" type="image/svg+xml" href="/static/clients-icon.svg"><link rel="stylesheet" href="/static/gershon.css?v=6">
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"><\/script></head>
<body style="background:#f6f6f7"><div style="max-width:1200px;margin:0 auto;padding:24px 16px;font-family:system-ui,-apple-system,Segoe UI,sans-serif">
<div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:900;color:#FE1B04;letter-spacing:.04em">GERSHON · CRM QUALITY</div><div><a href="/dashboard" style="color:#FE1B04;font-weight:700">Dashboard</a> · <a href="/gaps" style="color:#FE1B04;font-weight:700">Data gaps</a> · <a href="?fresh=1" style="color:#FE1B04;font-weight:700">Refresh</a></div></div>
<h1 style="margin:6px 0 4px">Fit &amp; Interest in our clients' CRMs</h1>
<p style="color:#444;margin:0 0 16px">Share of <b>active accounts</b> in each client's Streak pipeline by <b>Fit</b> (how well the company matches the client's ideal US customer) and <b>Interest</b> (how engaged the contact is). <b style="color:#D92D20">Red = missing</b>. Number of active accounts in brackets.</p>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
<div style="background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:16px"><h2 style="margin:0 0 8px;font-size:17px">Fit</h2><div style="position:relative;height:${c}px"><canvas id="cFit"></canvas></div></div>
<div style="background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:16px"><h2 style="margin:0 0 8px;font-size:17px">Interest</h2><div style="position:relative;height:${c}px"><canvas id="cInt"></canvas></div></div>
</div>
<div style="background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:12px;margin-top:14px;overflow:auto"><table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr style="color:#6e6e73;font-size:11px;text-transform:uppercase"><th style="text-align:left;padding:6px 8px">Client</th><th style="text-align:right;padding:6px 8px">Active</th><th colspan="${n.length}" style="text-align:center;padding:6px 8px;color:#111">Fit</th><th></th><th colspan="${n.length}" style="text-align:center;padding:6px 8px;color:#111">Interest</th></tr><tr style="font-size:11px"><th></th><th></th>${l}<th></th>${l}</tr></thead><tbody>${r}</tbody></table>
${i?`<div style="font-size:12px;color:#6e6e73;margin-top:8px">"Other" = values that are not High / Medium / Low: ${i}</div>`:""}
<div style="font-size:11px;color:#9a9aa0;margin-top:6px">Data as of ${an(e.generatedAt.slice(0,16).replace("T"," "))} UTC · active accounts = not in a recycled stage</div></div>
</div>
<script>(function(){var D=${s};if(!window.Chart)return;
function mk(id,set){new Chart(document.getElementById(id),{type:'bar',data:{labels:D.labels,datasets:set.map(function(s){return{label:s.b,data:s.v,counts:s.n,backgroundColor:D.colors[s.b],borderColor:'#fff',borderWidth:1,barThickness:22}})},
options:{indexAxis:'y',responsive:true,maintainAspectRatio:false,scales:{x:{stacked:true,max:100,ticks:{callback:function(v){return v+'%'}},grid:{color:'#eef0f3'}},y:{stacked:true,grid:{display:false},ticks:{font:function(c){return{weight:c.index===0?'bold':'normal'}}}}},
plugins:{legend:{position:'top',align:'start',labels:{boxWidth:10,boxHeight:10}},tooltip:{callbacks:{label:function(c){return ' '+c.dataset.label+': '+c.parsed.x+'% ('+c.dataset.counts[c.dataIndex]+' accounts)'}}}}}})}
mk('cFit',D.fit);mk('cInt',D.interest);})();<\/script>
</body></html>`}function cc(e,t){const n=async s=>{const o=`v3:crmq1:${de()}`;if(s.req.query("fresh")!=="1")try{const l=await s.env.COMPANIES_KV.get(o);if(l)return JSON.parse(l)}catch{}const r=await ic(s.env,t);try{await s.env.COMPANIES_KV.put(o,JSON.stringify(r),{expirationTtl:1800})}catch{}return r},a=s=>!!String(s.get("authUser")||"");e.get("/api/v3/crm-quality",async s=>a(s)?s.json(await n(s)):s.json({error:"Unauthorized"},401)),e.get("/crm-quality",async s=>a(s)?s.html(lc(await n(s))):s.redirect("/",302))}const Hs=`<script>(function(){
function build(inp){
  var wrap=document.createElement('div');wrap.className='gc-multi';
  var list=document.createElement('div');wrap.appendChild(list);
  var ph=inp.getAttribute('placeholder')||'name@company.com';
  function sync(){var v=[].map.call(list.querySelectorAll('input'),function(x){return x.value.trim()}).filter(function(x){return x}).join(', ');
    if(inp.value!==v){inp.value=v;inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}))}}
  function row(val){var r=document.createElement('div');r.style.cssText='display:flex;gap:6px;margin:0 0 6px;align-items:center';
    var e=document.createElement('input');e.type='email';e.value=val||'';e.placeholder=list.children.length?'another person@company.com':ph;
    e.style.cssText='flex:1;border:1px solid var(--border,#e5e7eb);border-radius:8px;padding:7px';e.addEventListener('input',sync);
    var x=document.createElement('button');x.type='button';x.textContent='×';x.title='Remove this person';
    x.style.cssText='border:1px solid #e5e7eb;background:#fff;border-radius:8px;width:32px;height:32px;cursor:pointer;font-size:16px;color:#b91c1c';
    x.onclick=function(){r.remove();if(!list.children.length)row('');sync()};
    r.appendChild(e);r.appendChild(x);list.appendChild(r);return e}
  var vals=String(inp.value||inp.getAttribute('data-onfile')||'').split(/[,;\\s]+/).filter(function(x){return x.indexOf('@')>0});
  if(!vals.length)vals=[''];vals.forEach(function(v){row(v)});
  var add=document.createElement('button');add.type='button';add.textContent='+ Add person';
  add.style.cssText='border:0;background:none;color:#FE1B04;font-weight:800;cursor:pointer;padding:2px 0;font-size:13px';
  add.onclick=function(){row('').focus()};wrap.appendChild(add);
  inp.style.display='none';inp.parentNode.insertBefore(wrap,inp);
}
document.querySelectorAll('input[name^="ce_"]').forEach(build);
var th=[].filter.call(document.querySelectorAll('th'),function(t){return /Client report recipients/.test(t.textContent)})[0];
if(th)th.innerHTML='Client report recipients <span style="font-weight:400;text-transform:none">— every person listed receives the report (professional emails only)</span>';
})();<\/script>`,lt=e=>String(e??"").replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]),Ws=e=>String(e||"").split(/[,;\s]+/).map(t=>t.trim()).filter(t=>/.+@.+\..+/.test(t));async function dc(e,t,n){let a=null;try{const o=(await e.list({prefix:"straightin:week:"})).keys.map(r=>r.name).sort();o.length&&(a=JSON.parse(await e.get(o[o.length-1])||"{}"))}catch{}const s={};return await Promise.all(he.map(async o=>{const r=(await Promise.all(o.keys.map(i=>t.getCompany(e,i).catch(()=>null)))).filter(Boolean),l=new Map;if(Ot(o,n).network){for(const i of Cn(o,n)){const c=(i.straightinUrl.match(/crp_[A-Za-z0-9_-]+/)||[""])[0];c&&l.set(c,i.fullName||i.name)}for(const i of(a==null?void 0:a.entries)||[])i.reportId&&i.companyKey&&o.keys.includes(i.companyKey)&&!l.has(i.reportId)&&l.set(i.reportId,i.label||i.companyKey);for(const i of r)i!=null&&i.straightInReportId&&!l.has(i.straightInReportId)&&l.set(i.straightInReportId,i.name||i.key)}s[String(o.no)]={pipelines:r.filter(i=>i==null?void 0:i.pipelineKey).map(i=>({name:(o.accountKeys||{})[i.key]||i.name||i.key,url:i.url&&/streak\.com/.test(i.url)?i.url:`https://www.streak.com/a/pipelines/${i.pipelineKey}`})),reports:[...l.entries()].map(([i,c])=>({label:c,url:`https://prospecthub.straight-in.com/r/campaign-report/${i}`}))}})),s}function pc(e,t){const n=r=>`<span style="color:var(--muted)">${r}</span>`,a=(r,l)=>`<a href="${lt(r)}" target="_blank" rel="noopener" style="color:#FE1B04">${lt(l)}</a>`,s=(r,l)=>`<span style="color:#b91c1c">● Missing</span> ${n("— add in")} <a href="${l}" style="color:#FE1B04">${r}</a>`;return`<div class="card" style="padding:0;overflow:auto;margin-bottom:16px"><div class="card-header" style="padding:14px 16px 0"><h3><i class="fas fa-database" style="color:var(--brand)"></i> What we already have for each client</h3></div>
<div class="hint" style="padding:4px 16px 8px">Read from the database: the LinkedIn profile(s) we run the campaign for, who receives the monthly report, the current Straight-in campaign report, the Streak pipeline and the Linalysis account. Red = missing, with where to add it.</div>
<table class="ctable"><thead><tr><th>Client</th><th>Campaign profile(s)</th><th>Report recipients</th><th>Straight-in report</th><th>Streak pipeline</th><th>Linalysis account</th></tr></thead><tbody>${he.map(r=>{const l=t[String(r.no)]||{pipelines:[],reports:[]},i=Ot(r,e),c=Cn(r,e),p=Ws(Pt(r,e)),m=Ws(String((e.clientEmails||{})[String(r.no)]||"")).length>0,g=c.length?c.map(f=>`<div><b>${lt(f.fullName||f.name)}</b>${f.linkedinUrl?" · "+a(f.linkedinUrl,"LinkedIn"):""}</div>`).join(""):l.reports.length?l.reports.map(f=>`<div><b>${lt(f.label)}</b></div>`).join(""):p.length?p.map(f=>`<div>${lt(f)}</div>`).join(""):n("Not on file"),d=Qa(r,e),u=f=>n("— "+f+" not sold"),h=["promote","network","engage"].filter(f=>i[f]).map(f=>f[0].toUpperCase()+f.slice(1)).join(" + ")||"No service on";return`<tr><td style="white-space:nowrap"><span class="cno">#${r.no}</span> <b>${lt(r.name)}</b><div style="font-size:11px;color:var(--muted)">${h}</div></td>
      <td>${g}</td>
      <td>${p.length?p.map(f=>`<div>${lt(f)}</div>`).join("")+`<div style="font-size:11px;color:var(--muted)">${m?"Saved on this page":"From the client registry"}</div>`:s("the list below","#recipients")}</td>
      <td>${i.network?l.reports.length?l.reports.map(f=>`<div>${a(f.url,f.label)}</div>`).join(""):s("/straightin","/straightin"):u("Network")}</td>
      <td>${i.engage?l.pipelines.length?l.pipelines.map(f=>`<div>${a(f.url,f.name)}</div>`).join(""):s("Admin","/admin"):u("Engage")}</td>
      <td>${d.length?d.map(f=>`<div>${lt(f)}</div>`).join(""):'<span style="color:#b76b00">● Not mapped</span>'}</td></tr>`}).join("")}</tbody></table></div>`}function mc(e,t){e.use("/settings",async(n,a)=>{if(await a(),n.req.method!=="GET"||!(n.res.headers.get("content-type")||"").includes("text/html"))return;let s=await n.res.text();const o=new Headers(n.res.headers);if(o.delete("content-length"),t&&s.includes('id="settingsForm"'))try{const r=await ve(n.env.COMPANIES_KV),l=pc(r,await dc(n.env.COMPANIES_KV,t,r));s=s.replace('<form id="settingsForm">',l+'<form id="settingsForm">');for(const i of he)s=s.replace(`name="ce_${i.no}"`,`name="ce_${i.no}" data-onfile="${lt(Pt(i,r))}"`);s=s.replace(/(<table class="ctable"><thead><tr><th>Client<\/th><th>Posts target)/,'<span id="recipients"></span>$1')}catch{}if(s.includes('name="ce_')){const r=s.lastIndexOf("</body>");s=r>=0?s.slice(0,r)+Hs+s.slice(r):s+Hs}n.res=new Response(s,{status:n.res.status,headers:o})})}async function or(e){const t=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(e));return crypto.subtle.importKey("raw",t,{name:"AES-GCM"},!1,["encrypt","decrypt"])}async function uc(e,t){const n=crypto.getRandomValues(new Uint8Array(12)),a=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv:n},await or(t),new TextEncoder().encode(e))),s=new Uint8Array(12+a.length);s.set(n),s.set(a,12);let o="";for(let r=0;r<s.length;r++)o+=String.fromCharCode(s[r]);return btoa(o)}async function rr(e,t){const n=atob(e),a=new Uint8Array(n.length);for(let o=0;o<n.length;o++)a[o]=n.charCodeAt(o);const s=await crypto.subtle.decrypt({name:"AES-GCM",iv:a.slice(0,12)},await or(t),a.slice(12));return new TextDecoder().decode(s)}async function gc(e){try{const t=await e.COMPANIES_KV.get("__streak_api_key__");if(t&&e.ENCRYPTION_KEY)return await rr(t,e.ENCRYPTION_KEY)}catch{}return e.STREAK_API_KEY||""}async function fc(e,t){const n=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify(t)});if(!n.ok)throw new Error(`Resend API error: ${await n.text()}`);return n.json()}function hc(e,t){if(e.length!==t.length)return!1;let n=0;for(let a=0;a<e.length;a++)n|=e.charCodeAt(a)^t.charCodeAt(a);return n===0}function yc(e){const t=e.env.REPORT_CRON_KEY;if(!t)return!1;const n=e.req.header("Authorization")||"",a=n.startsWith("Bearer ")?n.slice(7):e.req.header("X-Report-Cron-Key")||"";return hc(a,t)}const bc=e=>{try{return e.get("authUser")||null}catch{return null}},vc="agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgICAwLWbCgw",xc="GC Pipeline",wc=["5001","5002","5010","5003","5011","5013","5005","5015"],Ka="olivier@gershonconsulting.com",kc="GC Pipeline <nextduedate@gershon.ai>",Ec="report@gershonconsulting.com",ir=180,Ga="America/New_York",Sc="https://www.googleapis.com/auth/calendar.readonly",lr="__gcal_refresh_token__",zs="__streak_contact_email__:",Ve=e=>String(e??"").replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]),os=(e=new Date)=>new Intl.DateTimeFormat("en-CA",{timeZone:Ga,year:"numeric",month:"2-digit",day:"2-digit"}).format(e);async function Sn(e,t){const n=await fetch(`https://www.streak.com/api${t}`,{headers:{Authorization:`Basic ${btoa(e+":")}`}});if(!n.ok)throw new Error(`Streak ${t.split("?")[0]} → ${n.status} ${(await n.text()).slice(0,200)}`);return n.json()}async function $c(e,t){const n=async a=>{const s=await Sn(t,`/v1/pipelines/${a}`),o={};for(const[r,l]of Object.entries(s.stages||{}))o[r]=(l==null?void 0:l.name)||r;return{key:s.key||a,stages:o}};try{return await n(e.GC_PIPELINE_KEY||vc)}catch(a){const o=(await Sn(t,"/v1/pipelines")).find(r=>(r.name||"").trim().toLowerCase()===xc.toLowerCase());if(!o)throw a;return n(o.key)}}async function Cc(e,t){const n=await Sn(e,`/v1/pipelines/${t}/boxes`);if(Array.isArray(n))return n;const a=[...n.results||[]];let s=1,o=!!n.hasNextPage;for(;o&&s<50;){const r=await Sn(e,`/v1/pipelines/${t}/boxes?page=${s}&limit=500`);a.push(...r.results||[]),o=!!r.hasNextPage,s++}return a}async function Ic(e,t,n){let a=n.contacts;if(a===void 0)try{a=(await Sn(t,`/v1/boxes/${n.boxKey||n.key}`)).contacts}catch{a=[]}const s=(a||[])[0];if(!s)return"";const o=s.email||(s.emailAddresses||[])[0];if(o)return String(o).toLowerCase();const r=s.key||s.contactKey;if(!r)return"";const l=await e.COMPANIES_KV.get(zs+r);if(l!==null)return l;let i="";try{const c=await Sn(t,`/v2/contacts/${r}`);i=String((c.emailAddresses||[])[0]||c.email||"").toLowerCase()}catch{return""}return await e.COMPANIES_KV.put(zs+r,i,{expirationTtl:30*86400}),i}function da(e){return{id:e.GOOGLE_CALENDAR_CLIENT_ID||"",secret:e.GOOGLE_CALENDAR_CLIENT_SECRET||""}}async function cr(e){if(e.GOOGLE_CALENDAR_REFRESH_TOKEN)return e.GOOGLE_CALENDAR_REFRESH_TOKEN;const t=await e.COMPANIES_KV.get(lr);return t&&e.ENCRYPTION_KEY?rr(t,e.ENCRYPTION_KEY):""}async function Ac(e){const{id:t,secret:n}=da(e),a=await cr(e);if(!t||!n)throw new Error("Google Calendar not configured: set Pages secrets GOOGLE_CALENDAR_CLIENT_ID and GOOGLE_CALENDAR_CLIENT_SECRET");if(!a)throw new Error("Google Calendar not connected: open /api/admin/google-calendar/connect once, signed in as olivier@gershonconsulting.com (or set GOOGLE_CALENDAR_REFRESH_TOKEN)");const s=await fetch("https://oauth2.googleapis.com/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({client_id:t,client_secret:n,refresh_token:a,grant_type:"refresh_token"})}),o=await s.json();if(!s.ok||!o.access_token)throw new Error(`Google token refresh failed: ${o.error||s.status} ${o.error_description||""}`);return o.access_token}async function dr(e){var l;const t=await Ac(e),n=encodeURIComponent(e.GOOGLE_CALENDAR_ID||Ka),a=new Date,s=new Date(a.getTime()+ir*864e5),o=[];let r="";for(let i=0;i<10;i++){const c=new URLSearchParams({timeMin:a.toISOString(),timeMax:s.toISOString(),singleEvents:"true",orderBy:"startTime",maxResults:"2500"});r&&c.set("pageToken",r);const p=await fetch(`https://www.googleapis.com/calendar/v3/calendars/${n}/events?${c}`,{headers:{Authorization:`Bearer ${t}`}}),m=await p.json();if(!p.ok)throw new Error(`Google Calendar ${p.status}: ${((l=m==null?void 0:m.error)==null?void 0:l.message)||""}`);if(o.push(...(m.items||[]).filter(g=>g.status!=="cancelled")),!m.nextPageToken)break;r=m.nextPageToken}return o}function Mc(e,t){var a;const n=new Map;for(const s of e){const o=new Set;for(const l of s.attendees||[])l.email&&o.add(String(l.email).toLowerCase());(a=s.organizer)!=null&&a.email&&o.add(String(s.organizer.email).toLowerCase());const r=`${s.summary||""} ${s.description||""} ${s.location||""}`.toLowerCase();for(const l of t)n.has(l)||(o.has(l)||r.includes(l))&&n.set(l,s);if(n.size===t.size)break}return n}const Tc=e=>{var t,n;return new Date(((t=e.start)==null?void 0:t.dateTime)||`${(n=e.start)==null?void 0:n.date}T12:00:00Z`)};async function pr(e){var p;const t=await gc(e);if(!t)throw new Error("Streak API key not configured");const n=await $c(e,t),a=(await Cc(t,n.key)).filter(m=>wc.includes(String(m.stageKey))),s=[];for(let m=0;m<a.length;m+=8){const g=a.slice(m,m+8),d=await Promise.all(g.map(u=>Ic(e,t,u)));g.forEach((u,h)=>s.push({boxKey:u.boxKey||u.key,name:u.name||"(no name)",stageKey:String(u.stageKey),stage:n.stages[String(u.stageKey)]||String(u.stageKey),email:d[h]}))}const o=new Set(s.map(m=>m.email).filter(Boolean)),r=await dr(e),l=Mc(r,o);for(const m of s){const g=m.email?l.get(m.email):null;g&&(m.eventAt=Tc(g).toISOString(),m.allDay=!((p=g.start)!=null&&p.dateTime),m.eventTitle=g.summary||"(no title)",m.eventLink=g.htmlLink||"")}const i=s.filter(m=>m.eventAt).sort((m,g)=>m.eventAt.localeCompare(g.eventAt)),c=Date.now()+7*864e5;return{date:os(),pipelineKey:n.key,boxCount:s.length,noEmail:s.filter(m=>!m.email).length,noEvent:s.filter(m=>m.email&&!m.eventAt).sort((m,g)=>m.name.localeCompare(g.name)),next7:i.filter(m=>Date.parse(m.eventAt)<=c),all:i,eventsScanned:r.length}}function Lc(e){const t=new Date(e.eventAt),n=new Intl.DateTimeFormat("en-US",{timeZone:e.allDay?"UTC":Ga,weekday:"short",month:"short",day:"numeric",year:"numeric"}).format(t);if(e.allDay)return`${n} (all day)`;const a=new Intl.DateTimeFormat("en-US",{timeZone:Ga,hour:"numeric",minute:"2-digit"}).format(t);return`${n}, ${a} ET`}function Vs(e){if(!e.length)return'<p style="color:#6b7280;font-size:14px;margin:8px 0 0">None.</p>';const t="text-align:left;padding:8px 10px;border-bottom:2px solid #e5e7eb;font-size:12px;color:#6b7280;text-transform:uppercase;letter-spacing:.04em",n="padding:8px 10px;border-bottom:1px solid #f1f1f1;font-size:14px;color:#111827;vertical-align:top";return`<table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;margin-top:8px">
<tr><th style="${t}">Date</th><th style="${t}">Company</th><th style="${t}">Stage</th><th style="${t}">Event</th></tr>
${e.map(a=>`<tr>
<td style="${n};white-space:nowrap">${Ve(Lc(a))}</td>
<td style="${n}"><a href="https://www.streak.com/a/boxes/${Ve(a.boxKey)}" style="color:#FE1B04;font-weight:600;text-decoration:none">${Ve(a.name)}</a><br><span style="color:#6b7280;font-size:12px">${Ve(a.email)}</span></td>
<td style="${n};color:#374151">${Ve(a.stage)}</td>
<td style="${n}">${a.eventLink?`<a href="${Ve(a.eventLink)}" style="color:#1d4ed8;text-decoration:none">${Ve(a.eventTitle)}</a>`:Ve(a.eventTitle)}</td>
</tr>`).join("")}
</table>`}function mr(e){const t="font-size:16px;color:#111827;margin:28px 0 4px";return`<!DOCTYPE html><html><body style="margin:0;padding:0;background:#ffffff;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif">
<div style="max-width:680px;margin:0 auto;padding:24px 16px;background:#ffffff">
<div style="border-top:4px solid #FE1B04;padding-top:16px">
<div style="font-size:12px;color:#6b7280;letter-spacing:.06em;text-transform:uppercase">[07] GC Pipeline</div>
<h1 style="font-size:22px;color:#111827;margin:4px 0 6px">Next Due Dates from Calendar — ${Ve(e.date)}</h1>
<p style="font-size:14px;color:#374151;margin:0"><b>${e.boxCount}</b> boxes in the active stages (Recycled excluded) ·
<b>${e.all.length}</b> with an upcoming meeting · <b>${e.next7.length}</b> in the next 7 days ·
${e.noEvent.length} with no meeting scheduled · ${e.noEmail} without a contact e-mail.</p>
</div>
<h2 style="${t}">Next 7 days</h2>${Vs(e.next7)}
<h2 style="${t}">All upcoming (sorted by date)</h2>${Vs(e.all)}
<h2 style="${t}">No upcoming meeting (${e.noEvent.length})</h2>
<p style="font-size:13px;color:#374151;line-height:1.7;margin:6px 0 0">${e.noEvent.map(n=>`<a href="https://www.streak.com/a/boxes/${Ve(n.boxKey)}" style="color:#FE1B04;text-decoration:none">${Ve(n.name)}</a> <span style="color:#9ca3af">(${Ve(n.stage)})</span>`).join(" · ")||"None."}</p>
<p style="font-size:12px;color:#9ca3af;margin-top:28px">Calendar searched: next ${ir} days (${e.eventsScanned} events). Sent automatically by client.gershoncrm.com every Monday.</p>
</div></body></html>`}function Ia(e){const t=new URL(e.req.url);return`${t.protocol}//${t.host}`}async function qs(e){if(!yc(e)&&!bc(e))return e.json({error:"Unauthorized"},401);try{if(!e.env.RESEND_API_KEY)return e.json({error:"RESEND_API_KEY not configured"},500);const t=os(),n=`__report_sent__:07:${t}`;if(e.req.query("force")!=="1"&&await e.env.COMPANIES_KV.get(n))return e.json({success:!0,skipped:"already sent today",date:t});const a=await pr(e.env),s=await fc(e.env.RESEND_API_KEY,{from:kc,to:[Ec],subject:`[07] GC Pipeline Next Due Dates — ${t}`,html:mr(a)});return await e.env.COMPANIES_KV.put(n,(s==null?void 0:s.id)||"sent",{expirationTtl:14*86400}),e.json({success:!0,emailId:s==null?void 0:s.id,boxCount:a.boxCount,upcoming:a.all.length,next7:a.next7.length})}catch(t){return e.json({error:t.message},500)}}function Nc(e){e.use("/api/reports/weekly/send",async(t,n)=>{var o;if(t.req.method!=="POST")return n();if(t.req.query("report")==="next-due")return qs(t);const a=os(),s=`__report_sent__:24:${a}`;if(t.req.query("force")!=="1"&&await t.env.COMPANIES_KV.get(s))return t.json({success:!0,skipped:"already sent today",date:a});if(await n(),t.res.status===200){let r="sent";try{r=((o=await t.res.clone().json())==null?void 0:o.emailId)||"sent"}catch{}await t.env.COMPANIES_KV.put(s,r,{expirationTtl:14*86400})}}),e.get("/api/reports/next-due",async t=>{try{const n=await pr(t.env);return t.req.query("format")==="json"?t.json(n):t.html(mr(n))}catch(n){return t.json({error:n.message},500)}}),e.post("/api/reports/next-due/send",t=>qs(t)),e.get("/api/admin/google-calendar/status",async t=>{const{id:n,secret:a}=da(t.env),s={clientId:!!n,clientSecret:!!a,refreshToken:!!await cr(t.env),calendar:t.env.GOOGLE_CALENDAR_ID||Ka,redirectUri:`${Ia(t)}/api/auth/google-calendar/callback`};try{s.eventsNext180d=(await dr(t.env)).length,s.ok=!0}catch(o){s.ok=!1,s.error=o.message}return t.json(s)}),e.get("/api/admin/google-calendar/connect",async t=>{const{id:n}=da(t.env);if(!n)return t.text("Set the Pages secret GOOGLE_CALENDAR_CLIENT_ID first.",500);const a=crypto.randomUUID();await t.env.COMPANIES_KV.put(`__gcal_state__:${a}`,"1",{expirationTtl:600});const s=new URL("https://accounts.google.com/o/oauth2/v2/auth");return s.search=new URLSearchParams({client_id:n,redirect_uri:`${Ia(t)}/api/auth/google-calendar/callback`,response_type:"code",scope:Sc,access_type:"offline",prompt:"consent",include_granted_scopes:"true",login_hint:t.env.GOOGLE_CALENDAR_ID||Ka,state:a}).toString(),t.redirect(s.toString(),302)}),e.get("/api/auth/google-calendar/callback",async t=>{const n=t.req.query("state")||"";if(!n||!await t.env.COMPANIES_KV.get(`__gcal_state__:${n}`))return t.text("Invalid or expired state — start again from /api/admin/google-calendar/connect",400);await t.env.COMPANIES_KV.delete(`__gcal_state__:${n}`);const a=t.req.query("code");if(!a)return t.text(`Google did not return a code: ${t.req.query("error")||"unknown"}`,400);const{id:s,secret:o}=da(t.env),r=await fetch("https://oauth2.googleapis.com/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({code:a,client_id:s,client_secret:o,redirect_uri:`${Ia(t)}/api/auth/google-calendar/callback`,grant_type:"authorization_code"})}),l=await r.json();return!r.ok||!l.refresh_token?t.text(`Token exchange failed: ${l.error||r.status} ${l.error_description||"(no refresh_token returned)"}`,400):t.env.ENCRYPTION_KEY?(await t.env.COMPANIES_KV.put(lr,await uc(l.refresh_token,t.env.ENCRYPTION_KEY)),t.html('<p style="font-family:sans-serif">Google Calendar connected for the [07] Next Due Dates report. You can close this tab.</p>')):t.text("ENCRYPTION_KEY secret missing — cannot store the token safely.",500)})}const Pc=(e,t)=>{const[n,a]=e.split("-").map(Number);return new Date(Date.UTC(n,a-1+t,15)).toISOString().slice(0,7)};async function Dc(e,t,n,a){var d,u,h,f;const s=Ot(n,a),o=s.network?qo[n.no]:void 0,r=((o==null?void 0:o.months)||[]).map(([y,v,x,S])=>({month:y,sent:v,accepted:x,opportunities:S,live:!1,partial:!1,streakNew:null})),l=[],i=new Map,c=de().slice(0,7);let p=null,m="";for(let y=_a;y<=c;y=Pc(y,1)){let v;try{v=await dt(e,t,n,y,{settings:a})}catch{continue}const x=s.network?v.network:null,S=s.engage?v.engage:null,w=x&&!x.pending&&(x.sent||x.accepted||x.opportunities);(w||S&&S.newLeads)&&r.push({month:y,sent:w?x.sent:0,accepted:w?x.accepted:0,opportunities:w?x.opportunities:0,live:!0,partial:ye(y).isCurrent,streakNew:S?S.newLeads:null});for(const k of(x==null?void 0:x.weeks)||[])(k.sent||k.accepted||k.opportunities)&&i.set(k.weekStart,{weekStart:k.weekStart,sent:k.sent,accepted:k.accepted,opportunities:k.opportunities,messages:k.messages||0});for(const k of v.accounts||[])(s.network&&k.network||s.engage&&k.engage)&&l.push({month:y,account:k.name,sent:s.network&&((d=k.network)==null?void 0:d.sent)||0,accepted:s.network&&((u=k.network)==null?void 0:u.accepted)||0,opportunities:s.network&&((h=k.network)==null?void 0:h.opportunities)||0,streakNew:s.engage&&k.engage?k.engage.newLeads:null});S&&(p={month:y,activeLeads:S.activeLeads,totalLeads:S.totalLeads,meetingsTotal:S.meetingsTotal,won:S.won,funnel:S.funnel}),x!=null&&x.lastReport&&(m=x.lastReport)}r.sort((y,v)=>y.month.localeCompare(v.month));const g=Math.max(1,(n.campaigns||[]).length||1);return{no:n.no,name:n.name,start:(o==null?void 0:o.campaignStart)||(o==null?void 0:o.start)||((f=r.find(y=>y.sent||y.accepted||y.opportunities))==null?void 0:f.month)||null,users:g,campaigns:n.campaigns||[],services:s,targets:{acceptRate:a.acceptTarget,leadsPerMonth:a.leadsPerMonth*g,leadsPerUser:a.leadsPerMonth},benchmarks:{acceptanceRate:ke.acceptanceRate,oppsPerClientMonth:ke.oppsPerClientMonthMean,invitesPerClientMonth:ke.invitesPerClientMonth,clientsRun:ke.clientsRun},months:r,accounts:l,weeks:[...i.values()].sort((y,v)=>y.weekStart.localeCompare(v.weekStart)).slice(-16),pipeline:p,lastReport:m,liveFrom:_a,today:de(),generatedAt:new Date().toISOString()}}function Rc(e,t){sc(e),cc(e,t),mc(e,t),Nc(e),e.get("/api/v3/campaign/:no",async n=>{const a=ct(n.req.param("no"));if(!a)return n.json({error:"Unknown client number"},404);const s=`v3:camp2:${de()}:${a.no}`;if(n.req.query("fresh")!=="1")try{const l=await n.env.COMPANIES_KV.get(s);if(l)return n.json(JSON.parse(l))}catch{}const o=await ve(n.env.COMPANIES_KV),r=await Dc(n.env,t,a,o);try{await n.env.COMPANIES_KV.put(s,JSON.stringify(r),{expirationTtl:1800})}catch{}return n.json(r)})}const Oc="https://social.gershon.ai";function jc(e){return he.filter(t=>t.socialId).map(t=>({clientId:t.socialId,no:t.no,name:t.name,emails:Rn(Pt(t,e)).pro}))}async function Ha(e,t){const n=String((e==null?void 0:e.SOCIAL_PROMOTE_KEY)||"");if(!n)return{ok:!1,error:"SOCIAL_PROMOTE_KEY not configured"};const a=t||await ve(e.COMPANIES_KV),s=jc(a);try{const o=await fetch(`${Oc}/api/report/promote?resource=recipients`,{method:"POST",headers:{Authorization:`Bearer ${n}`,"Content-Type":"application/json"},body:JSON.stringify({recipients:s.map(i=>({clientId:i.clientId,emails:i.emails}))})}),r=await o.json().catch(()=>({})),l=new Map(((r==null?void 0:r.results)||[]).map(i=>[i.clientId,i]));return{ok:o.ok&&!!(r!=null&&r.success),status:o.status,saved:r==null?void 0:r.saved,clients:s.map(i=>{var c,p;return{no:i.no,name:i.name,count:i.emails.length,result:(c=l.get(i.clientId))!=null&&c.saved?"saved":((p=l.get(i.clientId))==null?void 0:p.skipped)||"not answered"}}),error:o.ok?void 0:String((r==null?void 0:r.error)||`HTTP ${o.status}`)}}catch(o){return{ok:!1,error:o instanceof Error?o.message:"fetch failed"}}}function _c(e){e.post("/api/v3/recipients/sync",async t=>t.json(await Ha(t.env)))}const kt="#FE1B04",Uc="#4A7BC0",Bc="#B88300",Fc="#1d1d1f",it="#6e6e73",fe=e=>String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),xe=e=>e==null?"—":Math.round(e).toLocaleString("en-US"),nt=(e,t,n)=>`${xe(e)} ${Math.round(e)===1?t:n||t+"s"}`,Kc=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],Gc=e=>`${Kc[Number(e.slice(5,7))-1]} ${e.slice(2,4)}`,ur=e=>`${["January","February","March","April","May","June","July","August","September","October","November","December"][Number(e.slice(5,7))-1]} ${e.slice(0,4)}`;async function gr(e,t,n){const a=new TextEncoder,s=await crypto.subtle.importKey("raw",a.encode(await Xo(e)),{name:"HMAC",hash:"SHA-256"},!1,["sign"]),o=await crypto.subtle.sign("HMAC",s,a.encode(`client-report:${t}:${n}`));return Array.from(new Uint8Array(o)).slice(0,12).map(r=>r.toString(16).padStart(2,"0")).join("")}async function Ys(e,t,n,a){return`${t.replace(/\/$/,"")}/r/${n}/${a}/${await gr(e,n,a)}`}async function Hc(e,t,n,a){const s=await gr(e,t,n);if(s.length!==a.length)return!1;let o=0;for(let r=0;r<s.length;r++)o|=s.charCodeAt(r)^a.charCodeAt(r);return o===0}const fr=[["C-level & founders",/\b(ceo|cfo|coo|cto|cmo|cio|cso|chief|founder|co-?founder|president|owner|managing director|general manager|partner)\b/i],["VP & Head of",/\b(vp|vice[- ]president|svp|evp|head of|head)\b/i],["Directors",/\b(director|directeur)\b/i],["Managers & leads",/\b(manager|lead|principal|senior)\b/i]];function rs(e){for(const[t,n]of fr)if(n.test(e||""))return t;return"Other roles"}function hr(e,t){return((e==null?void 0:e.series)||[]).filter(n=>n.month<=t&&(n.sent||n.accepted||n.opportunities))}function yr(e){const t=[],n=e.promote,a=e.network,s=e.engage;return a&&a.sent>0&&t.push({icon:"fa-paper-plane",value:xe(a.sent),label:"Personalised invitations",detail:"sent to targeted US decision-makers"}),a&&a.accepted>0&&t.push({icon:"fa-user-plus",value:xe(a.accepted),label:"New connections",detail:"decision-makers who accepted"}),a&&a.messages>0&&t.push({icon:"fa-comments",value:xe(a.messages),label:"Personal conversations",detail:"follow-up messages written and sent"}),a&&a.opportunities>0&&t.push({icon:"fa-bullseye",value:xe(a.opportunities),label:"Opportunities opened",detail:"prospects who showed interest"}),n&&n.posts>0&&t.push({icon:"fa-bullhorn",value:xe(n.posts),label:"Posts published",detail:(n.platforms.join(" + ")||"social")+" content for your brand"}),n&&n.engagement>0&&t.push({icon:"fa-heart",value:xe(n.engagement),label:"Engagements earned",detail:"likes, comments and shares"}),s&&s.newLeads>0&&t.push({icon:"fa-filter",value:xe(s.newLeads),label:"Prospects qualified",detail:"added to your US pipeline"}),s&&s.meetings>0&&t.push({icon:"fa-handshake",value:xe(s.meetings),label:"Moved to meeting",detail:"prospects advanced this month"}),s&&s.activeLeads>0&&t.length<8&&t.push({icon:"fa-briefcase",value:xe(s.activeLeads),label:"Active prospects",detail:"being worked in your pipeline"}),t.slice(0,8)}function is(e,t,n){const a=[],s=e.promote,o=e.network,r=e.engage,l=hr(t,n),i=l.reduce((g,d)=>g+d.accepted,0),c=l.reduce((g,d)=>g+d.opportunities,0),p=l.reduce((g,d)=>g+d.sent,0);if(l.length>=2&&i>0&&a.push({icon:"fa-chart-line",title:"A network that keeps compounding",text:`Since ${ur(l[0].month)} your campaign has connected you with ${nt(i,"US decision-maker")}${c?` and opened ${nt(c,"opportunity","opportunities")}`:""}. Every one of them stays in your network and keeps seeing your name.`}),o&&!o.pending&&o.sent>=20&&o.rate>=ke.acceptanceRate?a.push({icon:"fa-medal",title:"Your message lands",text:`${o.rate}% of invited decision-makers accepted — above the ${ke.acceptanceRate}% average across ${ke.clientsRun} Gershon campaigns. Your positioning resonates with the US market.`}):o&&o.accepted>0&&o.sent>0&&a.push({icon:"fa-bullseye",title:"Targeted, not mass",text:`Each of the ${xe(o.sent)} invitations went to a hand-picked profile matching your ideal buyer; ${xe(o.accepted)} of them chose to connect with you this month.`}),o&&o.prevAccepted>0&&o.accepted>o.prevAccepted&&a.push({icon:"fa-arrow-trend-up",title:"Momentum is building",text:`${xe(o.accepted-o.prevAccepted)} more new connections than last month (+${Math.round((o.accepted-o.prevAccepted)/o.prevAccepted*100)}%).`}),o&&o.weeks&&o.weeks.length>1){const g=[...o.weeks].sort((d,u)=>u.accepted-d.accepted)[0];g&&g.accepted>0&&a.push({icon:"fa-calendar-check",title:"Best week of the month",text:`The week of ${g.weekStart.slice(5).replace("-","/")} brought ${nt(g.accepted,"new connection")}${g.opportunities?` and ${nt(g.opportunities,"opportunity","opportunities")}`:""}.`})}if(c>0&&i>0&&l.length>=2){const g=Math.max(1,Math.round(i/c));a.push({icon:"fa-magnifying-glass-dollar",title:"Conversion you can count on",text:`Historically, about one in every ${g} new connections turns into an opportunity for you — so this month's ${xe((o==null?void 0:o.accepted)||0)} connections are tomorrow's conversations.`})}const m=(o==null?void 0:o.namedOpps)||[];if(m.length){const g=m.filter(d=>/C-level|VP/.test(rs(d.title))).length;a.push({icon:"fa-user-tie",title:"Senior conversations",text:g?`${nt(g,"opportunity","opportunities")} this month ${g===1?"is":"are"} with C-level or VP-level executives — the people who sign.`:`${nt(m.length,"named opportunity","named opportunities")} this month, each one a real person at a real company.`})}return s&&s.posts>0&&o&&o.accepted>0&&a.push({icon:"fa-link",title:"Promote × Network",text:`Your ${xe(o.accepted)} new connections now see your posts in their feed — the ${xe(s.posts)} posts published this month warm them up before the first conversation.`}),s&&s.followersGrowth>0&&a.push({icon:"fa-users",title:"Growing audience",text:`${nt(s.followersGrowth,"new follower")} this month, ${xe(s.followers)} in total.`}),s!=null&&s.topPost&&s.topPost.engagement>0&&a.push({icon:"fa-star",title:"Your best-performing post",text:`"${s.topPost.snippet.slice(0,140)}${s.topPost.snippet.length>140?"…":""}" — ${nt(s.topPost.engagement,"engagement")}.`}),r&&r.meetingsTotal>0&&a.push({icon:"fa-handshake",title:"Pipeline in motion",text:`${nt(r.meetingsTotal,"prospect")} ${r.meetingsTotal===1?"is":"are"} at meeting stage or beyond, out of ${xe(r.activeLeads)} active in your pipeline.`}),t&&t.next3RunRate>0&&(t.basis==="run-rate"||t.basis==="blend")&&a.push({icon:"fa-forward",title:"What the next quarter looks like",text:`At the current pace, your campaign is on track for about ${nt(t.next3RunRate,"new opportunity","new opportunities")} over the next three months.`}),p>0&&!a.length&&a.push({icon:"fa-seedling",title:"Foundations in place",text:`${xe(p)} decision-makers invited so far — your US presence is growing every week.`}),a.length||a.push({icon:"fa-seedling",title:"Foundations in place",text:"Targeting, messaging and content are set up — results build from here."}),a.slice(0,8)}function Wc(e,t,n,a,s,o,r,l){const i=e.promote,c=e.network,p=e.engage,m=yr(e),g=is(e,o,t),d=hr(o,t);let u=0,h=0;const f=d.map(b=>(u+=b.accepted,h+=b.opportunities,{m:Gc(b.month),sent:b.sent,acc:b.accepted,opp:b.opportunities,cA:u,cO:h})),y=((c==null?void 0:c.weeks)||[]).filter(b=>b.sent||b.accepted||b.opportunities),v=[["contacted","In your pipeline"],["connected","In conversation"],["meeting","Meeting"],["proposal","Proposal"],["won","Won"]],x=(p==null?void 0:p.funnel)||{},S=v.map(([b,A],N)=>({label:A,n:v.slice(N).reduce((G,[B])=>G+(x[B]||0),0)})).filter((b,A)=>A===0||b.n>0),w=(c==null?void 0:c.namedOpps)||[],k={};for(const b of w){const A=rs(b.title);k[A]=(k[A]||0)+1}const T=[...fr.map(b=>b[0]),"Other roles"].filter(b=>k[b]).map(b=>({k:b,n:k[b]})),D=i&&i.posts>0?i.daily:[],_=i&&i.engagement>0?[{k:"Likes",n:i.likes},{k:"Comments",n:i.comments},{k:"Shares",n:i.shares}].filter(b=>b.n>0):[],$=(e.accounts||[]).filter(b=>b.network&&b.network.sent>0),C=e.profile,O=[];if(C){const b=N=>typeof N=="number"?N:null,A=(N,G)=>{const B=b(C.to[G]);if(B==null)return;const J=C.from?b(C.from[G]):null;O.push({k:N,v:xe(B),d:J!=null&&B>J?`+${xe(B-J)} this month`:""})};A("LinkedIn connections","connections"),A("Profile views (90 days)","profile_views"),A("Company page followers","company_followers"),A("Post impressions (30 days)","company_post_impressions"),A("Search appearances (30 days)","company_search_appearances")}const F={cum:f,weeks:y.map(b=>({w:b.weekStart.slice(5).replace("-","/"),sent:b.sent,acc:b.accepted,opp:b.opportunities})),funnel:S,seniority:T,daily:D,eng:_,accounts:$.map(b=>({k:b.name,sent:b.network.sent,acc:b.network.accepted,opp:b.network.opportunities}))},E=JSON.stringify(F).replace(/</g,"\\u003c"),I=(b,A,N,G=!1)=>`<section class="card${G?" wide":""}"><h2>${fe(b)}</h2>${A?`<p class="sub">${fe(A)}</p>`:""}${N}</section>`,P=(b,A=260)=>`<div class="chart" style="height:${A}px"><canvas id="${b}" role="img"></canvas></div>`,R=(b,A)=>`<details><summary>Show the numbers</summary><table><tr>${b.map(N=>`<th>${fe(N)}</th>`).join("")}</tr>${A.map(N=>`<tr>${N.map(G=>`<td>${fe(typeof G=="number"?xe(G):G)}</td>`).join("")}</tr>`).join("")}</table></details>`,j=[];return f.length>=2&&j.push(I("Your US network, growing month after month",`Decision-makers connected and opportunities opened since ${ur(d[0].month)} — cumulative`,P("cCum",280)+R(["Month","Invitations","Accepted","Opportunities","Connections to date","Opportunities to date"],f.map(b=>[b.m,b.sent,b.acc,b.opp,b.cA,b.cO])),!0)),f.length>=2&&j.push(I("Campaign activity by month","Invitations sent and accepted each month",P("cMonthly")+"")),F.weeks.length&&j.push(I(`${n}, week by week`,"Invitations sent and new connections each week",P("cWeeks")+R(["Week of","Invitations","Accepted","Opportunities"],F.weeks.map(b=>[b.w,b.sent,b.acc,b.opp])))),F.accounts.length>1&&j.push(I("By LinkedIn account","Each account runs its own campaign",P("cAccounts",200)+R(["Account","Invitations","Accepted","Opportunities"],F.accounts.map(b=>[b.k,b.sent,b.acc,b.opp])))),p&&S[0]&&S[0].n>0&&j.push(I("Your US pipeline","Prospects by how far they have progressed (each stage includes those beyond it)",P("cFunnel",220)+R(["Stage","Prospects"],S.map(b=>[b.label,b.n])))),T.length&&j.push(I("Who you are talking to","Opportunities this month by seniority",P("cSen",200)+`<table class="opps"><tr><th>Role</th><th>Company</th><th>Stage</th><th>Date</th></tr>${w.slice(0,12).map(b=>`<tr><td>${fe(b.title||"Decision-maker")}</td><td>${fe(b.company||"")}</td><td>${fe(b.type)}</td><td>${fe(b.date)}</td></tr>`).join("")}</table>`)),D.length&&j.push(I("Brand visibility",`${xe(i.posts)} posts published in ${n}`,P("cDaily",200))),_.length&&j.push(I("How your audience responded",`${xe(i.engagement)} engagements on your content`,P("cEng",160))),O.length&&j.push(I("Your LinkedIn presence","Captured at the end of the month",`<div class="pres">${O.map(b=>`<div><div class="pv">${fe(b.v)}</div><div class="pk">${fe(b.k)}</div>${b.d?`<div class="pd">${fe(b.d)}</div>`:""}</div>`).join("")}</div>`)),`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>${fe(e.name)} — ${fe(n)} report · Gershon Consulting</title>
<link rel="icon" type="image/svg+xml" href="/static/clients-icon.svg">
<link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"><\/script>
<style>
*{box-sizing:border-box}body{margin:0;background:#f5f4f0;color:${Fc};font:15px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif}
.wrap{max-width:1120px;margin:0 auto;padding:28px 18px 60px}
.top{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap}
.eyebrow{font-size:12px;font-weight:700;color:${it};letter-spacing:.05em;text-transform:uppercase}
h1{font-size:30px;margin:4px 0 0;font-weight:800}.brand{font-weight:900;color:${kt};letter-spacing:.14em;font-size:12px;text-align:right}
.month{font-size:22px;font-weight:800;color:${kt};text-align:right}
.hero{margin:22px 0;padding:22px 24px;border-radius:16px;background:linear-gradient(120deg,${kt},#d11200);color:#fff}
.hero .h{font-size:24px;font-weight:800;line-height:1.25}.hero .s{opacity:.92;margin-top:6px}
.hero .btns{margin-top:14px;display:flex;gap:10px;flex-wrap:wrap}.hero a{color:#fff;border:1px solid rgba(255,255,255,.6);padding:7px 12px;border-radius:8px;text-decoration:none;font-size:13px;font-weight:600}
h3.sec{font-size:13px;text-transform:uppercase;letter-spacing:.08em;color:${it};margin:30px 0 12px}
.actions{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}
.act{background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:14px 16px}
.act i{color:${kt};font-size:16px}.act .v{font-size:28px;font-weight:800;margin-top:6px;line-height:1.1}.act .l{font-weight:700;font-size:13px;margin-top:2px}.act .d{font-size:12px;color:${it}}
.ins{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:12px}
.in{background:#fff;border:1px solid #e5e7eb;border-left:4px solid ${kt};border-radius:12px;padding:14px 16px}
.in .t{font-weight:800;font-size:14px}.in .t i{color:${kt};margin-right:6px}.in p{margin:6px 0 0;font-size:14px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.card{background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:18px}.card.wide{grid-column:1/-1}
.card h2{font-size:16px;margin:0}.sub{color:${it};font-size:13px;margin:2px 0 10px}
.chart{position:relative}
details{margin-top:10px;font-size:12px}summary{cursor:pointer;color:${it}}
table{width:100%;border-collapse:collapse;font-size:12px;margin-top:6px}th{text-align:left;color:${it};font-weight:700;text-transform:uppercase;font-size:10px;letter-spacing:.05em;border-bottom:1px solid #e5e7eb;padding:6px}td{padding:6px;border-bottom:1px solid #f0f0f0}
table.opps{margin-top:12px}
.pres{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}.pres>div{border:1px solid #e5e7eb;border-radius:10px;padding:10px 12px}
.pv{font-size:22px;font-weight:800}.pk{font-size:12px;color:${it}}.pd{font-size:12px;color:#057642;font-weight:700}
.next{background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:16px 20px}.next li{margin:6px 0}
.foot{margin-top:30px;color:${it};font-size:12px;text-align:center}
@media(max-width:760px){.grid{grid-template-columns:1fr}h1{font-size:24px}.hero .h{font-size:20px}}
@media print{.hero a,details{display:none}body{background:#fff}}
</style></head><body><div class="wrap">
<div class="top"><div><div class="eyebrow">Gershon Consulting · Monthly campaign report · Client #${e.no}</div><h1>${fe(e.name)}</h1></div>
<div><div class="month">${fe(n)}</div><div class="brand">GERSHON.AI</div></div></div>
<div class="hero"><div class="h">${fe(a)}</div><div class="s">${fe(s)}</div>
<div class="btns">${r?`<a href="${fe(r)}" target="_blank"><i class="fas fa-file-pdf"></i> One-page PDF</a>`:""}<a href="https://www.gershonconsulting.com/calendar" target="_blank"><i class="fas fa-calendar"></i> Book a review call</a></div></div>
${m.length?`<h3 class="sec">What we did for you in ${fe(n)}</h3><div class="actions">${m.map(b=>`<div class="act"><i class="fas ${b.icon}"></i><div class="v">${fe(b.value)}</div><div class="l">${fe(b.label)}</div><div class="d">${fe(b.detail)}</div></div>`).join("")}</div>`:""}
<h3 class="sec">Insights</h3><div class="ins">${g.map(b=>`<div class="in"><div class="t"><i class="fas ${b.icon}"></i>${fe(b.title)}</div><p>${fe(b.text)}</p></div>`).join("")}</div>
${j.length?`<h3 class="sec">Your results, interactive</h3><div class="grid">${j.join("")}</div>`:""}
<h3 class="sec">Next month, our plan</h3><div class="next"><ul>${l.map(b=>`<li>${fe(b)}</li>`).join("")}</ul></div>
<div class="foot">Gershon Consulting · US market entry · <a href="https://www.gershonconsulting.com" style="color:${kt}">gershonconsulting.com</a> · data as of ${fe(e.generatedAt.slice(0,10))}</div>
</div>
<script>
(function(){
var D=${E};
if(!window.Chart)return;
var RED='${kt}',BLUE='${Uc}',GOLD='${Bc}',GRID='#eef0f3',MUT='${it}';
Chart.defaults.font.family="-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
Chart.defaults.color=MUT;
var base=function(extra){var o={responsive:true,maintainAspectRatio:false,interaction:{mode:'index',intersect:false},
 plugins:{legend:{position:'top',align:'start',labels:{boxWidth:10,boxHeight:10,usePointStyle:true}},tooltip:{backgroundColor:'#1d1d1f',padding:10,callbacks:{label:function(c){return ' '+c.dataset.label+': '+Number(c.parsed.y!=null&&c.chart.options.indexAxis!=='y'?c.parsed.y:c.parsed.x).toLocaleString('en-US')}}}},
 scales:{x:{grid:{display:false}},y:{beginAtZero:true,grid:{color:GRID},border:{display:false}}}};
 if(extra)for(var k in extra)o[k]=extra[k];return o};
var bar=function(label,data,color){return {type:'bar',label:label,data:data,backgroundColor:color,borderRadius:4,borderSkipped:'start',maxBarThickness:28,borderColor:'#fff',borderWidth:{left:1,right:1}}};
function mk(id,cfg){var el=document.getElementById(id);if(el)new Chart(el,cfg)}
if(D.cum.length>1){
 mk('cCum',{type:'line',data:{labels:D.cum.map(function(x){return x.m}),datasets:[
  {label:'Decision-makers connected (to date)',data:D.cum.map(function(x){return x.cA}),borderColor:RED,backgroundColor:'rgba(254,27,4,.12)',fill:true,borderWidth:2,tension:.3,pointRadius:3,pointHoverRadius:6}]},options:base()});
 mk('cMonthly',{type:'bar',data:{labels:D.cum.map(function(x){return x.m}),datasets:[bar('Invitations',D.cum.map(function(x){return x.sent}),BLUE),bar('Accepted',D.cum.map(function(x){return x.acc}),RED)]},options:base()});
 var cumOpp=document.getElementById('cCum');
 if(D.cum[D.cum.length-1].cO>0&&cumOpp){var box=document.createElement('div');box.className='chart';box.style.height='200px';box.style.marginTop='14px';box.innerHTML='<canvas id="cCumO"></canvas>';cumOpp.parentNode.after(box);
  mk('cCumO',{type:'line',data:{labels:D.cum.map(function(x){return x.m}),datasets:[{label:'Opportunities opened (to date)',data:D.cum.map(function(x){return x.cO}),borderColor:GOLD,backgroundColor:'rgba(184,131,0,.12)',fill:true,borderWidth:2,tension:.3,pointRadius:3,pointHoverRadius:6}]},options:base()});}
}
if(D.weeks.length)mk('cWeeks',{type:'bar',data:{labels:D.weeks.map(function(x){return x.w}),datasets:[bar('Invitations',D.weeks.map(function(x){return x.sent}),BLUE),bar('Accepted',D.weeks.map(function(x){return x.acc}),RED)]},options:base()});
if(D.accounts.length>1)mk('cAccounts',{type:'bar',data:{labels:D.accounts.map(function(x){return x.k}),datasets:[bar('Invitations',D.accounts.map(function(x){return x.sent}),BLUE),bar('Accepted',D.accounts.map(function(x){return x.acc}),RED)]},options:base()});
var hbar=function(id,labels,data,label,color){mk(id,{type:'bar',data:{labels:labels,datasets:[bar(label,data,color)]},options:base({indexAxis:'y',plugins:{legend:{display:false},tooltip:{backgroundColor:'#1d1d1f',callbacks:{label:function(c){return ' '+Number(c.parsed.x).toLocaleString('en-US')+' '+label.toLowerCase()}}}},scales:{x:{beginAtZero:true,grid:{color:GRID},border:{display:false},ticks:{precision:0}},y:{grid:{display:false}}}})})};
if(D.funnel.length)hbar('cFunnel',D.funnel.map(function(x){return x.label}),D.funnel.map(function(x){return x.n}),'Prospects',RED);
if(D.seniority.length)hbar('cSen',D.seniority.map(function(x){return x.k}),D.seniority.map(function(x){return x.n}),'Opportunities',GOLD);
if(D.eng.length)hbar('cEng',D.eng.map(function(x){return x.k}),D.eng.map(function(x){return x.n}),'Engagements',RED);
if(D.daily.length)mk('cDaily',{type:'bar',data:{labels:D.daily.map(function(x){return x.date.slice(5)}),datasets:[Object.assign(bar('Posts',D.daily.map(function(x){return x.posts}),RED),{maxBarThickness:14})]},options:base({plugins:{legend:{display:false},tooltip:{backgroundColor:'#1d1d1f'}},scales:{x:{grid:{display:false},ticks:{maxTicksLimit:10}},y:{beginAtZero:true,grid:{color:GRID},border:{display:false},ticks:{precision:0}}}})});
})();
<\/script></body></html>`}const br="__app_users__",Aa="78up2kwkdki2kh",zc="https://client.gershon.ai",Ae=["olivier@attia.com","oattia@gmail.com","olivier@gershonconsulting.com","admin@gershonconsulting","admin@gershonconsulting.com"],vr=[{id:"olivier",name:"Olivier Attia",email:"olivier@attia.com",role:"admin",linkedinEmail:"oattia@gmail.com"}],Vc=[{id:"aina",name:"Aina Rama",email:"aina.rama@gershonconsulting.com",role:"admin"},{id:"juliana",name:"Juliana Ravao",email:"juliana.ravao@gershonconsulting.com",role:"team"}],tt=e=>String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),ce=e=>String(e??"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9@.]+/g," ").trim(),Ma=()=>crypto.randomUUID().replace(/-/g,"");function Ye(e){const t=new URL(e.req.url).host;return t.endsWith("gershon.ai")?zc:`https://${t}`}function pa(e){return!!e.LINKEDIN_CLIENT_SECRET}function Wa(e){const t=String(e??"").trim().match(/linkedin\.com\/in\/([^/?#\s]+)/i);if(!t)return null;let n=t[1];try{n=decodeURIComponent(n)}catch{}return`https://www.linkedin.com/in/${n.toLowerCase()}/`}const Js=e=>(Wa(e)||"").slice(28,-1);async function He(e){try{const t=await e.get(br),n=t?JSON.parse(t):null;if(Array.isArray(n)&&n.length)return Zs(n)}catch{}return Zs(vr)}function Zs(e){const t=[...e];t.some(n=>Ae.includes(ce(n.email))||Ae.includes(ce(n.linkedinEmail)))||t.push({...vr[0],id:t.some(n=>n.id==="olivier")?"olivier-owner":"olivier"});for(const n of Vc)t.some(a=>ce(a.email)===ce(n.email)||a.id===n.id)||t.push({...n});return t}const qc=1e5,xr=e=>Array.from(new Uint8Array(e)).map(t=>t.toString(16).padStart(2,"0")).join("");async function wr(e,t){const n=new TextEncoder,a=await crypto.subtle.importKey("raw",n.encode(e),"PBKDF2",!1,["deriveBits"]),s=new Uint8Array((t.match(/../g)||[]).map(o=>parseInt(o,16)));return xr(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:s,iterations:qc},a,256))}const kr=(e,t)=>{if(e.length!==t.length)return!1;let n=0;for(let a=0;a<e.length;a++)n|=e.charCodeAt(a)^t.charCodeAt(a);return n===0};function Er(e,t){const n=ce(t);if(!n)return;const a=e.find(s=>ce(s.email)===n||s.linkedinEmail&&ce(s.linkedinEmail)===n);if(a)return a;if(Ae.includes(n))return e.find(s=>Ae.includes(ce(s.email))||Ae.includes(ce(s.linkedinEmail)))}async function Yc(e,t,n){if(!n)return null;const a=await He(e),s=Er(a,t);if(!s||!s.passwordHash||!s.passwordSalt||!kr(await wr(n,s.passwordSalt),s.passwordHash))return null;try{await Ft(e,a.map(o=>o.id===s.id?{...o,lastLogin:new Date().toISOString()}:o))}catch{}return s.email||s.id}const Jc=168*3600*1e3;async function Sr(e,t,n,a){return(await e.sign(t,`pw|${n.id}|${a}|${n.passwordSetAt||""}`)).slice(0,40)}async function Zc(e,t,n,a){const s=Date.now()+Jc;return`${n}/login/set-password?u=${encodeURIComponent(a.id)}&e=${s}&s=${await Sr(e,t,a,s)}`}function Xc(e,t,n,a){return`<!doctype html><html><body style="margin:0;background:#fafafa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1d1d1f;">
<div style="max-width:560px;margin:0 auto;padding:28px 16px;">
  <div style="margin-bottom:18px;font-weight:800;font-size:18px;color:#FE1B04;">Gershon <span style="color:#6e6e73;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;">Client results</span></div>
  <div style="background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:24px;">
    <h1 style="margin:0 0 10px;font-size:20px;">Hi ${tt(e.split(" ")[0])}, ${a?"reset your password":"your login is ready"}</h1>
    <p style="margin:0 0 18px;font-size:15px;line-height:1.5;color:#3a3a3c;">Your login for <strong>client.gershoncrm.com</strong> is <strong>${tt(t)}</strong>. Choose your password with the button below — you are signed in right after.</p>
    <a href="${tt(n)}" style="display:inline-block;background:#FE1B04;color:#fff;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:8px;font-size:15px;">${a?"Choose a new password":"Create my password"}</a>
    <p style="margin:18px 0 0;font-size:12px;color:#6e6e73;">Personal link, valid 7 days and only until a password is set. Then sign in at https://client.gershoncrm.com/login</p>
  </div>
</div></body></html>`}async function Xs(e,t,n){const a=new URL(t.req.url).origin,s=await Zc(e,t.env,a,n);if(!n.email)return{ok:!1,error:"This user has no e-mail",url:s};if(!t.env.RESEND_API_KEY)return{ok:!1,error:"E-mail is not configured",url:s};const o=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${t.env.RESEND_API_KEY}`,"Content-Type":"application/json"},body:JSON.stringify({from:"Gershon Consulting <reports@gershon.ai>",to:[n.email],reply_to:"olivier@gershonconsulting.com",subject:Bl(n.name,!!n.passwordHash),html:Xc(n.name,n.email,s,!!n.passwordHash)})});return o.ok?{ok:!0,url:s}:{ok:!1,error:"E-mail failed: "+(await o.text()).slice(0,200),url:s}}function Tn(e,t,n=""){return`<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Choose your password · Gershon</title><link rel="icon" type="image/svg+xml" href="/static/clients-icon.svg"></head>
<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#fff5f5,#fafafa 55%);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1d1d1f">
<div style="width:100%;max-width:400px;padding:24px"><div style="text-align:center;font-weight:800;font-size:21px;color:#FE1B04;margin-bottom:18px">Gershon <span style="font-size:11px;color:#6e6e73;letter-spacing:.08em;text-transform:uppercase">Client results</span></div>
<div style="background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:26px">
${e?`<div style="background:#fff5f5;color:#a80f02;border-radius:8px;padding:10px 12px;font-size:13px;margin-bottom:14px">${tt(e)}</div>`:""}
${t?`<h1 style="font-size:19px;margin:0 0 6px">${n?"Hi "+tt(n.split(" ")[0])+", c":"C"}hoose your password</h1><p style="font-size:13px;color:#6e6e73;margin:0 0 16px">At least 10 characters.</p>
<form method="POST"><input type="hidden" name="u" value="${tt(t.u)}"><input type="hidden" name="e" value="${tt(t.e)}"><input type="hidden" name="s" value="${tt(t.s)}">
<label style="display:block;font-size:12px;font-weight:700;margin-bottom:6px">New password</label><input name="p1" type="password" autocomplete="new-password" required minlength="10" style="width:100%;box-sizing:border-box;border:1px solid #e5e7eb;border-radius:8px;padding:11px 12px;font:inherit;margin-bottom:14px">
<label style="display:block;font-size:12px;font-weight:700;margin-bottom:6px">Repeat it</label><input name="p2" type="password" autocomplete="new-password" required minlength="10" style="width:100%;box-sizing:border-box;border:1px solid #e5e7eb;border-radius:8px;padding:11px 12px;font:inherit;margin-bottom:16px">
<button style="width:100%;background:#FE1B04;color:#fff;border:0;border-radius:8px;padding:12px;font-weight:800;font-size:15px;cursor:pointer">Save and sign in</button></form>`:'<p style="margin:0 0 14px">Ask for a new link on the <a href="/login?forgot=1" style="color:#FE1B04;font-weight:700">sign-in page</a>.</p>'}
</div></div></body></html>`}async function Ft(e,t){await e.put(br,JSON.stringify(t))}function Qs(e,t){const n=ce(e);if(!n)return!1;if(Ae.includes(n))return!0;const a=t.find(s=>ce(s.email)===n);return!!a&&a.role==="admin"&&(Ae.includes(ce(a.email))||Ae.includes(ce(a.linkedinEmail)))}function Qc(e,t){const n=e.find(o=>o.linkedinSub&&o.linkedinSub===t.sub);if(n)return n;const a=ce(t.email);if(a){const o=e.find(r=>ce(r.email)===a||r.linkedinEmail&&ce(r.linkedinEmail)===a);if(o)return o;if(Ae.includes(a))return e.find(r=>Ae.includes(ce(r.email))||Ae.includes(ce(r.linkedinEmail)))??{id:"olivier",name:t.name||"Olivier Attia",email:a,role:"admin"}}const s=ce(t.name||[t.given_name,t.family_name].filter(Boolean).join(" "));if(s){const o=e.filter(r=>!r.linkedinSub&&!!r.linkedin&&ce(r.name)===s);if(o.length===1)return o[0]}return null}function Xn(e,t){const{linkedinSub:n,inviteToken:a,passwordHash:s,passwordSalt:o,...r}=e;return{...r,linkedinLinked:!!n,hasPassword:!!s,inviteUrl:a&&!n?`${t}/login?invite=${a}`:void 0,owner:Ae.includes(ce(e.email))||Ae.includes(ce(e.linkedinEmail))}}const Et=(e,t,n)=>`${e}=${t}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${n}`;function eo(e,t){if(!e)return null;for(const n of e.split(";")){const[a,...s]=n.trim().split("=");if(a===t)return s.join("=")}return null}function ed(e,t){return`<!doctype html><html><body style="margin:0;background:#fafafa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1d1d1f;">
<div style="max-width:560px;margin:0 auto;padding:28px 16px;">
  <div style="margin-bottom:18px;font-weight:800;font-size:18px;color:#FE1B04;">Gershon <span style="color:#6e6e73;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;">Client results</span></div>
  <div style="background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:24px;">
    <h1 style="margin:0 0 10px;font-size:20px;">Hi ${tt(e.split(" ")[0])}, your access is ready</h1>
    <p style="margin:0 0 18px;font-size:15px;line-height:1.5;color:#3a3a3c;">Olivier Attia gave you access to <strong>client.gershon.ai</strong>, the Gershon Consulting client results dashboard. Sign in once with your LinkedIn account through the button below — after that, the normal “Sign in with LinkedIn” button works.</p>
    <a href="${tt(t)}" style="display:inline-block;background:#0a66c2;color:#fff;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:8px;font-size:15px;">Sign in with LinkedIn</a>
    <p style="margin:18px 0 0;font-size:12px;color:#6e6e73;">This link is personal and works once. If the button does not work, open: ${tt(t)}</p>
  </div>
</div></body></html>`}function td(){return`
<style>
 .u-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:18px}
 @media(max-width:700px){.u-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}
 .u-kpi{background:#fff;border:1px solid var(--border);border-radius:12px;padding:12px 16px}
 .u-kpi .l{font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--text-muted)}
 .u-kpi .v{font-size:24px;font-weight:800;letter-spacing:-.02em}
 .u-form{display:grid;grid-template-columns:1fr 1fr;gap:12px}
 @media(max-width:700px){.u-form{grid-template-columns:1fr}}
 .u-form .full{grid-column:1/-1}
 .u-form label{display:block;font-size:11px;font-weight:700;color:var(--text-muted);margin-bottom:5px}
 .u-in{width:100%;border:1px solid var(--border);border-radius:8px;padding:9px 11px;font:inherit;font-size:14px;background:#fff;box-sizing:border-box}
 .u-in:focus{outline:none;border-color:var(--brand);box-shadow:0 0 0 3px rgba(254,27,4,.12)}
 .u-row{display:flex;flex-wrap:wrap;align-items:center;gap:14px;padding:14px 18px;border-top:1px solid #f0f0f2}
 .u-av{width:40px;height:40px;border-radius:50%;object-fit:cover;flex-shrink:0;background:var(--brand);color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:14px}
 .u-main{flex:1;min-width:220px}
 .u-meta{font-size:13px;color:var(--text-muted);display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:2px}
 .u-pill{font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;padding:2px 8px;border-radius:999px;border:1px solid var(--border);color:var(--text-muted);background:#fff}
 .u-pill.admin{color:#a80f02;background:#fff5f5;border-color:#ffc9c2}
 .u-pill.owner{background:#1d1d1f;color:#fff;border-color:#1d1d1f}
 .u-pill.ok{color:#057642;background:#effaf3;border-color:#bfe6cd;text-transform:none;letter-spacing:0}
 .u-pill.wait{color:#8a5300;background:#fff8eb;border-color:#f5d9a6;text-transform:none;letter-spacing:0}
 .u-act{display:flex;flex-wrap:wrap;gap:6px}
 .u-act .btn{font-size:12.5px;padding:6px 10px}
 .u-msg{border-radius:8px;padding:10px 14px;font-size:14px;margin:0 0 14px;display:none}
 .u-msg.ok{display:block;background:#effaf3;border:1px solid #bfe6cd;color:#05532f}
 .u-msg.err{display:block;background:#fff5f5;border:1px solid #ffc9c2;color:#a80f02}
 .u-edit{width:100%;display:grid;grid-template-columns:1fr 1fr;gap:10px}
 @media(max-width:700px){.u-edit{grid-template-columns:1fr}}
</style>
<div id="cfgNote"></div>
<div class="u-kpis" id="kpis"></div>
<div class="card" style="margin-bottom:18px">
  <h2 style="margin:0 0 4px;font-size:16px">Create a user</h2>
  <p class="muted" style="margin:0 0 14px;font-size:13px">Paste their LinkedIn profile. They get a personal invite link — their first LinkedIn sign-in through it binds their account; after that the normal “Sign in with LinkedIn” button works.</p>
  <form id="createForm" class="u-form">
    <div class="full"><label>LinkedIn profile link *</label><input class="u-in" name="linkedin" required placeholder="https://www.linkedin.com/in/…"></div>
    <div><label>Full name *</label><input class="u-in" name="name" required placeholder="Jane Doe"></div>
    <div><label>E-mail (the invite goes here)</label><input class="u-in" name="email" type="email" placeholder="name@company.com"></div>
    <div><label>LinkedIn login e-mail, if different (optional)</label><input class="u-in" name="linkedinEmail" type="email" placeholder="optional"></div>
    <div><label>Role</label><select class="u-in" name="role"><option value="team">Team</option><option value="admin">Admin</option></select></div>
    <div class="full" style="display:flex;flex-wrap:wrap;align-items:center;gap:16px;margin-top:4px">
      <button class="btn primary" type="submit" id="createBtn"><i class="fas fa-user-plus"></i> Create user</button>
      <label style="display:inline-flex;align-items:center;gap:8px;margin:0;font-size:13px;font-weight:500;color:var(--text)"><input type="checkbox" name="send" checked style="accent-color:#FE1B04"> E-mail the invite</label>
    </div>
  </form>
</div>
<div class="u-msg" id="msg"></div>
<div class="card" style="padding:0">
  <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding:14px 18px">
    <h2 style="margin:0;font-size:16px">Users</h2>
    <input class="u-in" id="q" placeholder="Search name, e-mail, LinkedIn…" style="max-width:280px">
  </div>
  <div id="list"><div class="u-row muted">Loading…</div></div>
</div>
<script>
(function(){
  var users=[], configured=true, editing=null;
  var $=function(id){return document.getElementById(id)};
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var day=function(d){return d?new Date(d).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):''};
  function msg(kind,text){var m=$('msg');m.className='u-msg '+kind;m.textContent=text;window.scrollTo({top:m.offsetTop-90,behavior:'smooth'})}
  function nameFromUrl(u){var m=String(u).match(/linkedin\\.com\\/in\\/([^/?#\\s]+)/i);if(!m)return'';var s=m[1];try{s=decodeURIComponent(s)}catch(e){}
    return s.split('-').filter(function(p){return p&&!/\\d/.test(p)}).map(function(p){return p[0].toUpperCase()+p.slice(1)}).join(' ')}
  function api(method,url,body){return fetch(url,{method:method,headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined}).then(function(r){return r.json().then(function(d){if(!r.ok)throw new Error(d.error||'Request failed');return d})})}
  function load(){return api('GET','/api/users').then(function(d){users=d.users||[];configured=d.linkedinConfigured;render()}).catch(function(e){msg('err',e.message)})}
  function render(){
    $('cfgNote').innerHTML=configured?'':'<div class="u-msg err" style="display:block"><b>LinkedIn sign-in is not switched on yet.</b> One last setting (the LinkedIn password of this app) must be added in Cloudflare by Charles. Until then the LinkedIn button is grey. You can already add people here — their invite will work the moment it is switched on.</div>';
    var c={t:users.length,a:users.filter(function(u){return u.linkedinLinked}).length,ad:users.filter(function(u){return u.role==='admin'}).length};
    $('kpis').innerHTML=[['Users',c.t],['Signed in',c.a],['Waiting for first sign-in',c.t-c.a],['Admins',c.ad]].map(function(k){return '<div class="u-kpi"><div class="l">'+k[0]+'</div><div class="v">'+k[1]+'</div></div>'}).join('');
    var q=$('q').value.trim().toLowerCase();
    var list=users.filter(function(u){return !q||[u.name,u.email,u.linkedin,u.linkedinEmail].some(function(x){return String(x||'').toLowerCase().indexOf(q)>=0})})
      .sort(function(a,b){return (b.owner-a.owner)||a.name.localeCompare(b.name)});
    $('list').innerHTML=list.length?list.map(row).join(''):'<div class="u-row muted">No user matches.</div>';
  }
  function row(u){
    if(editing===u.id){return '<div class="u-row"><div class="u-edit" data-id="'+esc(u.id)+'">'+
      ['name','email','linkedin','linkedinEmail'].map(function(f){return '<div><label style="font-size:11px;font-weight:700;color:var(--text-muted)">'+{name:'Full name',email:'E-mail',linkedin:'LinkedIn profile link',linkedinEmail:'LinkedIn login e-mail'}[f]+'</label><input class="u-in" data-f="'+f+'" value="'+esc(u[f]||'')+'"></div>'}).join('')+
      '<div><label style="font-size:11px;font-weight:700;color:var(--text-muted)">Role</label><select class="u-in" data-f="role"><option value="team"'+(u.role==='team'?' selected':'')+'>Team</option><option value="admin"'+(u.role==='admin'?' selected':'')+'>Admin</option></select></div>'+
      '<div style="display:flex;align-items:flex-end;gap:8px"><button class="btn primary" data-a="save" data-id="'+esc(u.id)+'">Save</button><button class="btn" data-a="cancel">Cancel</button></div></div></div>'}
    var ini=(u.name||'?').split(/\\s+/).slice(0,2).map(function(p){return p[0]}).join('').toUpperCase();
    var av=u.picture?'<img class="u-av" src="'+esc(u.picture)+'" referrerpolicy="no-referrer" alt="">':'<span class="u-av">'+esc(ini)+'</span>';
    var pwSt=u.hasPassword?'<span class="u-pill ok">Password set</span>':'';
    var st=pwSt+(u.linkedinLinked||u.hasPassword?(u.linkedinLinked?'<span class="u-pill ok">LinkedIn linked</span>':'')+(u.lastLogin?'<span class="u-pill ok">last sign-in '+day(u.lastLogin)+'</span>':''):'<span class="u-pill ok">Active'+(u.lastLogin?' · last sign-in '+day(u.lastLogin):'')+'</span>':'<span class="u-pill wait">'+(u.invitedAt?'Invited '+day(u.invitedAt)+' · ':'')+'not signed in yet</span>');
    var acts='';
    if(!u.linkedinLinked){acts+='<button class="btn" data-a="copy" data-id="'+esc(u.id)+'"><i class="fas fa-link"></i> Copy invite link</button>';if(u.email)acts+='<button class="btn" data-a="mail" data-id="'+esc(u.id)+'"><i class="fas fa-envelope"></i> E-mail invite</button>'}
    else if(!u.owner)acts+='<button class="btn" data-a="reset" data-id="'+esc(u.id)+'">Reset LinkedIn</button>';
    if(u.email)acts+='<button class="btn" data-a="pw" data-id="'+esc(u.id)+'"><i class="fas fa-key"></i> '+(u.hasPassword?'Reset password':'E-mail password link')+'</button>';
    acts+='<button class="btn" data-a="edit" data-id="'+esc(u.id)+'">Edit</button>';
    if(!u.owner)acts+='<button class="btn" data-a="del" data-id="'+esc(u.id)+'" style="color:var(--text-muted)">Remove</button>';
    return '<div class="u-row">'+av+'<div class="u-main"><div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px"><b>'+esc(u.name)+'</b><span class="u-pill '+(u.role==='admin'?'admin':'')+'">'+u.role+'</span>'+(u.owner?'<span class="u-pill owner">owner</span>':'')+st+'</div>'+
      '<div class="u-meta">'+(u.email?'<span>'+esc(u.email)+'</span>':'')+(u.linkedin?'<a href="'+esc(u.linkedin)+'" target="_blank" rel="noreferrer" style="color:#0a66c2">LinkedIn profile ↗</a>':'<span style="color:#8a5300">No LinkedIn profile</span>')+(u.linkedinEmail&&u.linkedinEmail!==u.email?'<span>LinkedIn: '+esc(u.linkedinEmail)+'</span>':'')+'</div></div><div class="u-act">'+acts+'</div></div>';
  }
  function copy(t){(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){msg('ok','Invite link copied.')},function(){window.prompt('Copy this invite link',t)})}
  function byId(id){return users.find(function(u){return u.id===id})}
  $('q').addEventListener('input',render);
  $('createForm').linkedin.addEventListener('input',function(e){var f=$('createForm');if(!f.name.dataset.touched)f.name.value=nameFromUrl(e.target.value)});
  $('createForm').name.addEventListener('input',function(e){e.target.dataset.touched='1'});
  $('createForm').addEventListener('submit',function(e){e.preventDefault();var f=e.target,b=$('createBtn');b.disabled=true;
    var body={linkedin:f.linkedin.value,name:f.name.value,email:f.email.value,linkedinEmail:f.linkedinEmail.value,role:f.role.value};
    api('POST','/api/users',body).then(function(d){
      if(f.send.checked&&body.email){return api('POST','/api/users/invite',{id:d.user.id,send:true}).then(function(){return d.user.name+' created — invite e-mailed to '+body.email+'.'},function(er){return d.user.name+' created — e-mail not sent ('+er.message+'). Copy the invite link below.'})}
      return d.user.name+' created — copy the invite link below and send it to them.'
    }).then(function(t){msg('ok',t);f.reset();delete f.name.dataset.touched;return load()}).catch(function(er){msg('err',er.message)}).then(function(){b.disabled=false})});
  $('list').addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(!b)return;var a=b.dataset.a,id=b.dataset.id,u=byId(id);
    if(a==='copy'){if(u.inviteUrl)copy(u.inviteUrl);else api('POST','/api/users/invite',{id:id}).then(function(d){copy(d.inviteUrl);load()}).catch(function(er){msg('err',er.message)})}
    if(a==='pw')api('POST','/api/users/password-link',{id:id}).then(function(){msg('ok','Password link e-mailed to '+u.email+'.')}).catch(function(er){msg('err',er.message)});
    if(a==='mail')api('POST','/api/users/invite',{id:id,send:true}).then(function(){msg('ok','Invite e-mailed to '+u.email+'.');load()}).catch(function(er){msg('err',er.message)});
    if(a==='reset'&&confirm('Reset '+u.name+"'s LinkedIn link? They will need a new invite to sign in."))api('PATCH','/api/users',{id:id,unlink:true}).then(function(){msg('ok',u.name+"'s LinkedIn link reset — a new invite link is ready.");load()}).catch(function(er){msg('err',er.message)});
    if(a==='del'&&confirm('Remove '+u.name+'? They will no longer be able to sign in.'))api('DELETE','/api/users?id='+encodeURIComponent(id)).then(function(){msg('ok',u.name+' removed.');load()}).catch(function(er){msg('err',er.message)});
    if(a==='edit'){editing=id;render()}
    if(a==='cancel'){editing=null;render()}
    if(a==='save'){var box=b.closest('.u-edit'),body={id:id};box.querySelectorAll('[data-f]').forEach(function(i){body[i.dataset.f]=i.value});
      api('PATCH','/api/users',body).then(function(){editing=null;msg('ok','Saved.');load()}).catch(function(er){msg('err',er.message)})}
  });
  load();
})();
<\/script>`}function nd(e,t,n){const a=(r,l,i)=>{const c=new URL("/login",Ye(r));c.searchParams.set("li_error",l),i&&c.searchParams.set("detail",i.slice(0,160));const p=new Headers({Location:c.toString()});return p.append("Set-Cookie",Et("li_state","",0)),p.append("Set-Cookie",Et("li_invite","",0)),new Response(null,{status:302,headers:p})},s=async(r,l,i,c)=>{const p=await He(r.env.COMPANIES_KV),m=p.find(d=>d.id===l),g=Number(i);return!m||!g||g<Date.now()||!kr(await Sr(t,r.env,m,g),String(c))?{users:p,m:null}:{users:p,m}};e.get("/login/set-password",async r=>{const{u:l="",e:i="",s:c=""}=r.req.query(),{m:p}=await s(r,l,i,c);return p?r.html(Tn("",{u:l,e:i,s:c},p.name)):r.html(Tn("This link has expired or was already used.",null))}),e.post("/login/set-password",async r=>{const l=await r.req.parseBody(),i=String(l.u||""),c=String(l.e||""),p=String(l.s||""),{users:m,m:g}=await s(r,i,c,p);if(!g)return r.html(Tn("This link has expired or was already used.",null));const d=String(l.p1||""),u=String(l.p2||"");if(d.length<10)return r.html(Tn("The password must be at least 10 characters.",{u:i,e:c,s:p},g.name));if(d!==u)return r.html(Tn("The two passwords are different.",{u:i,e:c,s:p},g.name));const h=xr(crypto.getRandomValues(new Uint8Array(16))),f=new Date().toISOString(),y={...g,passwordSalt:h,passwordHash:await wr(d,h),passwordSetAt:f,lastLogin:f},v=m.some(w=>w.id===g.id);await Ft(r.env.COMPANIES_KV,v?m.map(w=>w.id===g.id?y:w):[...m,y]);const x=await t.createSessionToken(r.env,g.email||g.id),S=new Headers({Location:"/dashboard"});return S.append("Set-Cookie",Et(t.sessionCookie,x,t.sessionTtl)),new Response(null,{status:302,headers:S})}),e.post("/api/auth/password-link",async r=>{const l=r.req.header("Content-Type")||"",i=l.includes("json")?await r.req.json().catch(()=>({})):await r.req.parseBody(),c=String(i.email||"").trim().toLowerCase(),p=r.env.COMPANIES_KV,m=Er(await He(p),c);if(m&&m.email){const g=`__pwlink_rl__:${m.id}`;if(!await p.get(g)){const d=await Xs(t,r,m);d.ok?await p.put(g,"1",{expirationTtl:300}):console.error("[password-link] not sent:",d.error)}}return l.includes("json")?r.json({ok:!0}):r.redirect("/login?sent=1",302)}),e.get("/api/auth/linkedin/health",r=>r.json({site:Ye(r),redirectUri:`${Ye(r)}/api/auth/linkedin/callback`,clientId:r.env.LINKEDIN_CLIENT_ID||`${Aa} (default)`,clientSecretConfigured:pa(r.env)})),e.get("/api/auth/linkedin/login",r=>{if(!pa(r.env))return a(r,"not_configured");const l=crypto.randomUUID(),i=r.req.query("next")||"/dashboard",c=i.startsWith("/")&&!i.startsWith("//")?i:"/dashboard",p=(r.req.query("invite")||"").replace(/[^a-zA-Z0-9-]/g,"").slice(0,64),m=new URL("https://www.linkedin.com/oauth/v2/authorization");m.searchParams.set("response_type","code"),m.searchParams.set("client_id",r.env.LINKEDIN_CLIENT_ID||Aa),m.searchParams.set("redirect_uri",`${Ye(r)}/api/auth/linkedin/callback`),m.searchParams.set("scope","openid profile email"),m.searchParams.set("state",l);const g=new Headers({Location:m.toString()});return g.append("Set-Cookie",Et("li_state",l+"|"+encodeURIComponent(c),600)),p&&g.append("Set-Cookie",Et("li_invite",p,600)),new Response(null,{status:302,headers:g})}),e.get("/api/auth/linkedin/callback",async r=>{if(r.req.query("error"))return a(r,"cancelled",r.req.query("error_description")||"");const l=r.req.query("code"),i=r.req.query("state"),c=r.req.header("Cookie"),[p,m]=(eo(c,"li_state")||"").split("|");if(!l||!i||!p||i!==p)return a(r,"state");const g=r.env.LINKEDIN_CLIENT_SECRET;if(!g)return a(r,"not_configured");const d=await fetch("https://www.linkedin.com/oauth/v2/accessToken",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({grant_type:"authorization_code",code:l,redirect_uri:`${Ye(r)}/api/auth/linkedin/callback`,client_id:r.env.LINKEDIN_CLIENT_ID||Aa,client_secret:g})});if(!d.ok)return a(r,"token",await d.text().catch(()=>""));const{access_token:u}=await d.json();if(!u)return a(r,"token");const h=await fetch("https://api.linkedin.com/v2/userinfo",{headers:{Authorization:`Bearer ${u}`}});if(!h.ok)return a(r,"userinfo",await h.text().catch(()=>""));const f=await h.json();if(!f.sub)return a(r,"userinfo");const y=r.env.COMPANIES_KV,v=await He(y),x=eo(c,"li_invite"),S=x?v.find(C=>C.inviteToken&&C.inviteToken===x&&(!C.linkedinSub||C.linkedinSub===f.sub)):void 0,w=v.find(C=>C.linkedinSub===f.sub),k=(S&&(!w||w.id===S.id)?S:null)??Qc(v,f);if(!k)return a(r,"not_registered",f.name||f.email||"");try{const C=new Date().toISOString(),O={...k,linkedinSub:f.sub,linkedinEmail:k.linkedinEmail||f.email||void 0,lastLogin:C,picture:f.picture||k.picture,inviteToken:void 0},F=v.some(E=>E.id===k.id);await Ft(y,F?v.map(E=>E.id===k.id?O:E):[...v,O])}catch{}const T=k.email||f.email||k.id,D=await t.createSessionToken(r.env,T);let _="/dashboard";try{const C=decodeURIComponent(m||"");C.startsWith("/")&&!C.startsWith("//")&&(_=C)}catch{}const $=new Headers({Location:new URL(_,Ye(r)).toString()});return $.append("Set-Cookie",Et(t.sessionCookie,D,t.sessionTtl)),$.append("Set-Cookie",Et("li_state","",0)),$.append("Set-Cookie",Et("li_invite","",0)),new Response(null,{status:302,headers:$})});const o=async r=>{const l=await t.sessionUser(r);return l?Qs(l,await He(r.env.COMPANIES_KV))?l:r.json({error:"Only Olivier (owner) can manage users"},403):r.json({error:"Not signed in"},401)};e.get("/users",async r=>{const l=await t.sessionUser(r);return!l||!Qs(l,await He(r.env.COMPANIES_KV))?r.redirect("/dashboard",302):(r.header("x-gc-v3","1"),r.html(n(td())))}),e.get("/api/users",async r=>{const l=await o(r);if(l instanceof Response)return l;const i=await He(r.env.COMPANIES_KV);return r.json({users:i.map(c=>Xn(c,Ye(r))),linkedinConfigured:pa(r.env)})}),e.post("/api/users",async r=>{const l=await o(r);if(l instanceof Response)return l;const i=await r.req.json().catch(()=>({})),c=Wa(i.linkedin);if(!c)return r.json({error:"Paste the LinkedIn profile link (https://www.linkedin.com/in/…)"},400);const p=String(i.name??"").trim();if(!p)return r.json({error:"Full name is required"},400);const m=String(i.email??"").trim().toLowerCase();if(m&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m))return r.json({error:"E-mail looks wrong"},400);const g=r.env.COMPANIES_KV,d=await He(g),u=d.find(y=>y.linkedin&&Js(y.linkedin)===Js(c)||m&&ce(y.email)===m);if(u)return r.json({error:`${u.name} already has this ${m&&ce(u.email)===m?"e-mail":"LinkedIn profile"}`},409);const h=new Date().toISOString(),f={id:(ce(p).replace(/[^a-z0-9]+/g,"-")||"user")+"-"+Date.now().toString(36),name:p,email:m,role:i.role==="admin"?"admin":"team",linkedin:c,linkedinEmail:String(i.linkedinEmail??"").trim().toLowerCase()||void 0,inviteToken:Ma(),invitedAt:h,createdAt:h};return await Ft(g,[...d,f]),r.json({ok:!0,user:Xn(f,Ye(r))})}),e.patch("/api/users",async r=>{const l=await o(r);if(l instanceof Response)return l;const i=await r.req.json().catch(()=>({})),c=r.env.COMPANIES_KV,p=await He(c),m=p.findIndex(h=>h.id===i.id);if(m<0)return r.json({error:"User not found"},404);const g={...p[m]};if(i.name!==void 0){const h=String(i.name).trim();if(!h)return r.json({error:"Name cannot be empty"},400);g.name=h}if(i.email!==void 0&&(g.email=String(i.email).trim().toLowerCase()),i.linkedinEmail!==void 0&&(g.linkedinEmail=String(i.linkedinEmail).trim().toLowerCase()||void 0),i.linkedin!==void 0&&String(i.linkedin).trim()){const h=Wa(i.linkedin);if(!h)return r.json({error:"Not a LinkedIn profile link"},400);g.linkedin=h}if(i.role!==void 0&&(g.role=i.role==="admin"?"admin":"team"),i.unlink&&(g.linkedinSub=void 0,g.inviteToken=Ma(),g.invitedAt=new Date().toISOString()),(Ae.includes(ce(p[m].email))||Ae.includes(ce(p[m].linkedinEmail)))&&g.role!=="admin")return r.json({error:"The owner stays admin"},400);const u=[...p];return u[m]=g,await Ft(c,u),r.json({ok:!0,user:Xn(g,Ye(r))})}),e.delete("/api/users",async r=>{const l=await o(r);if(l instanceof Response)return l;const i=r.req.query("id"),c=r.env.COMPANIES_KV,p=await He(c),m=p.find(g=>g.id===i);return m?Ae.includes(ce(m.email))||Ae.includes(ce(m.linkedinEmail))?r.json({error:"The owner cannot be removed"},400):(await Ft(c,p.filter(g=>g.id!==i)),r.json({ok:!0})):r.json({error:"User not found"},404)}),e.post("/api/users/password-link",async r=>{const l=await o(r);if(l instanceof Response)return l;const i=await r.req.json().catch(()=>({})),c=(await He(r.env.COMPANIES_KV)).find(m=>m.id===i.id);if(!c)return r.json({error:"User not found"},404);const p=await Xs(t,r,c);return p.ok?r.json({ok:!0,sent:!0}):r.json({error:p.error,url:p.url},502)}),e.post("/api/users/invite",async r=>{const l=await o(r);if(l instanceof Response)return l;const i=await r.req.json().catch(()=>({})),c=r.env.COMPANIES_KV,p=await He(c),m=p.findIndex(h=>h.id===i.id);if(m<0)return r.json({error:"User not found"},404);const g={...p[m]};if(g.linkedinSub)return r.json({error:`${g.name} already signs in with LinkedIn — use "Reset LinkedIn" first`},409);(!g.inviteToken||i.regenerate)&&(g.inviteToken=Ma(),g.invitedAt=new Date().toISOString());const d=[...p];d[m]=g,await Ft(c,d);const u=`${Ye(r)}/login?invite=${g.inviteToken}`;if(i.send){if(!g.email)return r.json({error:"This user has no e-mail — copy the link instead"},400);if(!r.env.RESEND_API_KEY)return r.json({error:"E-mail is not configured — copy the link instead"},500);const h=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${r.env.RESEND_API_KEY}`,"Content-Type":"application/json"},body:JSON.stringify({from:"Gershon Consulting <reports@gershon.ai>",to:[g.email],reply_to:"olivier@gershonconsulting.com",subject:Fl(g.name),html:ed(g.name,u)})});if(!h.ok)return r.json({error:"E-mail failed: "+(await h.text()).slice(0,200)},502)}return r.json({ok:!0,sent:!!i.send,inviteUrl:u,user:Xn(g,Ye(r))})})}const ad=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,350,556,350,222,556,333,1e3,556,556,333,1e3,667,333,1e3,350,611,350,350,222,222,333,333,350,556,1e3,333,1e3,500,333,944,350,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1e3,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500],sd=[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,350,556,350,278,556,500,1e3,556,556,333,1e3,667,333,1e3,350,611,350,350,278,278,500,500,350,556,1e3,333,1e3,556,333,944,350,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1e3,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556],to={8211:150,8212:151,8216:145,8217:146,8220:147,8221:148,8226:149,8230:133,8722:45,8776:126,183:183,8594:45};function $r(e){return e<32?32:e<127?e:to[e]!=null?to[e]:e>=160&&e<=255?e:63}function od(e){let t="";for(const n of String(e))t+=String.fromCharCode($r(n.codePointAt(0)||32));return t}function Ge(e,t,n){const a=t?sd:ad;let s=0;for(const o of String(e)){const r=$r(o.codePointAt(0)||32);s+=a[r-32]!=null?a[r-32]:500}return s*n/1e3}function rd(e){let t="";for(const n of od(e))(n==="("||n===")"||n==="\\")&&(t+="\\"),t+=n;return t}const X=e=>(Math.round(e*100)/100).toString();class Cr{constructor(t,n){z(this,"w");z(this,"h");z(this,"ops",[]);z(this,"pages",[]);z(this,"c",null);this.w=t,this.h=n}col(t){const n=t.join(",");this.c!==n&&(this.ops.push(`${X(t[0])} ${X(t[1])} ${X(t[2])} rg`),this.c=n)}rect(t,n,a,s,o){a<=0||s<=0||(this.col(o),this.ops.push(`${X(t)} ${X(n)} ${X(a)} ${X(s)} re f`))}line(t,n,a,s,o){this.rect(t,n,a-t,o||.5,s)}text(t,n,a,s,o,r){a==null||a===""||(this.col(r),this.ops.push(`BT ${o?"/F2":"/F1"} ${X(s)} Tf 1 0 0 1 ${X(t)} ${X(n)} Tm (${rd(a)}) Tj ET`),this.c=null)}rtext(t,n,a,s,o,r){this.text(t-Ge(a,o,s),n,a,s,o,r)}ctext(t,n,a,s,o,r){this.text(t-Ge(a,o,s)/2,n,a,s,o,r)}poly(t,n){t.length<3||(this.col(n),this.ops.push(t.map((a,s)=>`${X(a[0])} ${X(a[1])} ${s?"l":"m"}`).join(" ")+" h f"))}stroke(t,n,a=1,s){t.length<2||(this.ops.push(`${X(n[0])} ${X(n[1])} ${X(n[2])} RG ${X(a)} w 1 J 1 j ${s?`[${s.map(X).join(" ")}] 0 d`:"[] 0 d"}`),this.ops.push(t.map((o,r)=>`${X(o[0])} ${X(o[1])} ${r?"l":"m"}`).join(" ")+" S"))}circle(t,n,a,s){const o=.5523*a;this.col(s),this.ops.push(`${X(t+a)} ${X(n)} m ${X(t+a)} ${X(n+o)} ${X(t+o)} ${X(n+a)} ${X(t)} ${X(n+a)} c ${X(t-o)} ${X(n+a)} ${X(t-a)} ${X(n+o)} ${X(t-a)} ${X(n)} c ${X(t-a)} ${X(n-o)} ${X(t-o)} ${X(n-a)} ${X(t)} ${X(n-a)} c ${X(t+o)} ${X(n-a)} ${X(t+a)} ${X(n-o)} ${X(t+a)} ${X(n)} c f`)}pageCount(){return this.pages.length+1}drawOn(t,n){if(t>=this.pages.length){this.c=null,n(),this.c=null;return}const a=this.ops;this.ops=this.pages[t],this.c=null,n(),this.pages[t]=this.ops,this.ops=a,this.c=null}addPage(){this.pages.push(this.ops),this.ops=[],this.c=null}bytes(){const t=this.pages.concat([this.ops]),n=3,a=4,s=5,o=[null,"<</Type/Catalog/Pages 2 0 R>>",`<</Type/Pages/Kids[${t.map((m,g)=>`${s+2*g} 0 R`).join(" ")}]/Count ${t.length}>>`,"<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>","<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>"];t.forEach((m,g)=>{const d=m.join(`
`);o.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${this.w} ${this.h}]/Resources<</Font<</F1 ${n} 0 R/F2 ${a} 0 R>>>>/Contents ${s+2*g+1} 0 R>>`),o.push(`<</Length ${d.length}>>
stream
${d}
endstream`)});let r=`%PDF-1.4
%âãÏÓ
`;const l=[];for(let m=1;m<o.length;m++)l[m]=r.length,r+=`${m} 0 obj
${o[m]}
endobj
`;const i=r.length;let c=`xref
0 ${o.length}
0000000000 65535 f 
`;for(let m=1;m<o.length;m++)c+=String(l[m]).padStart(10,"0")+` 00000 n 
`;r+=c+`trailer
<</Size ${o.length}/Root 1 0 R>>
startxref
${i}
%%EOF
`;const p=new Uint8Array(r.length);for(let m=0;m<r.length;m++)p[m]=r.charCodeAt(m)&255;return p}base64(){const t=this.bytes();let n="";for(let a=0;a<t.length;a++)n+=String.fromCharCode(t[a]);return btoa(n)}}const Pe=e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)/255),M={RED:Pe("#FE1B04"),RED_D:Pe("#d11200"),RED_T:Pe("#F6D6D6"),RED_TT:Pe("#FFF5F5"),BLUE:Pe("#4A7BC0"),BLUE_T:Pe("#DCE6F4"),GOLD:Pe("#B88300"),GREEN:Pe("#057642"),INK:Pe("#111317"),MUT:Pe("#6E6E73"),RULE:Pe("#E4E2DC"),GRID:Pe("#EEEDE9"),BG:Pe("#F5F4F0"),GREY:Pe("#C9CBD0"),WHITE:[1,1,1]},qe=612,Re=792,U=40,Y=qe-2*U,no=Re-66,Ir=U+30,id=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],ld=["January","February","March","April","May","June","July","August","September","October","November","December"],Qn=e=>`${id[Number(e.slice(5,7))-1]} ${e.slice(2,4)}`,Ta=e=>`${ld[Number(e.slice(5,7))-1]} ${e.slice(0,4)}`,ne=e=>e==null?"—":Math.round(e).toLocaleString("en-US"),ao=e=>`${(Math.round(e*10)/10).toString()}%`,Kt=(e,t,n)=>`${ne(e)} ${Math.round(e)===1?t:n||t+"s"}`,Ar="Let's review your questions during our weekly meeting.";function Mr(e){const t=e.services||{promote:e.promoteInPlan!==!1,engage:!0},n=e.engage;if(!n||!t.engage)return null;let a=[],s=[];for(const[m,g]of Object.entries(n.fieldGaps||{})){const d=String(m||"").trim().toLowerCase();Array.isArray(g)&&(d==="fit"&&(a=g.map(String)),d==="interest"&&(s=g.map(String)))}if(!a.length&&!s.length)return null;const o=n.activeLeads>0?n.activeLeads:Math.max(a.length,s.length),r=Math.min(a.length,o),l=Math.min(s.length,o),i=[];r&&i.push(`"Fit" is empty on ${ne(r)} of your ${Kt(o,"active account")}`),l&&i.push(`"Interest" is empty on ${ne(l)} of ${ne(o)}`);const c=`Two ratings in your CRM (your Streak pipeline) tell us which prospects to prioritise: "Fit" - how well the company matches your ideal US customer - and "Interest" - how interested the contact is in your offer. Each one takes a single value: High, Medium or Low. Today ${i.join(", and ")}. Please open each account in your pipeline and choose High, Medium or Low for both; it takes a few seconds per account. Next month's report will then rank your hottest prospects first.`,p=[...new Set([...a,...s])].sort((m,g)=>m.localeCompare(g));return{text:c,fitMissing:r,interestMissing:l,active:o,accounts:p}}function cd(e){const t=Mr(e);if(!t)return null;const n=t.accounts;return t.text+(n.length?` Accounts to complete: ${n.slice(0,15).join(", ")}${n.length>15?` and ${n.length-15} more (full list in the PDF)`:""}.`:"")}function Le(e,t,n,a){if(e=String(e??""),Ge(e,n,t)<=a)return e;for(;e.length&&Ge(e+"…",n,t)>a;)e=e.slice(0,-1);return e+"…"}function $t(e,t,n,a,s){const o=String(e??"").split(/\s+/).filter(Boolean),r=[];let l="",i=!1;for(const c of o){const p=l?l+" "+c:c;if(Ge(p,n,t)<=a?l=p:(l&&r.push(l),l=c),r.length>=s){i=!0;break}}return l&&r.length<s&&r.push(l),(i||r.length===s&&o.join(" ").length>r.join(" ").length)&&(r[s-1]=Le(r[s-1]+" …",t,n,a)),r}function Tr(e){if(!(e>0))return 1;const t=Math.pow(10,Math.floor(Math.log10(e))),n=e/t;return(n<=1?1:n<=2?2:n<=2.5?2.5:n<=5?5:10)*t}const Lr=e=>e>=1e4?`${Math.round(e/1e3)}k`:e>=1e3?`${Math.round(e/100)/10}k`:ne(e);class dd{constructor(t,n){z(this,"p",new Cr(qe,Re));z(this,"y",no);z(this,"page",1);this.client=t,this.month=n}newPage(){this.p.addPage(),this.page++,this.runningHeader(),this.y=no}ensure(t){this.y-t<Ir&&this.newPage()}runningHeader(){const t=this.p;t.rect(U,Re-44,4,14,M.RED),t.text(U+10,Re-40,Le(this.client,10,!0,300),10,!0,M.INK),t.rtext(qe-U,Re-40,`Monthly campaign report · ${this.month}`,8,!1,M.MUT),t.line(U,Re-52,qe-U,M.RULE,.8)}footers(t){const n=this.p.pageCount();for(let a=0;a<n;a++)this.p.drawOn(a,()=>{this.p.line(U,U+4,qe-U,M.RULE,.5),this.p.text(U,U-8,Le(t,6.8,!1,380),6.8,!1,M.MUT),this.p.rtext(qe-U,U-8,`Page ${a+1} of ${n}`,6.8,!0,M.MUT)})}}function je(e,t,n,a){e.ensure(40+a);const s=e.p;e.y-=16,s.rect(U,e.y-1,9,9,M.RED),s.text(U+16,e.y,Le(t,13,!0,Y-16),13,!0,M.INK),n&&(e.y-=13,s.text(U+16,e.y,Le(n,8.2,!1,Y-16),8.2,!1,M.MUT)),e.y-=9,s.line(U,e.y,qe-U,M.RULE,.6),e.y-=10}function La(e,t,n,a){let s=t;for(const o of a)o.dash?e.stroke([[s,n+3],[s+12,n+3]],o.color,1.2,[3,2]):e.rect(s,n,8,7,o.color),e.text(s+(o.dash?16:12),n,o.name,7.2,!1,M.INK),s+=(o.dash?16:12)+Ge(o.name,!1,7.2)+14}function sn(e,t,n,a,s,o,r,l={}){const i=l.fmtV||Lr,c=30,p=n-s+14,m=s-26,g=a-c,d=t+c,u=Math.max(l.maxV||0,l.ref?l.ref.value:0,...r.flatMap(w=>w.values)),f=r.every(w=>w.values.every(k=>Number.isInteger(k)))&&u<=4?4:Tr(u*1.08);for(let w=0;w<=4;w++){const k=p+m*w/4;e.line(d,k,t+a,w?M.GRID:M.GREY,w?.4:.7),e.rtext(d-4,k-2.5,i(f*w/4),6.4,!1,M.MUT)}const y=Math.max(1,o.length),v=g/y,x=Math.min(22,v*.72/r.length),S=y>14?Math.ceil(y/12):1;if(o.forEach((w,k)=>{const T=d+k*v+(v-x*r.length)/2;r.forEach((D,_)=>{const $=D.values[k]||0,C=$/f*m,O=T+_*x;$>0&&e.rect(O+.6,p,x-1.2,Math.max(.8,C),D.color),D.labels&&$>0&&x>=7&&e.ctext(O+x/2,p+C+3,i($),x>=14?6.6:5.8,!0,D.color)}),k%S===0&&e.ctext(d+k*v+v/2,p-10,Le(w,6.4,!1,Math.max(v*S-2,18)),6.4,!1,M.MUT)}),l.ref&&l.ref.value>0){const w=p+l.ref.value/f*m;e.stroke([[d,w],[t+a,w]],l.ref.color,1,[3,2]);const k=l.ref.label;e.rect(t+a-Ge(k,!0,6.4)-6,w+2,Ge(k,!0,6.4)+6,9,M.WHITE),e.rtext(t+a-3,w+4,k,6.4,!0,l.ref.color)}}function so(e,t,n,a,s,o,r,l={}){const i=l.fmtV||Lr,c=30,p=n-s+14,m=s-26,g=t+c+4,d=a-c-18,u=Tr(Math.max(...r.flatMap(x=>x.values))*1.1);for(let x=0;x<=4;x++){const S=p+m*x/4;e.line(t+c,S,t+a,x?M.GRID:M.GREY,x?.4:.7),e.rtext(t+c-4,S-2.5,i(u*x/4),6.4,!1,M.MUT)}const h=o.length,f=h>1?d/(h-1):0,y=x=>h>1?g+x*f:g+d/2,v=Math.max(1,Math.ceil(h/Math.max(2,Math.floor(d/38))));o.forEach((x,S)=>{(S%v===0&&(S===h-1||h-1-S>=v/2||v===1)||S===h-1)&&e.ctext(y(S),p-10,x,6.4,!1,M.MUT)}),r.forEach((x,S)=>{const w=x.values.map((T,D)=>[y(D),p+T/u*m]);S===0&&l.area&&w.length>1&&e.poly([[w[0][0],p],...w,[w[w.length-1][0],p]],l.area),e.stroke(w,x.color,1.8),w.forEach((T,D)=>{(h<=18||D===h-1)&&e.circle(T[0],T[1],D===h-1?2.6:1.6,x.color)});const k=w[w.length-1];k&&e.text(Math.min(k[0]+5,t+a-22),k[1]+4,i(x.values[x.values.length-1]),7.4,!0,x.color)})}function oo(e,t,n,a,s,o,r=130){const l=Math.max(1,...s.map(p=>p.value)),i=17,c=a-r-46;return s.forEach((p,m)=>{const g=n-12-m*i;e.text(t,g,Le(p.label,8,!0,r-8),8,!0,M.INK),e.rect(t+r,g-2,c,9,M.GRID),e.rect(t+r,g-2,Math.max(2,p.value/l*c),9,p.color||o),e.text(t+r+c+6,g,p.text??ne(p.value),8,!0,p.color||o)}),s.length*i+6}function pd(e,t,n,a,s,o,r,l,i){e.rect(t,n,a,s,M.WHITE),e.line(t,n,t+a,M.RULE,.6),e.line(t,n+s-.6,t+a,M.RULE,.6),e.rect(t,n,.6,s,M.RULE),e.rect(t+a-.6,n,.6,s,M.RULE),e.rect(t,n+s-3,a,3,i),e.text(t+10,n+s-27,Le(o,19,!0,a-16),19,!0,i),e.text(t+10,n+s-40,Le(r,7.6,!0,a-16),7.6,!0,M.INK),$t(l,6.6,!1,a-18,2).forEach((p,m)=>e.text(t+10,n+s-51-m*8,p,6.6,!1,M.MUT))}function md(e,t,n=8.8,a=3){for(const s of t){const o=$t(s,n,!1,Y-16,a);e.ensure(o.length*(n+3)+6),e.y-=n+3,e.p.rect(U+2,e.y+2.4,3.4,3.4,M.RED),o.forEach((r,l)=>{l&&(e.y-=n+3),e.p.text(U+14,e.y,r,n,!1,M.INK)}),e.y-=4}}function ud(e){var C,O,F;const{cm:t,monthKey:n,monthLabel:a}=e,s=t.promote,o=t.network,r=t.engage,l=t.services||{promote:t.promoteInPlan!==!1,network:!0,engage:!0},i=new dd(t.name,a),c=i.p,p=(((C=e.history)==null?void 0:C.series)||[]).filter(E=>E.month<=n&&(E.sent||E.accepted||E.opportunities)),m=p.reduce((E,I)=>E+I.sent,0),g=p.reduce((E,I)=>E+I.accepted,0),d=p.reduce((E,I)=>E+I.opportunities,0),u=m>0?g/m*100:0,h=((O=e.history)==null?void 0:O.start)||((F=p[0])==null?void 0:F.month)||null,f=168;c.rect(0,Re-f,qe,f,M.RED),c.rect(0,Re-f,qe,5,M.RED_D),c.text(U,Re-36,"GERSHON CONSULTING",8.5,!0,M.WHITE),c.rtext(qe-U,Re-36,"US MARKET ENTRY",8.5,!0,M.WHITE),c.line(U,Re-44,qe-U,M.RED_T,.5),c.text(U,Re-72,"MONTHLY CAMPAIGN REPORT",9,!0,M.RED_T),c.text(U,Re-102,Le(t.name,28,!0,Y),28,!0,M.WHITE),c.text(U,Re-124,a,15,!0,M.WHITE);const y=["promote","network","engage"].filter(E=>l[E]).map(E=>({promote:"Promote (content)",network:"Network (LinkedIn outreach)",engage:"Engage (pipeline)"})[E]);c.text(U,Re-144,Le(`Client #${t.no}  ·  ${y.join("  ·  ")}${h?`  ·  Campaign since ${Ta(h)}`:""}`,8.2,!1,Y),8.2,!1,M.WHITE),i.y=Re-f-30;for(const E of $t(e.headline,16,!0,Y,2))c.text(U,i.y,E,16,!0,M.INK),i.y-=20;for(const E of $t(e.subline,9.4,!1,Y,2))c.text(U,i.y,E,9.4,!1,M.MUT),i.y-=13;i.y-=4;const v=yr(t);if(v.length){je(i,"What we did for you this month",`Actions run on your behalf in ${a}`,70);const E=4,I=9,P=(Y-(E-1)*I)/E,R=66;for(let j=0;j<Math.ceil(v.length/E);j++)i.ensure(R+8),i.y-=R,v.slice(j*E,j*E+E).forEach((b,A)=>pd(c,U+A*(P+I),i.y,P,R,b.value,b.label,b.detail,M.RED)),i.y-=9}if(p.length>=1&&m>0){je(i,"Your campaign since launch",h?`Everything built since ${Ta(h)}`:"Everything built so far",48);const E=[[ne(p.length),p.length===1?"month of outreach":"months of outreach"],[ne(m),"decision-makers invited"],[ne(g),"now in your network"],...d>0?[[ne(d),d===1?"opportunity opened":"opportunities opened"]]:[],...u>=e.acceptTarget?[[ao(u),"average acceptance"]]:[]].slice(0,5),I=44,P=Y/E.length;i.y-=I,c.rect(U,i.y,Y,I,M.BG),E.forEach(([R,j],b)=>{const A=U+b*P;b&&c.rect(A,i.y+8,.6,I-16,M.RULE),c.ctext(A+P/2,i.y+22,R,16,!0,M.INK),c.ctext(A+P/2,i.y+10,j,7,!1,M.MUT)}),i.y-=8}const x=is(t,e.history,n);if(x.length){je(i,"Key insights","What the numbers say about your campaign",40);for(const E of x.slice(0,6)){const I=$t(E.text,8.6,!1,Y-22,3),P=16+I.length*11.5+6;i.ensure(P+4),i.y-=P,c.rect(U,i.y,Y,P,M.RED_TT),c.rect(U,i.y,3,P,M.RED),c.text(U+12,i.y+P-13,Le(E.title,9.4,!0,Y-22),9.4,!0,M.INK),I.forEach((R,j)=>c.text(U+12,i.y+P-26-j*11.5,R,8.6,!1,M.INK)),i.y-=5}}i.page===1&&i.newPage();const S=p.slice(-12);if(p.length>=2&&g>0){je(i,"Your US network, growing month after month",`Cumulative since ${Ta(p[0].month)} — every connection stays in your network`,190);let E=0,I=0;const P=p.map(A=>Qn(A.month)),R=p.map(A=>E+=A.accepted),j=p.map(A=>I+=A.opportunities),b=(Y-20)/2;c.text(U,i.y-2,"Decision-makers connected (to date)",8,!0,M.INK),c.text(U+b+20,i.y-2,"Opportunities opened (to date)",8,!0,M.INK),so(c,U,i.y-10,b,170,P,[{name:"Connections",values:R,color:M.RED}],{area:M.RED_TT}),d>0?so(c,U+b+20,i.y-10,b,170,P,[{name:"Opportunities",values:j,color:M.BLUE}],{area:Pe("#F0F4FA")}):c.text(U+b+30,i.y-80,"Opportunities are being built from these connections.",8,!1,M.MUT),i.y-=190}S.length>=2&&(je(i,"Campaign activity by month",`Invitations sent and accepted — last ${S.length} months`,180),La(c,U,i.y-6,[{name:"Invitations sent",color:M.GREY},{name:"Accepted",color:M.RED}]),sn(c,U,i.y-16,Y,170,S.map(E=>Qn(E.month)),[{name:"Invitations",values:S.map(E=>E.sent),color:M.GREY},{name:"Accepted",values:S.map(E=>E.accepted),color:M.RED,labels:!0}]),i.y-=192);const w=S.filter(E=>E.sent>=20);if(w.length>=2&&u>=e.acceptTarget){const E=u>=ke.acceptanceRate?{value:ke.acceptanceRate,label:`Gershon average ${ke.acceptanceRate}% (${ke.clientsRun} campaigns)`,color:M.GOLD}:{value:e.acceptTarget,label:`Target ${e.acceptTarget}%`,color:M.GOLD};je(i,"Acceptance rate by month",`Share of invited decision-makers who accepted — ${ao(u)} on average since launch`,160),sn(c,U,i.y-4,Y,150,w.map(I=>Qn(I.month)),[{name:"Acceptance",values:w.map(I=>Math.min(100,Math.round(I.accepted/I.sent*1e3)/10)),color:M.RED,labels:!0}],{ref:E,fmtV:I=>`${Math.round(I)}%`}),i.y-=162}S.some(E=>E.opportunities>0)&&(je(i,"Opportunities opened by month","Prospects who showed interest in a conversation",150),sn(c,U,i.y-4,Y,140,S.map(E=>Qn(E.month)),[{name:"Opportunities",values:S.map(E=>E.opportunities),color:M.BLUE,labels:!0}],{fmtV:E=>ne(E)}),i.y-=152);const k=((o==null?void 0:o.weeks)||[]).filter(E=>E.sent||E.accepted||E.opportunities);if(k.length>=1){je(i,`${a}, week by week`,"Invitations sent, new connections and opportunities each week",175),La(c,U,i.y-6,[{name:"Invitations",color:M.GREY},{name:"Accepted",color:M.RED},{name:"Opportunities",color:M.BLUE}]),sn(c,U,i.y-16,Y*.62,150,k.map(R=>`Wk ${R.weekStart.slice(5).replace("-","/")}`),[{name:"Invitations",values:k.map(R=>R.sent),color:M.GREY,labels:!0},{name:"Accepted",values:k.map(R=>R.accepted),color:M.RED,labels:!0},{name:"Opportunities",values:k.map(R=>R.opportunities),color:M.BLUE,labels:!0}],{fmtV:R=>ne(R)});const E=U+Y*.62+18,I=Y-Y*.62-18;let P=i.y-22;c.rect(E,P-4,I,14,M.BG),c.text(E+4,P,"WEEK",6.4,!0,M.MUT),c.rtext(E+I*.55,P,"SENT",6.4,!0,M.MUT),c.rtext(E+I*.78,P,"ACC.",6.4,!0,M.MUT),c.rtext(E+I-4,P,"OPP.",6.4,!0,M.MUT);for(const R of k.slice(0,7))P-=15,c.text(E+4,P,R.weekStart.slice(5).replace("-","/"),7.6,!0,M.INK),c.rtext(E+I*.55,P,ne(R.sent),7.6,!1,M.INK),c.rtext(E+I*.78,P,ne(R.accepted),7.6,!0,M.RED),c.rtext(E+I-4,P,ne(R.opportunities),7.6,!0,M.BLUE),c.line(E,P-4,E+I,M.RULE,.4);o&&o.sent>0&&(P-=15,c.text(E+4,P,"Month",7.6,!0,M.INK),c.rtext(E+I*.55,P,ne(o.sent),7.6,!0,M.INK),c.rtext(E+I*.78,P,ne(o.accepted),7.6,!0,M.RED),c.rtext(E+I-4,P,ne(o.opportunities),7.6,!0,M.BLUE)),i.y-=178}const T=(t.accounts||[]).filter(E=>E.network&&E.network.sent>0);if(T.length>1){je(i,"By LinkedIn account","Each account runs its own campaign",150),La(c,U,i.y-6,[{name:"Invitations",color:M.GREY},{name:"Accepted",color:M.RED},{name:"Opportunities",color:M.BLUE}]),sn(c,U,i.y-16,Y*.55,130,T.map(R=>R.name),[{name:"Invitations",values:T.map(R=>R.network.sent),color:M.GREY,labels:!0},{name:"Accepted",values:T.map(R=>R.network.accepted),color:M.RED,labels:!0},{name:"Opportunities",values:T.map(R=>R.network.opportunities),color:M.BLUE,labels:!0}],{fmtV:R=>ne(R)});const E=U+Y*.55+18,I=Y-Y*.55-18;let P=i.y-24;for(const R of T){const j=[`${ne(R.network.accepted)} new connections from ${ne(R.network.sent)} invitations`];R.network.opportunities>0&&j.push(Kt(R.network.opportunities,"opportunity","opportunities")),R.engage&&R.engage.newLeads>0&&j.push(Kt(R.engage.newLeads,"new lead")),c.text(E,P,Le(R.name,9,!0,I),9,!0,M.INK),$t(j.join(" · "),7.8,!1,I,3).forEach((b,A)=>c.text(E,P-11-A*10,b,7.8,!1,M.MUT)),P-=48}i.y-=152}const D=(o==null?void 0:o.namedOpps)||[];if(D.length){const E={};for(const A of D){const N=rs(A.title);E[N]=(E[N]||0)+1}const P=["C-level & founders","VP & Head of","Directors","Managers & leads","Other roles"].filter(A=>E[A]).map(A=>({label:A,value:E[A]}));je(i,"Who you are talking to",`${Kt(D.length,"named opportunity","named opportunities")} in ${a}, by seniority`,P.length*17+30),i.y-=oo(c,U,i.y,Y,P,M.BLUE,150);const R=D.slice(0,14),j=[{t:"ROLE",w:Y*.42},{t:"COMPANY",w:Y*.3},{t:"STAGE",w:Y*.16},{t:"DATE",w:Y*.12}],b=()=>{i.y-=14,c.rect(U,i.y-4,Y,14,M.BG);let A=U;for(const N of j)c.text(A+4,i.y,N.t,6.6,!0,M.MUT),A+=N.w};i.ensure(40),i.y-=6,b();for(const A of R){i.y-15<Ir&&(i.newPage(),b()),i.y-=15;const N=[A.title||"Decision-maker",A.company||"",A.type||"",(A.date||"").slice(5).replace("-","/")];let G=U;N.forEach((B,J)=>{c.text(G+4,i.y,Le(B,7.8,J===0,j[J].w-8),7.8,J===0,J===2?M.BLUE:M.INK),G+=j[J].w}),c.line(U,i.y-4.5,qe-U,M.RULE,.4)}D.length>R.length&&(i.y-=13,c.text(U+4,i.y,`+ ${Kt(D.length-R.length,"more opportunity","more opportunities")}`,7.6,!1,M.MUT)),i.y-=8}if(r&&l.engage){const E=r.funnel||{},I=[["contacted","In your pipeline"],["connected","In conversation"],["meeting","Meeting"],["proposal","Proposal"],["won","Won"]],P=I.map(([R,j],b)=>({label:j,n:I.slice(b).reduce((A,[N])=>A+(E[N]||0),0)})).filter((R,j)=>j===0||R.n>0);if(P[0]&&P[0].n>0){je(i,"Your US pipeline","Prospects by how far they have progressed (each stage includes those beyond it)",P.length*24+50+20);const j=P[0].n;P.forEach((A,N)=>{i.y-=24;const G=Math.max(40,A.n/j*(Y-160)),B=U+110+(Y-160-G)/2;c.text(U,i.y+6,A.label,8.6,!0,M.INK),c.rect(B,i.y,G,18,N===0?M.RED:N===P.length-1?M.RED_D:Pe(["#FE1B04","#D45A5A","#DC7D7D","#B83030","#d11200"][N]||"#FE1B04")),c.ctext(B+G/2,i.y+6,ne(A.n),9,!0,M.WHITE)}),i.y-=12;const b=[r.newLeads>0?[ne(r.newLeads),`new prospects in ${a}`]:null,r.activeLeads>0?[ne(r.activeLeads),"active prospects"]:null,r.meetingsTotal>0?[ne(r.meetingsTotal),"at meeting stage or beyond"]:null,r.won>0?[ne(r.won),"won"]:null].filter(A=>!!A);if(b.length){i.ensure(50),i.y-=40;const A=Y/b.length;c.rect(U,i.y,Y,40,M.BG),b.forEach(([N,G],B)=>{c.ctext(U+B*A+A/2,i.y+20,N,14,!0,M.INK),c.ctext(U+B*A+A/2,i.y+8,G,7,!1,M.MUT)}),i.y-=10}}}if(s&&s.posts>0&&l.promote){je(i,"Brand visibility",`${Kt(s.posts,"post")} published in ${a}${s.platforms.length?` on ${s.platforms.join(" and ")}`:""}`,150);const E=s.daily||[];sn(c,U,i.y-4,Y*.6,130,E.map(j=>String(Number(j.date.slice(8,10)))),[{name:"Posts",values:E.map(j=>j.posts),color:M.RED}],{fmtV:j=>ne(j)}),c.ctext(U+30+(Y*.6-30)/2,i.y-140,"Posts published per day",6.6,!1,M.MUT);const I=U+Y*.6+20,P=Y-Y*.6-20,R=[{label:"Likes",value:s.likes},{label:"Comments",value:s.comments},{label:"Shares",value:s.shares}].filter(j=>j.value>0);if(R.length&&(c.text(I,i.y-8,`${ne(s.engagement)} engagements`,10,!0,M.INK),oo(c,I,i.y-14,P,R,M.RED,56)),s.followersGrowth>0&&(c.text(I,i.y-92,`+${ne(s.followersGrowth)}`,16,!0,M.GREEN),c.text(I,i.y-104,`new followers · ${ne(s.followers)} in total`,7.4,!1,M.MUT)),i.y-=152,s.topPost&&s.topPost.engagement>0){const j=$t(`"${s.topPost.snippet}"`,8.8,!1,Y-30,4),b=26+j.length*12;i.ensure(b+6),i.y-=b,c.rect(U,i.y,Y,b,M.BG),c.rect(U,i.y,3,b,M.RED),c.text(U+14,i.y+b-14,`Your best-performing post · ${Kt(s.topPost.engagement,"engagement")}${s.topPost.date?` · ${s.topPost.date.slice(0,10)}`:""}`,8,!0,M.RED),j.forEach((A,N)=>c.text(U+14,i.y+b-28-N*12,A,8.8,!1,M.INK)),i.y-=8}}const _=t.profile;if(_){const E=j=>typeof j=="number"?j:null,I=[],P=(j,b)=>{const A=E(_.to[b]);if(A==null)return;const N=_.from?E(_.from[b]):null;I.push({v:ne(A),k:j,dlt:N!=null&&A>N?`+${ne(A-N)}${N?` (+${Math.round((A-N)/N*100)}%)`:""} this month`:""})};P("LinkedIn connections","connections"),P("Profile views (90 days)","profile_views"),P("Company page followers","company_followers"),P("Post impressions (30 days)","company_post_impressions"),P("Search appearances (30 days)","company_search_appearances");const R=E(_.to.ssi_relationships);if(R!=null&&R>=15&&I.push({v:`${R} / 25`,k:"Social Selling Index — relationships",dlt:""}),I.length){const A=(Y-18)/3,N=52,G=Math.ceil(I.length/3);je(i,"Your LinkedIn presence","Captured at the end of the month",G*(N+8));for(let B=0;B<G;B++)i.y-=N,I.slice(B*3,B*3+3).forEach((J,H)=>{const me=U+H*(A+9);c.rect(me,i.y,A,N,M.BG),c.text(me+10,i.y+N-22,J.v,16,!0,M.INK),c.text(me+10,i.y+N-34,Le(J.k,7.4,!0,A-16),7.4,!0,M.MUT),J.dlt&&c.text(me+10,i.y+8,Le(J.dlt,7.2,!0,A-16),7.2,!0,M.GREEN)}),i.y-=8}}e.next.length&&(je(i,"Next month","What we will focus on for you",20+e.next.length*16),md(i,e.next));const $=Mr(t);if($){je(i,'Action needed: complete "Fit" and "Interest" in your CRM',"Two ratings that let us rank your hottest prospects and focus follow-ups",90);for(const E of $t($.text,8.8,!1,Y,8))i.ensure(13),i.y-=12,c.text(U,i.y,E,8.8,!1,M.INK);i.y-=6;for(const[E,I]of[["Fit",$.fitMissing],["Interest",$.interestMissing]]){const P=Math.max(0,$.active-I);i.ensure(22),i.y-=18;const R=U+62,j=Y-62-170;c.text(U,i.y+1.5,`"${E}"`,9,!0,M.INK),c.rect(R,i.y,j,10,M.RED_T),$.active>0&&P>0&&c.rect(R,i.y,j*P/$.active,10,M.GREEN),c.text(R+j+8,i.y+1.5,`${ne(P)} filled · ${ne(I)} missing (of ${ne($.active)})`,8,!0,I?M.RED:M.GREEN)}if($.accounts.length){i.ensure(34),i.y-=22,c.text(U,i.y,`Accounts to complete in your pipeline (${ne($.accounts.length)})`,9,!0,M.INK),i.y-=4;const E=3,I=Y/E,P=$.accounts.slice(0,60);for(let R=0;R<Math.ceil(P.length/E);R++){i.ensure(13),i.y-=12;for(let j=0;j<E;j++){const b=P[R*E+j];if(!b)continue;const A=U+j*I;c.rect(A+1,i.y+2.2,3,3,M.GOLD),c.text(A+9,i.y,Le(b,8,!1,I-14),8,!1,M.INK)}}$.accounts.length>P.length&&(i.y-=12,c.text(U+9,i.y,`+ ${ne($.accounts.length-P.length)} more`,8,!1,M.MUT))}i.y-=8}return i.ensure(64),i.y-=52,c.rect(U,i.y,Y,46,M.RED_TT),c.rect(U,i.y,3,46,M.RED),c.text(U+14,i.y+28,"Questions about this report?",10,!0,M.INK),c.text(U+14,i.y+14,Ar,8.4,!1,M.INK),i.footers(e.footer),c.base64()}const be="#FE1B04",Gt="#1d1d1f",$e="#6e6e73",Be="#e5e7eb",gd="#fafafa",Ct="#057642",fa="#b76b00",Q=e=>e==null?"—":Math.round(e).toLocaleString("en-US"),ie=e=>String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),Me=(e,t)=>`${Q(e)} ${t}${Math.round(e)===1?"":"s"}`,Rt=e=>({good:Ct,warn:fa,crit:be,none:$e})[bl(e)];function fd(e,t){var a,s;const n=[];for(const o of e.clients){const r=ra(o),l=o.services||{promote:o.promoteInPlan!==!1,network:!0,engage:!0};if(l.promote&&(o.promote?o.promote.posts===0?n.push({w:85,t:`${r} — Promote: 0 posts this month (target ${o.promote.target}). Restart the posting schedule.`}):o.promote.pct<40&&n.push({w:60-o.promote.pct/2,t:`${r} — Promote: ${o.promote.posts} of ${o.promote.target} posts (${o.promote.pct}%). Add ${Math.max(0,o.promote.target-o.promote.posts)} posts to reach target.`}):n.push({w:90,t:`${r} — Promote: no social account is collecting in social.gershon.ai. Connect LinkedIn/X so posts count.`})),l.network){for(const i of((a=o.network)==null?void 0:a.missingCampaigns)||[])n.push({w:78,t:`${r} — Network: no Straight-in report linked for the ${i} campaign. Add its link on the Straight-in page.`});for(const i of((s=o.network)==null?void 0:s.staleCampaigns)||[])n.push({w:76,t:`${r} — Network: the ${i} campaign report has no week in this month (stale link or campaign paused).`});!o.network&&o.keys.length?n.push({w:70,t:`${r} — Network: no Straight-in campaign report linked. Paste this week's link on the Straight-in page.`}):o.network&&o.network.sent===0?n.push({w:75,t:`${r} — Network: no invitations sent this month. Check the Straight-in campaign is running.`}):o.network&&!o.network.pending&&o.network.rate<t.acceptTarget&&n.push({w:74-o.network.rate,t:`${r} — Network: acceptance ${o.network.rate}% vs ${t.acceptTarget}% target. Review targeting and the connection note with Straight-in.`})}l.engage&&(!o.engage&&o.keys.length?n.push({w:65,t:`${r} — Engage: Streak pipeline could not be read.`}):o.keys.length?o.engage&&o.engage.newLeads===0?n.push({w:72,t:`${r} — Engage: 0 new leads this month (goal ${o.engage.target}). Push accepted connections into the pipeline.`}):o.engage&&o.engage.pct<50&&n.push({w:50,t:`${r} — Engage: ${o.engage.newLeads} new leads (${o.engage.pct}% of goal).`}):n.push({w:80,t:`${r} — Engage: no Streak pipeline configured in this platform yet.`}))}return n.sort((o,r)=>r.w-o.w).map(o=>o.t)}function hd(e){const t=[],n=[...e.clients].filter(o=>o.promote&&o.promote.posts>0).sort((o,r)=>r.promote.posts-o.promote.posts)[0];n&&t.push(`Promote: ${ra(n)} published ${Me(n.promote.posts,"post")} (${n.promote.pct}% of target).`);const a=[...e.clients].filter(o=>o.network&&o.network.sent>=20).sort((o,r)=>r.network.rate-o.network.rate)[0];a&&t.push(`Network: ${ra(a)} reached ${a.network.rate}% acceptance on ${Q(a.network.sent)} invitations.`);const s=[...e.clients].filter(o=>o.engage&&o.engage.newLeads>0).sort((o,r)=>r.engage.newLeads-o.engage.newLeads)[0];return s&&t.push(`Engage: ${ra(s)} added ${Me(s.engage.newLeads,"new lead")}.`),t}function yd(e,t){const n=e.totals,a=[...e.clients].sort((o,r)=>(gn(r)??-1)-(gn(o)??-1)).map(o=>[`#${o.no}`,o.name,o.promote?`${o.promote.posts}/${o.promote.target} · ${o.promote.pct}%`:o.promoteInPlan===!1?"not in plan":"—",o.services&&!o.services.network?"not in plan":o.network?o.network.pending?"pending":`${o.network.rate}%${o.network.rate>=t.acceptTarget?"":" (low)"} · ${Q(o.network.accepted)}/${Q(o.network.sent)}`:"—",o.services&&!o.services.engage?"not in plan":o.engage?`${o.engage.newLeads} · ${o.engage.pct}%`:"—",gn(o)==null?"—":`${gn(o)}%`]),s=fd(e,t);return{kind:"internal",eyebrow:"GC · Internal monthly review",title:"Our results",month:e.month.label,headline:n.score==null?"No data collected this month":`Portfolio at ${n.score}% of plan`,subline:`${e.clients.length} clients · Promote ${n.postsPct}% · Network ${n.ratePct}% · Engage ${n.leadsPct}% of target · ${e.clients.filter(o=>o.network&&!o.network.pending&&o.network.rate>=t.acceptTarget).length} of ${e.clients.filter(o=>o.network&&!o.network.pending).length} clients at ${t.acceptTarget}%+ acceptance`,tiles:[{label:"PROMOTE",value:`${n.postsPct}%`,sub:`${Q(n.posts)} of ${Q(n.postsTarget)} posts`,color:Rt(n.postsPct)},{label:"NETWORK",value:`${n.rate}%`,sub:`acceptance · target ${t.acceptTarget}% · ${Q(n.sent)} sent`,color:Rt(n.ratePct)},{label:"ENGAGE",value:Q(n.newLeads),sub:`new leads · goal ${Q(n.leadsTarget)} (${n.leadsPct}%)`,color:Rt(n.leadsPct)},{label:"MEETINGS",value:Q(n.meetings),sub:`moved to meeting+ · ${Q(n.opportunities)} Straight-in opps`,color:Gt}],sections:[{title:"Results by client",table:{head:["#","Client","Promote","Accept (>="+t.acceptTarget+"%)","Engage","Score"],rows:a,align:["l","l","r","r","r","r"]}},{title:"Sources for improvement (highest impact first)",lines:s.length?s.slice(0,12):["Every channel is on plan this month."]},{title:"What worked",lines:hd(e)}],footer:`client.gershoncrm.com · targets: ${t.promoteTarget} posts/${t.promoteUnit==="day"?"working day":"week"}, ${t.acceptTarget}% acceptance, ${t.leadsPerMonth} leads/user/month`,subject:`GC Monthly review — ${e.month.label} — ${n.score??0}% of plan`,filename:`GC-internal-review-${e.month.key}.pdf`}}function bd(e,t){const n=t.leadsPerMonth,a=t.acceptTarget,s=e.clients.filter($=>$.network&&$.engage),o=$=>$.engage.target,r=s.reduce(($,C)=>$+C.engage.newLeads,0),l=s.reduce(($,C)=>$+o(C),0),i=we(r,l),c=$=>$.engage.newLeads>=o($),p=$=>!$.network.pending&&$.network.sent>0,m=$=>p($)&&$.network.rate>=a,g=s.filter(c).length,d=s.filter(p),u=d.filter(m).length,h=s.filter($=>c($)&&m($)).length,f=d.reduce(($,C)=>$+C.network.sent,0),y=d.reduce(($,C)=>$+C.network.accepted,0),v=f?Math.round(y/f*1e3)/10:0,x=[...s].sort(($,C)=>C.engage.newLeads-$.engage.newLeads),S=$=>($.campaigns||[]).length>1?` (${$.campaigns.length} users)`:"",w=x.flatMap($=>[{label:`#${$.no} ${$.name}${S($)}`,value:`${$.engage.newLeads} / ${o($)} · ${we($.engage.newLeads,o($))}%`,pct:we($.engage.newLeads,o($))},...($.accounts||[]).filter(C=>C.engage).map(C=>({label:`   · ${C.name}`,value:`${C.engage.newLeads} / ${C.engage.target} · ${we(C.engage.newLeads,C.engage.target)}%`,pct:we(C.engage.newLeads,C.engage.target)}))]),k=[...s].sort(($,C)=>(p(C)?C.network.rate:-1)-(p($)?$.network.rate:-1)).flatMap($=>[{label:`#${$.no} ${$.name}${S($)}`,value:p($)?`${$.network.rate}% / ${a}%${m($)?" OK":""}`:"no data",pct:p($)?we($.network.rate,a):0,color:p($)?m($)?Ct:$.network.rate>=a*.75?fa:be:$e},...($.accounts||[]).map(C=>({label:`   · ${C.name}`,value:C.network&&C.network.sent?`${C.network.rate}% · ${Q(C.network.accepted)}/${Q(C.network.sent)}`:"no report",pct:C.network&&C.network.sent?we(C.network.rate,a):0,color:C.network&&C.network.sent?C.network.rate>=a?Ct:C.network.rate>=a*.75?fa:be:$e}))]),T=x.map($=>{const C=$.network,O=$.engage;return[`#${$.no}`,$.name,`${Q(O.newLeads)}/${o($)}`,`${we(O.newLeads,o($))}%`,C.pending?"—":Q(C.sent),p($)?`${C.rate}%`:"—",p($)?`${we(C.rate,a)}%`:"—",`${c($)&&m($)?"both OK":c($)?"accept miss":m($)?"leads miss":p($)?"both miss":"leads miss"}`]}),D=e.clients.flatMap($=>{var C;return(((C=$.network)==null?void 0:C.namedOpps)||[]).map(O=>`#${$.no} ${$.name} — ${O.name}${O.title?", "+O.title:""}${O.company?" at "+O.company:""} (${O.type}, ${O.date})`)}),_=[];for(const $ of x){const C=o($)-$.engage.newLeads;if(C>0&&_.push(`#${$.no} ${$.name}: ${C} qualified lead${C===1?"":"s"} short of the ${o($)} (${we($.engage.newLeads,o($))}%).`),p($)&&!m($)){const O=($.network.campaigns||[]).filter(E=>E.sent>0&&E.rate<a),F=($.network.campaigns||[]).length>1&&O.length?` (${O.map(E=>`${E.label} ${E.rate}%`).join(", ")})`:"";_.push(`#${$.no} ${$.name}: acceptance ${$.network.rate}%, below the ${a}% goal${F} — please refresh targeting and the connection note.`)}for(const O of $.network.missingCampaigns||[])_.push(`#${$.no} ${$.name}: please send the weekly report for the ${O} campaign.`);for(const O of $.network.staleCampaigns||[])_.push(`#${$.no} ${$.name}: the ${O} campaign has no report this month — is it still running?`)}return{kind:"straightin",eyebrow:"Gershon Consulting · Monthly report for Straight-in",title:"Qualified leads & acceptance vs goal",month:e.month.label,headline:`Leads ${i}% of goal (${Q(r)} of ${Q(l)}) · acceptance ${v}% vs ${a}% goal`,subline:`Two equal goals: ${n} leads/user/month AND ${a}%+ acceptance · leads goal ${g}/${s.length} clients · acceptance goal ${u}/${d.length} · both ${h}`,tiles:[{label:"LEADS · % OF GOAL",value:`${i}%`,sub:`${Q(r)} of ${Q(l)} qualified leads`,color:Rt(i)},{label:"ACCEPTANCE RATE",value:`${v}%`,sub:`goal ${a}% · ${Q(y)} of ${Q(f)} invites`,color:v>=a?Ct:Rt(we(v,a))},{label:"CLIENTS AT LEADS GOAL",value:`${g} / ${s.length}`,sub:`${n} leads per user`,color:g===s.length?Ct:be},{label:`CLIENTS AT ${a}%+ ACCEPT`,value:`${u} / ${d.length}`,sub:`${h} client${h===1?"":"s"} on both goals`,color:d.length&&u===d.length?Ct:be}],sections:[{title:`Goal 1 — ${n} qualified leads per user per month`,bars:w},{title:`Goal 2 — acceptance rate above ${a}%`,bars:k},{title:"Requests for next month",lines:_.length?_.slice(0,12):["Every client reached both goals — keep the same pace."]},{title:"Detail by client (Gershon client number)",table:{head:["#","Client","Leads","% goal","Invites","Accept",`% of ${a}%`,"Goals"],rows:T,align:["l","l","r","r","r","r","r","r"]}},{title:"Opportunities logged this month",lines:D.length?D.slice(0,8):["None logged in the weekly reports this month."]}],footer:`Gershon Consulting · goals: ${n} qualified leads / LinkedIn user / month and >${a}% acceptance · client numbers are shared across all Gershon platforms`,subject:`Gershon × Straight-in — ${e.month.label}: leads ${i}% of goal · acceptance ${v}% (goal ${a}%)`,filename:`Gershon-Straight-in-${e.month.key}.pdf`}}function Na(e,t,n,a={}){const s=[],o=e.promote,r=e.network,l=e.engage;o&&o.posts>0&&s.push({label:"POSTS PUBLISHED",value:Q(o.posts),sub:o.platforms.join(" + ")||"social",color:be}),o&&o.engagement>0&&s.push({label:"ENGAGEMENTS",value:Q(o.engagement),sub:`${Q(o.likes)} likes · ${Q(o.comments)} comments`,color:be}),r&&r.accepted>0&&s.push({label:"NEW CONNECTIONS",value:Q(r.accepted),sub:"decision-makers in your network",color:be}),r&&r.messages>0&&s.length<4&&s.push({label:"CONVERSATIONS",value:Q(r.messages),sub:"personal messages sent",color:be}),l&&l.newLeads>0&&s.length<4&&s.push({label:"NEW LEADS",value:Q(l.newLeads),sub:"added to your pipeline",color:be}),l&&l.meetings>0&&s.length<4&&s.push({label:"MEETINGS",value:Q(l.meetings),sub:"prospects moved to meeting",color:be}),o&&o.followersGrowth>0&&s.length<4&&s.push({label:"NEW FOLLOWERS",value:`+${Q(o.followersGrowth)}`,sub:`${Q(o.followers)} total`,color:be}),r&&r.sent>0&&s.length<4&&s.push({label:"INVITATIONS",value:Q(r.sent),sub:"targeted US prospects reached",color:be});let i=`Your US presence kept growing in ${t}`;l&&l.meetings>0?i=`${Me(l.meetings,"prospect")} moved to a meeting in ${t}`:l&&l.newLeads>0?i=`${Me(l.newLeads,"new lead")} added to your US pipeline`:r&&r.accepted>0?i=`${Me(r.accepted,"new US connection")} in ${t}`:o&&o.posts>0&&(i=`${Me(o.posts,"post")} kept your brand visible in the US`);const c=[];o&&o.posts>0&&c.push(`${Me(o.posts,"post")}`),r&&r.accepted>0&&c.push(`${Me(r.accepted,"new connection")}`),l&&l.newLeads>0&&c.push(`${Me(l.newLeads,"new lead")}`);const p=c.length?`This month: ${c.join(" · ")}. Every action builds on the last.`:"Your campaign foundations are in place and the momentum is building.",m=[];o&&o.prevPosts>0&&o.posts>o.prevPosts&&m.push(`Posting up ${Q(o.posts-o.prevPosts)} vs last month — more visibility for your brand.`),o&&o.engagement>0&&m.push(`Your content earned ${Me(o.engagement,"engagement")} (likes, comments and shares).`),o&&o.followersGrowth>0&&m.push(`Your audience grew by ${Me(o.followersGrowth,"follower")}.`),r&&r.accepted>0&&m.push(`${Me(r.accepted,"decision-maker")} accepted your invitation${r.rate>=15?` — a ${r.rate}% acceptance rate`:""}.`),r&&r.accepted>r.prevAccepted&&r.prevAccepted>0&&m.push(`More new connections than last month (+${Q(r.accepted-r.prevAccepted)}).`),r&&r.opportunities>0&&m.push(`${Me(r.opportunities,"conversation")} turned into a concrete opportunity.`);for(const x of((r==null?void 0:r.namedOpps)||[]).slice(0,3))m.push(`Opportunity: ${x.title||"decision-maker"}${x.company?" at "+x.company:""} (${x.type}).`);l&&l.newLeads>0&&m.push(`${Me(l.newLeads,"qualified prospect")} added to your pipeline, ${Q(l.activeLeads)} active in total.`),l&&l.meetingsTotal>0&&m.push(`${Me(l.meetingsTotal,"prospect")} now at meeting stage or beyond.`),o!=null&&o.topPost&&o.topPost.engagement>0&&m.push(`Top post (${o.topPost.engagement} engagements): "${o.topPost.snippet.slice(0,110)}${o.topPost.snippet.length>110?"…":""}"`),m.length||m.push("Campaign set-up, targeting and content are in place — results build from here.");const g=e.profile,d=[];if(g){const x=D=>typeof D=="number"?D:null,S=(D,_,$="")=>{const C=x(g.to[_]),O=g.from?x(g.from[_]):null;if(C==null)return;const F=O!=null?C-O:null,E=O?Math.round((C-O)/O*100):null,I=F!=null&&F>0?` (+${Q(F)}${E?`, +${E}%`:""} this month)`:"";d.push(`${D}: ${Q(C)}${I}${$}`)};S("Profile connections","connections"),S("Profile views, last 90 days","profile_views"),S("Company page followers","company_followers"),S("Company post impressions, last 30 days","company_post_impressions"),S("Company search appearances, last 30 days","company_search_appearances");const w=x(g.to.ssi_relationships);w!=null&&w>=20&&d.push(`Social Selling Index, Relationships pillar: ${w} / 25.`);const k=x(g.to.connections),T=g.from?x(g.from.connections):null;s.length<4&&k!=null&&T!=null&&k>T&&s.push({label:"PROFILE GROWTH",value:`+${Q(k-T)}`,sub:`${Q(k)} LinkedIn connections`,color:be})}const u=(e.accounts||[]).map(x=>{const S=[];return x.network&&x.network.accepted>0&&S.push(`${Me(x.network.accepted,"new connection")} from ${Q(x.network.sent)} invitations`),x.network&&x.network.opportunities>0&&S.push(`${Q(x.network.opportunities)} opportunit${x.network.opportunities===1?"y":"ies"}`),x.engage&&x.engage.newLeads>0&&S.push(Me(x.engage.newLeads,"new lead")),`${x.name}: ${S.length?S.join(" · "):"campaign running, results building"}.`}),h=e.services||{promote:e.promoteInPlan!==!1,network:!0,engage:!0},f=[...h.promote?["Keep the publishing rhythm so your brand stays visible to US buyers."]:[],...h.network?["Turn new connections into conversations with personal follow-ups."]:[],...h.engage?["Book qualified prospects into calls — we will keep you posted as they move."]:[]],y=cd(e),v="Gershon Consulting · US market entry · gershonconsulting.com";return{kind:"client",eyebrow:`Gershon Consulting · Monthly report · Client #${e.no}`,title:e.name,month:t,headline:i,subline:p,tiles:s.slice(0,4),daily:o&&o.posts>0?o.daily:void 0,dailyCaption:"Posts published per day",sections:[...a.insights&&a.insights.length?[{title:"Key insights",lines:a.insights.slice(0,4).map(x=>`${x.title}: ${x.text}`)}]:[],{title:"Highlights",lines:m.slice(0,7)},...u.length?[{title:"By LinkedIn account",lines:u}]:[],...d.length?[{title:"Your LinkedIn presence",lines:d.slice(0,6)}]:[],{title:"Next month",lines:f},...y?[{title:"One thing we need from you",lines:[y]}]:[],{title:"Questions about this report?",lines:[Ar]}],footer:v,subject:`${e.name} — your ${t} results with Gershon`,filename:`Gershon-${e.name.replace(/[^A-Za-z0-9]+/g,"-")}-${n}.pdf`,clientPdf:{cm:e,monthKey:n,monthLabel:t,headline:i,subline:p,history:a.history||null,next:f,acceptTarget:a.acceptTarget??20,footer:v}}}function vd(e,t){const n=c=>c==="missing"?"MISSING":c==="partial"?"PARTIAL":"DECISION",a=e.clients.flatMap(c=>(c.gaps||[]).map(p=>({c,g:p}))),s=c=>a.filter(p=>p.g.level===c).length,o=c=>{const p=c.services||{promote:!0,network:!0,engage:!0};return["promote","network","engage"].filter(m=>p[m]).map(m=>m[0].toUpperCase()+m.slice(1)).join(" + ")||"no service"},r=a.filter(c=>c.g.level==="decision").map(c=>`#${c.c.no} ${c.c.name}: ${c.g.what} ${c.g.effect}`),l=[{title:"Data status by client",html:Nr(e.clients)},...r.length?[{title:"Decisions for Olivier",lines:r}]:[],...e.clients.filter(c=>(c.gaps||[]).some(p=>p.level!=="decision")).map(c=>({title:`#${c.no} ${c.name} · ${o(c)}`,lines:c.gaps.filter(p=>p.level!=="decision").map(p=>`[${n(p.level)}] ${p.area} — ${p.what} ${p.effect}${p.fix?` → Add it: ${p.fix.place} (${p.fix.url})`:""}`)}))];l.splice(1,0,{title:"Where to add the missing data",html:Pr(e.clients)});const i=e.clients.filter(c=>!(c.gaps||[]).length).map(c=>`#${c.no} ${c.name}`);return{kind:"gaps",eyebrow:"GC · Internal · not sent to clients",title:"Data missing for the reports",month:e.month.label,headline:a.length?`${a.length} item${a.length===1?"":"s"} the ${e.month.label} reports cannot fill yet`:`Every ${e.month.label} report has all its data`,subline:`${s("missing")} missing · ${s("partial")} partial · ${s("decision")} decision${s("decision")===1?"":"s"} · only services sold to each client are checked`,tiles:[{label:"MISSING",value:Q(s("missing")),sub:"blocks a number",color:be},{label:"PARTIAL",value:Q(s("partial")),sub:"shown, incomplete",color:fa},{label:"DECISIONS",value:Q(s("decision")),sub:"need Olivier",color:Gt},{label:"CLIENTS OK",value:Q(i.length),sub:`of ${e.clients.length}`,color:Ct}],sections:l,footer:"client.gershoncrm.com/gaps · live list, refreshed on demand",subject:`GC Data gaps — ${e.month.label} — ${a.length} item${a.length===1?"":"s"} before the reports go out`,filename:`GC-data-gaps-${e.month.key}.pdf`}}const xd={green:Ct,orange:"#E8890C",red:"#D92D20",off:"",unknown:""};function on(e){return e==="unknown"?'<span style="display:inline-block;width:9px;height:9px;border-radius:50%;border:2px solid #b0b0b5;vertical-align:middle;"></span>':e==="off"?'<span style="color:#b0b0b5;font-size:13px;">&mdash;</span>':`<span style="display:inline-block;width:13px;height:13px;border-radius:50%;background:${xd[e]};vertical-align:middle;"></span>`}function Nr(e){const t=(s,o=!1)=>`<th style="font-size:10px;color:${$e};text-transform:uppercase;letter-spacing:.04em;font-weight:700;padding:6px 4px;border-bottom:1px solid ${Be};text-align:${o?"left":"center"};vertical-align:bottom;">${ie(s)}</th>`,n=e.map(s=>{const o=zo(s),r=(s.campaigns||[]).length?`<div style="font-size:10px;color:${$e};font-weight:400;">${ie(s.campaigns.join(" + "))}</div>`:"";return`<tr><td style="padding:7px 4px;border-bottom:1px solid ${Be};font-size:12px;font-weight:700;white-space:nowrap;"><span style="color:${be};">#${s.no}</span> ${ie(s.name)}${r}</td>${ga.map(l=>`<td style="padding:7px 4px;border-bottom:1px solid ${Be};text-align:center;">${on(o[l.col])}</td>`).join("")}</tr>`}).join(""),a=`<div style="font-size:11px;color:${$e};margin-top:8px;">${on("green")} we have it &nbsp;&nbsp; ${on("orange")} some but not all &nbsp;&nbsp; ${on("red")} all missing &nbsp;&nbsp; ${on("off")} service not sold${e.some(s=>(s.unchecked||[]).length)?` &nbsp;&nbsp; ${on("unknown")} not checked`:""}</div>`;return`<table style="width:100%;border-collapse:collapse;"><tr>${t("Client",!0)}${ga.map(s=>t(s.label)).join("")}</tr>${n}</table>${a}`}function Pr(e){const t=ga.map(a=>{const s=e.filter(c=>{const p=zo(c)[a.col];return p==="red"||p==="orange"});if(!s.length)return"";const o=a.col==="fields"?s.map(c=>{var p;return(p=(c.gaps||[]).find(m=>m.col==="fields"&&m.fix))==null?void 0:p.fix}).filter(Boolean):[],r=Wo(a.col,{}),l=(c,p)=>`<a href="${ie(c)}" style="color:${be};font-weight:700;text-decoration:none;">${ie(p)}</a>`,i=a.col==="fields"&&o.length?`${ie(r.place)}<div style="margin-top:3px;">${s.map(c=>{var m;const p=(m=(c.gaps||[]).find(g=>g.col==="fields"&&g.fix))==null?void 0:m.fix;return p&&p.url.includes("/pipelines/")?l(p.url,`#${c.no} pipeline`):""}).filter(Boolean).join(" · ")}</div>`:`${ie(r.place)}<div style="margin-top:3px;">${l(r.url,r.url.replace("https://",""))}</div>`;return`<tr><td style="padding:8px 6px;border-bottom:1px solid ${Be};font-weight:700;font-size:12px;white-space:nowrap;vertical-align:top;">${ie(a.label)}</td>
      <td style="padding:8px 6px;border-bottom:1px solid ${Be};font-size:12px;line-height:1.45;vertical-align:top;">${i}</td>
      <td style="padding:8px 6px;border-bottom:1px solid ${Be};font-size:12px;color:${$e};vertical-align:top;">${ie(r.who)}</td>
      <td style="padding:8px 6px;border-bottom:1px solid ${Be};font-size:11px;color:${$e};vertical-align:top;">${s.map(c=>`#${c.no}`).join(" ")}</td></tr>`}).join(""),n=a=>`<th style="text-align:left;font-size:10px;color:${$e};text-transform:uppercase;letter-spacing:.04em;padding:6px;border-bottom:1px solid ${Be};">${a}</th>`;return t?`<table style="width:100%;border-collapse:collapse;"><tr>${n("Data")}${n("Where to add it")}${n("Who")}${n("Clients")}</tr>${t}</table>`:`<div style="font-size:13px;color:${$e};">Nothing to add.</div>`}function Dr(e){const t=s=>`<td valign="top" style="width:25%;padding:0 5px 0 0;"><div style="border:1px solid ${Be};border-top:3px solid ${s.color||Gt};border-radius:10px;padding:12px 12px 10px;background:#fff;">
    <div style="font-size:10px;font-weight:700;color:${$e};letter-spacing:.06em;">${ie(s.label)}</div>
    <div style="font-size:24px;font-weight:800;color:${s.color||Gt};margin-top:4px;line-height:1.1;">${ie(s.value)}</div>
    <div style="font-size:11px;color:${$e};margin-top:4px;">${ie(s.sub)}</div></div></td>`,n=s=>{let o="";return s.bars&&(o+=s.bars.map(r=>`<table style="width:100%;border-collapse:collapse;margin:0 0 8px;"><tr>
        <td style="width:34%;font-size:12px;font-weight:600;padding-right:8px;">${ie(r.label)}</td>
        <td><div style="height:10px;background:#eef0f3;border-radius:99px;overflow:hidden;"><div style="height:10px;width:${Math.max(2,Math.min(100,r.pct))}%;background:${r.color||Rt(r.pct)};border-radius:99px;"></div></div></td>
        <td style="width:24%;text-align:right;font-size:12px;font-weight:700;color:${r.color||Rt(r.pct)};padding-left:8px;white-space:nowrap;">${ie(r.value)}</td></tr></table>`).join("")),s.table&&(o=`<table style="width:100%;border-collapse:collapse;font-size:12px;">
        <tr>${s.table.head.map((r,l)=>{var i;return`<th style="text-align:${((i=s.table.align)==null?void 0:i[l])==="r"?"right":"left"};font-size:10px;color:${$e};text-transform:uppercase;letter-spacing:.05em;padding:7px 8px;border-bottom:1px solid ${Be};background:${gd};">${ie(r)}</th>`}).join("")}</tr>
        ${s.table.rows.map(r=>`<tr>${r.map((l,i)=>{var c;return`<td style="padding:8px;border-bottom:1px solid ${Be};text-align:${((c=s.table.align)==null?void 0:c[i])==="r"?"right":"left"};${i===0?`color:${be};font-weight:800;`:""}${i===1?"font-weight:600;":""}">${ie(l)}</td>`}).join("")}</tr>`).join("")}
      </table>`),s.html&&(o+=s.html),s.lines&&(o+=`<ul style="margin:0;padding:0 0 0 18px;">${s.lines.map(r=>`<li style="margin:0 0 6px;font-size:13px;line-height:1.5;color:${Gt};">${ie(r)}</li>`).join("")}</ul>`),`<div style="margin:22px 0 0;"><div style="font-size:11px;font-weight:800;color:${$e};text-transform:uppercase;letter-spacing:.08em;border-bottom:1px solid ${Be};padding-bottom:6px;margin-bottom:10px;">${ie(s.title)}</div>${o}</div>`},a=e.daily?(()=>{const s=Math.max(1,...e.daily.map(o=>o.posts));return`<div style="margin:22px 0 0;"><div style="font-size:11px;font-weight:800;color:${$e};text-transform:uppercase;letter-spacing:.08em;margin-bottom:8px;">${ie(e.dailyCaption||"")}</div>
      <table style="width:100%;border-collapse:collapse;height:70px;"><tr>${e.daily.map(o=>`<td valign="bottom" style="padding:0 1px;"><div style="height:${Math.max(2,Math.round(o.posts/s*64))}px;background:${o.posts?be:"#e7e8eb"};border-radius:2px 2px 0 0;"></div></td>`).join("")}</tr></table>
      <table style="width:100%;font-size:10px;color:${$e};"><tr><td>${ie(e.daily[0].date.slice(5))}</td><td style="text-align:right;">${ie(e.daily[e.daily.length-1].date.slice(5))}</td></tr></table></div>`})():"";return`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${ie(e.subject)}</title></head>
<body style="margin:0;padding:0;background:#f3f3f1;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${Gt};">
<div style="max-width:720px;margin:0 auto;padding:22px 14px 34px;">
 <div style="background:#fff;border:1px solid ${Be};border-radius:14px;padding:24px 24px 20px;">
  <table style="width:100%;border-collapse:collapse;"><tr>
   <td style="border-left:4px solid ${be};padding-left:12px;"><div style="font-size:11px;font-weight:700;color:${$e};letter-spacing:.04em;">${ie(e.eyebrow)}</div>
     <div style="font-size:22px;font-weight:800;margin-top:2px;">${ie(e.title)}</div></td>
   <td style="text-align:right;vertical-align:top;"><div style="font-size:18px;font-weight:800;color:${be};">${ie(e.month)}</div><div style="font-size:10px;font-weight:800;color:${be};letter-spacing:.12em;">GERSHON.AI</div></td>
  </tr></table>
  <div style="margin:18px 0 16px;padding:14px 16px;background:#fff5f5;border-left:4px solid ${be};border-radius:8px;">
   <div style="font-size:16px;font-weight:800;">${ie(e.headline)}</div><div style="font-size:13px;color:${Gt};margin-top:4px;">${ie(e.subline)}</div></div>
  ${e.tiles.length?`<table style="width:100%;border-collapse:collapse;"><tr>${e.tiles.map(t).join("")}</tr></table>`:""}
  ${e.link?`<div style="margin:18px 0 4px;text-align:center;"><a href="${ie(e.link)}" style="display:inline-block;background:${be};color:#fff;font-weight:800;font-size:14px;text-decoration:none;padding:12px 22px;border-radius:10px;">${ie(e.linkLabel||"Open the interactive report")} &rarr;</a><div style="font-size:11px;color:${$e};margin-top:6px;">Charts of your campaign since launch, week by week, pipeline and insights</div></div>`:""}
  ${a}
  ${e.sections.map(n).join("")}
  <div style="margin-top:22px;padding-top:10px;border-top:1px solid ${Be};font-size:10px;color:${$e};">${ie(e.footer)}${e.kind==="client"?" · Your full report, with charts of your campaign since launch, is attached as a PDF.":e.kind==="gaps"?"":" · PDF attached."}</div>
 </div>
</div></body></html>`}const ut=e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)/255),ee={RED:ut(be),INK:ut("#111317"),MUT:ut($e),RULE:ut("#E4E2DC"),TINT:ut("#FFF5F5"),WHITE:[1,1,1],BG:ut("#F5F4F0"),ZERO:ut("#E7E8EB")},Ke=612,ro=792,Z=40,at=Ke-2*Z;function We(e,t,n,a){if(e=String(e??""),Ge(e,n,t)<=a)return e;for(;e.length&&Ge(e+"…",n,t)>a;)e=e.slice(0,-1);return e+"…"}function wd(e,t,n,a,s){const o=String(e).split(/\s+/),r=[];let l="";for(const i of o){const c=l?l+" "+i:i;if(Ge(c,n,t)<=a?l=c:(l&&r.push(l),l=i),r.length>=s)break}return l&&r.length<s&&r.push(l),r.length===s&&(r[s-1]=We(r[s-1],t,n,a)),r}function za(e){if(e.kind==="client"&&e.clientPdf)return ud(e.clientPdf);const t=new Cr(Ke,ro);let n=ro-Z;if(t.rect(Z,n-6,4,36,ee.RED),t.text(Z+14,n+16,We(e.title,18,!0,330),18,!0,ee.INK),t.text(Z+14,n+2,We(e.eyebrow,8.5,!1,330),8.5,!1,ee.MUT),t.rtext(Ke-Z,n+16,e.month,15,!0,ee.RED),t.rtext(Ke-Z,n+3,"GERSHON.AI",8,!0,ee.RED),n-=22,t.line(Z,n,Ke-Z,ee.INK,1.2),n-=50,t.rect(Z,n,at,42,ee.TINT),t.rect(Z,n,3,42,ee.RED),t.text(Z+14,n+25,We(e.headline,12.5,!0,at-26),12.5,!0,ee.INK),t.text(Z+14,n+10,We(e.subline,8.4,!1,at-26),8.4,!1,ee.INK),e.tiles.length){const a=e.tiles.length,s=9,o=(at-(a-1)*s)/a,r=60;n-=r+12,e.tiles.forEach((l,i)=>{const c=Z+i*(o+s),p=l.color?ut(l.color):ee.INK;t.rect(c,n,o,r,ee.WHITE),t.line(c,n,c+o,ee.RULE,.6),t.line(c,n+r,c+o,ee.RULE,.6),t.rect(c,n,.6,r,ee.RULE),t.rect(c+o-.6,n,.6,r,ee.RULE),t.rect(c,n+r-3,o,3,p),t.text(c+10,n+r-17,We(l.label,6.6,!0,o-16),6.6,!0,ee.MUT),t.text(c+10,n+r-39,We(l.value,20,!0,o-16),20,!0,p),t.text(c+10,n+9,We(l.sub,6.6,!1,o-16),6.6,!1,ee.MUT)})}if(e.daily&&e.daily.length){n-=22;const a=(e.dailyCaption||"").toUpperCase();t.text(Z,n,a,7.5,!0,ee.MUT),t.line(Z+Ge(a,!0,7.5)+8,n+2.5,Ke-Z,ee.RULE,.5);const s=64,o=n-10-s,r=e.daily.length,l=at/r,i=Math.max(1,...e.daily.map(c=>c.posts));e.daily.forEach((c,p)=>{const m=c.posts?Math.max(2,c.posts/i*s):1.5;t.rect(Z+p*l+1,o,Math.max(1,l-2),m,c.posts?ee.RED:ee.ZERO)}),t.text(Z,o-10,e.daily[0].date.slice(5),6.5,!1,ee.MUT),t.rtext(Ke-Z,o-10,e.daily[r-1].date.slice(5),6.5,!1,ee.MUT),t.rtext(Ke-Z,o+s+2,`max ${i}/day`,6.5,!1,ee.MUT),n=o-12}for(const a of e.sections){if(n<Z+70)break;n-=22;const s=a.title.toUpperCase();if(t.text(Z,n,s,7.5,!0,ee.MUT),t.line(Z+Ge(s,!0,7.5)+8,n+2.5,Ke-Z,ee.RULE,.5),n-=6,a.bars)for(const o of a.bars){if(n<Z+40)break;n-=15;const r=ut(o.color||Rt(o.pct)),l=Z+175,i=at-175-110;t.text(Z,n,We(o.label,8,!0,168),8,!0,ee.INK),t.rect(l,n-1,i,7,ee.ZERO),t.rect(l,n-1,Math.max(2,Math.min(100,o.pct)/100*i),7,r),t.rtext(Ke-Z,n,o.value,8,!0,r)}if(a.table){const o=a.table.head.length,r=a.table.head.map((p,m)=>m===0?34:m===1?150:(at-184)/(o-2)),l=[];let i=Z;r.forEach(p=>{l.push(i),i+=p});const c=(p,m,g,d,u)=>{n-=15,u&&t.rect(Z,n-4,at,15,u),p.forEach((h,f)=>{var S;const y=((S=a.table.align)==null?void 0:S[f])==="r",v=We(h,g,m||f<=1,r[f]-6),x=f===0&&!u?ee.RED:d;y?t.rtext(l[f]+r[f]-4,n,v,g,m||f<=1,x):t.text(l[f]+2,n,v,g,m||f<=1,x)}),t.line(Z,n-4,Ke-Z,ee.RULE,.4)};c(a.table.head.map(p=>p.toUpperCase()),!0,6.6,ee.MUT,ee.BG);for(const p of a.table.rows){if(n<Z+40)break;c(p,!1,7.8,ee.INK)}}if(a.lines)for(const o of a.lines){const r=wd(o,8.4,!1,at-14,2);if(n-r.length*11<Z+30)break;n-=13,t.rect(Z+2,n+2.2,3.2,3.2,ee.RED),r.forEach((l,i)=>{i&&(n-=11),t.text(Z+12,n,l,8.4,!1,ee.INK)})}}return e.link&&t.text(Z,Z+12,We(`Interactive report with charts: ${e.link}`,7.2,!0,at),7.2,!0,ee.RED),t.line(Z,Z+6,Ke-Z,ee.RULE,.5),t.text(Z,Z-4,We(e.footer,6.6,!1,420),6.6,!1,ee.MUT),t.rtext(Ke-Z,Z-4,`Generated ${new Date().toISOString().slice(0,10)}`,6.6,!1,ee.MUT),t.base64()}function io(e){const t=atob(e),n=new Uint8Array(t.length);for(let a=0;a<t.length;a++)n[a]=t.charCodeAt(a);return n}const K=e=>String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),Rr="1.4.56",ls="/static/unified-theme.css?v="+Rr,lo='<link rel="stylesheet" href="'+ls+'">',co=e=>e.includes("/static/unified-theme.css")?e:e.includes("</head>")?e.replace("</head>",lo+"</head>"):lo+e,kd=[[/#4f46e5\b/gi,"#FE1B04"],[/#6366f1\b/gi,"#FE1B04"],[/#7c3aed\b/gi,"#d11200"],[/#eef2ff\b/gi,"#fff5f5"]],Ed=e=>kd.reduce((t,[n,a])=>t.replace(n,a),e);function Xt(e){const t=(s,o,r,l)=>`<a class="nav-item${e.active===l?" active":""}" href="${s}"><i class="fas ${o}"></i><span>${r}</span></a>`,n=he.map(s=>`<a class="nav-item${e.active==="c"+s.no?" active":""}" href="/client/${s.no}" style="padding:6px 12px;font-size:13px"><span class="cno" style="min-width:30px;${e.active==="c"+s.no?"color:#fff":""}">${s.no}</span><span>${K(s.name)}</span></a>`).join(""),a=Object.entries(e.data||{}).map(([s,o])=>` data-${s}="${K(o)}"`).join("");return`<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>${K(e.title)} · client.gershonCRM</title>
<link rel="icon" type="image/svg+xml" href="/static/clients-icon.svg"><link rel="apple-touch-icon" href="/static/clients-icon.svg">
<link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
<link rel="stylesheet" href="/static/gershon.css?v=6">
<link rel="stylesheet" href="${ls}"></head>
<body${a}><div class="app">
<aside class="sidebar" id="sidebar">
  <a class="brand" href="/dashboard"><span class="brand-mark">G</span><span>Gershon<span class="tag">Client results</span></span></a>
  <div class="nav-group">${t("/dashboard","fa-gauge-high","Dashboard","dashboard")}${t("/reports","fa-file-lines","Monthly reports","reports")}${t("/delivery","fa-circle-check","Client delivery","delivery")}</div>
  <div class="nav-group"><div class="nav-group-label">Clients</div>${n}</div>
  <div class="nav-group"><div class="nav-group-label">Data</div>${t("/gaps","fa-triangle-exclamation","Data gaps","gaps")}${t("/straightin","fa-link","Straight-in links","straightin")}${t("/settings","fa-sliders","Targets & recipients","settings")}${t("/admin","fa-gear","Admin","admin")}${t("/users","fa-user-shield","Users","users")}</div>
  <div class="nav-spacer"></div>
  <a class="nav-item" href="/api/auth/logout"><i class="fas fa-right-from-bracket"></i><span>Sign out</span></a>
  <div class="sidebar-footer">Promote · social.gershon.ai<br>Network · Straight-in<br>Engage · Streak<span class="ver">v${Rr}</span></div>
</aside>
<main>
  <header class="topbar"><div style="display:flex;align-items:center;gap:10px"><button class="btn menu-toggle" onclick="document.getElementById('sidebar').classList.toggle('open')"><i class="fas fa-bars"></i></button><h1>${e.h1}</h1></div><div class="topbar-right">${e.right||""}</div></header>
  <div class="content">${e.body}</div>
</main></div>
<div id="toast"></div>
${e.data&&e.data.page==="client"?'<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"><\/script><script src="/static/campaign.js?v=2" defer><\/script>':""}
<script src="/static/v3.js?v=12"><\/script></body></html>`}function Or(){return'<div class="seg" id="monthSeg"><button data-m="cur" class="active">This month</button><button data-m="last">Last month</button></div>'}function Sd(){return Xt({title:"Dashboard",active:"dashboard",h1:"Dashboard",right:Or(),data:{page:"dashboard"},body:`
<div class="summary" id="summary"><div class="summary-text" id="summaryText"><span class="skeleton">Loading the portfolio…………………………</span></div><a class="btn primary" href="/reports"><i class="fas fa-file-lines"></i> Monthly reports</a></div>
<div class="kpi-row" id="kpis"></div>
<div id="track"></div>
<div class="card" style="padding:0;overflow:auto">
  <table class="ctable"><thead><tr><th>Client</th><th>Promote <span class="muted" id="thP" style="text-transform:none;font-weight:500"></span></th><th>Network <span class="muted" id="thN" style="text-transform:none;font-weight:500"></span></th><th>Engage <span class="muted" id="thE" style="text-transform:none;font-weight:500"></span></th><th class="hide-sm" style="text-align:center">Score</th></tr></thead>
  <tbody id="rows"></tbody></table>
</div>
<p class="muted" style="font-size:12px;margin-top:12px">Each channel is measured against its target; the score averages the channels the client has, each capped at 100%. Green ≥ 80% · amber 40–79% · red &lt; 40%. Clients are identified by their Gershon number on every platform.</p>`})}function $d(e,t,n){const a=n[0]?`<a class="btn" href="/?company=${encodeURIComponent(n[0])}"><i class="fas fa-table-list"></i> Detailed view</a>`:"";return Xt({title:`#${e} ${t}`,active:"c"+e,h1:`<span class="cno">#${e}</span> ${K(t)}`,data:{page:"client",no:String(e)},right:`${Or()}<a class="btn primary" id="storyBtn" href="/client/${e}/story" target="_blank"><i class="fas fa-chart-line"></i> Interactive report</a><a class="btn" id="pdfBtn" href="#" target="_blank"><i class="fas fa-file-pdf"></i> PDF</a>${a}`,body:`
<div id="campaign" data-no="${e}"><div class="card"><span class="skeleton">Loading the whole campaign since launch…………………………</span></div></div>
<h2 class="sec-title" id="monthTitle"><i class="fas fa-calendar-day"></i> This month in detail</h2>
<div class="summary" id="summary"><div class="summary-text" id="summaryText"><span class="skeleton">Loading………………………………</span></div><div id="scoreBox"></div></div>
<div class="grid cols-3" id="channels"></div>
<div id="accounts"></div>
<div class="grid cols-2" id="details"></div>
<div id="history"></div>`})}function Cd(e){const t=he.map(a=>`<option value="${a.no}">#${a.no} ${K(a.name)}</option>`).join(""),n=(a,s,o,r,l,i="")=>`
<div class="card report-card"><div class="card-header" style="margin:0"><h3><i class="fas ${s}" style="color:var(--brand)"></i> ${o}</h3></div>
<p>${r}</p><p style="font-size:12px"><b>Sent to:</b> ${l}</p>${i}
<div class="actions">${a==="client"?'<button class="btn" data-story="1"><i class="fas fa-chart-line"></i> Interactive</button>':""}<button class="btn" data-preview="${a}"><i class="fas fa-eye"></i> Preview</button><button class="btn" data-pdf="${a}"><i class="fas fa-file-pdf"></i> PDF</button><button class="btn primary" data-send="${a}"><i class="fas fa-paper-plane"></i> Send now</button></div></div>`;return Xt({title:"Monthly reports",active:"reports",h1:"Monthly reports",data:{page:"reports",lastmonth:Ze()},right:`<div class="field" style="margin:0"><input type="month" id="month" value="${Ze()}" max="${de().slice(0,7)}"></div>`,body:`
<div class="summary"><div class="summary-text">Three reports are built from the same live data on the <b>1st of every month</b> for the month just closed. Each email carries the report in its body and as a one-page PDF.</div><a class="btn" href="/settings"><i class="fas fa-sliders"></i> Recipients</a></div>
<div class="grid cols-3">
${n("straightin","fa-handshake","Straight-in — leads goal & acceptance goal","For our LinkedIn provider: two equally important goals per client — "+e.leadsPerMonth+" qualified leads per LinkedIn user per month (Finance Montreal and Altavia run 2 users) and an acceptance rate above "+e.acceptTarget+"%. Shows how far each client is from each goal, in %, and ends with concrete requests for next month.",K(e.straightinEmail||e.internalEmail+" (to forward — add Straight-in's email in Settings)"))}
${n("internal","fa-chart-line","Gershon — our results","Portfolio score, every client against target on Promote, Network and Engage, and the sources of improvement ranked by impact.",K(e.internalEmail))}
${n("client","fa-star","Client — monthly report","Always positive on the campaign's actions: what we did, insights, and a multi-page PDF with charts since launch (network growth, monthly activity, acceptance, opportunities, weeks, accounts, seniority, pipeline, brand visibility, LinkedIn presence). Summary in the email, full report attached. No link to the interactive web report.","review copy to "+K(e.internalEmail)+' on the 1st; to the client (professional email) on the first Friday, from client@gershon.ai, once validated — <a href="/delivery" style="color:#FE1B04">validation status</a>',`<div class="field" style="margin:0"><select id="clientSel">${t}</select></div>`)}
</div>
<div class="card" id="previewCard" style="display:none"><div class="card-header"><h3 id="previewTitle">Preview</h3><button class="btn" onclick="document.getElementById('previewCard').style.display='none'">Close</button></div><iframe class="preview" id="previewFrame"></iframe></div>`})}function Id(e){const t=Rn(e);return!t.pro.length&&!t.personal.length?`<div class="hint" style="color:#b91c1c">● No address — this client's report cannot be delivered.</div>`:(t.pro.length?`<div class="hint" style="color:#057642">● Delivered to ${K(t.pro.join(", "))}</div>`:'<div class="hint" style="color:#b91c1c">● No professional address — report blocked.</div>')+(t.personal.length?`<div class="hint" style="color:#b76b00">● Personal address never used: ${K(t.personal.join(", "))}</div>`:"")}function Ad(e,t,n={}){var m,g;const a=d=>Ot(d,e),s=(d,u)=>`<td style="text-align:center"><label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" name="sv_${d.no}_${u}"${a(d)[u]?" checked":""}><span style="font-size:12px;color:var(--muted)">${a(d)[u]?"On":"Off"}</span></label></td>`,o=he.map(d=>`<tr><td><span class="cno">#${d.no}</span> ${K(d.name)}${(d.campaigns||[]).length?` <span style="color:var(--muted);font-size:12px">(${K((d.campaigns||[]).join(", "))})</span>`:""}</td>${s(d,"promote")}${s(d,"network")}${s(d,"engage")}</tr>`).join(""),r=he.map(d=>`<tr><td><span class="cno">#${d.no}</span> ${K(d.name)}</td>
    <td><input name="pt_${d.no}" type="number" step="0.5" min="0" placeholder="${e.promoteTarget}" value="${e.promoteTargets[String(d.no)]??""}" style="width:90px;border:1px solid var(--border);border-radius:8px;padding:7px"></td>
    <td><input name="ce_${d.no}" type="text" placeholder="${K(d.reportTo||"name@company.com (professional)")}" value="${K(e.clientEmails[String(d.no)]||"")}" style="width:100%;border:1px solid var(--border);border-radius:8px;padding:7px">${Id(Pt(d,e))}</td></tr>`).join(""),l=(d,u,h,f,y)=>`<input name="ap_${d}_${u}_${h}" type="text" placeholder="${K(y)}" value="${K(f)}" style="width:100%;border:1px solid var(--border);border-radius:8px;padding:7px">`,i=(d,u,h)=>`<div class="hint" style="color:${d?"#057642":"var(--muted)"}">${d?"● "+u:"○ "+h}</div>`,p=he.filter(d=>(d.campaigns||[]).length>=2).sort((d,u)=>d.no===229?-1:u.no===229?1:d.no-u.no).map(d=>{const u=Cn(d,e),h=n[String(d.no)]||"",f=v=>n[`${d.no}:${v}`]||"",y=u.map((v,x)=>{const S=On(v.streakUrl),w=ia(v.straightinUrl),k=S&&u.some((T,D)=>D!==x&&On(T.streakUrl)===S);return`<div style="border:1px solid var(--border);border-radius:10px;padding:12px 14px">
      <input type="hidden" name="ap_${d.no}_${x}_name" value="${K(v.name)}">
      <div style="font-weight:800;font-size:14px;margin-bottom:8px"><i class="fab fa-linkedin" style="color:#0a66c2"></i> Profile ${x+1} — ${K(v.name)}</div>
      <div class="field"><label>Full name</label>${l(d.no,x,"fullName",v.fullName,v.name+" …")}</div>
      <div class="field"><label>LinkedIn profile</label>${l(d.no,x,"linkedinUrl",v.linkedinUrl,"https://www.linkedin.com/in/…")}</div>
      <div class="field"><label>Streak pipeline link</label>${l(d.no,x,"streakUrl",v.streakUrl,"https://www.streak.com/a/pipelines/…")}${v.streakUrl&&!S?i(!1,"","Not a Streak pipeline link"):k?i(!0,"Same pipeline as the other profile — leads shown combined",""):i(!!S||!!f(v.name),S?"Own pipeline — leads counted for "+v.name:"Empty — uses the Admin entry "+d.name+" ("+v.name+") pipeline",h?"Empty — uses the shared "+d.name+" pipeline (combined)":"Empty — no pipeline yet (here or in Admin)")}</div>
      <div class="field"><label>Straight-in report link</label>${l(d.no,x,"straightinUrl",v.straightinUrl,"https://prospecthub.straight-in.com/…crp_…")}${v.straightinUrl&&!w?i(!1,"","No crp_ report id in this link"):i(!!w,"Report linked to "+v.name+" (the newest week wins over /straightin)","Empty — taken from the weekly links on /straightin")}</div>
      <div class="field"><label>Linalysis account email</label>${l(d.no,x,"linalysis",v.linalysis,"name@company.com")}</div>
      <div class="field" style="margin-bottom:0"><label>Notes</label>${l(d.no,x,"notes",v.notes,"Optional")}</div>
    </div>`}).join("");return`<div class="card" style="margin-bottom:16px"><div class="card-header"><h3><span class="cno">#${d.no}</span> ${K(d.name)} — LinkedIn account profiles</h3></div>
    <div class="hint" style="margin:-4px 0 10px">${u.length} profiles, goal ${e.leadsPerMonth} leads each. ${h?`Shared client pipeline: <a href="${K(h)}" target="_blank" style="color:#FE1B04">open in Streak</a>. `:""}Give each profile its own Streak link to split leads per person.</div>
    <div class="grid cols-2">${y}</div></div>`}).join("");return Xt({title:"Targets & recipients",active:"settings",h1:"Targets & recipients",data:{page:"settings"},body:`
${t?"":'<div class="summary" style="border-left-color:var(--warn)"><div class="summary-text"><b>Email sending is not switched on yet.</b> Reports can be previewed and downloaded as PDF; sending needs the Resend key on the Cloudflare project (handoff for Charles).</div></div>'}
<form id="settingsForm">
<div class="grid cols-2">
 <div class="card"><div class="card-header"><h3>Targets</h3></div>
  <div class="field"><label>Promote — posts target</label><div style="display:flex;gap:8px"><input name="promoteTarget" type="number" step="0.5" min="0.5" value="${e.promoteTarget}" style="width:110px"><select name="promoteUnit"><option value="day"${e.promoteUnit==="day"?" selected":""}>per working day</option><option value="week"${e.promoteUnit==="week"?" selected":""}>per week</option></select></div><div class="hint">Counted from social.gershon.ai. From December 2026: only the posts we published through Publish (LinkedIn + X); earlier months: every collected post.</div></div>
  <div class="field"><label>Network — acceptance-rate target (%)</label><input name="acceptTarget" type="number" min="1" max="100" value="${e.acceptTarget}"></div>
  <div class="field"><label>Engage — new qualified leads per LinkedIn user per month</label><input name="leadsPerMonth" type="number" min="1" value="${e.leadsPerMonth}"></div>
 </div>
 <div class="card"><div class="card-header"><h3>Report recipients</h3></div>
  <div class="field"><label>Our monthly review (internal)</label><input name="internalEmail" type="text" value="${K(e.internalEmail)}"></div>
  <div class="field"><label>Straight-in report</label><input name="straightinEmail" type="text" placeholder="contact@straight-in.com" value="${K(e.straightinEmail)}"><div class="hint">Empty = sent to the internal address so you can forward it.</div></div>
  <div class="hint" style="margin-bottom:10px">On the 1st, every client report comes to the internal address as a review copy. Clients get theirs on the <b>first Friday</b>, from client@gershon.ai, only if validated by 12:00 PM Eastern that Friday; they are sent at 1:00 PM Eastern.</div>
  <div class="field"><label>Validation needed from</label><select name="approvalMode"><option value="either"${e.approvalMode!=="both"?" selected":""}>Aina or Olivier (one is enough)</option><option value="both"${e.approvalMode==="both"?" selected":""}>Aina and Olivier (both)</option></select></div>
  <div class="field"><label>Aina — validation email</label><input name="approverAina" type="text" value="${K(((m=e.approverEmails)==null?void 0:m.aina)||"")}"></div>
  <div class="field"><label>Olivier — validation email</label><input name="approverOlivier" type="text" value="${K(((g=e.approverEmails)==null?void 0:g.olivier)||"")}"></div>
 </div>
</div>
${p}
<div class="card" style="padding:0;overflow:auto;margin-bottom:16px"><div class="card-header" style="padding:14px 16px 0"><h3>Services we deliver</h3></div><div class="hint" style="padding:4px 16px 8px">Off = not collected, not in the client report, not in scores and not checked for data gaps.</div><table class="ctable"><thead><tr><th>Client</th><th style="text-align:center">Promote</th><th style="text-align:center">Network</th><th style="text-align:center">Engage</th></tr></thead><tbody>${o}</tbody></table></div>
<div class="card" style="padding:0;overflow:auto"><table class="ctable"><thead><tr><th>Client</th><th>Posts target (override)</th><th>Client report recipients (professional email of the person we run the campaign for)</th></tr></thead><tbody>${r}</tbody></table></div>
<div style="margin-top:16px;display:flex;gap:10px"><button class="btn primary" type="submit"><i class="fas fa-check"></i> Save</button></div>
</form>`})}const Md="Gershon Consulting <client@gershon.ai>";async function Pa(e,t,n,a=[],s={}){if(!e.RESEND_API_KEY)return{ok:!1,error:"RESEND_API_KEY not configured on the Cloudflare project"};const o=((e.REPORT_FROM_EMAIL||"").match(/<([^>]+)>/)||[])[1]||(e.REPORT_FROM_EMAIL&&e.REPORT_FROM_EMAIL.includes("@")?e.REPORT_FROM_EMAIL:"reports@gershon.ai"),r=t.kind==="client"?Md:t.kind==="internal"?`GC Client Reports <${o}>`:t.kind==="gaps"?`GC Data Gaps <${o}>`:`Gershon Consulting <${o}>`,l=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${e.RESEND_API_KEY}`,"Content-Type":"application/json"},body:JSON.stringify({from:r,to:n,bcc:a.length?a:void 0,reply_to:s.replyTo||void 0,subject:(s.subjectPrefix||"")+t.subject,html:Dr(t),attachments:t.kind==="gaps"?void 0:[{filename:t.filename,content:za(t)}]})}),i=await l.text().catch(()=>"");return l.ok?{ok:!0,id:(i.match(/"id"\s*:\s*"([^"]+)"/)||[])[1]}:{ok:!1,error:i.slice(0,300)}}const Je=e=>String(e||"").split(/[,;\s]+/).map(t=>t.trim()).filter(t=>/.+@.+\..+/.test(t));async function po(e,t,n,a,s="GC Client Reports <reports@gershon.ai>"){if(!e.RESEND_API_KEY)return{ok:!1,error:"RESEND_API_KEY not configured on the Cloudflare project"};const o=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${e.RESEND_API_KEY}`,"Content-Type":"application/json"},body:JSON.stringify({from:s,to:t,subject:n,html:a})}),r=await o.text().catch(()=>"");return o.ok?{ok:!0,id:(r.match(/"id"\s*:\s*"([^"]+)"/)||[])[1]}:{ok:!1,error:r.slice(0,300)}}function Td(e,t,n){const a=l=>`<span style="display:inline-block;font-size:10px;font-weight:800;letter-spacing:.06em;padding:1px 6px;border:1.5px ${l==="partial"?"dashed":"solid"} #111;white-space:nowrap">${l.toUpperCase()}</span>`,s=n.reduce((l,i)=>l+(i.gaps||[]).length,0),o=n.map(l=>{const i=l.gaps||[],c=i.length?`<table style="width:100%;border-collapse:collapse;font-size:13px">${i.map(p=>`<tr style="border-top:1px solid #e5e7eb">
          <td style="padding:7px 8px;width:90px;color:#6e6e73;font-weight:600">${K(p.area)}</td>
          <td style="padding:7px 8px"><b>${K(p.what)}</b><div style="color:#6e6e73;font-size:12px;margin-top:2px">${K(p.effect)}</div>${p.fix?`<div style="font-size:12px;margin-top:3px"><a href="${K(p.fix.url)}" target="_blank" style="color:#FE1B04;font-weight:700;text-decoration:none">Add it →</a> <span style="color:#6e6e73">${K(p.fix.place)}</span></div>`:""}</td>
          <td style="padding:7px 8px;width:190px;color:#6e6e73">${K(p.owner)}</td>
          <td style="padding:7px 8px;width:90px;text-align:right">${a(p.level)}</td></tr>`).join("")}</table>`:`<div style="padding:8px;color:#6e6e73">Nothing missing for ${K(t)}.</div>`;return`<div class="card" style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px">
      <a href="/client/${l.no}" style="font-weight:800;font-size:15px;color:#111;text-decoration:none">#${l.no} ${K(l.name)}</a>
      <span style="color:#6e6e73;font-size:12px">${i.length} gap${i.length===1?"":"s"}</span></div>${c}</div>`}).join(""),r=`<form method="get" style="display:flex;gap:8px;align-items:center"><input type="month" name="month" value="${K(e)}" class="input" style="padding:6px 8px"><button class="btn" type="submit">Show</button><a class="btn" href="/gaps?month=${K(e)}&fresh=1">Refresh</a></form>`;return Xt({title:"Data gaps",active:"gaps",h1:`Data gaps · ${K(t)}`,right:r,body:`<p style="color:#6e6e73;margin:0 0 14px">${s} item${s===1?"":"s"} the ${K(t)} reports cannot fill yet.</p><div class="card" style="margin-bottom:14px;overflow:auto">${Nr(n)}</div><div class="card" style="margin-bottom:14px;overflow:auto"><h3 style="margin:0 0 8px">Where to add the missing data</h3>${Pr(n)}</div>${o}`})}function Ld(e,t){e.use("*",async(d,u)=>{if(await u(),!(d.res.headers.get("content-type")||"").includes("text/html")||d.res.headers.get("x-gc-v3"))return;const f=new URL(d.req.url).pathname;let y=await d.res.text();const v='<link rel="icon" type="image/svg+xml" href="/static/clients-icon.svg"><link rel="apple-touch-icon" href="/static/clients-icon.svg">';if(y=y.replace(/<link[^>]+rel=["'](?:shortcut )?icon["'][^>]*>/gi,""),y=y.includes("</head>")?y.replace("</head>",v+"</head>"):v+y,y=Ed(y),y.includes("/static/gershon.css")){y=co(y);const k=new Headers(d.res.headers);k.delete("content-length"),d.res=new Response(y,{status:d.res.status,headers:k});return}const x='<link rel="stylesheet" href="/static/gershon-theme.css?v=3">';if(y=y.includes("</head>")?y.replace("</head>",x+"</head>"):x+y,y=co(y),f!=="/login"&&!(f==="/"&&!new URL(d.req.url).searchParams.get("company"))){const k='<div id="gc-topnav"><span class="b">Gershon</span><a href="/dashboard">Dashboard</a><a href="/reports">Monthly reports</a><a href="/gaps">Data gaps</a><a href="/straightin">Straight-in links</a><a href="/settings">Settings</a><a href="/admin">Admin</a><a href="/users">Users</a></div>';y=y.replace(/<body([^>]*)>/i,T=>T+k)}const w=new Headers(d.res.headers);w.delete("content-length"),d.res=new Response(y,{status:d.res.status,headers:w})}),Tl(e,t),Rc(e,t);const n=(d,u)=>(d.header("x-gc-v3","1"),d.html(u));e.get("/dashboard",d=>n(d,Sd())),e.get("/overview",d=>d.redirect("/dashboard",302)),e.get("/client/:no",d=>{const u=ct(d.req.param("no"));return u?n(d,$d(u.no,u.name,u.keys)):d.redirect("/dashboard",302)}),e.get("/reports",async d=>n(d,Cd(await ve(d.env.COMPANIES_KV)))),e.get("/gaps",async d=>{const u=ye(d.req.query("month")||de().slice(0,7)),h=await ve(d.env.COMPANIES_KV),f=d.req.query("fresh")==="1",y=[];for(const v of Vn(u.key))y.push(await dt(d.env,t,v,u.key,{fresh:f,settings:h}));return n(d,Td(u.key,u.label,y))}),e.get("/api/v3/gaps",async d=>{const u=ye(d.req.query("month")||de().slice(0,7)),h=await ve(d.env.COMPANIES_KV),f=[];for(const y of Vn(u.key)){const v=await dt(d.env,t,y,u.key,{fresh:d.req.query("fresh")==="1",settings:h});f.push({no:v.no,name:v.name,gaps:v.gaps})}return d.json({month:u.key,clients:f})}),e.get("/settings",async d=>{const u={};for(const h of he.filter(f=>(f.campaigns||[]).length>=2)){const f=await t.getCompany(d.env.COMPANIES_KV,h.keys[0]).catch(()=>null);f!=null&&f.pipelineKey&&h.keys.length===1&&(u[String(h.no)]=f.url||`https://www.streak.com/a/pipelines/${f.pipelineKey}`);for(const[y,v]of Object.entries(h.accountKeys||{})){const x=await t.getCompany(d.env.COMPANIES_KV,y).catch(()=>null);x!=null&&x.pipelineKey&&(u[`${h.no}:${v}`]=`https://www.streak.com/a/pipelines/${x.pipelineKey}`)}}return n(d,Ad(await ve(d.env.COMPANIES_KV),!!d.env.RESEND_API_KEY,u))}),e.get("/api/v3/registry",async d=>{const u=await ve(d.env.COMPANIES_KV);return d.json({clients:he,settings:u,today:de(),lastMonth:Ze(),resend:!!d.env.RESEND_API_KEY})}),_c(e),e.post("/api/v3/settings",async d=>{const u=await d.req.json().catch(()=>({})),h=await tl(d.env.COMPANIES_KV,u);if(u&&u.accounts)for(const f of he)for(const y of[ye(de().slice(0,7)).key,Ze()])await d.env.COMPANIES_KV.delete(`v3:cm10:${y}:${f.no}`).catch(()=>{});await Promise.all([ye().key,Ze()].flatMap(f=>he.map(y=>d.env.COMPANIES_KV.delete(`v3:cm10:${f}:${y.no}`).catch(()=>null))));try{d.executionCtx.waitUntil(Ha(d.env,h))}catch{await Ha(d.env,h)}return d.json({ok:!0,settings:h})}),e.get("/api/v3/client/:no",async d=>{const u=ct(d.req.param("no"));if(!u)return d.json({error:"Unknown client number"},404);const h=ye(d.req.query("month")).key,f=await ve(d.env.COMPANIES_KV),y=await dt(d.env,t,u,h,{fresh:d.req.query("fresh")==="1",settings:f});return d.json({client:y,month:ye(h),settings:f})});const a=d=>{const u=new URL(d.req.url);return/localhost|127\.0\.0\.1/.test(u.host)?u.origin:d.env.PUBLIC_APP_URL||u.origin};async function s(d,u,h){try{const f=await Ua(d,t,u,h);return{start:f.start,series:f.series,next3RunRate:f.next3RunRate,basis:f.basis}}catch{return null}}async function o(d,u,h,f){var T;const y=await ve(d.env.COMPANIES_KV),v=ye(h),x=await dt(d.env,t,u,v.key,{settings:y}),S=await s(d.env,u,y),w=Na(x,v.label,v.key),k=((T=w.sections.find(D=>D.title==="Next month"))==null?void 0:T.lines)||[];return d.header("x-gc-v3","1"),d.html(Wc(x,v.key,v.label,w.headline,w.subline,S,f,k))}e.get("/r/:no/:month/:sig",async d=>{const{no:u,month:h,sig:f}=d.req.param(),y=ct(u);if(!y||!/^\d{4}-\d{2}$/.test(h)||!await Hc(d.env,u,h,f))return d.text("This report link is not valid.",404);if(d.req.query("format")==="pdf"){const v=await r(d,"client",h,u);return"error"in v?d.text(v.error,400):new Response(io(za(v)),{headers:{"Content-Type":"application/pdf","Content-Disposition":`inline; filename="${v.filename}"`}})}return o(d,y,h,`/r/${u}/${h}/${f}?format=pdf`)}),e.get("/client/:no/story",async d=>{const u=ct(d.req.param("no"));if(!u)return d.redirect("/dashboard",302);const h=ye(d.req.query("month")||Ze()).key;return d.redirect(await Ys(d.env,new URL(d.req.url).origin,u.no,h),302)});async function r(d,u,h,f){const y=await ve(d.env.COMPANIES_KV),v=ye(h);if(u==="client"){const w=ct(f||"");if(!w)return{error:"client number required"};if(!Go(w,v.key))return{error:`${w.name}: reports start in ${ye(w.reportsFrom).label}`};const k=await dt(d.env,t,w,v.key,{settings:y}),T=await s(d.env,w,y);return Na(k,v.label,v.key,{insights:is(k,T,v.key),history:T,acceptTarget:y.acceptTarget})}const x=[];for(const w of Vn(v.key))x.push(await dt(d.env,t,w,v.key,{settings:y}));const S=vl(v,x,y);return u==="internal"?yd(S,y):u==="gaps"?vd(S):bd(S,y)}const l=d=>["straightin","internal","client","gaps"].includes(d)?d:null;e.get("/api/v3/report/:kind",async d=>{const u=l(d.req.param("kind"));if(!u)return d.json({error:"kind must be straightin, internal or client"},400);const h=await r(d,u,d.req.query("month")||Ze(),d.req.query("client"));return"error"in h?d.json(h,400):d.req.query("format")==="pdf"?new Response(io(za(h)),{headers:{"Content-Type":"application/pdf","Content-Disposition":`inline; filename="${h.filename}"`}}):(d.header("x-gc-v3","1"),d.html(Dr(h)))}),e.post("/api/v3/report/:kind/send",async d=>{var k;const u=l(d.req.param("kind"));if(!u)return d.json({error:"bad kind"},400);const h=await ve(d.env.COMPANIES_KV),f=d.req.query("client"),y=await r(d,u,d.req.query("month")||Ze(),f);if("error"in y)return d.json(y,400);const v=Je(h.internalEmail);let x=v,S=[];if(u==="straightin"&&Je(h.straightinEmail).length&&(x=Je(h.straightinEmail),S=v),u==="client"&&d.req.query("direct")==="1"&&f){const T=ye(d.req.query("month")||Ze()).key,D=await Yn(d.env.COMPANIES_KV,T,f);if(!Sa(D,h.approvalMode,new Date(864e13)))return d.json({ok:!1,error:"Not validated yet by "+(h.approvalMode==="both"?"Aina and Olivier":"Aina or Olivier")},400);const _=Rn(Pt(ct(f),h)).pro;if(!_.length)return d.json({ok:!1,error:"No professional client email in Settings"},400);x=_,S=v}const w=await Pa(d.env,y,x,S,u==="client"&&x!==v?{replyTo:(k=h.approverEmails)==null?void 0:k.olivier}:u==="client"?{subjectPrefix:"[Review copy] "}:{});return d.json({...w,to:x,subject:y.subject},w.ok?200:500)}),e.post("/api/v3/monthly/run",async d=>{const u=ye(d.req.query("month")||Ze());if(u.isCurrent)return d.json({error:"month not closed yet"},400);const h=await ve(d.env.COMPANIES_KV),f=d.req.query("no"),y=d.req.query("part"),v=f?`client-${f}`:y;if(!v||y&&!["internal","straightin","gaps"].includes(y))return d.json({error:"pass ?no=<client> or ?part=internal|straightin|gaps"},400);const x=`v3:sent:${u.key}:${v}`,S=await d.env.COMPANIES_KV.get(x);if(S&&d.req.query("force")!=="1")return d.json({ok:!0,skipped:!0,already:S});const w=f?"client":y,k=await r(d,w,u.key,f);if("error"in k)return d.json(k,400);const T=Je(h.internalEmail);let D=T,_=[];if(w==="straightin"&&Je(h.straightinEmail).length&&(D=Je(h.straightinEmail),_=T),w==="client"&&!k.tiles.length)return d.json({ok:!0,skipped:!0,reason:"no activity to report"});const $=await Pa(d.env,k,D,_,w==="client"?{subjectPrefix:"[Review copy — validate by "+wt(u.key).deadlineLabel+"] "}:{});return $.ok&&await d.env.COMPANIES_KV.put(x,`${new Date().toISOString()} ${$.id||""} → ${D.join(",")}`,{expirationTtl:3600*24*400}),d.json({...$,item:v,to:D,subject:k.subject},$.ok?200:500)});async function i(d,u,h){const f=ye(u),y=wt(u),v=[];for(const x of Vn(f.key)){const S=await dt(d.env,t,x,f.key,{settings:h}).catch(()=>null),w=!!S&&Na(S,f.label,f.key).tiles.length>0,k=Rn(Pt(x,h)),T=await Yn(d.env.COMPANIES_KV,u,x.no),D=Sa(T,h.approvalMode,y.deadline),_=await d.env.COMPANIES_KV.get(qn(u,x.no)),$=await Ys(d.env,a(d),x.no,u),C=[];w||C.push("No activity to report this month"),k.pro.length||C.push(k.personal.length?"Only a personal email in Settings — add the professional one":"No client email in Settings"),D||C.push(h.approvalMode==="both"?"Needs validation by Aina AND Olivier":"Not validated yet"),v.push({no:x.no,name:x.name,active:w,pro:k.pro,personal:k.personal,rec:T,validated:D,delivered:_,link:$,pdf:$+"?format=pdf",blockers:C})}return v}const c=d=>d?new Date(d).toLocaleString("en-US",{timeZone:"America/New_York",weekday:"short",month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})+" ET":"";function p(d,u,h){const f=d.map(y=>{const v=y.delivered?'<span style="color:#057642;font-weight:800">✔ Sent</span>':y.active?y.blockers.length?`<span style="color:#b91c1c;font-weight:800">✖ Will NOT be sent</span><div style="font-size:11px;color:#b91c1c">${y.blockers.map(K).join("<br>")}</div>`:'<span style="color:#057642;font-weight:800">● Ready — goes out Friday</span>':'<span style="color:#6e6e73">Nothing to send</span>',x=pn.map(k=>`<div style="font-size:12px">${y.rec[k.id]?`<span style="color:#057642">✔</span> ${k.label} · ${K(c(y.rec[k.id]))}`:`<span style="color:#b91c1c">○</span> ${k.label}`}</div>`).join(""),S=u&&y.active&&!h&&!y.delivered?`<label style="display:inline-flex;gap:6px;align-items:center;font-weight:700;cursor:pointer"><input type="checkbox" name="ok" value="${y.no}"${y.rec[u]?" checked":""} style="width:18px;height:18px"> Validated</label>`:"",w=y.pro.length?K(y.pro.join(", ")):'<span style="color:#b91c1c">no professional email</span>';return`<tr style="border-top:1px solid #e5e7eb;vertical-align:top"><td style="padding:10px 8px"><b>#${y.no} ${K(y.name)}</b><div style="font-size:12px;margin-top:3px">${y.active?`<a href="${K(y.link)}" target="_blank" style="color:#FE1B04;font-weight:700">Open report</a> · <a href="${K(y.pdf)}" target="_blank" style="color:#FE1B04">PDF</a>`:""}</div></td>
        <td style="padding:10px 8px;font-size:12px">${w}${y.personal.length?`<div style="color:#b76b00">personal, not used: ${K(y.personal.join(", "))}</div>`:""}</td><td style="padding:10px 8px">${x}</td><td style="padding:10px 8px">${v}</td>${u?`<td style="padding:10px 8px">${S}</td>`:""}</tr>`}).join("");return`<table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr style="text-align:left;color:#6e6e73;font-size:12px"><th style="padding:6px 8px">Client</th><th style="padding:6px 8px">Sent to (professional)</th><th style="padding:6px 8px">Validation</th><th style="padding:6px 8px">Friday</th>${u?'<th style="padding:6px 8px">Your validation</th>':""}</tr></thead><tbody>${f}</tbody></table>`}function m(d,u){var y,v;const h=d.trim().toLowerCase();if(!h)return null;const f=x=>String(x||"").toLowerCase().split(/[,;\s]+/).includes(h);return h==="aina.rama@gershonconsulting.com"||f(((y=u.approverEmails)==null?void 0:y.aina)||"")?"aina":Ae.includes(h)||f(((v=u.approverEmails)==null?void 0:v.olivier)||"")?"olivier":null}e.get("/delivery/validate",async d=>{const u=await ve(d.env.COMPANIES_KV),h=m(String(d.get("authUser")||""),u);if(!h)return d.redirect("/delivery",302);const f=/^\d{4}-\d{2}$/.test(d.req.query("month")||"")?d.req.query("month"):mn(de());return d.redirect(await Jn(d.env,a(d),f,h),302)});function g(d,u,h,f,y=""){const v=wt(d),x=Date.now()>v.deadline.getTime(),S=ye(d).label,w=pn.find(k=>k.id===u).label;return`<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Validate client reports · ${K(S)}</title><link rel="icon" type="image/svg+xml" href="/static/clients-icon.svg"><link rel="stylesheet" href="/static/gershon.css?v=6"><link rel="stylesheet" href="${ls}"></head>
<body style="background:#f6f6f7"><div style="max-width:1100px;margin:0 auto;padding:24px 16px;font-family:system-ui,-apple-system,Segoe UI,sans-serif">
<div style="font-weight:900;color:#FE1B04;letter-spacing:.04em">GERSHON · CLIENT REPORTS</div>
<h1 style="margin:6px 0 4px">Hi ${K(w)} — validate the ${K(S)} client reports</h1>
<p style="color:#444;margin:0 0 14px">Each report you tick is sent to the client on <b>${K(v.sendLabel)}</b> from client@gershon.ai (report in the email + PDF). ${f.approvalMode==="both"?"Both Aina and Olivier must validate.":"One validation (Aina or Olivier) is enough."} Deadline: <b>${K(v.deadlineLabel)}</b> — anything not validated by then is not sent.</p>
${y?`<div style="background:#ecfdf3;border:1px solid #057642;color:#057642;border-radius:10px;padding:10px 14px;margin-bottom:14px;font-weight:700">${K(y)}</div>`:""}
${x?'<div style="background:#fef2f2;border:1px solid #b91c1c;color:#b91c1c;border-radius:10px;padding:10px 14px;margin-bottom:14px;font-weight:700">The deadline has passed — validations are locked for this month.</div>':""}
<form method="post"><div style="background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:8px;overflow:auto">${p(h,u,x)}</div>
${x?"":'<div style="margin-top:14px;display:flex;gap:10px;align-items:center"><button type="submit" style="background:#FE1B04;color:#fff;border:0;border-radius:999px;padding:12px 22px;font-weight:800;font-size:15px;cursor:pointer">Save my validation</button><span style="color:#6e6e73;font-size:13px">Unticking removes your validation.</span></div>'}</form>
</div></body></html>`}e.get("/approve/:month/:who/:sig",async d=>{const{month:u,who:h,sig:f}=d.req.param();if(!/^\d{4}-\d{2}$/.test(u)||!await Bs(d.env,u,h,f))return d.text("This validation link is not valid.",404);const y=await ve(d.env.COMPANIES_KV);return d.header("x-gc-v3","1"),d.html(g(u,h,await i(d,u,y),y,d.req.query("saved")?"Saved — thank you.":""))}),e.post("/approve/:month/:who/:sig",async d=>{const{month:u,who:h,sig:f}=d.req.param();if(!/^\d{4}-\d{2}$/.test(u)||!await Bs(d.env,u,h,f))return d.text("This validation link is not valid.",404);const y=wt(u);if(Date.now()>y.deadline.getTime())return d.redirect(d.req.path,303);const v=await d.req.parseBody({all:!0}),x=new Set([].concat(v.ok||[]).map(String)),S=new Date().toISOString();for(const w of he){if(await d.env.COMPANIES_KV.get(qn(u,w.no)))continue;const k=await Yn(d.env.COMPANIES_KV,u,w.no),T=x.has(String(w.no)),D=!!k[h];T!==D&&(T?k[h]=S:delete k[h],await d.env.COMPANIES_KV.put(nr(u,w.no),JSON.stringify(k),{expirationTtl:3600*24*400}))}return d.redirect(d.req.path+"?saved=1",303)}),e.get("/delivery",async d=>{const u=/^\d{4}-\d{2}$/.test(d.req.query("month")||"")?d.req.query("month"):mn(de()),h=await ve(d.env.COMPANIES_KV),f=wt(u),y=await i(d,u,h),v=m(String(d.get("authUser")||""),h),x=v?`<a class="btn primary" href="${K(await Jn(d.env,a(d),u,v))}"><i class="fas fa-circle-check"></i> Validate my reports (${pn.find(S=>S.id===v).label})</a>`:(await Promise.all(pn.map(async S=>`<a class="btn${S.id==="olivier"?" primary":""}" href="${K(await Jn(d.env,a(d),u,S.id))}"><i class="fas fa-circle-check"></i> Validate as ${S.label}</a>`))).join(" ");return n(d,Xt({title:"Client delivery",active:"delivery",h1:`Client delivery · ${K(ye(u).label)} reports`,right:x,body:`<div class="summary"><div class="summary-text">Sent on <b>${K(f.sendLabel)}</b> (first Friday) from client@gershon.ai to the client's professional email, report in the email + PDF. Validation by ${h.approvalMode==="both"?"<b>Aina and Olivier</b>":"<b>Aina or Olivier</b>"} required by <b>${K(f.deadlineLabel)}</b>; otherwise the report is not sent.</div><a class="btn" href="/settings"><i class="fas fa-sliders"></i> Recipients</a></div><div class="card" style="overflow:auto">${p(y,null,!0)}</div>`}))}),e.post("/api/v3/approval/request",async d=>{var w;const u=await ve(d.env.COMPANIES_KV),h=/^\d{4}-\d{2}$/.test(d.req.query("month")||"")?d.req.query("month"):mn(de()),f=wt(h);if(d.req.query("force")!=="1"&&de()!==f.thursday&&de()!==f.friday)return d.json({ok:!0,skipped:!0,reason:`not the Thursday/first Friday (${f.thursday} / ${f.friday})`});if(Date.now()>f.deadline.getTime())return d.json({ok:!0,skipped:!0,reason:"deadline passed"});const y=await i(d,h,u),v=y.filter(k=>k.active&&!k.validated&&!k.delivered),x=d.req.query("reminder")==="1";if(x&&!v.length)return d.json({ok:!0,skipped:!0,reason:"everything validated"});const S=[];for(const k of pn){const T=Je(((w=u.approverEmails)==null?void 0:w[k.id])||"");if(!T.length)continue;const D=await Jn(d.env,a(d),h,k.id),_=ye(h).label,$=`<div style="font-family:Arial,sans-serif;max-width:640px;color:#111"><div style="font-weight:900;color:#FE1B04">GERSHON · CLIENT REPORTS</div>
<h2 style="margin:8px 0">${x?"Reminder — ":""}${K(k.label)}, please validate the ${K(_)} client reports</h2>
<p>They go out to clients on <b>${K(f.sendLabel)}</b> (first Friday) from client@gershon.ai. Deadline: <b>${K(f.deadlineLabel)}</b>. ${u.approvalMode==="both"?"Both Aina and Olivier must validate.":"One validation (Aina or Olivier) is enough."} Anything not validated is <b>not sent</b>.</p>
<p style="margin:20px 0"><a href="${K(D)}" style="background:#FE1B04;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:800">Review &amp; validate</a></p>
<p style="font-size:13px;color:#444">${v.length} of ${y.filter(C=>C.active).length} reports still waiting for validation:</p><ul style="font-size:13px">${v.map(C=>`<li>#${C.no} ${K(C.name)}${C.pro.length?"":' — <span style="color:#b91c1c">no professional email</span>'}</li>`).join("")}</ul></div>`;S.push({who:k.id,to:T,...await po(d.env,T,`${x?"Reminder: ":""}Validate the ${_} client reports by ${f.deadlineLabel}`,$)})}return d.json({ok:!0,month:h,pending:v.map(k=>k.no),sent:S})}),e.post("/api/v3/monthly/deliver",async d=>{var _;const u=await ve(d.env.COMPANIES_KV),h=/^\d{4}-\d{2}$/.test(d.req.query("month")||"")?d.req.query("month"):mn(de()),f=wt(h),y=d.req.query("no")||"",v=ct(y);if(!v)return d.json({error:"pass ?no=<client>"},400);if(d.req.query("force")!=="1"&&de()!==f.friday)return d.json({ok:!0,skipped:!0,reason:`today is not the delivery Friday (${f.friday})`});if(de()<f.friday)return d.json({ok:!1,skipped:!0,reason:"never before the delivery Friday"});if(d.req.query("force")!=="1"&&Date.now()<f.sendAt.getTime())return d.json({ok:!0,skipped:!0,reason:`not before ${f.sendLabel}`});const x=await d.env.COMPANIES_KV.get(qn(h,v.no));if(x)return d.json({ok:!0,skipped:!0,already:x});const S=await Yn(d.env.COMPANIES_KV,h,v.no),w=async $=>(await d.env.COMPANIES_KV.put(`v3:delivery-block:${h}:${v.no}`,$,{expirationTtl:3600*24*400}),d.json({ok:!0,sent:!1,no:v.no,reason:$}));if(!Sa(S,u.approvalMode,f.deadline))return w(`not validated by ${u.approvalMode==="both"?"Aina and Olivier":"Aina or Olivier"} before ${f.deadlineLabel}`);const k=Rn(Pt(v,u)).pro;if(!k.length)return w("no professional client email in Settings");const T=await r(d,"client",h,String(v.no));if("error"in T)return d.json(T,400);if(!T.tiles.length)return w("no activity to report");const D=await Pa(d.env,T,k,Je(u.internalEmail),{replyTo:(_=u.approverEmails)==null?void 0:_.olivier});return D.ok&&await d.env.COMPANIES_KV.put(qn(h,v.no),`${new Date().toISOString()} ${D.id||""} → ${k.join(",")}`,{expirationTtl:3600*24*400}),d.json({...D,sent:D.ok,no:v.no,to:k,subject:T.subject},D.ok?200:500)}),e.post("/api/v3/monthly/deliver/summary",async d=>{var T,D;const u=await ve(d.env.COMPANIES_KV),h=/^\d{4}-\d{2}$/.test(d.req.query("month")||"")?d.req.query("month"):mn(de()),f=wt(h);if(d.req.query("force")!=="1"&&de()!==f.friday)return d.json({ok:!0,skipped:!0});if(d.req.query("force")!=="1"&&Date.now()<f.sendAt.getTime())return d.json({ok:!0,skipped:!0,reason:`not before ${f.sendLabel}`});const y=`v3:delivery-summary:${h}`;if(d.req.query("force")!=="1"&&await d.env.COMPANIES_KV.get(y))return d.json({ok:!0,skipped:!0,reason:"summary already sent"});await d.env.COMPANIES_KV.put(y,new Date().toISOString(),{expirationTtl:3600*24*400});const v=await i(d,h,u),x=v.filter(_=>_.delivered),S=v.filter(_=>_.active&&!_.delivered),w=`<div style="font-family:Arial,sans-serif;max-width:680px;color:#111"><div style="font-weight:900;color:#FE1B04">GERSHON · CLIENT REPORTS</div><h2 style="margin:8px 0">${K(ye(h).label)} client reports — ${x.length} sent, ${S.length} held back</h2>${p(v,null,!0)}</div>`,k=[...new Set([...Je(u.internalEmail),...Je(((T=u.approverEmails)==null?void 0:T.aina)||""),...Je(((D=u.approverEmails)==null?void 0:D.olivier)||"")])];return d.json(await po(d.env,k,`Client reports ${ye(h).label}: ${x.length} sent, ${S.length} held back`,w))})}const W=new Xa;let Va="",qa="";W.use("*",async(e,t)=>{Va=e.env.SOCIAL_PROMOTE_KEY||"",qa=e.env.LINALYSIS_REPORT_KEY||"",await t()});W.use("/api/*",Ki());W.use("*",async(e,t)=>{try{const n=await e.env.COMPANIES_KV.get("__streak_api_key__");n&&e.env.ENCRYPTION_KEY?ma=await Fr(n,e.env.ENCRYPTION_KEY):e.env.STREAK_API_KEY&&(ma=e.env.STREAK_API_KEY)}catch{e.env.STREAK_API_KEY&&(ma=e.env.STREAK_API_KEY)}await t()});W.use("*",async(e,t)=>{const n=new URL(e.req.url).pathname;if(_d(n))return t();const a=ms(e.req.header("Cookie"),$n),s=a?await ps(e.env,a):null;if(!s){if(n.startsWith("/api/"))return e.json({error:"Unauthorized"},401);const o=encodeURIComponent(n+(new URL(e.req.url).search||""));return e.redirect(`/login?next=${o}`,302)}e.set("authUser",s),await t()});const Nd={not_registered:"This LinkedIn account has no access yet. Ask Olivier to add you — he will send you an invite link.",cancelled:"LinkedIn sign-in was cancelled.",state:"The sign-in took too long or was opened in another tab. Please try again.",token:"LinkedIn refused the sign-in. Please try again.",userinfo:"LinkedIn did not return your profile. Please try again.",not_configured:"LinkedIn sign-in is being activated. Use your e-mail and password for now."};W.get("/login",e=>{const t=e.req.query("next")||"/",n=e.req.query("li_error"),a=e.req.query("error")==="1"?"Incorrect email or password.":n?(Nd[n]||"Sign-in failed. Please try again.")+(n==="not_registered"&&e.req.query("detail")?` (LinkedIn account: ${String(e.req.query("detail")).replace(/[<>&"]/g,"")})`:""):void 0,s=(e.req.query("invite")||"").replace(/[^a-zA-Z0-9-]/g,"").slice(0,64);return e.html(Fd(t,a,s,pa(e.env),e.req.query("sent")==="1",e.req.query("forgot")==="1"))});W.get("/favicon.ico",e=>e.redirect("/static/clients-icon.svg",301));W.post("/api/auth/login",async e=>{let t="",n="",a="/",s=!1;if((e.req.header("Content-Type")||"").includes("application/json")){s=!0;const h=await e.req.json().catch(()=>({}));t=String(h.email||""),n=String(h.password||""),a=String(h.next||"/")}else{const h=await e.req.parseBody();t=String(h.email||""),n=String(h.password||""),a=String(h.next||"/")}const r=Ud(e.env),l=r[0],i=await Dl(e.env),c=await jr(n);let m=r.includes(t.trim().toLowerCase())&&!!i&&_r(c,i),g=l;if(!m){const h=await Yc(e.env.COMPANIES_KV,t,n).catch(()=>null);h&&(m=!0,g=h)}if(!m)return s?e.json({error:"Invalid credentials"},401):e.redirect(`/login?error=1&next=${encodeURIComponent(a)}`,302);const d=await Ur(e.env,g);e.header("Set-Cookie",`${$n}=${d}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${cs}`);const u=a.startsWith("/")&&!a.startsWith("//")?a:"/";return s?e.json({ok:!0,redirect:u}):e.redirect(u,302)});W.all("/api/auth/logout",e=>(e.header("Set-Cookie",`${$n}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`),e.redirect("/login",302)));W.use("/static/*",Xi({root:"./public"}));Ld(W,{callStreakAPI:e=>se(e),socialFetch:e=>Jt(e),getCompany:(e,t)=>vt(e,t),classifyStage:e=>Ya(e),get linalysisFetch(){if(qa)return async e=>{const t=await fetch("https://linalysis.net/api/client-month",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({secret:qa,...e})});return t.ok?t.json():null}}});let ma="";const Pd="https://www.streak.com/api/v1",mo="https://social.gershoncrm.com";function Jt(e){const[t,n=""]=e.split("?"),a=t.endsWith("/api/clients")?"clients":t.endsWith("/api/analytics/summary")?"summary":t.endsWith("/api/followers")?"followers":t.endsWith("/api/promote/published")?"published":"";if(!a||!Va)return fetch(`${mo}${e}`);const s=new URLSearchParams(n);return s.delete("light"),s.set("resource",a),fetch(`${mo}/api/report/promote?${s.toString()}`,{headers:{Authorization:`Bearer ${Va}`}})}const Dd=["oattia@gmail.com","olivier@gershonconsulting.com","aina.andriamangason@gmail.com","winnielauren3@gmail.com","zakaria.omahdi@mabsilico.com"],Rd="admin@gershonconsulting",$n="gcrm_session",cs=3600*12,Od=["/login","/api/auth/","/static/","/favicon","/api/chat/","/r/","/approve/"],jd=["/","/api/reports/weekly/send","/api/reports/monthly/send","/api/v3/monthly/run","/api/v3/monthly/deliver","/api/v3/monthly/deliver/summary","/api/v3/approval/request","/api/v3/recipients/sync","/api/machine/leads"];function _d(e){return jd.includes(e)?!0:Od.some(t=>e.startsWith(t))}function Ud(e){const t=(e.AUTH_USER||Rd).trim().toLowerCase(),n=[t],a=t.lastIndexOf("@");if(a>0){const s=t.slice(0,a),o=t.slice(a+1);o.includes(".")?o.endsWith(".com")&&n.push(`${s}@${o.slice(0,-4)}`):n.push(`${s}@${o}.com`)}return n}async function jr(e){const t=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(e));return Array.from(new Uint8Array(t)).map(n=>n.toString(16).padStart(2,"0")).join("")}async function ds(e,t){const n=new TextEncoder,a=await crypto.subtle.importKey("raw",n.encode(e),{name:"HMAC",hash:"SHA-256"},!1,["sign"]),s=await crypto.subtle.sign("HMAC",a,n.encode(t));return Array.from(new Uint8Array(s)).map(o=>o.toString(16).padStart(2,"0")).join("")}function _r(e,t){if(e.length!==t.length)return!1;let n=0;for(let a=0;a<e.length;a++)n|=e.charCodeAt(a)^t.charCodeAt(a);return n===0}async function Ur(e,t){const a=`${Date.now()+cs*1e3}|${t}`,s=await ds(await ns(e),a);return`${btoa(a).replace(/=+$/,"")}.${s}`}async function ps(e,t){try{const[n,a]=t.split(".");if(!n||!a)return null;const s=atob(n),o=await ds(await ns(e),s);if(!_r(a,o))return null;const[r,l]=s.split("|");return!r||!(Number(r)>Date.now())?null:l||null}catch{return null}}function ms(e,t){if(!e)return null;for(const n of e.split(";")){const[a,...s]=n.trim().split("=");if(a===t)return s.join("=")}return null}nd(W,{createSessionToken:(e,t)=>Ur(e,t),sessionUser:async e=>{const t=ms(e.req.header("Cookie"),$n);return t?ps(e.env,t):null},sessionCookie:$n,sessionTtl:cs,sign:async(e,t)=>ds(await ns(e),t)},e=>Xt({title:"Users",active:"users",h1:'Users <span class="muted" style="font-size:13px;font-weight:500">who can sign in with LinkedIn</span>',body:e}));function Bd(){const e=(n,a,s,o)=>`
    <div class="bg-white rounded-2xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
      <div class="w-11 h-11 rounded-xl ${a} flex items-center justify-center mb-4">
        <i class="fas ${n} text-white"></i>
      </div>
      <h3 class="font-bold text-gray-900 mb-2">${s}</h3>
      <p class="text-sm text-gray-600 leading-relaxed">${o}</p>
    </div>`,t=(n,a,s)=>`
    <div class="relative">
      <div class="w-10 h-10 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center mb-4">${n}</div>
      <h3 class="font-bold text-gray-900 mb-2">${a}</h3>
      <p class="text-sm text-gray-600 leading-relaxed">${s}</p>
    </div>`;return`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, nofollow">
  <title>client.gershonCRM — Client Performance Dashboard</title>
  <meta name="description" content="One live view of every campaign Gershon Consulting runs for a client: social reach, LinkedIn network growth, and meetings booked.">
  <script src="https://cdn.tailwindcss.com"><\/script>
  <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
</head>
<body class="bg-white text-gray-900 antialiased">

  <!-- Nav -->
  <header class="sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-gray-100">
    <div class="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
      <div class="flex items-center gap-2.5">
        <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center">
          <i class="fas fa-chart-line text-white text-sm"></i>
        </div>
        <span class="font-bold tracking-tight">client.gershonCRM</span>
      </div>
      <nav class="flex items-center gap-6 text-sm">
        <a href="#how" class="hidden sm:block text-gray-600 hover:text-gray-900">How it works</a>
        <a href="#channels" class="hidden sm:block text-gray-600 hover:text-gray-900">Channels</a>
        <a href="/login" class="bg-gray-900 hover:bg-gray-800 text-white px-4 py-2 rounded-lg font-medium transition-colors">Sign in</a>
      </nav>
    </div>
  </header>

  <!-- Hero -->
  <section class="relative overflow-hidden">
    <div class="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-indigo-50"></div>
    <div class="relative max-w-6xl mx-auto px-6 pt-20 pb-24 text-center">
      <span class="inline-flex items-center gap-2 text-xs font-semibold text-blue-700 bg-blue-100 px-3 py-1.5 rounded-full mb-6">
        <i class="fas fa-lock text-[10px]"></i>Gershon Consulting — client reporting
      </span>
      <h1 class="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.1] max-w-3xl mx-auto">
        Every campaign you run for a client — on one page.
      </h1>
      <p class="mt-6 text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
        Social reach, LinkedIn network growth and meetings booked all live in different tools.
        This dashboard pulls the three together, per client, and answers the only question that
        matters on a review call: is it working?
      </p>
      <div class="mt-9 flex flex-col sm:flex-row gap-3 justify-center">
        <a href="/login" class="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold px-7 py-3.5 rounded-xl shadow-lg transition-all">
          Open your dashboard
        </a>
        <a href="#how" class="bg-white border border-gray-300 hover:border-gray-400 text-gray-700 font-semibold px-7 py-3.5 rounded-xl transition-colors">
          See what's inside →
        </a>
      </div>
      <p class="mt-5 text-xs text-gray-400">Private platform — access is by account only.</p>
    </div>
  </section>

  <!-- Channels -->
  <section id="channels" class="py-20 border-t border-gray-100">
    <div class="max-w-6xl mx-auto px-6">
      <h2 class="text-3xl font-extrabold tracking-tight text-center">Three channels, one scoreboard</h2>
      <p class="mt-4 text-gray-600 text-center max-w-2xl mx-auto">
        Each client campaign runs across three motions. The dashboard scores all three side by side,
        so a channel that has gone quiet is obvious at a glance.
      </p>
      <div class="mt-12 grid md:grid-cols-3 gap-6">
        ${e("fa-bullhorn","bg-orange-500","Promote","Posts published, impressions, reach and follower growth — the top of the funnel. Measured as posts per day against target.")}
        ${e("fa-users","bg-blue-500","Network","Connection requests sent and accepted, messages, InMails, page invites and profile visits. Measured as acceptance rate.")}
        ${e("fa-handshake","bg-green-500","Engage","Leads and meetings landing in the pipeline — the outcome the client actually pays for. Measured against the monthly meetings goal.")}
      </div>
    </div>
  </section>

  <!-- How it works -->
  <section id="how" class="py-20 bg-gray-50 border-y border-gray-100">
    <div class="max-w-6xl mx-auto px-6">
      <h2 class="text-3xl font-extrabold tracking-tight text-center">How it works</h2>
      <div class="mt-12 grid md:grid-cols-3 gap-10">
        ${t("1","Connect the sources","Each client is configured once with its pipeline and its reporting links. No manual data entry after that.")}
        ${t("2","Data refreshes itself","The platform reads each source directly and recomputes every metric on load — no stale spreadsheet, no copy-paste.")}
        ${t("3","Report and decide","Open one client for the full breakdown, or the overview for every client at once. Export or email the weekly and monthly reports.")}
      </div>
    </div>
  </section>

  <!-- Where the data comes from -->
  <section class="py-20">
    <div class="max-w-6xl mx-auto px-6">
      <h2 class="text-3xl font-extrabold tracking-tight text-center">Where the numbers come from</h2>
      <p class="mt-4 text-gray-600 text-center max-w-2xl mx-auto">Every figure traces back to a named source. Nothing is estimated.</p>
      <div class="mt-12 max-w-3xl mx-auto divide-y divide-gray-100 border border-gray-200 rounded-2xl overflow-hidden">
        <div class="flex items-center gap-4 p-5 bg-white">
          <div class="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center shrink-0"><i class="fas fa-bullhorn text-orange-500"></i></div>
          <div><p class="font-semibold">Promote</p><p class="text-sm text-gray-600">Collected from social.gershonCRM.com</p></div>
        </div>
        <div class="flex items-center gap-4 p-5 bg-white">
          <div class="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center shrink-0"><i class="fas fa-users text-blue-500"></i></div>
          <div><p class="font-semibold">Network</p><p class="text-sm text-gray-600">Campaign reports supplied each week, per client</p></div>
        </div>
        <div class="flex items-center gap-4 p-5 bg-white">
          <div class="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center shrink-0"><i class="fas fa-handshake text-green-500"></i></div>
          <div><p class="font-semibold">Engage</p><p class="text-sm text-gray-600">Read live from the Streak CRM pipeline</p></div>
        </div>
      </div>
    </div>
  </section>

  <!-- Also inside -->
  <section class="py-20 bg-gray-50 border-y border-gray-100">
    <div class="max-w-6xl mx-auto px-6">
      <h2 class="text-3xl font-extrabold tracking-tight text-center">Also inside</h2>
      <div class="mt-12 grid md:grid-cols-3 gap-6">
        ${e("fa-th-large","bg-indigo-500","Cross-client overview","Every client as a scored card — leads against goal, plus the three channel columns. Spot the account that needs attention before the client calls.")}
        ${e("fa-rocket","bg-purple-500","Onboarding tracker","Where each new client sits in setup, so nothing stalls silently between signature and first campaign.")}
        ${e("fa-envelope-open-text","bg-teal-500","Weekly & monthly reports","Generated from the same live data and sent by email — the client review writes itself.")}
      </div>
    </div>
  </section>

  <!-- Access -->
  <section class="py-20">
    <div class="max-w-3xl mx-auto px-6 text-center">
      <div class="w-14 h-14 rounded-2xl bg-gray-900 flex items-center justify-center mx-auto mb-6">
        <i class="fas fa-shield-halved text-white text-xl"></i>
      </div>
      <h2 class="text-3xl font-extrabold tracking-tight">Client data, kept in-house</h2>
      <p class="mt-4 text-gray-600 leading-relaxed">
        This platform holds live commercial data for every client on the books. It sits behind a
        sign-in, sessions expire, and it is excluded from search engines. Access is granted per person —
        there is no public sign-up.
      </p>
      <a href="/login" class="inline-block mt-8 bg-gray-900 hover:bg-gray-800 text-white font-semibold px-7 py-3.5 rounded-xl transition-colors">
        Sign in →
      </a>
    </div>
  </section>

  <!-- Footer -->
  <footer class="border-t border-gray-100 py-10">
    <div class="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-gray-500">
      <p>Client performance reporting for Gershon Consulting.</p>
      <div class="flex items-center gap-6">
        <a href="mailto:tools@gershonconsulting.com" class="hover:text-gray-900">tools@gershonconsulting.com</a>
        <a href="/login" class="hover:text-gray-900">Sign in</a>
      </div>
    </div>
    <p class="text-center text-xs text-gray-400 mt-6">Gershon Consulting — Internal Use Only</p>
  </footer>

</body>
</html>`}function Fd(e,t,n="",a=!0,s=!1,o=!1){const r="/api/auth/linkedin/login?next="+encodeURIComponent(e==="/"?"/dashboard":e)+(n?"&invite="+n:"");return`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, nofollow">
  <title>Sign in — client.gershonCRM</title>
  <link rel="icon" type="image/svg+xml" href="/static/clients-icon.svg">
  <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
  <link rel="stylesheet" href="/static/gershon.css?v=3">
  <style>
    .login-wrap{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:linear-gradient(135deg,#fff5f5,#fafafa 55%)}
    .login{width:100%;max-width:400px}
    .login .card{padding:28px}
    .login input{width:100%;border:1px solid var(--border);border-radius:8px;padding:11px 12px;font:inherit;background:#fff}
    .login input:focus{outline:none;border-color:var(--brand);box-shadow:0 0 0 3px rgba(254,27,4,.12)}
    .login label{display:block;font-size:12px;font-weight:700;margin:0 0 6px}
    .login .btn.primary{width:100%;justify-content:center;padding:12px;font-size:14px;margin-top:6px}
    .login .li-btn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;box-sizing:border-box;background:#0a66c2;color:#fff;font-weight:700;font-size:15px;padding:12px;border-radius:8px;text-decoration:none}
    .login .li-btn:hover{background:#004182}
    .login .li-btn.off{background:#9bb7d4;pointer-events:none}
    .login .or{display:flex;align-items:center;gap:10px;color:var(--text-muted);font-size:12px;margin:18px 0}
    .login .or:before,.login .or:after{content:"";flex:1;height:1px;background:var(--border)}
    .login .inv{background:#eef5fc;border:1px solid #c7dcf2;color:#0a4a8c;border-radius:8px;padding:10px 12px;font-size:13px;margin-bottom:14px}
    .login .err{background:var(--error-light);color:var(--error);border-radius:8px;padding:10px 12px;font-size:13px;margin-bottom:14px}
  </style>
</head>
<body>
  <div class="login-wrap"><div class="login">
    <div style="display:flex;align-items:center;gap:10px;justify-content:center;margin-bottom:22px">
      <img src="/static/clients-icon.svg" alt="" width="42" height="42">
      <div><div style="font-weight:800;font-size:21px;color:var(--brand);letter-spacing:-.02em;line-height:1">Gershon</div><div style="font-size:11px;font-weight:700;color:var(--text-muted);letter-spacing:.08em;text-transform:uppercase">Client results</div></div>
    </div>
    <div class="card">
      ${t?`<div class="err"><i class="fas fa-circle-exclamation"></i> ${t}</div>`:""}
      ${n?'<div class="inv"><b>You have been invited.</b> Sign in with LinkedIn once on this page to activate your access.</div>':""}
      <a class="li-btn${a?"":" off"}" href="${r}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect width="24" height="24" rx="4" fill="#fff"/><path fill="#0a66c2" d="M6.94 8.5H4.3V19h2.64zM5.62 4.5a1.53 1.53 0 1 0 0 3.06 1.53 1.53 0 0 0 0-3.06zM19.7 13.1c0-2.83-1.5-4.15-3.52-4.15a3.04 3.04 0 0 0-2.75 1.51V8.5h-2.53V19h2.64v-5.2c0-1.37.26-2.7 1.96-2.7 1.67 0 1.7 1.57 1.7 2.79V19h2.5z"/></svg>${a?"Sign in with LinkedIn":"LinkedIn sign-in — being activated"}</a>
      <div class="or">or with e-mail and password</div>
      <form method="POST" action="/api/auth/login">
        <input type="hidden" name="next" value="${e.replace(/"/g,"&quot;")}" />
        <div style="margin-bottom:14px"><label for="email">Email address</label>
          <input id="email" name="email" type="text" inputmode="email" autocapitalize="none" spellcheck="false" autocomplete="username" required autofocus /></div>
        <div style="margin-bottom:16px"><label for="password">Password</label>
          <input id="password" name="password" type="password" autocomplete="current-password" required /></div>
        <button type="submit" class="btn primary">Sign in</button>
      </form>
      ${s?'<div class="inv" style="margin:16px 0 0"><b>Check your inbox.</b> If this e-mail has access, a link to choose your password is on its way.</div>':""}
      <details style="margin-top:16px;font-size:13px"${o?" open":""}><summary style="cursor:pointer;color:var(--brand);font-weight:700">First time, or forgot your password?</summary>
        <form method="POST" action="/api/auth/password-link" style="margin-top:12px">
          <label for="pwEmail">Your work e-mail</label>
          <input id="pwEmail" name="email" type="email" autocomplete="email" required placeholder="name@gershonconsulting.com" />
          <button type="submit" class="btn" style="width:100%;justify-content:center;margin-top:10px">E-mail me a link to set my password</button>
        </form>
      </details>
    </div>
    <p style="text-align:center;font-size:12px;color:var(--text-muted);margin-top:16px">Gershon Consulting — internal use only</p>
  </div></div>
</body>
</html>`}async function Br(e){const t=new TextEncoder,n=await crypto.subtle.digest("SHA-256",t.encode(e));return crypto.subtle.importKey("raw",n,{name:"AES-GCM"},!1,["encrypt","decrypt"])}async function Kd(e,t){const n=new TextEncoder,a=await Br(t),s=crypto.getRandomValues(new Uint8Array(12)),o=await crypto.subtle.encrypt({name:"AES-GCM",iv:s},a,n.encode(e)),r=new Uint8Array(s.length+new Uint8Array(o).length);r.set(s),r.set(new Uint8Array(o),s.length);let l="";for(let i=0;i<r.length;i++)l+=String.fromCharCode(r[i]);return btoa(l)}async function Fr(e,t){const n=atob(e),a=new Uint8Array(n.length);for(let i=0;i<n.length;i++)a[i]=n.charCodeAt(i);const s=a.slice(0,12),o=a.slice(12),r=await Br(t),l=await crypto.subtle.decrypt({name:"AES-GCM",iv:s},r,o);return new TextDecoder().decode(l)}async function Gd(e,t){try{const n=await fetch("https://oauth2.googleapis.com/tokeninfo?id_token="+encodeURIComponent(e));if(!n.ok)return null;const a=await n.json();return a.aud!==t||!a.email||a.email_verified!=="true"?null:{email:a.email,name:a.name||a.email}}catch{return null}}const jn={mabsilico:{name:"MabSilico",pipelineKey:"agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgOqI26zZCAw",url:"https://www.streak.com/a/pipelines/agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgOqI26zZCAw",networkSheetGid:"910674612",sources:{promote:"",network:"https://docs.google.com/spreadsheets/d/1NzUlKfHTW6v7i-S59GjtBFlzQwTX2AaeK4gQ4fVSAsw/edit?gid=910674612#gid=910674612",engage:"https://www.streak.com/a/pipelines/agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgOqI26zZCAw"}},"finance-montreal":{name:"Finance Montreal (Steve)",pipelineKey:"agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgI7YkpykCQw",url:"https://www.streak.com/a/pipelines/agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgI7YkpykCQw"},"apm-music":{name:"APM Music",pipelineKey:"agxzfm1haWxmb29nYWVyRAsSDE9yZ2FuaXphdGlvbiIdYWluYS5hbmRyaWFtYW5nYXNvbkBnbWFpbC5jb20MCxIIV29ya2Zsb3cYgIClnNb8gwsM",url:"https://www.streak.com/a/pipelines/agxzfm1haWxmb29nYWVyRAsSDE9yZ2FuaXphdGlvbiIdYWluYS5hbmRyaWFtYW5nYXNvbkBnbWFpbC5jb20MCxIIV29ya2Zsb3cYgIClnNb8gwsM"},ducrocq:{name:"Ducrocq",pipelineKey:"agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgNaSl4OGCww",url:"https://www.streak.com/a/pipelines/agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgNaSl4OGCww"},milvue:{name:"Milvue",pipelineKey:"agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgMX-7baZCgw",url:"https://www.streak.com/a/pipelines/agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgMX-7baZCgw"},seekyo:{name:"Seekyo Therapeutics",pipelineKey:"agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgLnYo_uUCww",url:"https://www.streak.com/a/pipelines/agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgLnYo_uUCww"},altavia:{name:"Altavia (Anne)",pipelineKey:"agxzfm1haWxmb29nYWVyRAsSDE9yZ2FuaXphdGlvbiIdYWluYS5hbmRyaWFtYW5nYXNvbkBnbWFpbC5jb20MCxIIV29ya2Zsb3cYgICFz_elmwgM",url:"https://www.streak.com/a/pipelines/agxzfm1haWxmb29nYWVyRAsSDE9yZ2FuaXphdGlvbiIdYWluYS5hbmRyaWFtYW5nYXNvbkBnbWFpbC5jb20MCxIIV29ya2Zsb3cYgICFz_elmwgM"},valos:{name:"Valos",pipelineKey:"agxzfm1haWxmb29nYWVyRAsSDE9yZ2FuaXphdGlvbiIdYWluYS5hbmRyaWFtYW5nYXNvbkBnbWFpbC5jb20MCxIIV29ya2Zsb3cYgICF5ei7lgkM",url:"https://www.streak.com/a/pipelines/agxzfm1haWxmb29nYWVyRAsSDE9yZ2FuaXphdGlvbiIdYWluYS5hbmRyaWFtYW5nYXNvbkBnbWFpbC5jb20MCxIIV29ya2Zsb3cYgICF5ei7lgkM"},"dab-embedded":{name:"DAB-Embedded",pipelineKey:"agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgKWyqIboCww",url:"https://www.streak.com/a/pipelines/agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgKWyqIboCww"},"finance-montreal-noza":{name:"Finance Montreal (Noza)",pipelineKey:"agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgKWVvvDkCgw",url:"https://www.streak.com/a/pipelines/agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgKWVvvDkCgw"},"altavia-alexandre":{name:"Altavia (Alexandre)",pipelineKey:"",url:""}},Fe=jn.mabsilico.pipelineKey,us="Fit",gs="Interest",uo="1NzUlKfHTW6v7i-S59GjtBFlzQwTX2AaeK4gQ4fVSAsw";async function se(e){const t=btoa(`${ma}:`),n=await fetch(`${Pd}${e}`,{headers:{Authorization:`Basic ${t}`,"Content-Type":"application/json"}});if(!n.ok)throw new Error(`Streak API error: ${n.statusText}`);return n.json()}async function Kr(e,t){const n=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${e}`,"Content-Type":"application/json"},body:JSON.stringify({from:t.from,to:t.to,subject:t.subject,html:t.html})});if(!n.ok){const a=await n.text();throw new Error(`Resend API error: ${a}`)}return n.json()}async function In(e){const t=await jt(e),n=[];for(const a of t){if(a.archived||!a.pipelineKey)continue;const s=a.services||{promote:!0,network:!0,engage:!0};try{const[o,r]=await Promise.all([se(`/pipelines/${a.pipelineKey}`),se(`/pipelines/${a.pipelineKey}/boxes`)]),l=Array.isArray(r)?r:[],i=Date.now(),c=i-10080*60*1e3,p=i-720*60*60*1e3,m=l.filter(N=>(N.creationTimestamp||0)>c).length,g=l.filter(N=>(N.creationTimestamp||0)>p).length,d=o.stageOrder||[],u=Array.isArray(d)?d.map(N=>{var G,B;return{key:N,name:((B=(G=o.stages)==null?void 0:G[N])==null?void 0:B.name)||"Unknown"}}):[],h=Array.isArray(o.fields)?o.fields:[],f=h.find(N=>N&&N.name===us),y=h.find(N=>N&&N.name===gs),v={},x={contacted:0,connected:0,meeting:0,proposal:0,won:0,recycled:0},S={},w={},k=(N,G)=>{var H;if(!N||!G.fields||!G.fields[N.key])return null;const B=(H=N.dropdownSettings)==null?void 0:H.items,J=Array.isArray(B)?B.find(me=>me&&me.key===G.fields[N.key]):null;return J?J.name:null};l.forEach(N=>{const G=u.find(me=>me.key===N.stageKey),B=G?G.name:"Unknown";v[B]=(v[B]||0)+1,x[Ya(B)]=(x[Ya(B)]||0)+1;const J=k(f,N)||"Not Set";S[J]=(S[J]||0)+1;const H=k(y,N)||"Not Set";w[H]=(w[H]||0)+1});const T=l.length-(x.recycled||0),D=(x.meeting||0)+(x.proposal||0)+(x.won||0),_=l.length-(x.recycled||0),$=_>0?Math.round(D/_*1e3)/10:0,C=S.High||0,O=w.High||0,F=l.map(N=>N.creationTimestamp).filter(N=>N),E=F.length?Math.min(...F):i,I=Math.max(1,Math.round((i-E)/(30.44*24*60*60*1e3))),P=l.filter(N=>(N.freshness||0)>.5).length,R=l.filter(N=>(N.freshness||0)>=.2&&(N.freshness||0)<=.5).length,j=l.filter(N=>(N.freshness||0)<.2).length;let b=null;if(s.network!==!1&&a.straightInReportId){const N=await hs(a.straightInReportId).catch(()=>null);N&&N.configured&&(b={configured:!0,invitations:N.connectionsSent||0,accepted:N.accepted||0,acceptanceRate:Math.round((N.acceptanceRate||0)*10)/10,messages:N.messages||0,opportunities:N.opportunityCount||0,followUps:N.followUps||0,profileVisits:N.profileVisits||0,prevInvitations:N.prevConnectionsSent||0,prevAccepted:N.prevAccepted||0,prevAcceptanceRate:Math.round((N.prevAcceptanceRate||0)*10)/10,periodLabel:N.periodLabel||""})}let A=null;s.promote!==!1&&(A=await Qd(a).catch(()=>null)),n.push({key:a.key,name:a.name,services:s,totalLeads:l.length,activeLeads:T,newThisWeek:m,newThisMonth:g,avgLeadsPerMonth:Math.round(l.length/I*10)/10,campaignMonths:I,stageDistribution:v,funnel:x,convToMeeting:$,meetingsPlus:D,highFit:C,highInterest:O,fitDistribution:S,interestDistribution:w,freshness:{high:P,medium:R,low:j},pipelineUrl:a.url||`https://www.streak.com/a/pipelines/${a.pipelineKey}`,network:b,promote:A})}catch(o){n.push({key:a.key,name:a.name,services:s,error:o.message,totalLeads:0,activeLeads:0,newThisWeek:0,newThisMonth:0,avgLeadsPerMonth:0,campaignMonths:0,stageDistribution:{},funnel:{contacted:0,connected:0,meeting:0,proposal:0,won:0,recycled:0},convToMeeting:0,meetingsPlus:0,highFit:0,highInterest:0,fitDistribution:{},interestDistribution:{},freshness:{high:0,medium:0,low:0},pipelineUrl:"",network:null,promote:null})}}return n}const pe=e=>e==null?"0":Number(e).toLocaleString("en-US"),Gr=e=>e>=100?"#16a34a":e>=60?"#ca8a04":"#dc2626",go=(e,t)=>{const n=(e||0)-(t||0);if(!t&&!e)return"";const a=n>=0;return`<span style="font-size:11px;color:${a?"#16a34a":"#dc2626"};font-weight:600;">${a?"▲":"▼"} ${pe(Math.abs(n))}</span>`};function Hd(e){const t=Da.reduce((o,r)=>o+(e[r]||0),0)||1,n={contacted:"#93c5fd",connected:"#60a5fa",meeting:"#6366f1",proposal:"#8b5cf6",won:"#22c55e",recycled:"#e2e8f0"},a=Da.filter(o=>(e[o]||0)>0).map(o=>`<td style="width:${Math.max(2,Math.round((e[o]||0)/t*100))}%;background:${n[o]};height:22px;text-align:center;font-size:10px;color:${o==="recycled"?"#64748b":"#fff"};font-weight:700;" title="${fo[o]}">${e[o]}</td>`).join(""),s=Da.filter(o=>(e[o]||0)>0).map(o=>`<span style="font-size:10px;color:#64748b;margin-right:10px;"><span style="display:inline-block;width:8px;height:8px;background:${n[o]};border-radius:2px;margin-right:3px;"></span>${fo[o]}</span>`).join("");return`<table style="width:100%;border-collapse:collapse;border-radius:5px;overflow:hidden;"><tr>${a}</tr></table><div style="margin-top:6px;">${s}</div>`}function Ue(e,t,n,a){return`<div style="flex:1;min-width:78px;padding:8px 6px;">
    <div style="font-size:19px;font-weight:800;color:${a||"#1e293b"};line-height:1.1;">${t}</div>
    <div style="font-size:10px;color:#64748b;text-transform:uppercase;letter-spacing:.4px;margin-top:2px;">${e}</div>
    ${n?`<div style="font-size:10px;color:#94a3b8;margin-top:1px;">${n}</div>`:""}
  </div>`}function _n(e,t,n,a){return`<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 12px;background:${a?"#f1f5f9":"#f8fafc"};border-bottom:1px solid #e2e8f0;">
    <div style="font-size:13px;font-weight:700;color:#334155;">${e} ${t}</div>
    <div style="font-size:9px;color:#94a3b8;text-transform:uppercase;letter-spacing:.5px;">${n}</div>
  </div>`}function Wd(e,t){if(!e||!e.configured)return _n("📣","Promote","social",!1)+'<div style="padding:14px 12px;font-size:12px;color:#94a3b8;">No social account tracked for this client.</div>';const n=t==="week"?e.postsThisWeek:e.posts30,a=t==="week"?e.engagement7:e.engagement30,s=t==="week"?"last 7d":"last 30d",o=t==="week"?e.followersGrowth7:e.followersGrowth30,r=e.platformNames.map(i=>i.charAt(0)+i.slice(1).toLowerCase()).join(" + "),l=e.topPosts&&e.topPosts[0]?e.topPosts[0]:null;return _n("📣","Promote","social",!0)+`<div style="display:flex;flex-wrap:wrap;padding:6px 6px;">
      ${Ue("Posts",pe(n),s,"#0ea5e9")}
      ${Ue("Engagement",pe(a),"likes+comments+shares","#0ea5e9")}
      ${Ue("Followers",pe(e.followersTotal),`${o>=0?"+":""}${pe(o)} ${s}`,"#0ea5e9")}
      ${Ue("Posts/wk",String(e.avgPostsPerWeek),"avg","#0ea5e9")}
    </div>
    ${r?`<div style="padding:0 12px 6px;font-size:10px;color:#94a3b8;">${r}</div>`:""}
    ${l?`<div style="margin:0 12px 10px;padding:8px 10px;background:#f0f9ff;border-radius:6px;">
        <div style="font-size:9px;color:#0369a1;text-transform:uppercase;letter-spacing:.5px;font-weight:700;">Top post · ${pe(l.engagement)} eng</div>
        <div style="font-size:11px;color:#334155;margin-top:3px;">${(l.snippet||"").replace(/</g,"&lt;").slice(0,120)}${(l.snippet||"").length>120?"…":""}</div>
      </div>`:""}`}function zd(e,t){if(!e||!e.configured)return _n("🤝","Network","Straight-in",!1)+'<div style="padding:14px 12px;font-size:12px;color:#94a3b8;">No Straight-in campaign report connected.</div>';const n=20,a=Math.round(e.acceptanceRate/n*100);return _n("🤝","Network","Straight-in",!0)+`<div style="display:flex;flex-wrap:wrap;padding:6px 6px;">
      ${Ue("Invitations",pe(e.invitations),go(e.invitations,e.prevInvitations)||"sent","#6366f1")}
      ${Ue("Accepted",pe(e.accepted),go(e.accepted,e.prevAccepted)||"","#6366f1")}
      ${Ue("Accept rate",`${e.acceptanceRate}%`,`vs ${n}% goal`,Gr(a))}
      ${Ue("Messages",pe(e.messages),"","#6366f1")}
    </div>
    <div style="display:flex;flex-wrap:wrap;padding:0 6px 6px;">
      ${Ue("Opportunities",pe(e.opportunities),"","#8b5cf6")}
      ${Ue("Follow-ups",pe(e.followUps),"","#94a3b8")}
      ${Ue("Profile visits",pe(e.profileVisits),"","#94a3b8")}
      ${e.periodLabel?`<div style="flex:1;min-width:120px;padding:8px 6px;"><div style="font-size:10px;color:#94a3b8;">Period</div><div style="font-size:11px;color:#64748b;font-weight:600;">${e.periodLabel}</div></div>`:'<div style="flex:1;min-width:78px;"></div>'}
    </div>`}function Vd(e,t){const n=t==="week"?e.newThisWeek:e.newThisMonth,a=t==="week"?2.5:10,s=Math.round(n/a*100),o=t==="week"?"this week":"this month";return _n("💬","Engage","Streak CRM",!0)+`<div style="display:flex;flex-wrap:wrap;padding:6px 6px;">
      ${Ue("New leads",pe(n),`${o} · ${s}% of ${a}`,Gr(s))}
      ${Ue("Active",pe(e.activeLeads),`${pe(e.totalLeads)} total`,"#334155")}
      ${Ue("→ Meeting",`${e.convToMeeting}%`,`${pe(e.meetingsPlus)} in play`,"#22c55e")}
      ${Ue("High fit/int",`${pe(e.highFit)}/${pe(e.highInterest)}`,"","#7c3aed")}
    </div>
    <div style="padding:4px 12px 12px;">
      <div style="font-size:9px;color:#94a3b8;text-transform:uppercase;letter-spacing:.5px;margin-bottom:5px;">Pipeline funnel</div>
      ${Hd(e.funnel)}
    </div>`}function qd(e,t){if(e.error)return`<div style="background:#fff;border:1px solid #fecaca;border-radius:10px;padding:16px;margin-bottom:16px;">
      <div style="font-weight:700;color:#334155;font-size:15px;">${e.name}</div>
      <div style="color:#dc2626;font-size:12px;margin-top:4px;">⚠️ ${e.error}</div>
    </div>`;const n=e.services||{},a=(r,l)=>`<span style="display:inline-block;padding:2px 8px;border-radius:10px;font-size:9px;font-weight:700;letter-spacing:.3px;margin-left:5px;background:${r?"#eef2ff":"#f1f5f9"};color:${r?"#4f46e5":"#cbd5e1"};">${l}</span>`,s=r=>`<td valign="top" style="width:33.33%;background:#fff;border:1px solid #e2e8f0;border-radius:8px;">${r}</td>`,o='<td style="width:10px;"></td>';return`<div style="margin-bottom:18px;">
    <div style="display:flex;align-items:center;justify-content:space-between;padding:0 2px 8px;">
      <div>
        <span style="font-size:16px;font-weight:800;color:#1e293b;">${e.name}</span>
        ${a(n.promote!==!1,"Promote")}${a(n.network!==!1,"Network")}${a(n.engage!==!1,"Engage")}
      </div>
      <div style="font-size:11px;color:#94a3b8;">${e.campaignMonths}mo · ${pe(e.totalLeads)} leads · ${e.avgLeadsPerMonth}/mo avg</div>
    </div>
    <table style="width:100%;border-collapse:separate;border-spacing:0;"><tr>
      ${s(Wd(e.promote,t))}
      ${o}
      ${s(zd(e.network))}
      ${o}
      ${s(Vd(e,t))}
    </tr></table>
  </div>`}function fs(e,t){var S;const n=t.period,a=t.only?e.filter(w=>w.key===t.only):e,s=a.filter(w=>!w.error),o=s.reduce((w,k)=>w+(n==="week"?k.newThisWeek:k.newThisMonth),0),r=s.reduce((w,k)=>{var T;return w+(((T=k.network)==null?void 0:T.invitations)||0)},0),l=s.reduce((w,k)=>{var T;return w+(((T=k.network)==null?void 0:T.accepted)||0)},0),i=r>0?Math.round(l/r*1e3)/10:0,c=s.reduce((w,k)=>w+(k.promote?n==="week"?k.promote.postsThisWeek:k.promote.posts30:0),0),p=s.reduce((w,k)=>w+(k.promote?n==="week"?k.promote.engagement7:k.promote.engagement30:0),0),m=s.reduce((w,k)=>{var T;return w+(((T=k.network)==null?void 0:T.opportunities)||0)},0),g=s.reduce((w,k)=>w+(k.meetingsPlus||0),0),d=s.length*(n==="week"?2.5:10),u=d>0?Math.round(o/d*100):0,h=u>=100?"🟢":u>=60?"🟡":"🔴",f=[...a].sort((w,k)=>(k.totalLeads||0)-(w.totalLeads||0)),y=s.map(w=>({d:w,pct:Math.round((n==="week"?w.newThisWeek:w.newThisMonth)/(n==="week"?2.5:10)*100)})).filter(w=>w.pct<60).sort((w,k)=>w.pct-k.pct).slice(0,8),v=t.title||(t.only?`${((S=a[0])==null?void 0:S.name)||"Client"} — Full Report`:"Client Performance Report"),x=(w,k,T,D,_)=>`<td valign="top" style="width:33.33%;padding:14px 12px;background:#fff;border:1px solid #e2e8f0;border-radius:10px;">
      <div style="font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:.6px;">${w} ${k}</div>
      <div style="font-size:26px;font-weight:800;color:${_};margin-top:4px;line-height:1;">${T}</div>
      <div style="font-size:11px;color:#64748b;margin-top:4px;">${D}</div>
    </td>`;return`<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${v}</title></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1e293b;">
<div style="max-width:960px;margin:0 auto;padding:20px 16px 40px;">

  <div style="background:linear-gradient(135deg,#4f46e5,#7c3aed);border-radius:14px;padding:26px 28px;color:#fff;">
    <div style="font-size:12px;color:rgba(255,255,255,.75);letter-spacing:2px;text-transform:uppercase;">Gershon.AI · Promote · Network · Engage</div>
    <h1 style="margin:6px 0 2px;font-size:24px;font-weight:800;">${v}</h1>
    <div style="font-size:13px;color:rgba(255,255,255,.85);">${t.label} · ${h} ${u}% of lead target</div>
  </div>

  ${t.only?"":`<table style="width:100%;border-collapse:separate;border-spacing:10px 14px;margin:2px 0 6px;"><tr>
    ${x("📣","Promote",pe(c),`${pe(p)} engagements`,"#0ea5e9")}
    ${x("🤝","Network",pe(r),`${pe(l)} accepted · ${i}% · ${pe(m)} opps`,"#6366f1")}
    ${x("💬","Engage",pe(o),`new leads · ${pe(g)} in meeting+`,"#22c55e")}
  </tr></table>
  <div style="font-size:11px;color:#94a3b8;padding:0 4px 14px;">${s.length} active clients${n==="week"?" · last 7 days":" · last 30 days"}</div>`}

  ${f.map(w=>qd(w,n)).join("")}

  ${!t.only&&y.length?`<div style="background:#fff;border:1px solid #fecaca;border-radius:10px;padding:16px 18px;margin-top:6px;">
    <div style="font-size:14px;font-weight:800;color:#b91c1c;margin-bottom:8px;">🔴 Needs attention (${n==="week"?"weekly":"monthly"} lead target)</div>
    ${y.map(w=>`<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid #fef2f2;font-size:12px;">
      <span style="color:#334155;font-weight:600;">${w.d.name}</span>
      <span style="color:#dc2626;">${w.pct}% · ${pe(n==="week"?w.d.newThisWeek:w.d.newThisMonth)} new lead${(n==="week"?w.d.newThisWeek:w.d.newThisMonth)===1?"":"s"}</span>
    </div>`).join("")}
  </div>`:""}

  <div style="text-align:center;padding:24px 0 0;font-size:11px;color:#94a3b8;">
    <p style="margin:0;">Client by <strong>Gershon.AI</strong> · Promote (social.gershoncrm.com) · Network (Straight-in) · Engage (Streak)</p>
    <p style="margin:4px 0 0;">Generated ${new Date().toLocaleString("en-US",{dateStyle:"medium",timeStyle:"short"})}</p>
  </div>

</div></body></html>`}function Hr(e,t){return fs(e,{label:t,period:"week",title:"Weekly Performance Report"})}function Wr(e,t){return fs(e,{label:t,period:"month",title:"Monthly Performance Report"})}function zr(e){if(e.includes("docs.google.com")){const t=e.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/),n=e.match(/[?&#]gid=(\d+)/),a=t?t[1]:uo,s=n?n[1]:"0";return{sheetId:a,gid:s}}return{sheetId:uo,gid:e}}async function Vr(e){try{const{sheetId:t,gid:n}=zr(e),a=`https://docs.google.com/spreadsheets/d/${t}/export?format=csv&gid=${n}`,s=await fetch(a);if(!s.ok)throw new Error(`Google Sheets error: ${s.statusText}`);const r=(await s.text()).split(`
`).filter(S=>S.trim()),l=[];if(r.length<2)return{totalInvitations:0,totalAccepted:0,avgAcceptanceRate:0,thisWeek:{invitations:0,acceptance:0},lastWeek:{invitations:0,acceptance:0},recentWeeks:[],allData:[]};const i=r[0].split(",").map(S=>S.trim().toLowerCase()),c=i[0]==="w"||i[0]==="week",p=c?0:-1;for(let S=1;S<r.length;S++){const k=r[S].split(","),T=3+p,D=4+p,_=7+p,$=8+p,C=1+p,O=2+p;if(k.length>=(c?9:8)&&k[T]&&k[T].trim()){const F=parseInt(k[T])||0,E=parseInt(k[D])||0,I=k[_]?k[_].replace("%","").trim():"0",P=parseFloat(I)||0;l.push({week:c?k[0]:String(S),from:k[C],to:k[O],invitations:F,messages:E,acceptance:P,opportunities:$<k.length&&parseInt(k[$])||0})}}const m=l.reduce((S,w)=>S+w.invitations,0),g=l.reduce((S,w)=>{const k=Math.min(w.acceptance,100);return S+Math.round(w.invitations*k/100)},0),d=l.map(S=>Math.min(S.acceptance,100)),u=d.length>0?d.reduce((S,w)=>S+w,0)/d.length:0,h=20,f=u>0?u/h*100:0,y=l.slice(-4),v=l[l.length-1]||{invitations:0,acceptance:0},x=l[l.length-2]||{invitations:0,acceptance:0};return{totalInvitations:m,totalAccepted:g,avgAcceptanceRate:Math.round(u*10)/10,networkObjective:h,objectiveAchievement:Math.round(f*10)/10,thisWeek:{invitations:v.invitations,acceptance:Math.min(v.acceptance,100)},lastWeek:{invitations:x.invitations,acceptance:Math.min(x.acceptance,100)},recentWeeks:y.map(S=>({...S,acceptance:Math.min(S.acceptance,100)})),allData:l}}catch(t){return console.error("Error fetching network data:",t),{totalInvitations:0,totalAccepted:0,avgAcceptanceRate:0,thisWeek:{invitations:0,acceptance:0},lastWeek:{invitations:0,acceptance:0},recentWeeks:[],allData:[]}}}async function hs(e){var t,n,a,s,o,r,l,i;try{const c=`https://prospecthub.straight-in.com/api/retain/public/campaign-reports/${e}`,p=await fetch(c);if(!p.ok)throw new Error(`Straight-in API error: ${p.statusText}`);const m=await p.json(),g=((t=m==null?void 0:m.snapshot)==null?void 0:t.totals)||{},d=((n=m==null?void 0:m.snapshot)==null?void 0:n.previousTotals)||{},u=((a=m==null?void 0:m.snapshot)==null?void 0:a.deltas)||{},h=((s=m==null?void 0:m.snapshot)==null?void 0:s.funnel)||{},f=((o=m==null?void 0:m.snapshot)==null?void 0:o.opportunities)||[];return{connectionsSent:g.connectionsSent||0,accepted:g.accepted||0,acceptanceRate:g.acceptanceRate||0,messages:g.messages||0,opportunityCount:g.opportunityCount||0,followUps:g.followUps||0,openProfileInmails:g.openProfileInmails||0,pageInvites:g.pageInvites||0,profileVisits:g.openProfileVisits||0,prevConnectionsSent:d.connectionsSent||0,prevAccepted:d.accepted||0,prevMessages:d.messages||0,prevOpportunityCount:d.opportunityCount||0,prevAcceptanceRate:d.acceptanceRate||0,periodStart:(m==null?void 0:m.periodStart)||((r=m==null?void 0:m.snapshot)==null?void 0:r.periodStart)||"",periodEnd:(m==null?void 0:m.periodEnd)||((l=m==null?void 0:m.snapshot)==null?void 0:l.periodEnd)||"",periodLabel:((i=m==null?void 0:m.snapshot)==null?void 0:i.periodLabel)||"",deltas:u,funnel:h,opportunities:f,configured:!0}}catch(c){return console.error("Error fetching Straight-in data:",c),null}}function Yd(e){if(!e)return null;const t=20,n=Number(e.acceptanceRate)||0,a=Number(e.prevAcceptanceRate)||0,s=i=>{if(!i)return"";const c=new Date(i);return isNaN(c.getTime())?"":c.toLocaleDateString("en-US",{month:"short",day:"numeric"})},o=s(e.periodStart),r=s(e.periodEnd),l=e.periodLabel||(o?r?o+" – "+r:o:"Current");return{source:"straightin",totalInvitations:e.connectionsSent||0,totalAccepted:e.accepted||0,avgAcceptanceRate:n,networkObjective:t,objectiveAchievement:Math.round(n/t*1e3)/10,totalMessages:e.messages||0,totalFollowUps:e.followUps||0,totalOpportunities:e.opportunityCount||0,thisWeek:{invitations:e.connectionsSent||0,acceptance:n},lastWeek:{invitations:e.prevConnectionsSent||0,acceptance:a},thisWeekLabel:"Current Report",lastWeekLabel:"Previous Report",recentWeeks:[{week:"1",from:"Previous",to:"report",invitations:e.prevConnectionsSent||0,messages:e.prevMessages||0,acceptance:a,opportunities:e.prevOpportunityCount||0},{week:"2",from:o||"Current",to:r||"report",invitations:e.connectionsSent||0,messages:e.messages||0,acceptance:n,opportunities:e.opportunityCount||0}],periodLabel:l,allData:[1,2]}}W.get("/api/pipeline",async e=>{try{const t=await se(`/pipelines/${Fe}`);return e.json(t)}catch(t){return e.json({error:t.message},500)}});W.get("/api/boxes",async e=>{try{const t=await se(`/pipelines/${Fe}/boxes`);return e.json(t)}catch(t){return e.json({error:t.message},500)}});W.get("/api/boxes/:boxKey",async e=>{try{const t=e.req.param("boxKey"),n=await se(`/boxes/${t}`);return e.json(n)}catch(t){return e.json({error:t.message},500)}});W.get("/api/sheets/stage/:stageName/count",async e=>{try{const t=e.req.param("stageName"),[n,a]=await Promise.all([se(`/pipelines/${Fe}`),se(`/pipelines/${Fe}/boxes`)]),s=n.stageOrder||[],o=Array.isArray(s)?s.map(l=>{var i,c;return{key:l,name:((c=(i=n.stages)==null?void 0:i[l])==null?void 0:c.name)||"Unknown"}}):[],r=Array.isArray(a)?a.filter(l=>{const i=o.find(c=>c&&c.key===l.stageKey);return i&&i.name.toLowerCase()===t.toLowerCase()}).length:0;return e.text(r.toString())}catch{return e.text("ERROR")}});W.get("/api/sheets/priority/:priorityName/count",async e=>{try{const t=e.req.param("priorityName"),[n,a]=await Promise.all([se(`/pipelines/${Fe}`),se(`/pipelines/${Fe}/boxes`)]),o=(Array.isArray(n.fields)?n.fields:[]).find(l=>l&&l.name==="Priority"),r=Array.isArray(a)?a.filter(l=>{var g;if(!o||!l.fields||!l.fields[o.key])return t.toLowerCase()==="no priority";const i=l.fields[o.key],c=(g=o.dropdownSettings)==null?void 0:g.items,p=Array.isArray(c)?c.find(d=>d&&d.key===i):null;return(p?p.name:"No Priority").toLowerCase().includes(t.toLowerCase())}).length:0;return e.text(r.toString())}catch{return e.text("ERROR")}});W.get("/api/sheets/country/:countryName/count",async e=>{try{const t=e.req.param("countryName"),[n,a]=await Promise.all([se(`/pipelines/${Fe}`),se(`/pipelines/${Fe}/boxes`)]),o=(Array.isArray(n.fields)?n.fields:[]).find(l=>l&&l.name==="Country"),r=Array.isArray(a)?a.filter(l=>{var g;if(!o||!l.fields||!l.fields[o.key])return t.toLowerCase()==="unknown";const i=l.fields[o.key],c=(g=o.dropdownSettings)==null?void 0:g.items,p=Array.isArray(c)?c.find(d=>d&&d.key===i):null;return(p?p.name:"Unknown").toLowerCase()===t.toLowerCase()}).length:0;return e.text(r.toString())}catch{return e.text("ERROR")}});W.get("/api/sheets/total",async e=>{try{const t=await se(`/pipelines/${Fe}/boxes`),n=Array.isArray(t)?t.length:0;return e.text(n.toString())}catch{return e.text("ERROR")}});W.get("/api/sheets/freshness/:level/count",async e=>{try{const t=e.req.param("level").toLowerCase(),n=await se(`/pipelines/${Fe}/boxes`),a=Array.isArray(n)?n.filter(s=>{const o=s.freshness||0;return t==="high"?o>.5:t==="medium"?o>=.2&&o<=.5:t==="low"?o<.2:!1}).length:0;return e.text(a.toString())}catch{return e.text("ERROR")}});W.get("/api/sheets/fit/:fitLevel/count",async e=>{try{const t=e.req.param("fitLevel"),[n,a]=await Promise.all([se(`/pipelines/${Fe}`),se(`/pipelines/${Fe}/boxes`)]),o=(Array.isArray(n.fields)?n.fields:[]).find(l=>l&&l.name===us),r=Array.isArray(a)?a.filter(l=>{var g;if(!o||!l.fields||!l.fields[o.key])return t.toLowerCase()==="not set";const i=l.fields[o.key],c=(g=o.dropdownSettings)==null?void 0:g.items,p=Array.isArray(c)?c.find(d=>d&&d.key===i):null;return(p?p.name:"Not Set").toLowerCase()===t.toLowerCase()}).length:0;return e.text(r.toString())}catch{return e.text("ERROR")}});W.get("/api/sheets/interest/:interestLevel/count",async e=>{try{const t=e.req.param("interestLevel"),[n,a]=await Promise.all([se(`/pipelines/${Fe}`),se(`/pipelines/${Fe}/boxes`)]),o=(Array.isArray(n.fields)?n.fields:[]).find(l=>l&&l.name===gs),r=Array.isArray(a)?a.filter(l=>{var g;if(!o||!l.fields||!l.fields[o.key])return t.toLowerCase()==="not set";const i=l.fields[o.key],c=(g=o.dropdownSettings)==null?void 0:g.items,p=Array.isArray(c)?c.find(d=>d&&d.key===i):null;return(p?p.name:"Not Set").toLowerCase()===t.toLowerCase()}).length:0;return e.text(r.toString())}catch{return e.text("ERROR")}});function qr(e,t){if(e&&e.startsWith("strk_")&&t){const n=t.match(/\/pipelines\/([a-zA-Z0-9_-]{20,})/);if(n)return n[1]}if(e&&e.includes("/pipelines/")){const n=e.match(/\/pipelines\/([a-zA-Z0-9_-]{20,})/);if(n)return n[1]}return e}async function vt(e,t){const n=await e.get(`company:${t}`);if(n)return JSON.parse(n);if(jn[t]){const a=jn[t];return{key:t,name:a.name,pipelineKey:a.pipelineKey,url:a.url||"",networkSheetGid:a.networkSheetGid||"",sources:a.sources||{}}}return null}async function jt(e,t=!1){const n={};for(const o of Object.keys(jn)){const r=jn[o];n[o]={key:o,name:r.name,pipelineKey:r.pipelineKey,url:r.url||"",networkSheetGid:r.networkSheetGid||"",sources:r.sources||{},archived:!1}}const a=await e.list({prefix:"company:"});for(const o of a.keys){const r=await e.get(o.name);if(r){const l=JSON.parse(r);n[l.key]=l}}const s=Object.values(n).map(o=>Ho.includes(o.key)?{...o,archived:!0}:o);return t?s:s.filter(o=>!o.archived)}W.get("/api/companies",async e=>{const t=e.req.query("includeArchived")==="true",n=await jt(e.env.COMPANIES_KV,t);return e.json({companies:n,count:n.length})});const Jd="a0bd24f14ca4d279b49b83bd43efad23545ba720156bdbb33c043392e9d33982";W.post("/api/machine/leads",async e=>{let t={};try{t=await e.req.json()}catch{}if(typeof t.secret!="string"||await jr(t.secret)!==Jd)return e.json({ok:!1,error:"unauthorized"},401);const n=864e5,a=/^\d{4}-\d{2}-\d{2}$/.test(t.weekEnd||"")?Date.parse(t.weekEnd+"T00:00:00Z"):Date.now(),s=/^\d{4}-\d{2}-\d{2}$/.test(t.weekStart||"")?Date.parse(t.weekStart+"T00:00:00Z"):a-7*n,o=await jt(e.env.COMPANIES_KV,!1),r=await Promise.all(o.map(async l=>{try{const i=await se(`/pipelines/${l.pipelineKey}/boxes`),c=(Array.isArray(i)?i:[]).map(g=>Number(g.creationTimestamp)||0).filter(Boolean),p=c.length?Math.min(...c):null,m=p?Math.max(1,Math.round((a-p)/(30.44*n)*10)/10):0;return{key:l.key,name:l.name,total:c.length,week:c.filter(g=>g>=s&&g<a).length,prev_week:c.filter(g=>g>=s-7*n&&g<s).length,last30:c.filter(g=>g>=a-30*n&&g<a).length,months:m,avg_per_month:m?Math.round(c.length/m*10)/10:0,first_lead:p?new Date(p).toISOString().slice(0,10):null}}catch(i){return{key:l.key,name:l.name,error:String((i==null?void 0:i.message)||i)}}}));return e.json({ok:!0,start:new Date(s).toISOString().slice(0,10),end:new Date(a).toISOString().slice(0,10),generated_at:new Date().toISOString(),companies:r})});W.post("/api/companies",async e=>{try{const t=await e.req.json(),{name:n,pipelineKey:a,networkUrl:s,promoteUrl:o,engageUrl:r,notionUrl:l,networkGid:i,key:c,googleChatUrl:p,googleChatWebhookUrl:m,straightInReportId:g,messages:d,services:u}=t;if(!n)return e.json({error:"name is required"},400);const h=c||n.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""),f=a?qr(a,r):"",y={key:h,name:n,pipelineKey:f,url:r||(f?`https://www.streak.com/a/pipelines/${f}`:""),sources:{promote:o||"",network:s||"",engage:r||(f?`https://www.streak.com/a/pipelines/${f}`:""),notion:l||""}};return i&&(y.networkSheetGid=i),p&&(y.googleChatUrl=p),m&&(y.googleChatWebhookUrl=m),d&&d.length>0&&(y.messages=d),g&&(y.straightInReportId=g),y.services=u||{promote:!0,network:!0,engage:!0},await e.env.COMPANIES_KV.put(`company:${h}`,JSON.stringify(y)),e.json({success:!0,company:y})}catch{return e.json({error:"Failed to save company"},500)}});async function Yr(e,t){var c,p;const n=/\[leads:([^\]]+)\]/gi,a=[...e.matchAll(n)];if(a.length===0)return e;const[s,o]=await Promise.all([se(`/pipelines/${t}`),se(`/pipelines/${t}/boxes`)]),r=s.stageOrder||[],l={};for(const m of r)l[m]=((p=(c=s.stages)==null?void 0:c[m])==null?void 0:p.name)||"Unknown";let i=e;for(const m of a){const g=m[1],d=Array.isArray(o)?o.filter(u=>(l[u.stageKey]||"").toLowerCase()===g.toLowerCase()).length:0;i=i.replace(m[0],d.toString())}return i}function Zd(){const e=new Date,t=-300;e.getUTCHours()*60+e.getUTCMinutes();const n=new Date(e);return n.setUTCMinutes(n.getUTCMinutes()+t),["sunday","monday","tuesday","wednesday","thursday","friday","saturday"][n.getUTCDay()]}W.get("/api/chat/send-messages",async e=>{try{const t=[],n=await jt(e.env.COMPANIES_KV),a=Zd();for(const s of n){if(!s.googleChatWebhookUrl||!s.messages||!s.pipelineKey)continue;const o=s.messages.filter(r=>r.enabled&&r.dayOfWeek===a);for(const r of o)try{const l=await Yr(r.text,s.pipelineKey),i=await fetch(s.googleChatWebhookUrl,{method:"POST",headers:{"Content-Type":"application/json; charset=UTF-8"},body:JSON.stringify({text:l})});t.push({company:s.name,messageId:r.id,sent:i.ok,status:i.status,resolvedText:l})}catch(l){t.push({company:s.name,messageId:r.id,error:l.message,sent:!1})}}return e.json({success:!0,day:a,results:t,timestamp:new Date().toISOString()})}catch(t){return e.json({error:t.message},500)}});W.get("/api/chat/weekly-reminder",async e=>{var t,n;try{const a=[],s=await jt(e.env.COMPANIES_KV);for(const o of s)if(!(!o.googleChatWebhookUrl||!o.pipelineKey))try{const[r,l]=await Promise.all([se(`/pipelines/${o.pipelineKey}`),se(`/pipelines/${o.pipelineKey}/boxes`)]),i=r.stageOrder||[],c={};for(const d of i)c[d]=((n=(t=r.stages)==null?void 0:t[d])==null?void 0:n.name)||"Unknown";const p=Array.isArray(l)?l.filter(d=>(c[d.stageKey]||"").toLowerCase()==="lead").length:0,m=`As a reminder, you still have ${p} leads in your Streak that are still at the stage of LEAD, they should be CONTACTED or better. Also, a FIT would be important to share for future campaigns. Thanks.`,g=await fetch(o.googleChatWebhookUrl,{method:"POST",headers:{"Content-Type":"application/json; charset=UTF-8"},body:JSON.stringify({text:m})});a.push({company:o.name,leadCount:p,sent:g.ok,status:g.status})}catch(r){a.push({company:o.name,error:r.message,sent:!1})}return e.json({success:!0,results:a,timestamp:new Date().toISOString()})}catch(a){return e.json({error:a.message},500)}});W.get("/api/chat/send-messages/:companyKey",async e=>{try{const t=e.req.param("companyKey").toLowerCase(),n=await vt(e.env.COMPANIES_KV,t);if(!n)return e.json({error:"Company not found"},404);if(!n.googleChatWebhookUrl)return e.json({error:`No Google Chat webhook configured for ${n.name}`},400);if(!n.pipelineKey)return e.json({error:`No pipeline key configured for ${n.name}`},400);if(!n.messages||n.messages.length===0)return e.json({error:`No messages configured for ${n.name}`},400);const a=[];for(const s of n.messages)if(s.enabled)try{const o=await Yr(s.text,n.pipelineKey),r=await fetch(n.googleChatWebhookUrl,{method:"POST",headers:{"Content-Type":"application/json; charset=UTF-8"},body:JSON.stringify({text:o})});a.push({messageId:s.id,dayOfWeek:s.dayOfWeek,time:s.time,sent:r.ok,resolvedText:o})}catch(o){a.push({messageId:s.id,error:o.message,sent:!1})}return e.json({success:!0,company:n.name,results:a,timestamp:new Date().toISOString()})}catch(t){return e.json({error:t.message},500)}});W.delete("/api/companies/:key",async e=>{try{const t=e.req.param("key");return await e.env.COMPANIES_KV.delete(`company:${t}`),e.json({success:!0})}catch{return e.json({error:"Failed to delete company"},500)}});W.put("/api/companies/:key",async e=>{var t,n,a;try{const s=e.req.param("key"),o=await e.req.json(),{name:r,pipelineKey:l,networkUrl:i,promoteUrl:c,engageUrl:p,networkGid:m,googleChatUrl:g,googleChatWebhookUrl:d,straightInReportId:u,messages:h,services:f}=o,v=(await jt(e.env.COMPANIES_KV,!0)).find(k=>k.key===s);if(!v)return e.json({error:"Company not found"},404);const{archived:x}=o,S=l?qr(l,p||v.url):v.pipelineKey,w={...v,key:s,name:r||v.name,pipelineKey:S,sources:{promote:c!==void 0?c:((t=v.sources)==null?void 0:t.promote)||"",network:i!==void 0?i:((n=v.sources)==null?void 0:n.network)||"",engage:p!==void 0?p:((a=v.sources)==null?void 0:a.engage)||v.url||""}};return m!==void 0&&(m?w.networkSheetGid=m:delete w.networkSheetGid),p&&(w.url=p),x!==void 0&&(w.archived=x),g!==void 0&&(w.googleChatUrl=g),d!==void 0&&(w.googleChatWebhookUrl=d),h!==void 0&&(w.messages=h),u!==void 0&&(u?w.straightInReportId=u:delete w.straightInReportId),f!==void 0&&(w.services=f),await e.env.COMPANIES_KV.put(`company:${s}`,JSON.stringify(w)),e.json({success:!0,company:w})}catch{return e.json({error:"Failed to update company"},500)}});W.get("/api/sheets/:companyName/total",async e=>{try{const t=e.req.param("companyName").toLowerCase(),n=await vt(e.env.COMPANIES_KV,t);if(!n)return e.text("COMPANY_NOT_FOUND");const a=await se(`/pipelines/${n.pipelineKey}/boxes`),s=Array.isArray(a)?a.length:0;return e.text(s.toString())}catch{return e.text("ERROR")}});W.get("/api/sheets/:companyName/month/:yearMonth/count",async e=>{try{const t=e.req.param("companyName").toLowerCase(),n=e.req.param("yearMonth"),a=await vt(e.env.COMPANIES_KV,t);if(!a)return e.text("COMPANY_NOT_FOUND");const s=await se(`/pipelines/${a.pipelineKey}/boxes`),[o,r]=n.split("-").map(Number),l=Array.isArray(s)?s.filter(i=>{const c=new Date(i.creationTimestamp);return c.getFullYear()===o&&c.getMonth()+1===r}).length:0;return e.text(l.toString())}catch{return e.text("ERROR")}});W.get("/api/sheets/:companyName/week/count",async e=>{try{const t=e.req.param("companyName").toLowerCase(),n=await vt(e.env.COMPANIES_KV,t);if(!n)return e.text("ERROR");const a=await se(`/pipelines/${n.pipelineKey}/boxes`);if(!Array.isArray(a))return e.text("0");const o=Date.now()-10080*60*1e3,r=a.filter(l=>(l.creationTimestamp||0)>=o).length;return e.text(r.toString())}catch{return e.text("ERROR")}});W.get("/api/sheets/:companyName/duration/total",async e=>{try{const t=e.req.param("companyName").toLowerCase(),n=await vt(e.env.COMPANIES_KV,t);if(!n)return e.text("0");const a=await se(`/pipelines/${n.pipelineKey}/boxes`);if(!Array.isArray(a)||a.length===0)return e.text("0");const s=a.map(m=>m.creationTimestamp).filter(m=>m);if(s.length===0)return e.text("0");const o=Math.min(...s),r=new Date(o),l=new Date,i=l.getFullYear()-r.getFullYear(),c=l.getMonth()-r.getMonth(),p=i*12+c+1;return e.text(p.toString())}catch{return e.text("0")}});W.get("/api/sheets/:companyName/monthly-stats",async e=>{try{const t=e.req.param("companyName").toLowerCase(),n=await vt(e.env.COMPANIES_KV,t);if(!n)return e.json({error:"Company not found"},404);const a=await se(`/pipelines/${n.pipelineKey}/boxes`),s=Array.isArray(a)?a:[],o=new Date,r=[];for(let p=11;p>=0;p--){const m=new Date(o.getFullYear(),o.getMonth()-p,1),g=m.getFullYear(),d=m.getMonth()+1,u=s.filter(f=>{const y=new Date(f.creationTimestamp);return y.getFullYear()===g&&y.getMonth()+1===d}).length,h=(u/10*100).toFixed(1);r.push({month:`${g}-${String(d).padStart(2,"0")}`,count:u,objective:10,percentage:parseFloat(h)})}const l=r.reduce((p,m)=>p+m.count,0),i=(l/12).toFixed(1),c=(parseFloat(i)/10*100).toFixed(1);return e.json({company:n.name,companyKey:t,objective:10,monthlyStats:r,summary:{totalLeads:l,average:parseFloat(i),averagePercentage:parseFloat(c)}})}catch(t){return e.json({error:t.message},500)}});W.get("/api/analytics",async e=>{var t;try{const n=e.req.query("company")||"mabsilico",a=await vt(e.env.COMPANIES_KV,n);if(!a)return e.json({error:"Invalid company key"},400);const s=a.pipelineKey;if(!s)return e.json({error:`No Streak pipeline key configured for "${a.name}". Please set it in the Admin Panel.`},400);const[o,r]=await Promise.all([se(`/pipelines/${s}`),se(`/pipelines/${s}/boxes`)]),l=Array.isArray(r)?r.length:0,i={},c={},p={},m={},g={},d={},u={"High (>0.5)":0,"Medium (0.2-0.5)":0,"Low (<0.2)":0},h=o.stageOrder||[],f=Array.isArray(h)?h.map(b=>{var A,N;return{key:b,name:((N=(A=o.stages)==null?void 0:A[b])==null?void 0:N.name)||"Unknown"}}):[],y=Array.isArray(o.fields)?o.fields:[],v=y.find(b=>b&&b.name==="Origin"),x=y.find(b=>b&&b.name===us),S=y.find(b=>b&&b.name===gs),w=y.find(b=>b&&b.name==="Est Start Date"),k=y.find(b=>b&&b.name==="Country"),T=y.find(b=>b&&b.name==="Language");Array.isArray(r)&&r.forEach(b=>{var B,J,H,me,Ne;if(!b)return;const A=f.find(ue=>ue&&ue.key===b.stageKey),N=A?A.name:"Unknown";if(i[N]=(i[N]||0)+1,v&&b.fields&&b.fields[v.key]){const ue=b.fields[v.key],le=(B=v.dropdownSettings)==null?void 0:B.items,Ee=Array.isArray(le)?le.find(ae=>ae&&ae.key===ue):null,oe=Ee?Ee.name:"Unknown";c[oe]=(c[oe]||0)+1}if(x&&b.fields&&b.fields[x.key]){const ue=b.fields[x.key],le=(J=x.dropdownSettings)==null?void 0:J.items,Ee=Array.isArray(le)?le.find(ae=>ae&&ae.key===ue):null,oe=Ee?Ee.name:"Not Set";p[oe]=(p[oe]||0)+1}else p["Not Set"]=(p["Not Set"]||0)+1;if(S&&b.fields&&b.fields[S.key]){const ue=b.fields[S.key],le=(H=S.dropdownSettings)==null?void 0:H.items,Ee=Array.isArray(le)?le.find(ae=>ae&&ae.key===ue):null,oe=Ee?Ee.name:"Not Set";m[oe]=(m[oe]||0)+1}else m["Not Set"]=(m["Not Set"]||0)+1;if(k&&b.fields&&b.fields[k.key]){const ue=b.fields[k.key],le=(me=k.dropdownSettings)==null?void 0:me.items,Ee=Array.isArray(le)?le.find(ae=>ae&&ae.key===ue):null,oe=Ee?Ee.name:"Unknown";g[oe]=(g[oe]||0)+1}else g.Unknown=(g.Unknown||0)+1;if(T&&b.fields&&b.fields[T.key]){const ue=b.fields[T.key],le=(Ne=T.dropdownSettings)==null?void 0:Ne.items,Ee=Array.isArray(le)?le.find(ae=>ae&&ae.key===ue):null,oe=Ee?Ee.name:"Unknown";d[oe]=(d[oe]||0)+1}else d.Unknown=(d.Unknown||0)+1;const G=b.freshness||0;G>.5?u["High (>0.5)"]++:G>=.2?u["Medium (0.2-0.5)"]++:u["Low (<0.2)"]++});const D={};Object.keys(p).forEach(b=>{D[b]=l>0?(p[b]/l*100).toFixed(1):0});const _={};Object.keys(m).forEach(b=>{_[b]=l>0?(m[b]/l*100).toFixed(1):0});const $=new Date,C=[],O=10;for(let b=11;b>=0;b--){const A=new Date($.getFullYear(),$.getMonth()-b,1),N=A.getFullYear(),G=A.getMonth()+1,B=Array.isArray(r)?r.filter(H=>{const me=new Date(H.creationTimestamp);return me.getFullYear()===N&&me.getMonth()+1===G}).length:0,J=(B/O*100).toFixed(1);C.push({month:`${N}-${String(G).padStart(2,"0")}`,monthName:A.toLocaleString("en-US",{month:"short",year:"numeric"}),count:B,objective:O,percentage:parseFloat(J),status:B>=O?"achieved":"pending"})}const E=(C.reduce((b,A)=>b+A.count,0)/12).toFixed(1),I=(parseFloat(E)/O*100).toFixed(1);let P=0,R=null;if(Array.isArray(r)&&r.length>0){const b=r.map(A=>A.creationTimestamp).filter(A=>A);if(b.length>0){const A=Math.min(...b);R=new Date(A);const N=$.getFullYear()-R.getFullYear(),G=$.getMonth()-R.getMonth();P=N*12+G+1}}let j=null;if(a.straightInReportId){const b=await hs(a.straightInReportId).catch(()=>null);b&&(j=Yd(b))}if(!j){const b=a.networkSheetGid||((t=a.sources)==null?void 0:t.network);b&&(j=await Vr(b))}return e.json({company:a.name,companyKey:n,services:a.services||{promote:!0,network:!0,engage:!0},totalBoxes:l,campaignDurationMonths:P,firstLeadDate:R?R.toISOString():null,networkData:j,stageDistribution:i,originDistribution:c,fitDistribution:p,fitPercentages:D,interestDistribution:m,interestPercentages:_,countryDistribution:g,languageDistribution:d,freshnessDistribution:u,monthlyLeads:C,leadObjective:O,averageLeadsPerMonth:parseFloat(E),averagePercentage:parseFloat(I),recentBoxes:Array.isArray(r)?r.filter(b=>{var J,H;const A=x&&b.fields&&b.fields[x.key],N=S&&b.fields&&b.fields[S.key];let G="Not Set";if(A){const me=b.fields[x.key],Ne=(J=x.dropdownSettings)==null?void 0:J.items,ue=Array.isArray(Ne)?Ne.find(le=>le&&le.key===me):null;G=ue?ue.name:"Not Set"}let B="Not Set";if(N){const me=b.fields[S.key],Ne=(H=S.dropdownSettings)==null?void 0:H.items,ue=Array.isArray(Ne)?Ne.find(le=>le&&le.key===me):null;B=ue?ue.name:"Not Set"}return G==="High"||B==="High"}).slice(0,10).map(b=>{var Ne,ue,le,Ee;const A=f.find(oe=>oe&&oe.key===b.stageKey);let N="Not Set";if(x&&b.fields&&b.fields[x.key]){const oe=b.fields[x.key],ae=(Ne=x.dropdownSettings)==null?void 0:Ne.items,V=Array.isArray(ae)?ae.find(ge=>ge&&ge.key===oe):null;N=V?V.name:"Not Set"}let G="Not Set";if(S&&b.fields&&b.fields[S.key]){const oe=b.fields[S.key],ae=(ue=S.dropdownSettings)==null?void 0:ue.items,V=Array.isArray(ae)?ae.find(ge=>ge&&ge.key===oe):null;G=V?V.name:"Not Set"}let B=null;w&&b.fields&&b.fields[w.key]&&(B=new Date(b.fields[w.key]).toISOString());let J="Unknown";if(k&&b.fields&&b.fields[k.key]){const oe=b.fields[k.key],ae=(le=k.dropdownSettings)==null?void 0:le.items,V=Array.isArray(ae)?ae.find(ge=>ge&&ge.key===oe):null;J=V?V.name:"Unknown"}let H="Unknown";if(T&&b.fields&&b.fields[T.key]){const oe=b.fields[T.key],ae=(Ee=T.dropdownSettings)==null?void 0:Ee.items,V=Array.isArray(ae)?ae.find(ge=>ge&&ge.key===oe):null;H=V?V.name:"Unknown"}const me=b.freshness||0;return{name:b.name||"Unnamed",key:b.boxKey,stage:A?A.name:"Unknown",fit:N,interest:G,dueDate:B,country:J,language:H,freshness:me.toFixed(3),lastUpdated:new Date(b.lastUpdatedTimestamp).toISOString()}}):[]})}catch(n){return e.json({error:n.message},500)}});async function Jr(e){var g,d;const{sheetId:t,gid:n}=zr(e),a=`https://docs.google.com/spreadsheets/d/${t}/export?format=csv&gid=${n}`,s=await fetch(a);if(!s.ok)throw new Error(`Google Sheets error: ${s.statusText}`);const r=(await s.text()).split(`
`).filter(u=>u.trim());if(r.length<2)return{platforms:{}};const l=r[0].split(",").map(u=>u.trim().toLowerCase().replace(/\s+/g,"_")),i=u=>l.indexOf(u),c=[];for(let u=1;u<r.length;u++){const h=r[u].split(",");h.length<5||c.push({date:((g=h[i("date")])==null?void 0:g.trim())||"",platform:(((d=h[i("platform")])==null?void 0:d.trim())||"linkedin").toLowerCase(),followers:parseInt(h[i("follower_count")])||0,impressions:parseFloat(h[i("impressions")])||0,reach:parseInt(h[i("reach")])||0,likes:parseInt(h[i("like_count")])||0,comments:parseInt(h[i("comment_count")])||0,shares:parseInt(h[i("share_count")])||0,clicks:parseInt(h[i("click_count")])||0,engagements:parseInt(h[i("overall_engagements")])||0,engRate:parseFloat(h[i("engagement_rate")])||0,netGrowth:parseInt(h[i("net_audience_growth")])||0,posts:parseInt(h[i("post_count")])||0})}const p={};c.forEach(u=>{p[u.platform]||(p[u.platform]=[]),p[u.platform].push(u)});const m={};for(const[u,h]of Object.entries(p)){const f=[...h].sort((b,A)=>b.date.localeCompare(A.date)),y=f[0].followers,v=f[f.length-1].followers,x=v-y,S=y>0?+(x/y*100).toFixed(1):0,w=f.reduce((b,A)=>b+A.posts,0),k=Math.round(f.reduce((b,A)=>b+A.impressions,0)),T=f.reduce((b,A)=>b+A.reach,0),D=f.reduce((b,A)=>b+A.engagements,0),_=f.reduce((b,A)=>b+A.likes,0),$=f.reduce((b,A)=>b+A.comments,0),C=f.reduce((b,A)=>b+A.shares,0),O=f.filter(b=>b.impressions>0&&b.engRate>0).map(b=>b.engRate),F=O.length>0?+(O.reduce((b,A)=>b+A,0)/O.length*100).toFixed(2):0,E={};f.forEach(b=>{const A=new Date(b.date),N=A.getDay(),G=new Date(A);G.setDate(A.getDate()-(N===0?6:N-1));const B=G.toISOString().split("T")[0];E[B]||(E[B]={week:B,posts:0,impressions:0,engagements:0,reach:0,netGrowth:0}),E[B].posts+=b.posts,E[B].impressions+=Math.round(b.impressions),E[B].engagements+=b.engagements,E[B].reach+=b.reach,E[B].netGrowth+=b.netGrowth});const I=Object.values(E).sort((b,A)=>b.week.localeCompare(A.week)),P=I.length||1,R=+(w/P).toFixed(1),j=f.map(b=>({date:b.date,followers:b.followers,posts:b.posts,impressions:Math.round(b.impressions),engagements:b.engagements,reach:b.reach}));m[u]={followersStart:y,followersEnd:v,followersGrowth:x,followersGrowthPct:S,totalPosts:w,avgPostsPerWeek:R,totalImpressions:k,totalReach:T,totalEngagements:D,totalLikes:_,totalComments:$,totalShares:C,avgEngRate:F,weeklyBreakdown:I,dailyData:j,dateRange:{from:f[0].date,to:f[f.length-1].date}}}return{platforms:m}}let ea=null;async function Xd(){const e=Date.now();if(ea&&e-ea.at<300*1e3)return ea.list;try{const t=await Jt("/api/clients?light=1");if(!t.ok)throw new Error(`social /api/clients ${t.status}`);const n=await t.json(),a=Array.isArray(n)?n:n.clients||n.data||[];return ea={at:e,list:a},a}catch{return[]}}function rn(e){return String(e||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/\b(sarl|sas|sa|ag|inc|llc|ltd|corp|gmbh|group|north america|na)\b/g,"").replace(/[^a-z0-9]+/g,"").trim()}async function Zr(e){const t=await Xd();if(!t.length)return null;if(e.socialClientId){const o=t.find(r=>r.id===e.socialClientId);if(o)return o}if(e.socialSlug){const o=t.find(r=>r.slug===e.socialSlug);if(o)return o}const n=rn(e.name);let a=t.find(o=>rn(o.name)===n);return a||(a=t.find(o=>rn(o.slug)===n),a)?a:t.filter(o=>{const r=rn(o.name);return n.length>=4&&(r.startsWith(n)||n.startsWith(r))}).sort((o,r)=>rn(r.name).length-rn(o.name).length)[0]||null}async function Qd(e){const t=await Zr(e);if(!t)return null;try{const[n,a,s]=await Promise.all([Jt(`/api/analytics/summary?clientId=${t.id}&days=30`).then(y=>y.ok?y.json():null).catch(()=>null),Jt(`/api/analytics/summary?clientId=${t.id}&days=7`).then(y=>y.ok?y.json():null).catch(()=>null),Jt(`/api/followers?clientId=${t.id}`).then(y=>y.ok?y.json():null).catch(()=>null)]),o=n&&n.data||{},r=a&&a.data||{},l=o.totals||{posts:0,likes:0,comments:0,shares:0,engagement:0},i=r.totals||{posts:0,likes:0,comments:0,shares:0,engagement:0},c=s&&s.data&&s.data.summary||{};let p=0,m=0,g=0;const d=[];for(const[y,v]of Object.entries(c)){const x=v.count||0;p+=x,typeof v.previous30=="number"&&(m+=x-v.previous30),typeof v.previous7=="number"&&(g+=x-v.previous7),d.push({platform:y,count:x,growth7:typeof v.previous7=="number"?x-v.previous7:null,growth30:typeof v.previous30=="number"?x-v.previous30:null,date:v.date||""})}const u={};for(const[y,v]of Object.entries(o.byPlatform||{}))u[y]={posts:v.posts||0,likes:v.likes||0,comments:v.comments||0,shares:v.shares||0,engagement:(v.likes||0)+(v.comments||0)+(v.shares||0)};const h=i.posts||0,f=Math.round((l.posts||0)/30*7*10)/10;return{configured:!0,clientId:t.id,clientName:t.name,clientSlug:t.slug,posts30:l.posts||0,likes30:l.likes||0,comments30:l.comments||0,shares30:l.shares||0,engagement30:l.engagement||(l.likes||0)+(l.comments||0)+(l.shares||0),postsThisWeek:h,engagement7:i.engagement||(i.likes||0)+(i.comments||0)+(i.shares||0),avgPostsPerWeek:f,platforms:u,platformNames:Object.keys(u),followersTotal:p,followersGrowth7:g,followersGrowth30:m,followerPlatforms:d,topPosts:(o.topPosts||[]).slice(0,3).map(y=>({platform:y.platform,url:y.postUrl,snippet:y.textSnippet||"",engagement:y.totalEngagement||0,date:y.publishedDateLocal||""}))}}catch{return null}}async function Xr(e){const t=await Zr(e);if(!t)return null;try{const[n,a]=await Promise.all([Jt(`/api/analytics/summary?clientId=${t.id}&days=30`).then(g=>g.ok?g.json():null).catch(()=>null),Jt(`/api/followers?clientId=${t.id}`).then(g=>g.ok?g.json():null).catch(()=>null)]),s=n&&n.data||{},o=s.byPlatform||{},r=s.postsByDay||[],l=a&&a.data&&a.data.snapshots||[],i=a&&a.data&&a.data.summary||{},c={};for(const g of l)c[g.platform]||(c[g.platform]=[]),c[g.platform].push({date:g.snapshotDateLocal,followers:g.followerCount||0});const p={},m=new Set([...Object.keys(o),...Object.keys(i)]);for(const g of m){const d=g.toLowerCase(),u=o[g]||{posts:0,likes:0,comments:0,shares:0},h=(u.likes||0)+(u.comments||0)+(u.shares||0),f=(c[g]||[]).sort((C,O)=>C.date.localeCompare(O.date)),y=C=>{let O=0;for(const F of f)if(F.date<=C)O=F.followers;else break;return O},v=r.map(C=>({date:C.date,followers:y(C.date),posts:C.byPlatform&&C.byPlatform[g]||0,impressions:0,engagements:0,reach:0})),x={};v.forEach(C=>{const O=new Date(C.date),F=O.getDay(),E=new Date(O);E.setDate(O.getDate()-(F===0?6:F-1));const I=E.toISOString().split("T")[0];x[I]||(x[I]={week:I,posts:0,impressions:0,engagements:0,reach:0,netGrowth:0}),x[I].posts+=C.posts});const S=Object.values(x).sort((C,O)=>C.week.localeCompare(O.week)),w=S.length||1,k=i[g]||{},T=k.count||(f.length?f[f.length-1].followers:0),D=typeof k.previous30=="number"?k.previous30:f.length?f[0].followers:0,_=T-D,$=D>0?+(_/D*100).toFixed(1):0;p[d]={followersStart:D,followersEnd:T,followersGrowth:_,followersGrowthPct:$,latestFollowers:T,totalPosts:u.posts||0,avgPostsPerWeek:+((u.posts||0)/w).toFixed(1),totalImpressions:0,totalReach:0,totalEngagements:h,totalLikes:u.likes||0,totalComments:u.comments||0,totalShares:u.shares||0,avgEngRate:0,weeklyBreakdown:S,dailyData:v,dateRange:v.length?{from:v[0].date,to:v[v.length-1].date}:{from:"",to:""},source:"social"}}return{platforms:p,source:"social",socialClient:{id:t.id,name:t.name}}}catch{return null}}const ep=[{step:"won",match:/\b(won|client|signed|closed won|nda signed)\b/i},{step:"proposal",match:/\b(proposal|quote|negotiat|contract|offer)\b/i},{step:"meeting",match:/\b(call scheduled|meeting|demo|engaged|call booked|scheduled)\b/i},{step:"connected",match:/\b(connected|replied|responded|reconnect|later stage|lead\b|interested)\b/i},{step:"contacted",match:/\b(contacted|reached out|invited|outreach|messaged|sent)\b/i},{step:"recycled",match:/\b(recycl|declined|lost|not interested|dead|closed lost|dnc)\b/i}];function Ya(e){const t=e||"";for(const n of ep)if(n.match.test(t))return n.step;return"contacted"}const Da=["contacted","connected","meeting","proposal","won","recycled"],fo={contacted:"Contacted",connected:"Connected",meeting:"Meeting",proposal:"Proposal",won:"Won",recycled:"Recycled"};W.get("/api/promote",async e=>{var t;try{const n=e.req.query("company")||"mabsilico",a=await vt(e.env.COMPANIES_KV,n);if(!a)return e.json({error:"Company not found"},404);const s=await Xr(a).catch(()=>null);if(s&&Object.keys(s.platforms||{}).length)return e.json(s);const o=((t=a.sources)==null?void 0:t.promote)||"";if(o){const r=await Jr(o);return e.json(r)}return e.json({error:`No social account tracked for "${a.name}" on social.gershoncrm.com, and no Promote sheet configured.`},404)}catch(n){return e.json({error:n.message},500)}});W.get("/api/overview",async e=>{try{let t=function(f){let y=0,v=a;return f==="week"?y=a-6048e5:f==="last-month"?(y=new Date(s.getFullYear(),s.getMonth()-1,1).getTime(),v=new Date(s.getFullYear(),s.getMonth(),1).getTime()):f==="this-month"?y=new Date(s.getFullYear(),s.getMonth(),1).getTime():f==="year"&&(y=new Date(s.getFullYear(),0,1).getTime()),{start:y,end:v}};const n=e.req.query("period")||"this-month",a=Date.now(),s=new Date,o={start:a-10080*60*1e3,end:a},r={start:new Date(s.getFullYear(),s.getMonth()-1,1).getTime(),end:new Date(s.getFullYear(),s.getMonth(),1).getTime()},l=t(n),i=await jt(e.env.COMPANIES_KV),c=await Promise.all(i.map(async f=>{var y,v;try{let x=function(Se,Oe){return E.filter(xt=>{const ys=xt.creationTimestamp||0;return ys>=Se&&ys<Oe}).length};const S=((y=f.sources)==null?void 0:y.promote)||"",w=f.networkSheetGid||((v=f.sources)==null?void 0:v.network)||"",k=f.straightInReportId||"",[T,D,_,$,C]=await Promise.all([se(`/pipelines/${f.pipelineKey}/boxes`).catch(()=>[]),Xr(f).catch(()=>null),S?Jr(S).catch(()=>({platforms:{}})):Promise.resolve({platforms:{}}),w?Vr(w).catch(()=>({avgAcceptanceRate:0,totalInvitations:0,totalAccepted:0})):Promise.resolve({avgAcceptanceRate:0,totalInvitations:0,totalAccepted:0}),k?hs(k).catch(()=>null):Promise.resolve(null)]),O=D&&Object.keys(D.platforms||{}).length?D:_,F=!!(O&&O.platforms&&Object.keys(O.platforms).length),E=Array.isArray(T)?T:[],I=E.length,P=x(l.start,l.end),R=x(o.start,o.end),j=x(r.start,r.end),b={};E.forEach(Se=>{const Oe=Se.stageKey||"Unknown";b[Oe]=(b[Oe]||0)+1});const A=E.filter(Se=>(Se.lastUpdatedTimestamp||0)>=o.start).length,N=10;let G=N;if(n==="week")G=Math.round(N/30*7);else if(n==="year")G=N*12;else if(n==="all"){const Se=E.map(Oe=>Oe.creationTimestamp).filter(Boolean);if(Se.length>0){const Oe=new Date(Math.min(...Se)),xt=(s.getFullYear()-Oe.getFullYear())*12+(s.getMonth()-Oe.getMonth())+1;G=N*Math.max(xt,1)}}let B=0,J=!1;if(F){J=!0;let Se=0,Oe=0;for(const xt of Object.values(O.platforms))Se+=xt.totalPosts||0,xt.dailyData&&xt.dailyData.length>Oe&&(Oe=xt.dailyData.length);B=Oe>0?Math.round(Se/Oe*10)/10:0}const H=C,me=!!(H&&H.configured)||!!w,Ne=H!=null&&H.configured?H.acceptanceRate||0:$.avgAcceptanceRate||0,ue=new Date(s.getFullYear(),s.getMonth(),1).getTime(),le=E.filter(Se=>(Se.creationTimestamp||0)>=ue).length,Ee=Math.round(le/10*100),oe=E.map(Se=>Se.creationTimestamp).filter(Boolean),ae=oe.length>0?Math.min(...oe):0,V=ae>0?Math.max(1,Math.round((a-ae)/(30.44*24*60*60*1e3))):0;let ge=0,_t=0,Qt=0;if(F)for(const Se of Object.values(O.platforms))ge+=Se.totalPosts||0,_t+=Se.totalImpressions||0,Qt+=Se.latestFollowers||Se.totalFollowers||0;const va=H!=null&&H.configured?H.connectionsSent||0:$.totalInvitations||0,ot=H!=null&&H.configured?H.accepted||0:$.totalAccepted||0,en=(H==null?void 0:H.messages)||0,Wn=(H==null?void 0:H.opportunityCount)||0,ti=(H==null?void 0:H.followUps)||0,ni=(H==null?void 0:H.openProfileInmails)||0,ai=(H==null?void 0:H.pageInvites)||0,si=(H==null?void 0:H.profileVisits)||0,oi=!!(H&&H.configured);return{key:f.key,name:f.name,periodLeads:P,totalLeads:I,weekLeads:R,lastMonthLeads:j,recentActivity:A,stageCount:Object.keys(b).length,goalPct:G>0?Math.round(P/G*100):0,promotePostsPerDay:B,promoteConfigured:J,promoteTotalPosts:ge,promoteTotalImpressions:_t,promoteFollowers:Qt,networkAcceptanceRate:Ne,networkConfigured:me,networkInvitations:va,networkAccepted:ot,networkMessages:en,networkOpportunities:Wn,networkFollowUps:ti,networkInmails:ni,networkPageInvites:ai,networkProfileVisits:si,networkStraightInConfigured:oi,engageMeetingsPct:Ee,engageThisMonthLeads:le,campaignMonths:V,firstLeadTs:ae,services:f.services||{promote:!0,network:!0,engage:!0},error:!1}}catch{return{key:f.key,name:f.name,periodLeads:0,totalLeads:0,weekLeads:0,lastMonthLeads:0,recentActivity:0,stageCount:0,goalPct:0,promotePostsPerDay:0,promoteConfigured:!1,promoteTotalPosts:0,promoteTotalImpressions:0,promoteFollowers:0,networkAcceptanceRate:0,networkConfigured:!1,networkInvitations:0,networkAccepted:0,networkMessages:0,networkOpportunities:0,networkFollowUps:0,networkInmails:0,networkPageInvites:0,networkProfileVisits:0,networkStraightInConfigured:!1,engageMeetingsPct:0,engageThisMonthLeads:0,campaignMonths:0,firstLeadTs:0,services:f.services||{promote:!0,network:!0,engage:!0},error:!0}}}));c.sort((f,y)=>y.periodLeads-f.periodLeads);const p=c.filter(f=>!f.error).length||1,m=Math.round(c.reduce((f,y)=>f+y.weekLeads,0)/p*10)/10,g=Math.round(c.reduce((f,y)=>f+y.lastMonthLeads,0)/p*10)/10,d=Math.round(c.reduce((f,y)=>f+y.periodLeads,0)/p*10)/10,u=Math.round(c.reduce((f,y)=>f+y.totalLeads,0)/p*10)/10,h=Math.round(c.reduce((f,y)=>f+y.recentActivity,0)/p*10)/10;return e.json({period:n,totalPeriodLeads:c.reduce((f,y)=>f+y.periodLeads,0),totalAllLeads:c.reduce((f,y)=>f+y.totalLeads,0),totalWeekLeads:c.reduce((f,y)=>f+y.weekLeads,0),totalLastMonthLeads:c.reduce((f,y)=>f+y.lastMonthLeads,0),averages:{weekLeads:m,lastMonthLeads:g,periodLeads:d,totalLeads:u,recentActivity:h},companies:c})}catch(t){return e.json({error:t.message},500)}});W.post("/api/admin/verify-google",async e=>{try{const t=await e.req.json();if(!t.token)return e.json({authorized:!1,error:"No token provided"},400);const n=await Gd(t.token,e.env.GOOGLE_CLIENT_ID);if(!n)return e.json({authorized:!1,error:"Invalid token"},401);const a=Dd.includes(n.email.toLowerCase());return e.json({authorized:a,email:n.email,name:n.name})}catch{return e.json({authorized:!1,error:"Verification failed"},500)}});W.get("/api/admin/streak-key/status",async e=>{try{const t=await e.env.COMPANIES_KV.get("__streak_api_key__");if(t&&e.env.ENCRYPTION_KEY){const n=await Fr(t,e.env.ENCRYPTION_KEY),a=n.length>8?n.substring(0,4)+"****"+n.substring(n.length-4):"****";return e.json({configured:!0,maskedKey:a})}else if(e.env.STREAK_API_KEY){const n=e.env.STREAK_API_KEY,a=n.length>8?n.substring(0,4)+"****"+n.substring(n.length-4):"****";return e.json({configured:!0,maskedKey:a,source:"env"})}return e.json({configured:!1,maskedKey:null})}catch{return e.json({configured:!1,maskedKey:null,error:"Failed to check status"})}});W.post("/api/admin/streak-key",async e=>{try{const t=await e.req.json();if(!t.key)return e.json({success:!1,error:"API key is required"},400);if(!e.env.ENCRYPTION_KEY)return e.json({success:!1,error:"Encryption key not configured on server"},500);const n=await Kd(t.key,e.env.ENCRYPTION_KEY);return await e.env.COMPANIES_KV.put("__streak_api_key__",n),e.json({success:!0,message:"Streak API key saved successfully"})}catch{return e.json({success:!1,error:"Failed to save key"},500)}});W.get("/api/admin/streak-health",async e=>{try{const t=Date.now(),n=await se("/users/me"),a=Date.now()-t;return e.json({ok:!0,email:n.email||n.lowercaseEmail||"unknown",latency:a})}catch(t){return e.json({ok:!1,error:t.message||"Connection failed"},200)}});W.get("/api/admin/streak-pipelines",async e=>{try{const t=await se("/pipelines"),n=Array.isArray(t)?t.map(a=>({name:a.name,key:a.pipelineKey||a.key,boxCount:a.boxCount})):[];return e.json(n)}catch{return e.json({error:"Failed to fetch pipelines"},500)}});W.get("/api/reports/comprehensive",async e=>{try{const t=e.req.query("period")==="week"?"week":"month",n=e.req.query("company")||null,a=await In(e.env.COMPANIES_KV),s=new Date,o=t==="week"?`Week of ${new Date(s.getTime()-7*864e5).toLocaleDateString("en-US",{month:"short",day:"numeric"})} — ${s.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}`:s.toLocaleDateString("en-US",{month:"long",year:"numeric"}),r=fs(a,{label:o,period:t,only:n});return e.html(r)}catch(t){return e.json({error:t.message},500)}});W.get("/api/reports/weekly",async e=>{try{const t=await In(e.env.COMPANIES_KV),n=new Date,s=`Week of ${new Date(n.getTime()-10080*60*1e3).toLocaleDateString("en-US",{month:"short",day:"numeric"})} — ${n.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}`,o=Hr(t,s);return e.html(o)}catch(t){return e.json({error:t.message},500)}});W.get("/api/reports/monthly",async e=>{try{const t=await In(e.env.COMPANIES_KV),a=new Date().toLocaleDateString("en-US",{month:"long",year:"numeric"}),s=Wr(t,a);return e.html(s)}catch(t){return e.json({error:t.message},500)}});W.post("/api/reports/weekly/send",async e=>{try{if(!e.env.RESEND_API_KEY)return e.json({error:"RESEND_API_KEY not configured"},500);const t=await In(e.env.COMPANIES_KV),n=new Date,s=`Week of ${new Date(n.getTime()-10080*60*1e3).toLocaleDateString("en-US",{month:"short",day:"numeric"})} — ${n.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}`,o=t.reduce((m,g)=>m+g.newThisWeek,0),r=t.filter(m=>!m.error).length,l=r>0?Math.round(o/(r*2.5)*100):0,i=l>=100?"🟢":l>=75?"🟡":"🔴",c=Hr(t,s),p=await Kr(e.env.RESEND_API_KEY,{from:e.env.REPORT_FROM_EMAIL||"Gershon.AI Reports <reports@gershoncrm.com>",to:(e.env.REPORT_TO_EMAIL||"report@gershonconsulting.com").split(",").map(m=>m.trim()),subject:`${i} Weekly Report — ${l}% of target · ${o} new leads — ${s}`,html:c});return e.json({success:!0,message:"Weekly report sent",emailId:p.id,stats:{totalNewLeads:o,overallPct:l,companies:t.length}})}catch(t){return e.json({error:t.message},500)}});W.post("/api/reports/monthly/send",async e=>{try{if(!e.env.RESEND_API_KEY)return e.json({error:"RESEND_API_KEY not configured"},500);const t=await In(e.env.COMPANIES_KV),a=new Date().toLocaleDateString("en-US",{month:"long",year:"numeric"}),s=t.reduce((p,m)=>p+m.newThisMonth,0),o=t.filter(p=>!p.error).length,r=o>0?Math.round(s/(o*10)*100):0,l=r>=100?"🟢":r>=75?"🟡":"🔴",i=Wr(t,a),c=await Kr(e.env.RESEND_API_KEY,{from:e.env.REPORT_FROM_EMAIL||"Gershon.AI Reports <reports@gershoncrm.com>",to:(e.env.REPORT_TO_EMAIL||"report@gershonconsulting.com").split(",").map(p=>p.trim()),subject:`${l} Monthly Report — ${r}% of target · ${s} leads — ${a}`,html:i});return e.json({success:!0,message:"Monthly report sent",emailId:c.id,stats:{totalNewLeads:s,overallPct:r,companies:t.length}})}catch(t){return e.json({error:t.message},500)}});W.get("/api/reports/data",async e=>{try{const t=await In(e.env.COMPANIES_KV);return e.json({companies:t,generated:new Date().toISOString()})}catch(t){return e.json({error:t.message},500)}});const tp=`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Straight-in Week Drop | client.gershonCRM</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap">
<style>
  :root{--ground:#f2f4f2;--surface:#fff;--surface2:#fafbfa;--ink:#141a18;--ink2:#4a5754;--ink3:#7c8a86;--line:#dde3e0;--line2:#eaefec;--accent:#0f6b5f;--good:#16704a;--good-soft:#e2f1e9;--warn:#8a5410;--warn-soft:#f7edda;--idle:#5a6866;--idle-soft:#edf0ef}
  *{box-sizing:border-box}
  body{margin:0;background:var(--ground);color:var(--ink);font-family:"IBM Plex Sans",system-ui,-apple-system,"Segoe UI",sans-serif;font-size:15px;line-height:1.5;-webkit-font-smoothing:antialiased}
  .wrap{max-width:1060px;margin:0 auto;padding:28px 20px 56px}
  a.back{color:var(--ink3);text-decoration:none;font-size:13px}
  a.back:hover{color:var(--accent)}
  header.top{display:flex;flex-wrap:wrap;gap:16px 24px;align-items:flex-end;justify-content:space-between;margin:10px 0 26px}
  .eyebrow{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--ink3);font-weight:500}
  h1{font-size:26px;font-weight:600;margin:4px 0 0;letter-spacing:-.015em}
  .sub{color:var(--ink2);font-size:14px;max-width:62ch;margin:6px 0 0}
  .chip{background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:10px 14px;min-width:210px}
  .chip .k{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink3)}
  .chip .v{font-family:"IBM Plex Mono",monospace;font-size:18px;font-weight:500}
  .chip .d{font-size:12.5px;color:var(--ink2)}
  .grid{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:20px;align-items:start}
  @media(max-width:860px){.grid{grid-template-columns:minmax(0,1fr)}}
  .panel{background:var(--surface);border:1px solid var(--line);border-radius:12px}
  .panel>.head{padding:14px 18px;border-bottom:1px solid var(--line2);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
  .panel>.head h2{font-size:14px;font-weight:600;margin:0}
  .panel>.body{padding:18px}
  label.field{display:block;font-size:12px;font-weight:500;letter-spacing:.06em;text-transform:uppercase;color:var(--ink3);margin-bottom:6px}
  textarea,input[type=date]{width:100%;background:var(--surface2);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:10px 12px;font-family:"IBM Plex Mono",monospace;font-size:12.5px;line-height:1.6}
  textarea{min-height:200px;resize:vertical}
  textarea:focus,input:focus,button:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
  button{font:inherit;font-weight:500;border-radius:8px;padding:9px 16px;cursor:pointer;border:1px solid var(--line);background:var(--surface2);color:var(--ink)}
  button.primary{background:var(--accent);border-color:var(--accent);color:#fff}
  button:disabled{opacity:.5;cursor:not-allowed}
  .actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;align-items:center}
  .status{font-size:12.5px;color:var(--ink2);min-height:1.4em}
  .status.err{color:var(--warn)}
  table{width:100%;border-collapse:collapse;font-size:13px}
  .tablewrap{overflow-x:auto}
  th{text-align:left;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink3);font-weight:500;padding:0 10px 8px 0;white-space:nowrap}
  td{padding:8px 10px 8px 0;border-top:1px solid var(--line2);vertical-align:top}
  .mono{font-family:"IBM Plex Mono",monospace;font-size:12px}
  td.id{color:var(--ink2);word-break:break-all}
  .pill{display:inline-block;font-size:11px;font-weight:500;padding:2px 8px;border-radius:999px;white-space:nowrap}
  .pill.up{background:var(--good-soft);color:var(--good)}
  .pill.same{background:var(--idle-soft);color:var(--idle)}
  .pill.none{background:var(--warn-soft);color:var(--warn)}
  ul.weeks{list-style:none;margin:0;padding:0}
  ul.weeks li{border-top:1px solid var(--line2)}
  ul.weeks li:first-child{border-top:none}
  ul.weeks button{width:100%;text-align:left;border:none;background:none;border-radius:0;padding:12px 4px;display:flex;justify-content:space-between;gap:12px;align-items:baseline}
  ul.weeks button:hover{background:var(--surface2)}
  ul.weeks .wk{font-family:"IBM Plex Mono",monospace;font-weight:500}
  ul.weeks .meta{font-size:12px;color:var(--ink3);text-align:right}
  .empty{color:var(--ink3);font-size:13px;padding:18px 0;text-align:center}
  .howto ol{margin:0;padding-left:20px;color:var(--ink2);font-size:13.5px}
  .howto li{margin-bottom:6px}
  h3.mini{font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink3);font-weight:500;margin:22px 0 8px}
</style>
</head>
<body>
<div class="wrap">
  <a class="back" href="/admin">&larr; Admin</a>
  <header class="top">
    <div>
      <div class="eyebrow">Straight-in</div>
      <h1>Week Drop</h1>
      <p class="sub">Paste Monday's campaign-report links. Each week is filed under its week number, and the report IDs go straight onto the matching companies so Network and Engage pull fresh numbers.</p>
    </div>
    <div class="chip">
      <div class="k">Current week</div>
      <div class="v" id="chipWeek">&mdash;</div>
      <div class="d" id="chipDates">&mdash;</div>
    </div>
  </header>

  <div class="grid">
    <section class="panel">
      <div class="head"><h2>Paste this week's links</h2><span class="status" id="count"></span></div>
      <div class="body">
        <div style="margin-bottom:14px;max-width:210px">
          <label class="field" for="weekDate">Any date in the week</label>
          <input type="date" id="weekDate">
        </div>
        <label class="field" for="paste">Links &mdash; one per line</label>
        <textarea id="paste" spellcheck="false" placeholder="Enzym - https://prospecthub.straight-in.com/r/campaign-report/crp_..."></textarea>
        <div class="actions">
          <button class="primary" id="save">Save week &amp; update companies</button>
          <button id="clear">Clear</button>
          <span class="status" id="status"></span>
        </div>

        <div id="resultWrap" style="display:none">
          <h3 class="mini">Result</h3>
          <div class="tablewrap">
            <table><thead><tr><th>Campaign</th><th>Company</th><th>Report ID</th><th></th></tr></thead>
            <tbody id="result"></tbody></table>
          </div>
        </div>

        <div class="howto">
          <h3 class="mini">How this works</h3>
          <ol>
            <li>The week is stored under its own week number &mdash; nothing overwrites an earlier week.</li>
            <li>Every campaign that matches a company has its report ID written immediately.</li>
            <li>Campaigns with no company on the platform are kept with the week and attach as soon as the company exists.</li>
          </ol>
        </div>
      </div>
    </section>

    <section class="panel">
      <div class="head"><h2>Weeks on file</h2><span class="status" id="histCount"></span></div>
      <div class="body" style="padding:6px 18px 12px">
        <ul class="weeks" id="history"></ul>
        <div class="empty" id="histEmpty">No weeks saved yet.</div>
      </div>
    </section>
  </div>
</div>

<script>
(function(){
  var MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function isoParts(d){var t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));var day=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-day);var y=t.getUTCFullYear();var j=new Date(Date.UTC(y,0,1));return{year:y,week:Math.ceil(((t-j)/86400000+1)/7)};}
  function weekKey(d){var p=isoParts(d);return p.year+'-W'+(p.week<10?'0'+p.week:String(p.week));}
  function monday(d){var t=new Date(d.getFullYear(),d.getMonth(),d.getDate());var day=t.getDay()||7;t.setDate(t.getDate()-(day-1));return t;}
  function range(d){var m=monday(d);var s=new Date(m.getFullYear(),m.getMonth(),m.getDate()+6);return m.getDate()+' '+MONTHS[m.getMonth()]+' – '+s.getDate()+' '+MONTHS[s.getMonth()]+' '+s.getFullYear();}
  function isoDate(d){var m=d.getMonth()+1,day=d.getDate();return d.getFullYear()+'-'+(m<10?'0'+m:m)+'-'+(day<10?'0'+day:day);}
  function $(id){return document.getElementById(id);}

  var today=new Date();
  $('weekDate').value=isoDate(today);
  $('chipWeek').textContent=weekKey(today);
  $('chipDates').textContent=range(today);

  function countLinks(){
    var n=0,lines=$('paste').value.split(/\\r?\\n/);
    for(var i=0;i<lines.length;i++){if(/crp_[A-Za-z0-9_-]+/.test(lines[i]))n++;}
    $('count').textContent=n?n+' link'+(n===1?'':'s')+' ready':'';
    $('save').disabled=!n;
    return n;
  }
  $('paste').addEventListener('input',countLinks);
  $('clear').addEventListener('click',function(){$('paste').value='';$('status').textContent='';$('status').className='status';$('resultWrap').style.display='none';countLinks();});
  countLinks();

  function pill(status){
    var s=document.createElement('span');
    if(status==='updated'){s.className='pill up';s.textContent='updated';}
    else if(status==='unchanged'){s.className='pill same';s.textContent='already current';}
    else{s.className='pill none';s.textContent='no company yet';}
    return s;
  }

  function showResult(week,summary){
    var tb=$('result');tb.innerHTML='';
    (week.entries||[]).forEach(function(e){
      var tr=document.createElement('tr');
      var a=document.createElement('td');a.textContent=e.label;tr.appendChild(a);
      var b=document.createElement('td');
      if(e.companyKey){var sp=document.createElement('span');sp.className='mono';sp.textContent=e.companyKey;b.appendChild(sp);}
      else{b.textContent='—';}
      tr.appendChild(b);
      var cc=document.createElement('td');cc.className='mono id';cc.textContent=e.reportId;tr.appendChild(cc);
      var d=document.createElement('td');d.appendChild(pill(e.status));tr.appendChild(d);
      tb.appendChild(tr);
    });
    $('resultWrap').style.display='';
    var msg=week.weekKey+' saved — '+summary.updated+' compan'+(summary.updated===1?'y':'ies')+' updated';
    if(summary.unchanged)msg+=', '+summary.unchanged+' already current';
    if(summary.unmatched)msg+=', '+summary.unmatched+' with no company yet';
    $('status').className='status';$('status').textContent=msg+'.';
  }

  $('save').addEventListener('click',function(){
    if(!countLinks())return;
    $('save').disabled=true;
    $('status').className='status';$('status').textContent='Saving…';
    fetch('/api/straightin/weeks',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({raw:$('paste').value,date:$('weekDate').value})})
      .then(function(r){return r.json().then(function(j){return{ok:r.ok,j:j};});})
      .then(function(res){
        if(!res.ok||res.j.error){throw new Error(res.j.error||'Save failed');}
        showResult(res.j.week,res.j.summary);
        loadHistory();
      })
      .catch(function(e){$('status').className='status err';$('status').textContent=e.message;})
      .then(function(){$('save').disabled=false;});
  });

  function loadHistory(){
    fetch('/api/straightin/weeks').then(function(r){return r.json();}).then(function(j){
      var ul=$('history');ul.innerHTML='';
      var weeks=j.weeks||[];
      if(!weeks.length){$('histEmpty').style.display='';$('histCount').textContent='';return;}
      $('histEmpty').style.display='none';
      $('histCount').textContent=weeks.length+' saved';
      weeks.forEach(function(w){
        var li=document.createElement('li');
        var b=document.createElement('button');
        var l=document.createElement('span');l.className='wk';l.textContent=w.weekKey;
        var r=document.createElement('span');r.className='meta';
        var n=(w.entries||[]).length;
        r.textContent=(w.range||'')+' · '+n+' campaign'+(n===1?'':'s');
        b.appendChild(l);b.appendChild(r);
        b.addEventListener('click',function(){
          $('paste').value=w.raw||'';
          if(w.mondayDate)$('weekDate').value=w.mondayDate;
          countLinks();
          showResult(w,{updated:0,unchanged:0,unmatched:0});
          $('status').className='status';
          $('status').textContent='Showing '+w.weekKey+' as it was saved. Press save to re-apply it.';
          window.scrollTo({top:0,behavior:'smooth'});
        });
        li.appendChild(b);ul.appendChild(li);
      });
    }).catch(function(){$('histEmpty').textContent='Saved weeks could not be loaded.';});
  }
  loadHistory();
})();
<\/script>
</body>
</html>
`,ho={enzym:"enzymicals-ag",enzymicals:"enzymicals-ag",phitech:"phitech-bioinformatics",urban:"urban-factory",mab:"mabsilico",valos:"valos","altavia alexandre":"altavia-alexandre","altavia alex":"altavia-alexandre","altavia anne":"altavia",altavia:"altavia",apm:"apm-music","finance steve":"finance-montreal","finance noza":"finance-montreal-noza"};function ta(e){return String(e||"").toLowerCase().replace(/[^a-z0-9]+/g,"")}function np(e){const t=new Date(Date.UTC(e.getUTCFullYear(),e.getUTCMonth(),e.getUTCDate())),n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);const a=t.getUTCFullYear(),s=new Date(Date.UTC(a,0,1)),o=Math.ceil(((t.getTime()-s.getTime())/864e5+1)/7);return{year:a,week:o}}function Qr(e){const t=new Date(Date.UTC(e.getUTCFullYear(),e.getUTCMonth(),e.getUTCDate())),n=t.getUTCDay()||7;return t.setUTCDate(t.getUTCDate()-(n-1)),t}function yo(e){return e.toISOString().slice(0,10)}function ap(e){const t=np(e);return t.year+"-W"+(t.week<10?"0"+t.week:String(t.week))}const bo=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];function sp(e){const t=Qr(e),n=new Date(t.getTime()+6*864e5);return t.getUTCDate()+" "+bo[t.getUTCMonth()]+" – "+n.getUTCDate()+" "+bo[n.getUTCMonth()]+" "+n.getUTCFullYear()}function op(e){const t=[],n=String(e||"").split(/\r?\n/);for(const a of n){const s=a.trim();if(!s)continue;const o=s.match(/https?:\/\/\S+/);if(!o||o.index===void 0)continue;const r=o[0].replace(/[),.]+$/,""),l=r.match(/crp_[A-Za-z0-9_\-]+/);if(!l)continue;let i=s.slice(0,o.index).replace(/[\s\-–—:|]+$/,"").trim();i||(i=l[0]),t.push({label:i,url:r,reportId:l[0]})}return t}function rp(e,t){const n=ta(e);if(!n)return null;const a={};for(const o of t)a[o.key]=o;for(const o of Object.keys(ho)){const r=ta(o);if(n.indexOf(r)===0||r.indexOf(n)===0){const l=ho[o];if(a[l])return l}}const s=t.filter(o=>{const r=ta(o.key),l=ta(o.name);return r&&(r.indexOf(n)===0||n.indexOf(r)===0)||l&&(l.indexOf(n)===0||n.indexOf(l)===0)});return s.length===1?s[0].key:null}W.get("/api/straightin/weeks",async e=>{try{const t=await e.env.COMPANIES_KV.list({prefix:"straightin:week:"}),n=[];for(const a of t.keys){const s=await e.env.COMPANIES_KV.get(a.name);s&&n.push(JSON.parse(s))}return n.sort((a,s)=>String(s.weekKey).localeCompare(String(a.weekKey))),e.json({weeks:n,count:n.length})}catch{return e.json({error:"Failed to load saved weeks"},500)}});W.get("/api/straightin/weeks/:weekKey",async e=>{try{const t=await e.env.COMPANIES_KV.get("straightin:week:"+e.req.param("weekKey"));return t?e.json({week:JSON.parse(t)}):e.json({error:"Week not found"},404)}catch{return e.json({error:"Failed to load week"},500)}});W.post("/api/straightin/weeks",async e=>{try{const t=await e.req.json(),n=String(t.raw||""),a=op(n);if(!a.length)return e.json({error:"No campaign report links found in that text. Each line needs a campaign name and its prospecthub link."},400);const s=t.date?new Date(String(t.date)+"T12:00:00Z"):new Date;if(isNaN(s.getTime()))return e.json({error:"That date could not be read."},400);const o=ap(s),r=Qr(s),l=new Date(r.getTime()+6*864e5),i=await jt(e.env.COMPANIES_KV,!0),c=[];let p=0,m=0,g=0;for(const u of a){const h=rp(u.label,i);if(!h){g++,c.push({...u,companyKey:null,previous:null,status:"no-company"});continue}const f=i.find(x=>x.key===h)||{key:h},y=f.straightInReportId||"";if(y===u.reportId){m++,c.push({...u,companyKey:h,previous:y,status:"unchanged"});continue}const v={...f,key:h,straightInReportId:u.reportId};await e.env.COMPANIES_KV.put("company:"+h,JSON.stringify(v)),f.straightInReportId=u.reportId,p++,c.push({...u,companyKey:h,previous:y,status:"updated"})}const d={weekKey:o,mondayDate:yo(r),sundayDate:yo(l),range:sp(s),savedAt:new Date().toISOString(),raw:n,entries:c};return await e.env.COMPANIES_KV.put("straightin:week:"+o,JSON.stringify(d)),e.json({success:!0,week:d,summary:{updated:p,unchanged:m,unmatched:g,total:c.length}})}catch(t){return e.json({error:"Failed to save week: "+(t&&t.message?t.message:"unknown error")},500)}});W.get("/straightin",e=>e.html(tp));W.get("/admin",e=>e.html(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Admin Panel - Gershon CRM</title>
        <script src="https://cdn.tailwindcss.com"><\/script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <style>
            body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
        </style>
    </head>
    <body class="bg-gradient-to-br from-gray-50 to-blue-50 min-h-screen">
        <!-- Header -->
        <div class="bg-white shadow-lg border-b-4 border-blue-600">
            <div class="max-w-7xl mx-auto px-6 py-4">
                <div class="flex items-center justify-between">
                    <div class="flex items-center space-x-4">
                        <div class="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg">
                            <i class="fas fa-shield-alt mr-2"></i>
                            <span class="font-bold">ADMIN PANEL</span>
                        </div>
                        <h1 class="text-2xl font-bold text-gray-800">Company Management</h1>
                    </div>
                    <div class="flex items-center space-x-4">
                        <span class="text-sm text-gray-600">Version <strong>1.4.56</strong></span>
                        <a href="/" class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-all">
                            <i class="fas fa-arrow-left mr-2"></i>
                            Back to Dashboard
                        </a>
                    </div>
                </div>
            </div>
        </div>

        <div class="max-w-7xl mx-auto px-6 py-8">
            <!-- Streak API Health + Key Management -->
            <div class="bg-white rounded-lg shadow-lg p-8 mb-8 border-l-4 border-red-500">
                <div class="flex items-center justify-between mb-4">
                    <h2 class="text-2xl font-bold text-gray-800 flex items-center">
                        <i class="fas fa-key text-red-600 mr-3"></i>
                        Streak API Key Management
                    </h2>
                    <div id="streak-health" class="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 text-gray-500 text-sm">
                        <i class="fas fa-spinner fa-spin"></i> Checking API...
                    </div>
                </div>
                <p class="text-gray-600 mb-4">Manage the Streak API key. Enter your key from Streak Settings &rarr; Integrations &rarr; API.</p>

                <!-- Google Sign-In (disabled — direct key entry enabled) -->
                <!--
                <div id="google-signin-section">
                    <div id="g_id_onload"
                        data-client_id="${e.env.GOOGLE_CLIENT_ID||"122652289881-c1tl6o48nvebuskflujembp28qfgvv36.apps.googleusercontent.com"}"
                        data-callback="handleGoogleSignIn"
                        data-auto_prompt="false">
                    </div>
                    <div class="g_id_signin"
                        data-type="standard"
                        data-size="large"
                        data-theme="outline"
                        data-text="sign_in_with"
                        data-shape="rectangular"
                        data-logo_alignment="left">
                    </div>
                    <div id="signin-status" class="mt-3 text-sm text-gray-500"></div>
                </div>
                -->

                <!-- Key Management (visible by default — no sign-in required) -->
                <div id="streak-key-section" class="mt-6 pt-6 border-t border-gray-200">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-lg font-semibold text-gray-700">Current Key Status</h3>
                        <div id="streak-key-status">
                            <span class="text-gray-400">Checking...</span>
                        </div>
                    </div>
                    <div class="flex gap-3">
                        <input type="password" id="streak-key-input" placeholder="Enter new Streak API key (e.g., strk_...)"
                            class="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 font-mono text-sm" />
                        <button id="streak-key-save" onclick="saveStreakKey()"
                            class="px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg font-semibold hover:from-red-600 hover:to-red-700 transition-all shadow-lg">
                            <i class="fas fa-save mr-2"></i>Save Key
                        </button>
                    </div>
                    <div id="streak-key-message" class="mt-2 text-sm"></div>
                </div>
            </div>

            <!-- <script src="https://accounts.google.com/gsi/client" async defer><\/script> -->
            <script>
                // Auto-check Streak API health on page load
                (function checkStreakHealth() {
                    fetch('/api/admin/streak-health')
                    .then(function(r) { return r.json(); })
                    .then(function(data) {
                        var el = document.getElementById('streak-health');
                        if (data.ok) {
                            el.className = 'flex items-center gap-2 px-4 py-2 rounded-full bg-green-100 text-green-700 text-sm font-medium';
                            el.innerHTML = '<i class="fas fa-check-circle text-green-600"></i> API Connected (' + data.latency + 'ms) — ' + data.email;
                        } else {
                            el.className = 'flex items-center gap-2 px-4 py-2 rounded-full bg-red-100 text-red-700 text-sm font-medium';
                            el.innerHTML = '<i class="fas fa-times-circle text-red-600"></i> API Error: ' + (data.error || 'Connection failed');
                        }
                    })
                    .catch(function() {
                        var el = document.getElementById('streak-health');
                        el.className = 'flex items-center gap-2 px-4 py-2 rounded-full bg-red-100 text-red-700 text-sm font-medium';
                        el.innerHTML = '<i class="fas fa-times-circle text-red-600"></i> Cannot reach server';
                    });
                })();

                // Google Sign-In disabled — direct key entry enabled
                // var googleIdToken = null;

                // function handleGoogleSignIn(response) {
                //     googleIdToken = response.credential;
                //     var statusEl = document.getElementById('signin-status');
                //     statusEl.innerHTML = '<span class="text-yellow-600"><i class="fas fa-spinner fa-spin mr-1"></i>Verifying...</span>';
                //
                //     fetch('/api/admin/verify-google', {
                //         method: 'POST',
                //         headers: { 'Content-Type': 'application/json' },
                //         body: JSON.stringify({ token: googleIdToken })
                //     })
                //     .then(function(r) { return r.json(); })
                //     .then(function(data) {
                //         if (data.authorized) {
                //             statusEl.innerHTML = '<span class="text-green-600"><i class="fas fa-check-circle mr-1"></i>Signed in as ' + data.email + '</span>';
                //             document.getElementById('streak-key-section').style.display = 'block';
                //             loadStreakKeyStatus();
                //         } else {
                //             statusEl.innerHTML = '<span class="text-red-600"><i class="fas fa-times-circle mr-1"></i>Access denied for ' + (data.email || 'this account') + '</span>';
                //             googleIdToken = null;
                //         }
                //     })
                //     .catch(function() {
                //         statusEl.innerHTML = '<span class="text-red-600">Verification failed. Try again.</span>';
                //         googleIdToken = null;
                //     });
                // }

                // Load key status immediately (no sign-in required)
                loadStreakKeyStatus();

                function loadStreakKeyStatus() {
                    fetch('/api/admin/streak-key/status')
                    .then(function(r) { return r.json(); })
                    .then(function(data) {
                        var el = document.getElementById('streak-key-status');
                        if (data.configured) {
                            var sourceNote = data.source === 'env' ? ' <span class="text-yellow-600 text-xs">(env var)</span>' : ' <span class="text-green-600 text-xs">(encrypted in KV)</span>';
                            el.innerHTML = '<span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800"><i class="fas fa-check mr-1"></i>Configured</span>' + sourceNote + '<br/><span class="text-gray-500 font-mono text-sm mt-1 inline-block">' + data.maskedKey + '</span>';
                        } else {
                            el.innerHTML = '<span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800"><i class="fas fa-times mr-1"></i>Not configured</span>';
                        }
                    })
                    .catch(function() {
                        document.getElementById('streak-key-status').innerHTML = '<span class="text-red-600">Failed to check</span>';
                    });
                }

                function saveStreakKey() {
                    var keyInput = document.getElementById('streak-key-input');
                    var key = keyInput.value.trim();
                    if (!key) { alert('Please enter a Streak API key.'); return; }
                    var msgEl = document.getElementById('streak-key-message');
                    var saveBtn = document.getElementById('streak-key-save');
                    saveBtn.disabled = true;
                    saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Saving...';
                    msgEl.innerHTML = '';

                    fetch('/api/admin/streak-key', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ key: key })
                    })
                    .then(function(r) { return r.json(); })
                    .then(function(data) {
                        saveBtn.disabled = false;
                        saveBtn.innerHTML = '<i class="fas fa-save mr-2"></i>Save Key';
                        if (data.success) {
                            msgEl.innerHTML = '<span class="text-green-600"><i class="fas fa-check-circle mr-1"></i>Key saved and encrypted successfully!</span>';
                            keyInput.value = '';
                            loadStreakKeyStatus();
                        } else {
                            msgEl.innerHTML = '<span class="text-red-600"><i class="fas fa-exclamation-circle mr-1"></i>' + (data.error || 'Unknown error') + '</span>';
                        }
                    })
                    .catch(function() {
                        saveBtn.disabled = false;
                        saveBtn.innerHTML = '<i class="fas fa-save mr-2"></i>Save Key';
                        msgEl.innerHTML = '<span class="text-red-600">Network error. Please try again.</span>';
                    });
                }
            <\/script>

            <!-- Stats Overview -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div class="bg-white rounded-lg shadow-lg p-6 border-l-4 border-blue-500">
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-sm text-gray-600 font-medium">Total Companies</p>
                            <p id="total-companies" class="text-3xl font-bold text-gray-800 mt-1">-</p>
                        </div>
                        <div class="bg-blue-100 p-4 rounded-lg">
                            <i class="fas fa-building text-blue-600 text-2xl"></i>
                        </div>
                    </div>
                </div>
                
                <div class="bg-white rounded-lg shadow-lg p-6 border-l-4 border-green-500">
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-sm text-gray-600 font-medium">Configured</p>
                            <p id="configured-companies" class="text-3xl font-bold text-gray-800 mt-1">-</p>
                        </div>
                        <div class="bg-green-100 p-4 rounded-lg">
                            <i class="fas fa-check-circle text-green-600 text-2xl"></i>
                        </div>
                    </div>
                </div>
                
                <div class="bg-white rounded-lg shadow-lg p-6 border-l-4 border-yellow-500">
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-sm text-gray-600 font-medium">Needs Setup</p>
                            <p id="needs-setup-companies" class="text-3xl font-bold text-gray-800 mt-1">-</p>
                        </div>
                        <div class="bg-yellow-100 p-4 rounded-lg">
                            <i class="fas fa-exclamation-triangle text-yellow-600 text-2xl"></i>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Add New Company Form -->
            <div class="bg-white rounded-lg shadow-lg p-8 mb-8">
                <h2 class="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                    <i class="fas fa-plus-circle text-green-600 mr-3"></i>
                    Add New Company
                </h2>
                
                <form id="add-company-form" class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <!-- Company Name -->
                    <div class="md:col-span-2">
                        <label class="block text-sm font-semibold text-gray-700 mb-2">
                            Company Name <span class="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="company-name"
                            placeholder="e.g., Acme Corporation"
                            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            required
                        />
                    </div>



                    <!-- Streak Pipeline Key (ENGAGE) -->
                    <div class="md:col-span-2">
                        <label class="block text-sm font-semibold text-gray-700 mb-2">
                            <i class="fas fa-handshake text-green-600 mr-1"></i>
                            ENGAGE — Streak pipeline link or key <span class="text-gray-400 font-normal">(can be added later)</span>
                        </label>
                        <textarea
                            id="pipeline-key"
                            rows="2"
                            placeholder="https://www.streak.com/a/pipelines/… or agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlh..."
                            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 font-mono text-sm"
                        ></textarea>
                    </div>

                    <!-- NETWORK URL -->
                    <div class="md:col-span-2">
                        <label class="block text-sm font-semibold text-gray-700 mb-2">
                            <i class="fas fa-users text-blue-600 mr-1"></i>
                            NETWORK — Google Sheets Link
                        </label>
                        <input
                            type="url"
                            id="network-url"
                            placeholder="https://docs.google.com/spreadsheets/..."
                            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                        />
                    </div>

                    <!-- PROMOTE URL -->
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-2">
                            <i class="fas fa-bullhorn text-yellow-600 mr-1"></i>
                            PROMOTE URL
                        </label>
                        <input
                            type="url"
                            id="promote-url"
                            placeholder="https://..."
                            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 font-mono text-sm"
                        />
                    </div>

                    <!-- Notion OnBoarding -->
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-2">
                            <i class="fas fa-book text-purple-600 mr-1"></i>
                            OnBoarding — Notion Link
                        </label>
                        <input
                            type="url"
                            id="notion-url"
                            placeholder="https://notion.so/..."
                            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-mono text-sm"
                        />
                    </div>

                    <!-- Buttons -->
                    <div class="md:col-span-2 flex space-x-4">
                        <button 
                            type="submit"
                            class="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-green-600 hover:to-green-700 transition-all shadow-lg"
                        >
                            <i class="fas fa-plus-circle mr-2"></i>
                            Add Company
                        </button>
                        <button 
                            type="reset"
                            class="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-all"
                        >
                            <i class="fas fa-undo mr-2"></i>
                            Reset
                        </button>
                    </div>
                </form>

                <!-- Message Display -->
                <div id="form-message" class="hidden mt-6"></div>
            </div>

            <!-- Companies List -->
            <div class="bg-white rounded-lg shadow-lg p-8">
                <h2 class="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                    <i class="fas fa-list text-blue-600 mr-3"></i>
                    All Companies
                </h2>
                
                <div id="companies-list" class="space-y-4">
                    <!-- Companies will be loaded here -->
                    <p class="text-gray-500 text-center py-8">Loading companies...</p>
                </div>
            </div>
        </div>

        <script>
            // Load companies on page load
            let companies = {};

            async function loadCompanies() {
                try {
                    const response = await fetch('/api/companies?includeArchived=true');
                    const data = await response.json();
                    companies = {};
                    
                    // Convert array to object
                    data.companies.forEach(company => {
                        companies[company.key] = company;
                    });

                    // Update stats
                    document.getElementById('total-companies').textContent = data.count;
                    
                    let configured = 0;
                    let needsSetup = 0;
                    
                    data.companies.forEach(company => {
                        if (company.url || (company.sources && (company.sources.promote || company.sources.network || company.sources.engage))) {
                            configured++;
                        } else {
                            needsSetup++;
                        }
                    });
                    
                    document.getElementById('configured-companies').textContent = configured;
                    document.getElementById('needs-setup-companies').textContent = needsSetup;

                    // Display companies
                    displayCompanies(data.companies);
                } catch (error) {
                    console.error('Error loading companies:', error);
                    showMessage('error', 'Failed to load companies: ' + error.message);
                }
            }

            function companyCard(company, isArchived) {
                const sources = company.sources || {};
                const cardStyle = isArchived ? 'border-gray-200 bg-gray-50 opacity-75' : 'border-gray-200 hover:shadow-lg';
                const nameBadge = isArchived ? '<span class="ml-2 text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full font-normal">Archived</span>' : '';
                const iconColor = isArchived ? 'text-gray-400' : 'text-blue-600';
                return \`
                <div class="border rounded-lg p-6 transition-all \${cardStyle}">
                    <div class="flex items-start justify-between mb-4">
                        <div class="flex-1">
                            <h3 class="text-lg font-bold text-gray-800 mb-3">
                                <i class="fas fa-building \${iconColor} mr-2"></i>
                                \${company.name}\${nameBadge}
                            </h3>
                            <div class="mb-3">
                                <span class="text-gray-600 font-medium text-sm">Key:</span>
                                <code class="ml-2 bg-gray-100 px-2 py-1 rounded text-xs font-mono">\${company.key}</code>
                            </div>
                            <div class="space-y-2 mt-4">
                                <h4 class="text-sm font-semibold text-gray-700 mb-2">Data Sources:</h4>
                                <div class="flex items-start space-x-2 text-sm">
                                    <i class="fas fa-bullhorn text-yellow-600 mt-0.5"></i>
                                    <div class="flex-1"><span class="font-medium text-gray-700">PROMOTE:</span>
                                        \${sources.promote ? \`<a href="\${sources.promote}" target="_blank" class="text-blue-600 hover:underline text-xs ml-2 break-all">\${sources.promote.substring(0,50)}...</a>\` : '<span class="text-gray-400 text-xs ml-2">Not configured</span>'}
                                    </div>
                                </div>
                                <div class="flex items-start space-x-2 text-sm">
                                    <i class="fas fa-users text-blue-600 mt-0.5"></i>
                                    <div class="flex-1"><span class="font-medium text-gray-700">NETWORK:</span>
                                        \${sources.network ? \`<a href="\${sources.network}" target="_blank" class="text-blue-600 hover:underline text-xs ml-2 break-all">\${sources.network.substring(0,50)}...</a>\` : '<span class="text-gray-400 text-xs ml-2">Not configured</span>'}
                                        \${company.networkSheetGid ? \`<span class="text-gray-500 text-xs ml-2">(GID: \${company.networkSheetGid})</span>\` : ''}
                                    </div>
                                </div>
                                <div class="flex items-start space-x-2 text-sm">
                                    <i class="fas fa-handshake text-green-600 mt-0.5"></i>
                                    <div class="flex-1"><span class="font-medium text-gray-700">ENGAGE:</span>
                                        \${sources.engage || company.url ? \`<a href="\${sources.engage || company.url}" target="_blank" class="text-blue-600 hover:underline text-xs ml-2 break-all">\${(sources.engage || company.url).substring(0,50)}...</a>\` : '<span class="text-gray-400 text-xs ml-2">Not configured</span>'}
                                    </div>
                                </div>
                                <div class="flex items-start space-x-2 text-sm">
                                    <i class="fas fa-key text-purple-600 mt-0.5"></i>
                                    <div class="flex-1"><span class="font-medium text-gray-700">Pipeline Key:</span>
                                        <code class="text-xs ml-2 bg-gray-100 px-2 py-1 rounded break-all">\${company.pipelineKey || 'Not set'}</code>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="ml-6 flex flex-col space-y-2">
                            \${!isArchived ? \`
                            <a href="/?company=\${company.key}" class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all text-sm text-center whitespace-nowrap">
                                <i class="fas fa-external-link-alt mr-1"></i>View
                            </a>
                            <button onclick="openEditModal('\${company.key}')" class="px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-all text-sm whitespace-nowrap">
                                <i class="fas fa-pencil-alt mr-1"></i>Edit
                            </button>
                            <button onclick="archiveCompany('\${company.key}', '\${company.name}')" class="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-all text-sm whitespace-nowrap">
                                <i class="fas fa-archive mr-1"></i>Archive
                            </button>
                            \` : \`
                            <button onclick="openEditModal('\${company.key}')" class="px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-all text-sm whitespace-nowrap">
                                <i class="fas fa-pencil-alt mr-1"></i>Edit
                            </button>
                            <button onclick="restoreCompany('\${company.key}', '\${company.name}')" class="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all text-sm whitespace-nowrap">
                                <i class="fas fa-undo mr-1"></i>Restore
                            </button>
                            \`}
                        </div>
                    </div>
                </div>\`;
            }

            function displayCompanies(companiesList) {
                const container = document.getElementById('companies-list');
                const active = companiesList.filter(c => !c.archived);
                const archived = companiesList.filter(c => c.archived);

                let html = '';

                if (active.length === 0 && archived.length === 0) {
                    container.innerHTML = '<p class="text-gray-500 text-center py-8">No companies found</p>';
                    return;
                }

                // Active section
                html += \`<div class="mb-2">
                    <h3 class="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
                        <i class="fas fa-circle text-green-500 mr-2 text-xs"></i>Active Clients (\${active.length})
                    </h3>
                    <div class="space-y-4">\${active.map(c => companyCard(c, false)).join('')}</div>
                </div>\`;

                // Archived section (collapsible)
                if (archived.length > 0) {
                    html += \`<div class="mt-8">
                        <button onclick="toggleArchived()" class="flex items-center text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 hover:text-gray-700">
                            <i class="fas fa-circle text-gray-400 mr-2 text-xs"></i>
                            Archived Clients (\${archived.length})
                            <i id="archived-chevron" class="fas fa-chevron-down ml-2 text-xs transition-transform"></i>
                        </button>
                        <div id="archived-section" class="hidden space-y-4">
                            \${archived.map(c => companyCard(c, true)).join('')}
                        </div>
                    </div>\`;
                }

                container.innerHTML = html;
            }

            function toggleArchived() {
                const section = document.getElementById('archived-section');
                const chevron = document.getElementById('archived-chevron');
                const hidden = section.classList.toggle('hidden');
                chevron.style.transform = hidden ? '' : 'rotate(180deg)';
            }

            // Archive Company Function
            async function archiveCompany(companyKey, companyName) {
                if (!confirm(\`Archive "\${companyName}"?\\n\\nThe client will be hidden from the dashboard and overview but all data is preserved. You can restore them at any time.\`)) return;
                try {
                    const response = await fetch(\`/api/companies/\${companyKey}\`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ archived: true })
                    });
                    const data = await response.json();
                    if (data.success) {
                        // Update local state immediately — do NOT re-fetch from KV
                        // (KV has eventual consistency and would return stale data)
                        if (companies[companyKey]) companies[companyKey].archived = true;
                        displayCompanies(Object.values(companies));
                        // Auto-expand the archived section so user sees the move
                        const section = document.getElementById('archived-section');
                        const chevron = document.getElementById('archived-chevron');
                        if (section && section.classList.contains('hidden')) {
                            section.classList.remove('hidden');
                            if (chevron) chevron.style.transform = 'rotate(180deg)';
                        }
                        showMessage('success', \`"\${companyName}" archived. Visible in the Archived section below — data fully preserved.\`);
                    } else {
                        showMessage('error', data.error || 'Failed to archive company');
                    }
                } catch (err) {
                    showMessage('error', 'Network error: ' + err.message);
                }
            }

            // Restore Company Function
            async function restoreCompany(companyKey, companyName) {
                try {
                    const response = await fetch(\`/api/companies/\${companyKey}\`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ archived: false })
                    });
                    const data = await response.json();
                    if (data.success) {
                        // Update local state immediately — do NOT re-fetch from KV
                        if (companies[companyKey]) companies[companyKey].archived = false;
                        displayCompanies(Object.values(companies));
                        showMessage('success', \`"\${companyName}" restored and now visible in the dashboard and overview.\`);
                    } else {
                        showMessage('error', data.error || 'Failed to restore company');
                    }
                } catch (err) {
                    showMessage('error', 'Network error: ' + err.message);
                }
            }

            // Handle form submission
            document.getElementById('add-company-form').addEventListener('submit', async (e) => {
                e.preventDefault();

                const name = document.getElementById('company-name').value.trim();
                const pipelineKey = document.getElementById('pipeline-key').value.trim();
                const networkUrl = document.getElementById('network-url').value.trim();
                const promoteUrl = document.getElementById('promote-url').value.trim();
                const notionUrl = document.getElementById('notion-url').value.trim();

                try {
                    const response = await fetch('/api/companies', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ name, pipelineKey, networkUrl, promoteUrl, notionUrl })
                    });
                    const data = await response.json();
                    if (data.success) {
                        showMessage('success', \`Company "\${name}" added successfully!\`);
                        loadCompanies();
                        e.target.reset();
                        document.getElementById('form-message').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                    } else {
                        showMessage('error', data.error || 'Failed to add company');
                    }
                } catch (err) {
                    showMessage('error', 'Network error: ' + err.message);
                }
            });

            function showMessage(type, message) {
                const messageEl = document.getElementById('form-message');
                messageEl.classList.remove('hidden');
                
                if (type === 'success') {
                    messageEl.className = 'bg-green-50 border-l-4 border-green-500 p-4 mt-6';
                    messageEl.innerHTML = \`
                        <div class="flex items-center">
                            <i class="fas fa-check-circle text-green-600 text-xl mr-3"></i>
                            <div>
                                <p class="text-sm font-semibold text-green-800">Success!</p>
                                <p class="text-sm text-green-700 mt-1">\${message}</p>
                            </div>
                        </div>
                    \`;
                    setTimeout(() => messageEl.classList.add('hidden'), 5000);
                } else {
                    messageEl.className = 'bg-red-50 border-l-4 border-red-500 p-4 mt-6';
                    messageEl.innerHTML = \`
                        <div class="flex items-center">
                            <i class="fas fa-exclamation-circle text-red-600 text-xl mr-3"></i>
                            <div>
                                <p class="text-sm font-semibold text-red-800">Error</p>
                                <p class="text-sm text-red-700 mt-1">\${message}</p>
                            </div>
                        </div>
                    \`;
                }
            }

            // ── Edit Company Modal ──────────────────────────────────────────
            function openEditModal(companyKey) {
                const company = companies[companyKey];
                if (!company) return;
                const sources = company.sources || {};

                document.getElementById('edit-modal-title').textContent = company.name;
                document.getElementById('modal-edit-name').value = company.name || '';
                document.getElementById('modal-edit-pipeline').value = company.pipelineKey || '';
                document.getElementById('modal-edit-promote').value = sources.promote || '';
                document.getElementById('modal-edit-network').value = sources.network || '';
                document.getElementById('modal-edit-engage').value = sources.engage || company.url || '';
                document.getElementById('modal-edit-key').value = companyKey;
                document.getElementById('modal-msg').classList.add('hidden');
                document.getElementById('edit-modal').classList.remove('hidden');
            }

            function closeEditModal() {
                document.getElementById('edit-modal').classList.add('hidden');
            }

            async function saveEditModal(e) {
                e.preventDefault();
                const key = document.getElementById('modal-edit-key').value;
                const name = document.getElementById('modal-edit-name').value.trim();
                const pipelineKey = document.getElementById('modal-edit-pipeline').value.trim();
                const promoteUrl = document.getElementById('modal-edit-promote').value.trim();
                const networkUrl = document.getElementById('modal-edit-network').value.trim();
                const engageUrl = document.getElementById('modal-edit-engage').value.trim();
                const btn = document.getElementById('modal-save-btn');
                btn.disabled = true;
                btn.textContent = 'Saving...';
                try {
                    const res = await fetch(\`/api/companies/\${key}\`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ name, pipelineKey, promoteUrl, networkUrl, engageUrl })
                    });
                    const data = await res.json();
                    if (data.success) {
                        companies[key] = { ...companies[key], name, pipelineKey, sources: { promote: promoteUrl, network: networkUrl, engage: engageUrl } };
                        displayCompanies(Object.values(companies));
                        closeEditModal();
                        showMessage('success', \`"\${name}" updated successfully.\`);
                    } else {
                        const msgEl = document.getElementById('modal-msg');
                        msgEl.textContent = data.error || 'Failed to save';
                        msgEl.classList.remove('hidden');
                    }
                } catch (err) {
                    const msgEl = document.getElementById('modal-msg');
                    msgEl.textContent = 'Network error: ' + err.message;
                    msgEl.classList.remove('hidden');
                } finally {
                    btn.disabled = false;
                    btn.textContent = 'Save Changes';
                }
            }

            // Load on page load
            loadCompanies();
        <\/script>

        <!-- Edit Company Modal — placed after script so onclick handlers can reference functions defined above -->
        <div id="edit-modal" onclick="if(event.target===this)closeEditModal()" class="hidden fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div class="bg-white rounded-xl shadow-2xl w-full max-w-lg">
                <div class="flex items-center justify-between px-6 py-4 border-b">
                    <h3 class="text-lg font-bold text-gray-800 flex items-center">
                        <i class="fas fa-pencil-alt text-indigo-600 mr-2"></i>
                        Edit: <span id="edit-modal-title" class="ml-2"></span>
                    </h3>
                    <button onclick="closeEditModal()" class="text-gray-400 hover:text-gray-600 text-xl font-bold">&times;</button>
                </div>
                <form onsubmit="saveEditModal(event)" class="px-6 py-5 space-y-4">
                    <input type="hidden" id="modal-edit-key" />
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1">Company Name</label>
                        <input id="modal-edit-name" type="text" required class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-400" />
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1">
                            <i class="fas fa-key text-purple-500 mr-1"></i>Streak Pipeline Key
                        </label>
                        <input id="modal-edit-pipeline" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-purple-400" placeholder="agxzfm1haWxmb29n..." />
                        <p class="text-xs text-gray-500 mt-1">Found in your Streak pipeline URL. Required for CRM data to load.</p>
                    </div>
                    <div class="border-t pt-3">
                        <p class="text-xs font-semibold text-gray-500 uppercase mb-3">Data Source URLs</p>
                        <div class="space-y-3">
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1"><i class="fas fa-bullhorn text-yellow-500 mr-1"></i>PROMOTE URL</label>
                                <input id="modal-edit-promote" type="url" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-yellow-400" placeholder="https://docs.google.com/spreadsheets/..." />
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1"><i class="fas fa-users text-blue-500 mr-1"></i>NETWORK URL</label>
                                <input id="modal-edit-network" type="url" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-blue-400" placeholder="https://docs.google.com/spreadsheets/..." />
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1"><i class="fas fa-handshake text-green-500 mr-1"></i>ENGAGE URL</label>
                                <input id="modal-edit-engage" type="url" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-green-400" placeholder="https://..." />
                            </div>
                        </div>
                    </div>
                    <p id="modal-msg" class="hidden text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2"></p>
                    <div class="flex justify-end space-x-3 pt-2">
                        <button type="button" onclick="closeEditModal()" class="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</button>
                        <button type="submit" id="modal-save-btn" class="px-5 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold">Save Changes</button>
                    </div>
                </form>
            </div>
        </div>
    </div><!-- end ml-56 -->
    </body>
    </html>
  `));W.get("/overview",e=>e.html(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta name="robots" content="noindex, nofollow">
        <title>Campaign Effectiveness — client.gershonCRM</title>
        <script src="https://cdn.tailwindcss.com"><\/script>
        <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
        <style>
            body { font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; background: #f9f9f7; }
            /* Status palette — fixed, never themed. Paired with icon + label everywhere. */
            :root {
                --good: #0ca30c; --warn: #fab219; --crit: #d03b3b; --none: #c3c2b7;
                --good-ink: #006300; --warn-ink: #7a5300; --crit-ink: #a32a2a; --none-ink: #6b6a65;
                --good-wash: #e8f6e8; --warn-wash: #fdf3dc; --crit-wash: #fbeaea; --none-wash: #f1f1ee;
                --ink: #0b0b0b; --ink2: #52514e; --muted: #898781;
                --grid: #e1e0d9; --axis: #c3c2b7;
            }
            .skeleton { animation: pulse 1.5s cubic-bezier(0.4,0,0.6,1) infinite; background:#e5e7eb; border-radius:.375rem; }
            @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
            .period-btn { transition: all .15s ease; cursor: pointer; }
            .period-btn.active { background:#fff; color:#1e40af; box-shadow:0 1px 4px rgba(0,0,0,.15); font-weight:700; }
            .nav-item { transition: background .15s ease; }
            .nav-item.active { background: rgba(255,255,255,.15); color:#fff; font-weight:600; }
            /* 2px surface gap between adjacent fills, never a border */
            .seg + .seg { margin-left: 2px; }
            .rowbar { transition: opacity .12s ease; }
            .cli-row:hover .rowbar { opacity: .85; }
            .tip { position: fixed; z-index: 60; pointer-events: none; background:#0b0b0b; color:#fff;
                   font-size:12px; line-height:1.35; padding:8px 10px; border-radius:8px; max-width:280px;
                   box-shadow:0 6px 20px rgba(0,0,0,.25); opacity:0; transition:opacity .1s ease; }
            .tip.on { opacity:1; }
            th.sortable { cursor:pointer; user-select:none; }
            th.sortable:hover { color:#0b0b0b; }
            .refetching { opacity:.45; transition:opacity .15s ease; }
            @media print { .no-print { display:none !important; } }
        </style>
    </head>
    <body class="min-h-screen">
    <div class="flex min-h-screen">

      <!-- ============ LEFT SIDEBAR ============ -->
      <div class="no-print w-60 shrink-0 bg-gradient-to-b from-blue-800 to-indigo-900">
      <aside class="w-60 text-white flex flex-col sticky top-0 h-screen">
        <div class="px-5 py-5 border-b border-white/10">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center"><i class="fas fa-chart-line text-sm"></i></div>
            <div>
              <p class="font-bold text-sm leading-tight">client.gershonCRM</p>
              <p class="text-[10px] text-blue-200">v1.4.56</p>
            </div>
          </div>
        </div>

        <nav class="flex-1 overflow-y-auto py-4 px-2.5">
          <p class="px-3 mb-1.5 text-[10px] uppercase tracking-wider font-semibold text-blue-300/70">Analytics</p>
          <button onclick="switchView('effectiveness')" id="nav-effectiveness"
                  class="nav-item active w-full flex items-center px-3 py-2.5 rounded-lg text-sm text-blue-100 hover:bg-white/10 mb-1">
            <i class="fas fa-gauge-high w-5 mr-2.5 text-center"></i>Effectiveness
          </button>
          <button onclick="switchView('summary')" id="nav-summary"
                  class="nav-item w-full flex items-center px-3 py-2.5 rounded-lg text-sm text-blue-100 hover:bg-white/10 mb-1">
            <i class="fas fa-th-large w-5 mr-2.5 text-center"></i>Summary
          </button>

          <p class="px-3 mt-5 mb-1.5 text-[10px] uppercase tracking-wider font-semibold text-blue-300/70">Clients</p>
          <div class="px-3 mb-2">
            <select id="client-jump" onchange="if(this.value) window.location.href='/?company='+this.value"
                    class="w-full bg-blue-700/50 border border-blue-500/40 text-white text-xs rounded-lg px-2 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300">
              <option value="">Open a client…</option>
            </select>
          </div>

          <p class="px-3 mt-5 mb-1.5 text-[10px] uppercase tracking-wider font-semibold text-blue-300/70">Manage</p>
          <a href="/admin" class="nav-item w-full flex items-center px-3 py-2.5 rounded-lg text-sm text-blue-100 hover:bg-white/10 mb-1">
            <i class="fas fa-shield-halved w-5 mr-2.5 text-center"></i>Admin Panel
          </a>
        </nav>

        <div class="px-3 py-3 border-t border-white/10 space-y-1">
          <button onclick="loadOverview(currentPeriod)" class="w-full flex items-center px-3 py-1.5 rounded-lg text-[11px] text-blue-200 hover:bg-white/10">
            <i class="fas fa-sync-alt w-4 mr-2 text-center"></i>Refresh
          </button>
          <button onclick="window.print()" class="w-full flex items-center px-3 py-1.5 rounded-lg text-[11px] text-blue-200 hover:bg-white/10">
            <i class="fas fa-file-export w-4 mr-2 text-center"></i>Print / PDF
          </button>
          <a href="/api/auth/logout" class="flex items-center px-3 py-1.5 rounded-lg text-[11px] text-blue-200 hover:bg-white/10">
            <i class="fas fa-right-from-bracket w-4 mr-2 text-center"></i>Sign out
          </a>
        </div>
      </aside>
      </div>

      <!-- ============ MAIN ============ -->
      <main class="flex-1 min-w-0">
        <div class="max-w-[1400px] mx-auto px-8 py-8">

          <header class="mb-6">
            <h1 id="view-title" class="text-2xl font-extrabold tracking-tight" style="color:var(--ink)">Campaign Effectiveness</h1>
            <p id="view-sub" class="text-sm mt-1" style="color:var(--ink2)">How every client campaign is performing against its targets.</p>
          </header>

          <!-- ONE filter row, above everything it scopes -->
          <div class="no-print bg-white rounded-xl border border-gray-200 p-3 mb-6 flex flex-wrap items-center gap-3">
            <span class="text-xs font-semibold uppercase tracking-wide ml-1" style="color:var(--muted)">Period</span>
            <div class="flex bg-gray-100 rounded-lg p-1 gap-1">
              <button class="period-btn px-3 py-1.5 rounded-md text-sm text-gray-600" data-period="week">Last Week</button>
              <button class="period-btn px-3 py-1.5 rounded-md text-sm text-gray-600" data-period="last-month">Last Month</button>
              <button class="period-btn active px-3 py-1.5 rounded-md text-sm" data-period="this-month">This Month</button>
              <button class="period-btn px-3 py-1.5 rounded-md text-sm text-gray-600" data-period="year">This Year</button>
              <button class="period-btn px-3 py-1.5 rounded-md text-sm text-gray-600" data-period="all">All Time</button>
            </div>
            <span id="updated-at" class="ml-auto text-xs" style="color:var(--muted)"></span>
          </div>

          <div id="error-state" class="hidden bg-red-50 border border-red-200 rounded-xl p-5 mb-6">
            <div class="flex items-center">
              <i class="fas fa-circle-exclamation text-xl mr-3" style="color:var(--crit)"></i>
              <div><h3 class="font-semibold" style="color:var(--crit-ink)">Couldn't load the data</h3>
                   <p id="error-message" class="text-sm mt-0.5" style="color:var(--ink2)"></p></div>
            </div>
          </div>

          <!-- ============ VIEW: EFFECTIVENESS ============ -->
          <section id="view-effectiveness">

            <div id="hero-tiles" class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div class="bg-white rounded-xl border border-gray-200 p-5"><div class="skeleton h-3 w-24 mb-3"></div><div class="skeleton h-9 w-20"></div></div>
              <div class="bg-white rounded-xl border border-gray-200 p-5"><div class="skeleton h-3 w-24 mb-3"></div><div class="skeleton h-9 w-20"></div></div>
              <div class="bg-white rounded-xl border border-gray-200 p-5"><div class="skeleton h-3 w-24 mb-3"></div><div class="skeleton h-9 w-20"></div></div>
              <div class="bg-white rounded-xl border border-gray-200 p-5"><div class="skeleton h-3 w-24 mb-3"></div><div class="skeleton h-9 w-20"></div></div>
            </div>

            <!-- Channel health -->
            <div class="bg-white rounded-xl border border-gray-200 p-6 mb-6">
              <div class="flex items-start justify-between mb-1">
                <h2 class="font-bold" style="color:var(--ink)">Channel health across the portfolio</h2>
                <div id="rag-legend" class="flex items-center gap-4 text-xs"></div>
              </div>
              <p class="text-xs mb-5" style="color:var(--muted)">How many clients are hitting target in each channel. Hover a band for the client names.</p>
              <div id="channel-health"></div>
            </div>

            <!-- Client effectiveness matrix -->
            <div class="bg-white rounded-xl border border-gray-200 p-6 mb-6">
              <div class="flex flex-wrap items-start justify-between gap-3 mb-1">
                <div>
                  <h2 class="font-bold" style="color:var(--ink)">Effectiveness by client</h2>
                  <p class="text-xs mt-1" style="color:var(--muted)">
                    Score is actual ÷ target. Promote and Network are campaign-to-date; Engage follows the period above.
                  </p>
                </div>
                <div class="no-print flex items-center gap-2">
                  <div class="flex bg-gray-100 rounded-lg p-1 gap-1 text-xs">
                    <button id="mode-chart" onclick="setMatrixMode('chart')" class="px-3 py-1.5 rounded-md font-semibold bg-white shadow-sm">Chart</button>
                    <button id="mode-table" onclick="setMatrixMode('table')" class="px-3 py-1.5 rounded-md text-gray-600">Table</button>
                  </div>
                </div>
              </div>
              <div id="matrix-chart" class="mt-5"></div>
              <div id="matrix-table" class="mt-5 hidden overflow-x-auto"></div>
            </div>

            <!-- Momentum -->
            <div class="bg-white rounded-xl border border-gray-200 p-6">
              <h2 class="font-bold" style="color:var(--ink)">Momentum — this month vs last month</h2>
              <p class="text-xs mt-1 mb-5" style="color:var(--muted)">Pace-adjusted: last month is scaled to the same number of days elapsed, so a mid-month reading is a fair comparison. Arrow and value carry the meaning; colour reinforces it.</p>
              <div id="momentum"></div>
            </div>

          </section>

          <!-- ============ VIEW: SUMMARY ============ -->
          <section id="view-summary" class="hidden">
            <div id="summary-row" class="bg-white rounded-xl border border-gray-200 p-5 mb-6"></div>
            <div id="cards-grid" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6"></div>
          </section>

        </div>
      </main>
    </div>

    <div id="tip" class="tip"></div>

    <script>
      // ---------- state ----------
      var currentPeriod = 'this-month';
      var currentView = 'effectiveness';
      var matrixMode = 'chart';
      var matrixSort = 'overall';
      var matrixDir = -1;
      var lastData = null;
      var overviewAverages = {};

      var PERIOD_GOAL = { week: 2.5, 'last-month': 10, 'this-month': 10, year: 120, all: 10 };
      var TARGET_POSTS_PER_DAY = 1;
      var TARGET_ACCEPTANCE = 20;
      var TARGET_INVITES_PER_WEEK = 100;

      // ---------- helpers ----------
      function periodLabel(p) {
        return { week:'Last Week', 'last-month':'Last Month', 'this-month':'This Month', year:'This Year', all:'All Time' }[p] || p;
      }
      function fmtNum(n) { n = n || 0; return n >= 1000 ? (n/1000).toFixed(1).replace(/\\.0$/,'') + 'k' : String(Math.round(n)); }
      function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]; }); }

      // RAG banding — the one place the thresholds live
      function band(score) {
        if (score === null || score === undefined) return 'none';
        if (score >= 80) return 'good';
        if (score >= 40) return 'warn';
        return 'crit';
      }
      var BAND_META = {
        good: { label: 'Good',      icon: 'fa-circle-check',        color: 'var(--good)', ink: 'var(--good-ink)', wash: 'var(--good-wash)' },
        warn: { label: 'OK',        icon: 'fa-triangle-exclamation',color: 'var(--warn)', ink: 'var(--warn-ink)', wash: 'var(--warn-wash)' },
        crit: { label: 'Off track', icon: 'fa-circle-xmark',        color: 'var(--crit)', ink: 'var(--crit-ink)', wash: 'var(--crit-wash)' },
        none: { label: 'Not set up',icon: 'fa-circle-minus',        color: 'var(--none)', ink: 'var(--none-ink)', wash: 'var(--none-wash)' }
      };
      var BAND_ORDER = ['good','warn','crit','none'];

      function svcOf(co) {
        var s = co.services || {};
        return {
          promote: s.promote !== false,
          network: s.network !== false,
          engage: s.engage !== false
        };
      }
      function scoreCompany(co) {
        var goal = PERIOD_GOAL[currentPeriod] || 10;
        var sel = svcOf(co);
        // A service scores only when the client subscribed to it (selected).
        // Unselected services are excluded entirely from the efficiency average.
        var promote = sel.promote ? (co.promoteConfigured ? (co.promotePostsPerDay / TARGET_POSTS_PER_DAY) * 100 : null) : null;
        var network = sel.network ? (co.networkConfigured ? (co.networkAcceptanceRate / TARGET_ACCEPTANCE) * 100 : null) : null;
        var engage  = sel.engage ? (co.periodLeads / goal) * 100 : null;
        var parts = [promote, network, engage].filter(function(v){ return v !== null; });
        var overall = parts.length ? parts.reduce(function(a,b){ return a+b; }, 0) / parts.length : null;
        return { promote: promote, network: network, engage: engage, overall: overall, goal: goal, sel: sel };
      }

      // status chip — icon + label + value, never colour alone
      function chip(scoreBand, text) {
        var m = BAND_META[scoreBand];
        return '<span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap"'
             + ' style="background:' + m.wash + ';color:' + m.ink + '">'
             + '<i class="fas ' + m.icon + '" style="color:' + m.color + '"></i>' + esc(text) + '</span>';
      }

      // ---------- tooltip layer ----------
      var tipEl = document.getElementById('tip');
      function showTip(html, ev) {
        tipEl.innerHTML = html; tipEl.classList.add('on');
        var x = ev.clientX + 14, y = ev.clientY + 14;
        var r = tipEl.getBoundingClientRect();
        if (x + r.width > window.innerWidth - 8) x = ev.clientX - r.width - 14;
        if (y + r.height > window.innerHeight - 8) y = ev.clientY - r.height - 14;
        tipEl.style.left = x + 'px'; tipEl.style.top = y + 'px';
      }
      function hideTip() { tipEl.classList.remove('on'); }
      document.addEventListener('mouseover', function(e) {
        var t = e.target.closest('[data-tip]');
        if (t) showTip(t.getAttribute('data-tip'), e);
      });
      document.addEventListener('mousemove', function(e) {
        var t = e.target.closest('[data-tip]');
        if (t) showTip(t.getAttribute('data-tip'), e); else hideTip();
      });
      document.addEventListener('focusin', function(e) {
        var t = e.target.closest('[data-tip]');
        if (t) { var r = t.getBoundingClientRect(); showTip(t.getAttribute('data-tip'), { clientX: r.left, clientY: r.bottom }); }
      });
      document.addEventListener('focusout', hideTip);

      // ---------- view switching ----------
      function switchView(v) {
        currentView = v;
        ['effectiveness','summary'].forEach(function(name) {
          document.getElementById('view-' + name).classList.toggle('hidden', name !== v);
          var nav = document.getElementById('nav-' + name);
          if (nav) { nav.classList.toggle('active', name === v); nav.classList.toggle('text-blue-100', name !== v); }
        });
        var t = document.getElementById('view-title'), s = document.getElementById('view-sub');
        if (v === 'effectiveness') {
          t.textContent = 'Campaign Effectiveness';
          s.textContent = 'How every client campaign is performing against its targets.';
        } else {
          t.textContent = 'Summary';
          s.textContent = 'One card per client, with the raw numbers behind each channel.';
        }
        if (lastData) render(lastData);
      }

      document.querySelectorAll('.period-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
          document.querySelectorAll('.period-btn').forEach(function(b) { b.classList.remove('active'); b.classList.add('text-gray-600'); });
          btn.classList.add('active'); btn.classList.remove('text-gray-600');
          currentPeriod = btn.dataset.period;
          loadOverview(currentPeriod);
        });
      });

      function setMatrixMode(m) {
        matrixMode = m;
        document.getElementById('matrix-chart').classList.toggle('hidden', m !== 'chart');
        document.getElementById('matrix-table').classList.toggle('hidden', m !== 'table');
        document.getElementById('mode-chart').className = m === 'chart'
          ? 'px-3 py-1.5 rounded-md font-semibold bg-white shadow-sm' : 'px-3 py-1.5 rounded-md text-gray-600';
        document.getElementById('mode-table').className = m === 'table'
          ? 'px-3 py-1.5 rounded-md font-semibold bg-white shadow-sm' : 'px-3 py-1.5 rounded-md text-gray-600';
      }
      function setSort(key) {
        if (matrixSort === key) matrixDir = -matrixDir; else { matrixSort = key; matrixDir = -1; }
        if (lastData) render(lastData);
      }

      // ---------- renderers ----------
      function renderLegend() {
        document.getElementById('rag-legend').innerHTML = BAND_ORDER.map(function(b) {
          var m = BAND_META[b];
          return '<span class="inline-flex items-center gap-1.5" style="color:var(--ink2)">'
               + '<i class="fas ' + m.icon + '" style="color:' + m.color + '"></i>' + m.label + '</span>';
        }).join('');
      }

      function renderHero(rows, data) {
        var scored = rows.filter(function(r){ return r.s.overall !== null; });
        var avg = scored.length ? Math.round(scored.reduce(function(a,r){ return a + r.s.overall; }, 0) / scored.length) : 0;
        var counts = { good:0, warn:0, crit:0, none:0 };
        rows.forEach(function(r){ counts[band(r.s.overall)]++; });
        var goal = PERIOD_GOAL[currentPeriod] || 10;
        var portfolioGoal = Math.round(goal * rows.length);
        var leads = data.totalPeriodLeads || 0;
        var leadsBand = band(portfolioGoal ? (leads / portfolioGoal) * 100 : null);

        function tile(label, value, sub, b, tip) {
          var m = BAND_META[b];
          return '<div class="bg-white rounded-xl border border-gray-200 p-5" ' + (tip ? 'data-tip="' + esc(tip) + '" tabindex="0"' : '') + '>'
            + '<p class="text-[11px] uppercase tracking-wider font-semibold mb-2" style="color:var(--muted)">' + esc(label) + '</p>'
            + '<p class="text-4xl font-extrabold leading-none" style="color:var(--ink)">' + value + '</p>'
            + '<div class="mt-3 flex items-center gap-1.5 text-xs font-semibold" style="color:' + m.ink + '">'
            + '<i class="fas ' + m.icon + '" style="color:' + m.color + '"></i>' + esc(sub) + '</div>'
            + '</div>';
        }

        document.getElementById('hero-tiles').innerHTML =
            tile('Portfolio effectiveness', avg + '<span class="text-xl font-bold" style="color:var(--muted)">%</span>',
                 BAND_META[band(avg)].label + ' overall', band(avg),
                 'Average of all client scores. 100% means every channel is hitting its target.')
          + tile('Clients on track', counts.good + '<span class="text-xl font-bold" style="color:var(--muted)">/' + rows.length + '</span>',
                 counts.good === rows.length ? 'All clients good' : (rows.length - counts.good) + ' below target',
                 counts.good === 0 ? 'crit' : (counts.good >= rows.length / 2 ? 'good' : 'warn'),
                 'Clients whose overall score is 80% or better.')
          + tile('Need attention', String(counts.crit),
                 counts.crit === 0 ? 'Nothing off track' : 'Below 40% of target', counts.crit === 0 ? 'good' : 'crit',
                 'Clients scoring under 40% of target — the ones to talk about first.')
          + tile('Leads — ' + periodLabel(currentPeriod), fmtNum(leads),
                 'Target ' + portfolioGoal + ' across ' + rows.length + ' clients', leadsBand,
                 'Total leads in the selected period against the combined target.');
      }

      function renderChannelHealth(rows) {
        var channels = [
          { key:'promote', name:'Promote', icon:'fa-bullhorn', target:'1 post / day' },
          { key:'network', name:'Network', icon:'fa-users',    target:'20% acceptance · 100 invites/wk' },
          { key:'engage',  name:'Engage',  icon:'fa-handshake',target:(PERIOD_GOAL[currentPeriod]||10) + ' meetings' }
        ];
        var html = '';
        channels.forEach(function(ch) {
          var buckets = { good:[], warn:[], crit:[], none:[] };
          rows.forEach(function(r) { buckets[band(r.s[ch.key])].push(r.co.name); });
          var total = rows.length || 1;

          html += '<div class="mb-5 last:mb-0">'
               + '<div class="flex items-baseline justify-between mb-2">'
               + '<span class="text-sm font-semibold" style="color:var(--ink)"><i class="fas ' + ch.icon + ' mr-2" style="color:var(--muted)"></i>' + ch.name + '</span>'
               + '<span class="text-xs" style="color:var(--muted)">target ' + esc(ch.target) + '</span>'
               + '</div>'
               + '<div class="flex items-stretch h-7">';

          BAND_ORDER.forEach(function(b) {
            var n = buckets[b].length;
            if (!n) return;
            var m = BAND_META[b];
            var pct = (n / total) * 100;
            var names = buckets[b].slice(0, 8).map(esc).join('<br>') + (buckets[b].length > 8 ? '<br>+' + (buckets[b].length - 8) + ' more' : '');
            var showLabel = pct >= 12;
            html += '<div class="seg rounded-[4px] flex items-center justify-center overflow-hidden" tabindex="0"'
                 + ' style="width:' + pct + '%;background:' + m.color + '"'
                 + ' data-tip="<b>' + m.label + ' — ' + n + ' client' + (n>1?'s':'') + '</b><br>' + names + '">'
                 + (showLabel ? '<span class="text-[11px] font-bold" style="color:' + (b==='warn'?'#3d2900':'#fff') + '">' + n + '</span>' : '')
                 + '</div>';
          });

          html += '</div></div>';
        });
        document.getElementById('channel-health').innerHTML = html;
      }

      function renderMatrix(rows) {
        var sorted = rows.slice().sort(function(a, b) {
          if (matrixSort === 'name') return a.co.name.localeCompare(b.co.name) * -matrixDir;
          var av, bv;
          if (matrixSort === 'leads') { av = a.co.periodLeads; bv = b.co.periodLeads; }
          else { av = a.s[matrixSort]; bv = b.s[matrixSort]; }
          av = (av === null || av === undefined) ? -1 : av;
          bv = (bv === null || bv === undefined) ? -1 : bv;
          return (av - bv) * matrixDir;
        });

        // --- chart view: one row per client, bar length = overall score, chips = per channel ---
        var chartHtml = '<div class="space-y-1">';
        sorted.forEach(function(r) {
          var b = band(r.s.overall);
          var m = BAND_META[b];
          var pct = r.s.overall === null ? 0 : Math.max(2, Math.min(100, r.s.overall));
          var scoreTxt = r.s.overall === null ? 'n/a' : Math.round(r.s.overall) + '%';
          var sel = svcOf(r.co);

          function cell(k, label, valueTxt, tip) {
            var cb = band(r.s[k]);
            var cm = BAND_META[cb];
            return '<div class="flex items-center gap-1.5 justify-center" tabindex="0" data-tip="' + esc(tip) + '">'
                 + '<i class="fas ' + cm.icon + ' text-[13px]" style="color:' + cm.color + '"></i>'
                 + '<span class="text-xs font-semibold tabular-nums" style="color:var(--ink2)">' + esc(valueTxt) + '</span></div>';
          }

          chartHtml += '<a href="/?company=' + encodeURIComponent(r.co.key) + '" class="cli-row grid items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-gray-50"'
            + ' style="grid-template-columns: minmax(140px,1.6fr) 1fr 1fr 1fr minmax(150px,1.4fr)">'
            + '<div class="min-w-0"><p class="text-sm font-semibold truncate" style="color:var(--ink)">' + esc(r.co.name) + '</p>'
            + '<p class="text-[11px]" style="color:var(--muted)">' + r.co.periodLeads + ' leads · ' + (r.co.campaignMonths||0) + ' mo</p></div>'
            + cell('promote','Promote', !sel.promote ? 'not in plan' : (r.co.promoteConfigured ? (r.co.promotePostsPerDay||0).toFixed(1) + '/d' : 'n/a'),
                   r.co.name + ' — Promote: ' + (!sel.promote ? 'not part of this client plan' : (r.co.promoteConfigured ? (r.co.promotePostsPerDay||0).toFixed(1) + ' posts/day against a target of 1/day (' + Math.round(r.s.promote) + '%)' : 'not set up')))
            + cell('network','Network', !sel.network ? 'not in plan' : (r.co.networkConfigured ? Math.round(r.co.networkAcceptanceRate) + '%' : 'n/a'),
                   r.co.name + ' — Network: ' + (!sel.network ? 'not part of this client plan' : (r.co.networkConfigured ? Math.round(r.co.networkAcceptanceRate) + '% acceptance against a ' + TARGET_ACCEPTANCE + '% target (' + Math.round(r.s.network) + '%). ' + r.co.networkInvitations + ' sent, ' + r.co.networkAccepted + ' accepted' : 'not set up')))
            + cell('engage','Engage', !sel.engage ? 'not in plan' : String(r.co.periodLeads),
                   r.co.name + ' — Engage: ' + (!sel.engage ? 'not part of this client plan' : r.co.periodLeads + ' leads against a target of ' + r.s.goal + ' for ' + periodLabel(currentPeriod) + ' (' + Math.round(r.s.engage) + '%)'))
            + '<div class="flex items-center gap-2" tabindex="0" data-tip="' + esc(r.co.name + ' — overall ' + scoreTxt + ' (' + m.label + '), the average of its configured channels') + '">'
            + '<div class="flex-1 h-2.5 rounded-full" style="background:#f0efec">'
            + '<div class="rowbar h-2.5 rounded-full" style="width:' + pct + '%;background:' + m.color + '"></div></div>'
            + '<span class="text-sm font-bold tabular-nums w-12 text-right" style="color:' + m.ink + '">' + scoreTxt + '</span>'
            + '</div>'
            + '</a>';
        });
        chartHtml += '</div>';

        // header row
        var head = '<div class="grid gap-3 px-2 pb-2 mb-1 border-b" style="border-color:var(--grid);grid-template-columns: minmax(140px,1.6fr) 1fr 1fr 1fr minmax(150px,1.4fr)">'
          + '<button onclick="setSort(\\'name\\')" class="text-left text-[11px] uppercase tracking-wider font-semibold hover:underline" style="color:var(--muted)">Client</button>'
          + '<button onclick="setSort(\\'promote\\')" class="text-[11px] uppercase tracking-wider font-semibold hover:underline" style="color:var(--muted)">Promote</button>'
          + '<button onclick="setSort(\\'network\\')" class="text-[11px] uppercase tracking-wider font-semibold hover:underline" style="color:var(--muted)">Network</button>'
          + '<button onclick="setSort(\\'engage\\')" class="text-[11px] uppercase tracking-wider font-semibold hover:underline" style="color:var(--muted)">Engage</button>'
          + '<button onclick="setSort(\\'overall\\')" class="text-right text-[11px] uppercase tracking-wider font-semibold hover:underline" style="color:var(--muted)">Overall score</button>'
          + '</div>';

        document.getElementById('matrix-chart').innerHTML = head + chartHtml;

        // --- table view (the WCAG-clean twin) ---
        var t = '<table class="w-full text-sm"><thead><tr class="border-b" style="border-color:var(--grid)">'
          + ['Client','Promote (posts/day)','Network (acceptance)','Engage (leads)','Overall','Status']
              .map(function(h,i){ return '<th class="' + (i? 'text-right':'text-left') + ' py-2 px-3 text-[11px] uppercase tracking-wider font-semibold" style="color:var(--muted)">' + h + '</th>'; }).join('')
          + '</tr></thead><tbody>';
        sorted.forEach(function(r) {
          var b = band(r.s.overall), m = BAND_META[b];
          var sel = svcOf(r.co);
          t += '<tr class="border-b" style="border-color:var(--grid)">'
            + '<td class="py-2 px-3 font-medium" style="color:var(--ink)">' + esc(r.co.name) + '</td>'
            + '<td class="py-2 px-3 text-right tabular-nums" style="color:var(--ink2)">' + (!sel.promote ? 'n/a' : (r.co.promoteConfigured ? (r.co.promotePostsPerDay||0).toFixed(1) : '—')) + '</td>'
            + '<td class="py-2 px-3 text-right tabular-nums" style="color:var(--ink2)">' + (!sel.network ? 'n/a' : (r.co.networkConfigured ? Math.round(r.co.networkAcceptanceRate) + '%' : '—')) + '</td>'
            + '<td class="py-2 px-3 text-right tabular-nums" style="color:var(--ink2)">' + (!sel.engage ? 'n/a' : (r.co.periodLeads + ' / ' + r.s.goal)) + '</td>'
            + '<td class="py-2 px-3 text-right tabular-nums font-semibold" style="color:var(--ink)">' + (r.s.overall === null ? '—' : Math.round(r.s.overall) + '%') + '</td>'
            + '<td class="py-2 px-3 text-right">' + chip(b, m.label) + '</td>'
            + '</tr>';
        });
        t += '</tbody></table>';
        document.getElementById('matrix-table').innerHTML = t;
      }

      // Always this-month vs last-month — both are period-independent on the API,
      // so this panel stays honest whatever the period filter says.
      // Month-to-date against a FULL previous month would make every client look
      // like it is collapsing on the 5th, so last month is scaled to the same
      // number of elapsed days before comparing.
      function pacedPrev(co) {
        var now = new Date();
        var elapsed = now.getDate();
        var daysLastMonth = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
        var factor = Math.min(1, elapsed / daysLastMonth);
        return (co.lastMonthLeads || 0) * factor;
      }
      function momentumDelta(co) { return (co.engageThisMonthLeads || 0) - pacedPrev(co); }

      function renderMomentum(rows) {
        var items = rows.slice().sort(function(a,b) { return momentumDelta(b.co) - momentumDelta(a.co); });
        var max = Math.max.apply(null, items.map(function(r){ return Math.abs(momentumDelta(r.co)); }).concat([1]));
        var html = '<div class="grid sm:grid-cols-2 gap-x-8 gap-y-1">';
        items.forEach(function(r) {
          var now = r.co.engageThisMonthLeads || 0;
          var prev = Math.round(pacedPrev(r.co) * 10) / 10;
          var d = Math.round((now - prev) * 10) / 10;
          var dir = d > 0 ? 'up' : (d < 0 ? 'down' : 'flat');
          var color = d > 0 ? 'var(--good)' : (d < 0 ? 'var(--crit)' : 'var(--none)');
          var ink   = d > 0 ? 'var(--good-ink)' : (d < 0 ? 'var(--crit-ink)' : 'var(--none-ink)');
          var icon  = d > 0 ? 'fa-arrow-trend-up' : (d < 0 ? 'fa-arrow-trend-down' : 'fa-minus');
          var w = (Math.abs(d) / max) * 50;
          html += '<div class="flex items-center gap-3 py-1.5" tabindex="0" data-tip="' + esc(r.co.name + ': ' + now + ' leads so far this month vs ' + prev + ' expected at last month\\u2019s pace (' + (r.co.lastMonthLeads||0) + ' over the full month)') + '">'
            + '<span class="text-sm truncate flex-1 min-w-0" style="color:var(--ink)">' + esc(r.co.name) + '</span>'
            + '<div class="flex items-center w-32 shrink-0">'
            + '<div class="w-1/2 flex justify-end"><div class="h-2 rounded-l-[4px]" style="width:' + (d<0?w*2:0) + '%;background:' + color + '"></div></div>'
            + '<div class="w-px h-3" style="background:var(--axis)"></div>'
            + '<div class="w-1/2"><div class="h-2 rounded-r-[4px]" style="width:' + (d>0?w*2:0) + '%;background:' + color + '"></div></div>'
            + '</div>'
            + '<span class="text-xs font-bold tabular-nums w-14 text-right shrink-0" style="color:' + ink + '">'
            + '<i class="fas ' + icon + ' mr-1"></i>' + (d>0?'+':'') + d + '</span>'
            + '</div>';
        });
        html += '</div>';
        document.getElementById('momentum').innerHTML = html;
      }

      function renderClientPicker(rows) {
        var sel = document.getElementById('client-jump');
        if (sel.options.length > 1) return;
        rows.slice().sort(function(a,b){ return a.co.name.localeCompare(b.co.name); }).forEach(function(r) {
          var o = document.createElement('option');
          o.value = r.co.key; o.textContent = r.co.name;
          sel.appendChild(o);
        });
      }

      function render(data) {
        var rows = data.companies.map(function(co) { return { co: co, s: scoreCompany(co) }; });
        renderClientPicker(rows);
        if (currentView === 'effectiveness') {
          renderLegend();
          renderHero(rows, data);
          renderChannelHealth(rows);
          renderMatrix(rows);
          renderMomentum(rows);
        } else {
          renderSummary(data);
          renderCards(data.companies);
        }
        document.getElementById('updated-at').innerHTML = '<i class="fas fa-clock mr-1"></i>Updated ' + new Date().toLocaleTimeString();
      }
            function renderSummary(data) {
                var avg = data.averages || {};
                document.getElementById('summary-row').innerHTML = '<div class="flex flex-wrap gap-8">'
                    + '<div>'
                    + '<p class="text-xs text-gray-500 uppercase font-semibold tracking-wide mb-1">Leads — ' + periodLabel(data.period) + '</p>'
                    + '<p class="text-4xl font-extrabold text-gray-900">' + data.totalPeriodLeads + '</p>'
                    + '</div>'
                    + '<div class="border-l border-gray-200 pl-8">'
                    + '<p class="text-xs text-gray-500 uppercase font-semibold tracking-wide mb-1">Last 7 Days</p>'
                    + '<p class="text-4xl font-extrabold text-gray-900">' + (data.totalWeekLeads || 0) + '</p>'
                    + '<p class="text-xs text-gray-400">avg ' + (avg.weekLeads || 0) + '/client</p>'
                    + '</div>'
                    + '<div class="border-l border-gray-200 pl-8">'
                    + '<p class="text-xs text-gray-500 uppercase font-semibold tracking-wide mb-1">Last Month</p>'
                    + '<p class="text-4xl font-extrabold text-gray-900">' + (data.totalLastMonthLeads || 0) + '</p>'
                    + '<p class="text-xs text-gray-400">avg ' + (avg.lastMonthLeads || 0) + '/client</p>'
                    + '</div>'
                    + '<div class="border-l border-gray-200 pl-8">'
                    + '<p class="text-xs text-gray-500 uppercase font-semibold tracking-wide mb-1">All-Time</p>'
                    + '<p class="text-4xl font-extrabold text-gray-900">' + data.totalAllLeads + '</p>'
                    + '</div>'
                    + '<div class="border-l border-gray-200 pl-8">'
                    + '<p class="text-xs text-gray-500 uppercase font-semibold tracking-wide mb-1">Active Clients</p>'
                    + '<p class="text-4xl font-extrabold text-gray-900">' + data.companies.length + '</p>'
                    + '</div>'
                    + '</div>'
                    + '<p class="text-xs text-gray-400 mt-2 sm:mt-0">'
                    + '<i class="fas fa-clock mr-1"></i>Updated ' + new Date().toLocaleTimeString()
                    + '</p>';
            }

            function renderCards(companies) {
                var grid = document.getElementById('cards-grid');
                if (!companies.length) {
                    grid.innerHTML = '<p class="col-span-3 text-center text-gray-400 py-16 text-lg">No company data available.</p>';
                    return;
                }
                var avg = overviewAverages;

                grid.innerHTML = companies.map(function(co) {
                    return renderSingleCard(co, avg);
                }).join('');
            }

            function renderSingleCard(co, avg) {
                    var errBadge = co.error ? '<span class="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full ml-2">API Error</span>' : '';

                    function kpiColor(val, target) {
                        var pct = target > 0 ? (val / target) * 100 : 0;
                        if (pct >= 100) return { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700', bar: 'bg-green-500', icon: 'text-green-500' };
                        if (pct >= 50)  return { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-700', bar: 'bg-yellow-400', icon: 'text-yellow-500' };
                        return { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-600', bar: 'bg-red-400', icon: 'text-red-500' };
                    }

                    function fmtNum(n) { return n >= 1000 ? (n/1000).toFixed(1).replace(/.0$/,'') + 'k' : String(n); }

                    var durationBadge = co.campaignMonths > 0
                        ? '<span class="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full"><i class="fas fa-clock mr-1"></i>' + co.campaignMonths + ' mo</span>'
                        : '';

                    var periodGoalVal = { week: 2.5, 'last-month': 10, 'this-month': 10, year: 120, all: 10 }[currentPeriod] || 10;
                    var engageVal = co.periodLeads || 0;
                    var engageC = kpiColor(engageVal, periodGoalVal);
                    var engagePct = Math.min(Math.round((engageVal / periodGoalVal) * 100), 100);

                    var html = '<div class="bg-white rounded-xl shadow-md border border-gray-100 hover:shadow-lg transition-shadow flex flex-col overflow-hidden">';

                    // Header
                    html += '<div class="px-5 pt-5 pb-3 flex items-center justify-between">'
                        + '<h3 class="text-base font-bold text-gray-800 leading-tight truncate">' + co.name + errBadge + '</h3>'
                        + durationBadge
                        + '</div>';

                    // Main KPI: Leads for selected period
                    html += '<div class="px-5 pb-3">'
                        + '<div class="flex items-end justify-between mb-1">'
                        + '<span class="text-xs text-gray-400 uppercase font-semibold">' + periodLabel(currentPeriod) + '</span>'
                        + '<span class="text-lg font-extrabold ' + engageC.text + '">' + engageVal + '<span class="text-xs font-normal text-gray-400">/' + periodGoalVal + '</span></span>'
                        + '</div>'
                        + '<div class="w-full bg-gray-100 rounded-full h-2"><div class="' + engageC.bar + ' h-2 rounded-full transition-all" style="width:' + engagePct + '%"></div></div>'
                        + '</div>';

                    // 3-column channel stats
                    html += '<div class="grid grid-cols-3 divide-x divide-gray-100 border-t border-gray-100">';

                    // PROMOTE
                    html += '<div class="px-3 py-3">'
                        + '<p class="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-2 text-center"><i class="fas fa-bullhorn text-orange-400 mr-1"></i>Promote</p>';
                    if (co.promoteConfigured) {
                        html += '<div class="space-y-0.5 text-center">'
                            + '<p class="text-lg font-bold text-gray-800">' + (co.promotePostsPerDay || 0) + '<span class="text-[10px] text-gray-400">/day</span></p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.promoteTotalPosts || 0) + ' posts</p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.promoteTotalImpressions || 0) + ' impr.</p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.promoteFollowers || 0) + ' followers</p>'
                            + '</div>';
                    } else {
                        html += '<p class="text-sm text-gray-300 text-center mt-2">N/A</p>';
                    }
                    html += '</div>';

                    // NETWORK
                    html += '<div class="px-3 py-3">'
                        + '<p class="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-2 text-center"><i class="fas fa-user-plus text-blue-400 mr-1"></i>Network</p>';
                    if (co.networkStraightInConfigured) {
                        html += '<div class="space-y-0.5 text-center">'
                            + '<p class="text-lg font-bold text-gray-800">' + (co.networkAcceptanceRate || 0) + '<span class="text-[10px] text-gray-400">%</span></p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.networkInvitations || 0) + ' conn. sent</p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.networkAccepted || 0) + ' accepted</p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.networkMessages || 0) + ' messages</p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.networkOpportunities || 0) + ' opportunities</p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.networkFollowUps || 0) + ' follow-ups</p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.networkInmails || 0) + ' InMails</p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.networkPageInvites || 0) + ' page inv.</p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.networkProfileVisits || 0) + ' profile visits</p>'
                            + '</div>';
                    } else if (co.networkConfigured) {
                        html += '<div class="space-y-0.5 text-center">'
                            + '<p class="text-lg font-bold text-gray-800">' + (co.networkAcceptanceRate || 0) + '<span class="text-[10px] text-gray-400">%</span></p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.networkInvitations || 0) + ' sent</p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.networkAccepted || 0) + ' accepted</p>'
                            + '</div>';
                    } else {
                        html += '<p class="text-sm text-gray-300 text-center mt-2">N/A</p>';
                    }
                    html += '</div>';

                    // ENGAGE (Streak pipeline)
                    html += '<div class="px-3 py-3">'
                        + '<p class="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-2 text-center"><i class="fas fa-handshake text-green-400 mr-1"></i>Engage</p>';
                    if (co.totalLeads > 0 || co.engageThisMonthLeads > 0) {
                        html += '<div class="space-y-0.5 text-center">'
                            + '<p class="text-lg font-bold text-gray-800">' + (co.engageMeetingsPct || 0) + '<span class="text-[10px] text-gray-400">%</span></p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.engageThisMonthLeads || 0) + ' this month</p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.weekLeads || 0) + ' this week</p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.totalLeads || 0) + ' total leads</p>'
                            + '</div>';
                    } else {
                        html += '<p class="text-sm text-gray-300 text-center mt-2">N/A</p>';
                    }
                    html += '</div>';
                    html += '</div>';

                    // Footer
                    html += '<div class="px-5 py-3 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between mt-auto">'
                        + '<div class="flex items-center gap-3">'
                        + '<span class="text-xs text-gray-500"><i class="fas fa-database text-gray-300 mr-1"></i>' + fmtNum(co.totalLeads) + ' leads</span>'
                        + '<span class="text-xs text-gray-500"><i class="fas fa-bolt text-yellow-400 mr-1"></i>' + co.recentActivity + ' this week</span>'
                        + '</div>'
                        + '<a href="/?company=' + co.key + '" class="inline-flex items-center bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg px-4 py-2 text-xs font-semibold transition-all shadow">'
                        + '<i class="fas fa-chart-line mr-1.5"></i>Dashboard'
                        + '</a>'
                        + '</div>';

                    html += '</div>';
                    return html;
            }

      // ---------- data ----------
      async function loadOverview(period) {
        document.getElementById('error-state').classList.add('hidden');
        var main = document.querySelector('main');
        if (lastData) { main.classList.add('refetching'); }   // hold previous render, no skeleton flash
        try {
          var res = await fetch('/api/overview?period=' + period);
          if (res.status === 401) { window.location.href = '/login?next=' + encodeURIComponent('/overview'); return; }
          if (!res.ok) throw new Error('HTTP ' + res.status);
          var data = await res.json();
          overviewAverages = data.averages || {};
          data.companies.sort(function(a, b) {
            if (a.error && !b.error) return 1;
            if (!a.error && b.error) return -1;
            return (b.firstLeadTs || 0) - (a.firstLeadTs || 0);
          });
          lastData = data;
          render(data);
        } catch (err) {
          document.getElementById('error-message').textContent = err.message;
          document.getElementById('error-state').classList.remove('hidden');
        } finally {
          main.classList.remove('refetching');
        }
      }

      loadOverview(currentPeriod);
    <\/script>
    <script src="/static/overview-v2.js"><\/script>
    </body>
    </html>
  `));W.get("/",async e=>{const t=ms(e.req.header("Cookie"),$n);return(t?await ps(e.env,t):null)?e.req.query("company")?e.html(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Gershon CRM - Client Dashboard</title>
        <script src="https://cdn.tailwindcss.com"><\/script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"><\/script>
        <script src="https://cdn.jsdelivr.net/npm/chartjs-plugin-datalabels@2.2.0/dist/chartjs-plugin-datalabels.min.js"><\/script>
        <style>
            @media print {
                .no-print { display: none !important; }
                .page-break { page-break-before: always; }
                body { margin: 0; padding: 20px; }
                table { page-break-inside: avoid; }
                .print-header { margin-bottom: 30px; }
                @page { margin: 1cm; }
            }
            .print-table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            .print-table th { background-color: #f3f4f6; padding: 12px 8px; text-align: left; font-weight: 600; border-bottom: 2px solid #e5e7eb; }
            .print-table td { padding: 10px 8px; border-bottom: 1px solid #e5e7eb; }
            .print-table tr:hover { background-color: #f9fafb; }
        </style>
    </head>
    <body class="bg-gray-50 min-h-screen">
        <!-- Fixed Left Sidebar -->
        <aside id="sidebar" class="fixed top-0 left-0 h-full w-56 bg-gradient-to-b from-blue-700 to-indigo-800 text-white flex flex-col z-50 shadow-xl">
            <!-- Brand -->
            <div class="px-5 pt-6 pb-4 border-b border-blue-600/40">
                <div class="flex items-center mb-1">
                    <i class="fas fa-chart-line text-xl mr-2"></i>
                    <span class="font-bold text-lg">Gershon CRM</span>
                </div>
                <h1 id="dashboard-title" class="text-xs text-blue-200 font-medium">Client Dashboard</h1>
                <span class="inline-block bg-white/15 text-blue-100 font-semibold text-[10px] px-2 py-0.5 rounded-full mt-1 tracking-wide">
                    v1.4.56
                </span>
            </div>

            <!-- Company Selector -->
            <div class="px-4 py-3 border-b border-blue-600/40">
                <label class="text-blue-200 text-[10px] uppercase tracking-wider font-semibold block mb-1">Company</label>
                <select id="company-selector" onchange="switchCompany(this.value)" class="w-full bg-blue-600/50 text-white rounded px-2 py-1.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-300 border border-blue-500/40">
                    <!-- Populated dynamically -->
                </select>
            </div>

            <!-- Navigation -->
            <nav class="flex-1 overflow-y-auto py-3 px-2">
                <button onclick="switchView('executive')" id="tab-executive" class="sidebar-nav active w-full flex items-center px-3 py-2.5 rounded-lg text-sm font-medium text-white bg-white/15 mb-0.5 transition-colors">
                    <i class="fas fa-tachometer-alt w-5 mr-2.5 text-center"></i>Dashboard
                </button>

                <div class="mt-3 mb-1 px-3">
                    <span class="text-blue-300/60 text-[10px] uppercase tracking-wider font-semibold">Channels</span>
                </div>
                <button onclick="switchView('promote')" id="tab-promote" class="sidebar-nav w-full flex items-center px-3 py-2.5 rounded-lg text-sm font-medium text-blue-100 hover:bg-white/10 mb-0.5 transition-colors">
                    <i class="fas fa-bullhorn w-5 mr-2.5 text-center"></i>Promote
                </button>
                <button onclick="switchView('network')" id="tab-network" class="sidebar-nav w-full flex items-center px-3 py-2 rounded-lg text-sm font-medium text-blue-100 hover:bg-white/10 mb-0.5 transition-colors">
                    <i class="fas fa-users w-5 mr-2.5 text-center"></i>Network
                </button>
                <div class="pl-9 space-y-0.5 mb-1">
                    <button onclick="switchView('network')" class="sidebar-sub w-full flex items-center px-2 py-1.5 rounded text-xs text-blue-200 hover:bg-white/10 transition-colors">
                        <i class="fas fa-paper-plane w-4 mr-2 text-center text-[10px]"></i>Messaging
                    </button>
                </div>
                <button onclick="switchView('engage')" id="tab-engage" class="sidebar-nav w-full flex items-center px-3 py-2.5 rounded-lg text-sm font-medium text-blue-100 hover:bg-white/10 mb-0.5 transition-colors">
                    <i class="fas fa-handshake w-5 mr-2.5 text-center"></i>Engage
                </button>

                <div class="mt-3 mb-1 px-3">
                    <span class="text-blue-300/60 text-[10px] uppercase tracking-wider font-semibold">Tools</span>
                </div>
                <button onclick="switchView('onboarding')" id="tab-onboarding" class="sidebar-nav w-full flex items-center px-3 py-2.5 rounded-lg text-sm font-medium text-blue-100 hover:bg-white/10 mb-0.5 transition-colors">
                    <i class="fas fa-rocket w-5 mr-2.5 text-center"></i>Onboarding
                </button>
                <button onclick="switchView('print')" id="tab-print" class="sidebar-nav w-full flex items-center px-3 py-2.5 rounded-lg text-sm font-medium text-blue-100 hover:bg-white/10 mb-0.5 transition-colors">
                    <i class="fas fa-file-export w-5 mr-2.5 text-center"></i>Export
                </button>
                <button onclick="switchView('report')" id="tab-report" class="sidebar-nav w-full flex items-center px-3 py-2.5 rounded-lg text-sm font-medium text-blue-100 hover:bg-white/10 mb-0.5 transition-colors">
                    <i class="fas fa-chart-bar w-5 mr-2.5 text-center"></i>Report
                </button>
                <button onclick="switchView('settings')" id="tab-settings" class="sidebar-nav w-full flex items-center px-3 py-2.5 rounded-lg text-sm font-medium text-blue-100 hover:bg-white/10 mb-0.5 transition-colors">
                    <i class="fas fa-cog w-5 mr-2.5 text-center"></i>Settings
                </button>
            </nav>

            <!-- Sidebar Bottom Actions -->
            <div class="px-3 py-2 border-t border-blue-600/40 space-y-1">
                <button onclick="refreshDashboard()" class="w-full flex items-center px-3 py-1.5 rounded-lg text-[11px] font-medium text-blue-200 hover:bg-white/10 transition-colors">
                    <i class="fas fa-sync-alt w-4 mr-2 text-center"></i>Refresh
                </button>
                <a href="/overview" class="flex items-center px-3 py-1.5 rounded-lg text-[11px] font-medium text-blue-200 hover:bg-white/10 transition-colors">
                    <i class="fas fa-th-large w-4 mr-2 text-center"></i>Overview
                </a>
                <a href="/admin" class="flex items-center px-3 py-1.5 rounded-lg text-[11px] font-medium text-blue-200 hover:bg-white/10 transition-colors">
                    <i class="fas fa-shield-alt w-4 mr-2 text-center"></i>Admin
                </a>
                <a id="open-chat-btn" href="#" target="_blank" class="hidden items-center px-3 py-1.5 rounded-lg text-[11px] font-medium text-blue-200 hover:bg-white/10 transition-colors">
                    <i class="fas fa-comments w-4 mr-2 text-center"></i>Chat
                </a>
                <a href="/api/auth/logout" class="flex items-center px-3 py-1.5 rounded-lg text-[11px] font-medium text-blue-200 hover:bg-white/10 transition-colors">
                    <i class="fas fa-right-from-bracket w-4 mr-2 text-center"></i>Sign out
                </a>
            </div>

            <!-- Demo + Logout -->
            <div class="px-3 py-3 border-t border-blue-600/40">
                <button onclick="toggleDemoMode()" id="demo-mode-btn" class="w-full flex items-center justify-center px-3 py-2 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-white mb-2 transition-colors shadow">
                    <i class="fas fa-play-circle mr-2"></i>Demo Mode
                </button>
                <div class="flex items-center justify-between">
                    <p class="text-blue-300/50 text-[9px]">
                        <span id="last-updated" class="font-semibold">Loading...</span>
                    </p>
                    <button onclick="window.location.href='/overview'" class="text-blue-200 hover:text-white text-[11px] font-medium transition-colors">
                        <i class="fas fa-sign-out-alt mr-1"></i>Logout
                    </button>
                </div>
            </div>
        </aside>

        <!-- Main Content Area -->
        <div class="ml-56 min-h-screen">
        <div class="container mx-auto px-6 py-6">

            <!-- Loading State -->
            <div id="loading" class="text-center py-12">
                <i class="fas fa-spinner fa-spin text-5xl text-blue-600 mb-4"></i>
                <p class="text-gray-600 text-lg">Loading pipeline data...</p>
            </div>

            <!-- Error State -->
            <div id="error" class="hidden bg-red-50 border border-red-200 rounded-lg p-6">
                <div class="flex items-center">
                    <i class="fas fa-exclamation-circle text-red-500 text-2xl mr-3"></i>
                    <div>
                        <h3 class="text-red-800 font-semibold">Error Loading Data</h3>
                        <p id="error-message" class="text-red-600"></p>
                    </div>
                </div>
            </div>

            <!-- Dashboard Content -->
            <div id="dashboard" class="hidden">

                <!-- EXECUTIVE DASHBOARD View -->
                <div id="view-executive" class="view-content">
                    <div class="mb-6">
                        <h2 class="text-2xl font-bold text-gray-800 mb-2 flex items-center">
                            <i class="fas fa-tachometer-alt text-blue-600 mr-3"></i>
                            <span id="exec-company-name">Company</span> — Campaign Dashboard
                        </h2>
                        <p class="text-gray-500 text-sm">Executive summary of campaign performance vs targets</p>
                    </div>

                    <!-- KPI Cards Row -->
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <!-- Acceptance Rate -->
                        <div class="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500">
                            <div class="flex items-center justify-between mb-2">
                                <span class="text-sm font-medium text-gray-500 uppercase tracking-wide">Acceptance Rate</span>
                                <i class="fas fa-user-plus text-blue-400 text-lg"></i>
                            </div>
                            <div class="text-3xl font-bold text-gray-900 mb-1" id="exec-acceptance-rate">—</div>
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-400">Target: 20%</span>
                                <span id="exec-acceptance-badge" class="text-xs font-semibold px-2 py-1 rounded-full bg-gray-100 text-gray-500">—</span>
                            </div>
                            <div class="w-full bg-gray-200 rounded-full h-2 mt-3">
                                <div id="exec-acceptance-bar" class="h-2 rounded-full bg-blue-500 transition-all" style="width:0%"></div>
                            </div>
                        </div>

                        <!-- Leads per Month -->
                        <div class="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500">
                            <div class="flex items-center justify-between mb-2">
                                <span class="text-sm font-medium text-gray-500 uppercase tracking-wide">Leads / Month</span>
                                <i class="fas fa-chart-line text-green-400 text-lg"></i>
                            </div>
                            <div class="text-3xl font-bold text-gray-900 mb-1" id="exec-leads-month">—</div>
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-400">Target: 10/mo</span>
                                <span id="exec-leads-badge" class="text-xs font-semibold px-2 py-1 rounded-full bg-gray-100 text-gray-500">—</span>
                            </div>
                            <div class="w-full bg-gray-200 rounded-full h-2 mt-3">
                                <div id="exec-leads-bar" class="h-2 rounded-full bg-green-500 transition-all" style="width:0%"></div>
                            </div>
                        </div>

                        <!-- Followers per Month -->
                        <div class="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500">
                            <div class="flex items-center justify-between mb-2">
                                <span class="text-sm font-medium text-gray-500 uppercase tracking-wide">Followers / Month</span>
                                <i class="fas fa-users text-purple-400 text-lg"></i>
                            </div>
                            <div class="text-3xl font-bold text-gray-900 mb-1" id="exec-followers-month">—</div>
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-400">Target: 100/mo</span>
                                <span id="exec-followers-badge" class="text-xs font-semibold px-2 py-1 rounded-full bg-gray-100 text-gray-500">—</span>
                            </div>
                            <div class="w-full bg-gray-200 rounded-full h-2 mt-3">
                                <div id="exec-followers-bar" class="h-2 rounded-full bg-purple-500 transition-all" style="width:0%"></div>
                            </div>
                        </div>

                        <!-- Posts per Day -->
                        <div class="bg-white rounded-xl shadow-lg p-6 border-l-4 border-orange-500">
                            <div class="flex items-center justify-between mb-2">
                                <span class="text-sm font-medium text-gray-500 uppercase tracking-wide">Posts / Day</span>
                                <i class="fas fa-pen-fancy text-orange-400 text-lg"></i>
                            </div>
                            <div class="text-3xl font-bold text-gray-900 mb-1" id="exec-posts-day">Coming Soon</div>
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-400">Target: 1/day</span>
                                <span id="exec-posts-badge" class="text-xs font-semibold px-2 py-1 rounded-full bg-yellow-100 text-yellow-700">Pending</span>
                            </div>
                            <div class="w-full bg-gray-200 rounded-full h-2 mt-3">
                                <div id="exec-posts-bar" class="h-2 rounded-full bg-orange-500 transition-all" style="width:0%"></div>
                            </div>
                        </div>
                    </div>

                    <!-- Channel Summary Row -->
                    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                        <!-- NETWORK Summary -->
                        <div class="bg-white rounded-xl shadow p-6">
                            <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-project-diagram text-blue-500 mr-2"></i>Network (LinkedIn)
                            </h3>
                            <div id="exec-network-summary" class="space-y-3">
                                <div class="flex justify-between"><span class="text-gray-500">Total Invitations</span><span class="font-semibold" id="exec-net-invitations">—</span></div>
                                <div class="flex justify-between"><span class="text-gray-500">Accepted</span><span class="font-semibold" id="exec-net-accepted">—</span></div>
                                <div class="flex justify-between"><span class="text-gray-500">Avg Rate</span><span class="font-semibold" id="exec-net-rate">—</span></div>
                            </div>
                        </div>

                        <!-- ENGAGE Summary -->
                        <div class="bg-white rounded-xl shadow p-6">
                            <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-handshake text-green-500 mr-2"></i>Engage (Pipeline)
                            </h3>
                            <div id="exec-engage-summary" class="space-y-3">
                                <div class="flex justify-between"><span class="text-gray-500">Total Leads</span><span class="font-semibold" id="exec-eng-leads">—</span></div>
                                <div class="flex justify-between"><span class="text-gray-500">Campaign Duration</span><span class="font-semibold" id="exec-eng-duration">—</span></div>
                                <div class="flex justify-between"><span class="text-gray-500">Avg Leads/Month</span><span class="font-semibold" id="exec-eng-avg">—</span></div>
                            </div>
                        </div>
                    </div>
                </div>


                                <!-- PROMOTE View -->
                <div id="view-promote" class="view-content hidden">
                    <!-- Platform tabs -->
                    <div class="flex space-x-2 mb-6">
                        <button onclick="switchPlatform('linkedin')" id="ptab-linkedin"
                            class="platform-tab flex items-center px-5 py-2.5 rounded-lg text-sm font-semibold border-2 border-blue-600 bg-blue-600 text-white transition-all">
                            <i class="fab fa-linkedin mr-2"></i>LinkedIn
                        </button>
                        <button onclick="switchPlatform('twitter')" id="ptab-twitter"
                            class="platform-tab flex items-center px-5 py-2.5 rounded-lg text-sm font-semibold border-2 border-gray-300 text-gray-400 bg-white cursor-not-allowed transition-all" disabled>
                            <i class="fab fa-x-twitter mr-2"></i>Twitter / X
                            <span class="ml-2 text-xs bg-gray-100 text-gray-400 px-2 py-0.5 rounded-full">Soon</span>
                        </button>
                        <button onclick="switchPlatform('gmb')" id="ptab-gmb"
                            class="platform-tab flex items-center px-5 py-2.5 rounded-lg text-sm font-semibold border-2 border-gray-300 text-gray-400 bg-white cursor-not-allowed transition-all" disabled>
                            <i class="fab fa-google mr-2"></i>Google My Business
                            <span class="ml-2 text-xs bg-gray-100 text-gray-400 px-2 py-0.5 rounded-full">Soon</span>
                        </button>
                    </div>

                    <!-- Loading / Error states -->
                    <div id="promote-loading" class="hidden text-center py-16">
                        <i class="fas fa-spinner fa-spin text-4xl text-blue-500 mb-4"></i>
                        <p class="text-gray-500">Loading promote data...</p>
                    </div>
                    <div id="promote-error" class="hidden bg-red-50 border-l-4 border-red-500 p-6 rounded-lg">
                        <p class="font-semibold text-red-800"><i class="fas fa-exclamation-circle mr-2"></i>Could not load promote data</p>
                        <p id="promote-error-msg" class="text-red-600 text-sm mt-1"></p>
                        <p class="text-xs text-red-500 mt-2">Make sure the PROMOTE URL is set in Settings for this company.</p>
                    </div>

                    <!-- LinkedIn content -->
                    <div id="promote-linkedin" class="hidden">
                        <!-- KPI highlight cards -->
                        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                            <!-- Followers -->
                            <div class="bg-white rounded-xl shadow p-5 border-t-4 border-blue-500">
                                <p class="text-xs font-semibold text-gray-500 uppercase mb-1">Followers Now</p>
                                <p id="p-followers-now" class="text-3xl font-bold text-gray-800">—</p>
                                <p id="p-followers-growth" class="text-sm text-green-600 font-medium mt-1">—</p>
                                <p id="p-followers-start" class="text-xs text-gray-400 mt-0.5">—</p>
                            </div>
                            <!-- Posts / week -->
                            <div class="bg-white rounded-xl shadow p-5 border-t-4 border-yellow-500">
                                <p class="text-xs font-semibold text-gray-500 uppercase mb-1">Avg Posts / Week</p>
                                <p id="p-posts-per-week" class="text-3xl font-bold text-gray-800">—</p>
                                <div id="p-posts-goal-bar" class="mt-2"></div>
                                <p id="p-posts-total" class="text-xs text-gray-400 mt-1">—</p>
                            </div>
                            <!-- Engagement rate -->
                            <div class="bg-white rounded-xl shadow p-5 border-t-4 border-purple-500">
                                <p class="text-xs font-semibold text-gray-500 uppercase mb-1">Avg Engagement</p>
                                <p id="p-eng-rate" class="text-3xl font-bold text-gray-800">—</p>
                                <p id="p-eng-total" class="text-sm text-gray-500 mt-1">—</p>
                                <p id="p-eng-breakdown" class="text-xs text-gray-400 mt-0.5">—</p>
                            </div>
                            <!-- Impressions -->
                            <div class="bg-white rounded-xl shadow p-5 border-t-4 border-green-500">
                                <p class="text-xs font-semibold text-gray-500 uppercase mb-1">Total Impressions</p>
                                <p id="p-impressions" class="text-3xl font-bold text-gray-800">—</p>
                                <p id="p-reach" class="text-sm text-gray-500 mt-1">—</p>
                                <p id="p-date-range" class="text-xs text-gray-400 mt-0.5">—</p>
                            </div>
                        </div>

                        <!-- Charts row 1 -->
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            <!-- Followers growth -->
                            <div class="bg-white rounded-xl shadow p-5">
                                <h3 class="text-sm font-bold text-gray-700 mb-4 flex items-center">
                                    <i class="fas fa-user-plus text-blue-500 mr-2"></i>Follower Growth
                                </h3>
                                <div class="relative h-48">
                                    <canvas id="p-chart-followers"></canvas>
                                </div>
                            </div>
                            <!-- Weekly posts vs goal -->
                            <div class="bg-white rounded-xl shadow p-5">
                                <h3 class="text-sm font-bold text-gray-700 mb-1 flex items-center">
                                    <i class="fas fa-calendar-check text-yellow-500 mr-2"></i>Weekly Posts vs Goal
                                    <span class="ml-auto text-xs font-normal text-gray-400">Goal: 5/week</span>
                                </h3>
                                <div class="relative h-48 mt-3">
                                    <canvas id="p-chart-posts"></canvas>
                                </div>
                            </div>
                        </div>

                        <!-- Charts row 2 -->
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            <!-- Weekly engagements -->
                            <div class="bg-white rounded-xl shadow p-5">
                                <h3 class="text-sm font-bold text-gray-700 mb-4 flex items-center">
                                    <i class="fas fa-heart text-purple-500 mr-2"></i>Weekly Engagements
                                </h3>
                                <div class="relative h-48">
                                    <canvas id="p-chart-engagements"></canvas>
                                </div>
                            </div>
                            <!-- Weekly impressions -->
                            <div class="bg-white rounded-xl shadow p-5">
                                <h3 class="text-sm font-bold text-gray-700 mb-4 flex items-center">
                                    <i class="fas fa-eye text-green-500 mr-2"></i>Weekly Impressions &amp; Reach
                                </h3>
                                <div class="relative h-48">
                                    <canvas id="p-chart-impressions"></canvas>
                                </div>
                            </div>
                        </div>

                        <!-- Weekly posting consistency table -->
                        <div class="bg-white rounded-xl shadow p-5">
                            <h3 class="text-sm font-bold text-gray-700 mb-4 flex items-center">
                                <i class="fas fa-table text-indigo-500 mr-2"></i>Weekly Publishing Consistency
                                <span class="ml-auto text-xs font-normal text-gray-400">
                                    <span class="inline-block w-3 h-3 rounded-full bg-green-400 mr-1"></span>≥5
                                    <span class="inline-block w-3 h-3 rounded-full bg-yellow-400 mr-1 ml-2"></span>3–4
                                    <span class="inline-block w-3 h-3 rounded-full bg-red-400 mr-1 ml-2"></span>&lt;3
                                </span>
                            </h3>
                            <div id="p-weekly-table" class="overflow-x-auto"></div>
                        </div>
                    </div>
                </div>

                <!-- NETWORK View -->
                <div id="view-network" class="view-content hidden">
                    <div id="network-content">
                        <!-- Network content will be populated by JavaScript -->
                    </div>
                </div>

                <!-- ENGAGE View (formerly Overview) --><div id="view-engage" class="view-content hidden">
                <!-- Campaign Performance Summary Cards -->
                <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <!-- Total Leads Card -->
                    <div class="bg-white rounded-lg shadow p-6">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-gray-500 text-sm font-medium">Total Leads</p>
                                <p id="total-boxes" class="text-3xl font-bold text-gray-800 mt-1">0</p>
                            </div>
                            <div class="bg-blue-100 rounded-full p-3">
                                <i class="fas fa-users text-blue-600 text-2xl"></i>
                            </div>
                        </div>
                    </div>

                    <!-- Campaign Duration Card -->
                    <div class="bg-white rounded-lg shadow p-6">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-gray-500 text-sm font-medium">Campaign Duration</p>
                                <p id="campaign-months" class="text-3xl font-bold text-indigo-600 mt-1">0</p>
                                <p class="text-xs text-gray-500 mt-1">months running</p>
                            </div>
                            <div class="bg-indigo-100 rounded-full p-3">
                                <i class="fas fa-calendar-alt text-indigo-600 text-2xl"></i>
                            </div>
                        </div>
                    </div>

                    <!-- Average Leads per Month Card -->
                    <div class="bg-white rounded-lg shadow p-6">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-gray-500 text-sm font-medium">Avg Leads/Month</p>
                                <p id="avg-leads" class="text-3xl font-bold text-green-600 mt-1">0.0</p>
                                <p class="text-xs text-gray-500 mt-1">new leads/month</p>
                            </div>
                            <div class="bg-green-100 rounded-full p-3">
                                <i class="fas fa-chart-line text-green-600 text-2xl"></i>
                            </div>
                        </div>
                    </div>

                    <!-- Objective Achievement Card -->
                    <div class="bg-white rounded-lg shadow p-6">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-gray-500 text-sm font-medium">Objective Achievement</p>
                                <p id="objective-percentage" class="text-3xl font-bold text-purple-600 mt-1">0%</p>
                                <p class="text-xs text-gray-500 mt-1">of 10 leads/month</p>
                            </div>
                            <div id="objective-icon" class="bg-purple-100 rounded-full p-3">
                                <i class="fas fa-bullseye text-purple-600 text-2xl"></i>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Charts -->
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                    <div class="bg-white rounded-lg shadow p-6">
                        <h3 class="text-xl font-semibold text-gray-800 mb-4">
                            <i class="fas fa-chart-bar mr-2 text-blue-600"></i>
                            By Stage
                        </h3>
                        <canvas id="stageChart"></canvas>
                    </div>

                    <div class="bg-white rounded-lg shadow p-6">
                        <h3 class="text-xl font-semibold text-gray-800 mb-4">
                            <i class="fas fa-chart-bar mr-2 text-red-600"></i>
                            By FIT
                        </h3>
                        <canvas id="fitChart"></canvas>
                    </div>
                </div>

                <!-- Top Origins -->
                <div class="bg-white rounded-lg shadow p-6 mb-8">
                    <h3 class="text-xl font-semibold text-gray-800 mb-4">
                        <i class="fas fa-star mr-2 text-yellow-600"></i>
                        Top Origins
                    </h3>
                    <div id="origins-list" class="space-y-3"></div>
                </div>

                <!-- Recent Boxes -->
                <div class="bg-white rounded-lg shadow p-6">
                    <h3 class="text-xl font-semibold text-gray-800 mb-4">
                        <i class="fas fa-exclamation-circle mr-2 text-red-600"></i>
                        High FIT/INTEREST Opportunities
                    </h3>
                    <div class="overflow-x-auto">
                        <table class="min-w-full divide-y divide-gray-200">
                            <thead class="bg-gray-50">
                                <tr>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stage</th>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">FIT</th>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">INTEREST</th>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Last Updated</th>
                                </tr>
                            </thead>
                            <tbody id="recent-boxes" class="bg-white divide-y divide-gray-200"></tbody>
                        </table>
                    </div>
                </div>

                    <!-- Lead Velocity & Conversion Analysis -->
                    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
                        <!-- Monthly Lead Velocity -->
                        <div class="bg-white rounded-lg shadow p-6">
                            <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-tachometer-alt text-blue-500 mr-2"></i>Monthly Lead Velocity
                            </h3>
                            <div id="lead-velocity-chart" class="space-y-2">
                                <p class="text-gray-400 text-sm">Loading...</p>
                            </div>
                        </div>

                        <!-- Stage Conversion Rates -->
                        <div class="bg-white rounded-lg shadow p-6">
                            <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-filter text-green-500 mr-2"></i>Stage-to-Stage Conversion
                            </h3>
                            <div id="stage-conversion-chart" class="space-y-2">
                                <p class="text-gray-400 text-sm">Loading...</p>
                            </div>
                        </div>
                    </div>

                    <!-- Time in Stage Analysis -->
                    <div class="bg-white rounded-lg shadow p-6 mt-6">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <i class="fas fa-clock text-purple-500 mr-2"></i>Average Time in Stage
                        </h3>
                        <div id="time-in-stage-chart" class="space-y-2">
                            <p class="text-gray-400 text-sm">Loading...</p>
                        </div>
                    </div>
                </div>
                <!-- End ENGAGE View -->

                <!-- Print Report View -->
                <div id="view-print" class="view-content hidden">
                    <div class="bg-white rounded-lg shadow p-8">
                        <div class="flex justify-between items-center mb-6 no-print">
                            <h2 class="text-2xl font-bold text-gray-800">
                                <i class="fas fa-file-alt mr-2 text-blue-600"></i>
                                Complete Pipeline Report
                            </h2>
                            <button onclick="window.print()" class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg shadow flex items-center">
                                <i class="fas fa-print mr-2"></i>
                                Print Report
                            </button>
                        </div>

                        <!-- Print Header -->
                        <div class="print-header mb-8 pb-4 border-b-2 border-gray-200">
                            <h1 id="print-company-name" class="text-3xl font-bold text-gray-900 mb-2">Company Pipeline Report</h1>
                            <p class="text-gray-600">Generated on <span id="print-date"></span></p>
                        </div>

                        <!-- Campaign Summary Section -->
                        <div class="mb-8">
                            <h3 class="text-xl font-bold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-chart-bar mr-2 text-blue-600"></i>
                                Campaign Performance Summary
                            </h3>
                            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                                <div class="border border-gray-200 rounded-lg p-4">
                                    <p class="text-gray-600 text-sm font-medium">Total Leads</p>
                                    <p id="print-total-leads" class="text-2xl font-bold text-gray-900 mt-1">0</p>
                                </div>
                                <div class="border border-gray-200 rounded-lg p-4">
                                    <p class="text-gray-600 text-sm font-medium">Campaign Duration</p>
                                    <p id="print-duration" class="text-2xl font-bold text-indigo-600 mt-1">0 months</p>
                                </div>
                                <div class="border border-gray-200 rounded-lg p-4">
                                    <p class="text-gray-600 text-sm font-medium">Avg Leads/Month</p>
                                    <p id="print-avg-leads" class="text-2xl font-bold text-green-600 mt-1">0.0</p>
                                </div>
                                <div class="border border-gray-200 rounded-lg p-4">
                                    <p class="text-gray-600 text-sm font-medium">Objective Achievement</p>
                                    <p id="print-achievement" class="text-2xl font-bold text-purple-600 mt-1">0%</p>
                                </div>
                            </div>
                        </div>

                        <!-- Stage Distribution Section -->
                        <div class="mb-8">
                            <h3 class="text-xl font-bold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-layer-group mr-2 text-blue-600"></i>
                                Lead Distribution by Stage
                            </h3>
                            <div id="print-stage-table"></div>
                        </div>

                        <!-- FIT Distribution Section -->
                        <div class="mb-8">
                            <h3 class="text-xl font-bold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-check-circle mr-2 text-green-600"></i>
                                FIT Distribution
                            </h3>
                            <div id="print-fit-table"></div>
                        </div>

                        <!-- INTEREST Distribution Section -->
                        <div class="mb-8">
                            <h3 class="text-xl font-bold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-star mr-2 text-purple-600"></i>
                                INTEREST Distribution
                            </h3>
                            <div id="print-interest-table"></div>
                        </div>

                        <!-- Country Distribution Section -->
                        <div class="mb-8">
                            <h3 class="text-xl font-bold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-globe mr-2 text-blue-600"></i>
                                Geographic Distribution (Top 10)
                            </h3>
                            <div id="print-country-table"></div>
                        </div>

                        <!-- Monthly Performance Section -->
                        <div class="mb-8 page-break">
                            <h3 class="text-xl font-bold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-calendar-alt mr-2 text-indigo-600"></i>
                                Monthly Performance (Last 12 Months)
                            </h3>
                            <div id="print-monthly-table"></div>
                        </div>

                        <!-- High Value Opportunities Section -->
                        <div class="mb-8">
                            <h3 class="text-xl font-bold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-trophy mr-2 text-yellow-600"></i>
                                High Value Opportunities (Top 20)
                            </h3>
                            <div id="print-opportunities-table"></div>
                        </div>
                    </div>
                </div>

            </div>

                <!-- Comprehensive Report View -->
                <div id="view-report" class="view-content hidden">
                    <div class="bg-white rounded-lg shadow p-4 mb-4">
                        <div class="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 class="text-xl font-bold text-gray-800"><i class="fas fa-chart-bar mr-2 text-indigo-600"></i>Comprehensive Report</h2>
                                <p class="text-sm text-gray-500 mt-0.5">Promote · Network · Engage — every number pulled in, per client.</p>
                            </div>
                            <div class="flex flex-wrap items-center gap-2">
                                <div class="inline-flex rounded-lg border border-gray-300 overflow-hidden text-sm">
                                    <button id="rpt-scope-client" onclick="setReportScope('client')" class="px-3 py-1.5 font-medium bg-indigo-600 text-white">This client</button>
                                    <button id="rpt-scope-all" onclick="setReportScope('all')" class="px-3 py-1.5 font-medium bg-white text-gray-600">All clients</button>
                                </div>
                                <div class="inline-flex rounded-lg border border-gray-300 overflow-hidden text-sm">
                                    <button id="rpt-period-month" onclick="setReportPeriod('month')" class="px-3 py-1.5 font-medium bg-indigo-600 text-white">Monthly</button>
                                    <button id="rpt-period-week" onclick="setReportPeriod('week')" class="px-3 py-1.5 font-medium bg-white text-gray-600">Weekly</button>
                                </div>
                                <button onclick="openReportNewTab()" class="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium"><i class="fas fa-external-link-alt mr-1"></i>Open</button>
                                <button onclick="printReportFrame()" class="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium"><i class="fas fa-print mr-1"></i>Print</button>
                            </div>
                        </div>
                    </div>
                    <div id="report-loading" class="text-center py-16 text-gray-400"><i class="fas fa-spinner fa-spin text-2xl"></i><p class="mt-2 text-sm">Pulling Promote, Network and Engage data…</p></div>
                    <iframe id="report-frame" class="w-full rounded-lg border border-gray-200 bg-white hidden" style="height:calc(100vh - 180px);min-height:600px;" title="Comprehensive report"></iframe>
                </div>

            <!-- Settings View -->
            <div id="view-settings" class="view-content hidden">
                <!-- Streak API Key (shared across all companies) -->
                <div class="bg-white rounded-lg shadow p-6 mb-6 border-l-4 border-red-500">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-lg font-bold text-gray-800 flex items-center">
                            <i class="fas fa-key text-red-600 mr-3"></i>
                            Streak API Key
                        </h3>
                        <div id="streak-key-badge" class="text-sm text-gray-400">Checking...</div>
                    </div>
                    <p class="text-gray-600 text-sm mb-4">The Streak API key is shared across all companies. Enter your key from Streak Settings &rarr; Integrations &rarr; API.</p>
                    <div class="flex items-center justify-between mb-3">
                        <span class="text-sm font-medium text-gray-700">Current Key Status</span>
                        <span id="streak-key-masked" class="text-sm font-mono text-gray-500"></span>
                    </div>
                    <div class="flex gap-3">
                        <input type="password" id="streak-key-input-settings"
                            placeholder="Enter new Streak API key (e.g., strk_...)"
                            class="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 font-mono text-sm" />
                        <button onclick="saveStreakKeyFromSettings()"
                            class="px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg font-semibold hover:from-red-600 hover:to-red-700 transition-all shadow-lg flex items-center">
                            <i class="fas fa-save mr-2"></i>Save Key
                        </button>
                    </div>
                    <div id="streak-key-msg" class="mt-2 text-sm"></div>
                </div>

                <div class="bg-white rounded-lg shadow p-8">
                    <h2 class="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                        <i class="fas fa-cog text-blue-600 mr-3"></i>
                        <span id="settings-company-name">Company</span> Settings
                    </h2>
                    
                    <div class="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
                        <p class="text-sm text-blue-800">
                            <i class="fas fa-info-circle mr-2"></i>
                            <strong>Data Sources:</strong> Edit the source URLs for PROMOTE, NETWORK, and ENGAGE sections.
                        </p>
                    </div>

                    <form id="edit-sources-form" class="space-y-6" onsubmit="return false;">
                        <!-- PROMOTE Source -->
                        <div class="p-6 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <h3 class="text-lg font-semibold text-gray-800 mb-3 flex items-center justify-between">
                                <span><i class="fas fa-bullhorn text-yellow-600 mr-2"></i>PROMOTE Data Source</span>
                                <span id="status-promote" class="hidden text-xs font-semibold px-2 py-1 rounded-full bg-green-100 text-green-700"><i class="fas fa-check-circle mr-1"></i>URL saved</span>
                            </h3>
                            <div class="space-y-2">
                                <label class="text-sm font-medium text-gray-700">Source URL:</label>
                                <input
                                    type="url"
                                    id="edit-promote-url"
                                    placeholder="https://..."
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 font-mono text-sm"
                                />
                                <p class="text-xs text-gray-500 mt-2">
                                    <i class="fas fa-calendar-alt mr-1"></i>
                                    Marketing campaigns and promotional activities data source
                                </p>
                            </div>
                        </div>

                        <!-- NETWORK Source -->
                        <div class="p-6 bg-blue-50 border border-blue-200 rounded-lg">
                            <h3 class="text-lg font-semibold text-gray-800 mb-3 flex items-center justify-between">
                                <span><i class="fas fa-users text-blue-600 mr-2"></i>NETWORK Data Source</span>
                                <span id="status-network" class="hidden text-xs font-semibold px-2 py-1 rounded-full bg-green-100 text-green-700"><i class="fas fa-check-circle mr-1"></i>URL saved</span>
                            </h3>
                            <div class="space-y-3">
                                <div>
                                    <label class="text-sm font-medium text-gray-700">Google Sheets URL:</label>
                                    <input
                                        type="url"
                                        id="edit-network-url"
                                        placeholder="https://docs.google.com/spreadsheets/d/..."
                                        class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                                    />
                                </div>
                                <div>
                                    <label class="text-sm font-medium text-gray-700">Sheet GID (optional — extracted from URL automatically):</label>
                                    <input
                                        type="text"
                                        id="edit-network-gid"
                                        placeholder="e.g., 608600451"
                                        pattern="[0-9]*"
                                        class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                                    />
                                </div>
                                <p class="text-xs text-gray-500">
                                    <i class="fas fa-table mr-1"></i>
                                    LinkedIn networking data from Google Sheets — paste the full URL, GID is auto-extracted
                                </p>
                            </div>
                        </div>

                        <!-- STRAIGHT-IN (LinkedIn Outreach) -->
                        <div class="p-6 bg-cyan-50 border border-cyan-200 rounded-lg">
                            <h3 class="text-lg font-semibold text-gray-800 mb-3 flex items-center justify-between">
                                <span><i class="fab fa-linkedin text-cyan-600 mr-2"></i>Straight-in LinkedIn Outreach</span>
                                <span id="status-straightin" class="hidden text-xs font-semibold px-2 py-1 rounded-full bg-cyan-100 text-cyan-700"><i class="fas fa-check-circle mr-1"></i>Configured</span>
                            </h3>
                            <div class="space-y-2">
                                <label class="text-sm font-medium text-gray-700">Report ID:</label>
                                <input
                                    type="text"
                                    id="edit-straightin-report-id"
                                    placeholder="e.g., crp_q0CBl-1utF3wWfppyIX8SgVJo1mWOBB1"
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 font-mono text-sm"
                                />
                                <p class="text-xs text-gray-500">
                                    <i class="fas fa-link mr-1"></i>
                                    From the Straight-in weekly report URL: prospecthub.straight-in.com/r/campaign-report/<strong>REPORT_ID</strong>
                                </p>
                            </div>
                        </div>

                        <!-- SERVICES AGREED -->
                        <div class="p-6 bg-slate-50 border border-slate-200 rounded-lg">
                            <h3 class="text-lg font-semibold text-gray-800 mb-1 flex items-center">
                                <i class="fas fa-list-check text-slate-600 mr-2"></i>Services agreed
                            </h3>
                            <p class="text-xs text-gray-500 mb-3">Only selected services count toward this client's efficiency score, and only their tabs show on the client dashboard.</p>
                            <div class="flex flex-wrap gap-4">
                                <label class="inline-flex items-center gap-2 text-sm font-medium text-gray-700"><input type="checkbox" id="edit-svc-promote" class="w-4 h-4">Promote</label>
                                <label class="inline-flex items-center gap-2 text-sm font-medium text-gray-700"><input type="checkbox" id="edit-svc-network" class="w-4 h-4">Network</label>
                                <label class="inline-flex items-center gap-2 text-sm font-medium text-gray-700"><input type="checkbox" id="edit-svc-engage" class="w-4 h-4">Engage</label>
                            </div>
                        </div>

                        <!-- ENGAGE Source -->
                        <div class="p-6 bg-green-50 border border-green-200 rounded-lg">
                            <h3 class="text-lg font-semibold text-gray-800 mb-3 flex items-center justify-between">
                                <span><i class="fas fa-handshake text-green-600 mr-2"></i>ENGAGE Data Source</span>
                                <span id="status-engage" class="hidden text-xs font-semibold px-2 py-1 rounded-full bg-green-100 text-green-700"><i class="fas fa-check-circle mr-1"></i>URL saved</span>
                            </h3>
                            <div class="space-y-2">
                                <label class="text-sm font-medium text-gray-700">Streak Pipeline URL:</label>
                                <input
                                    type="url"
                                    id="edit-engage-url"
                                    placeholder="https://www.streak.com/a/pipelines/..."
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 font-mono text-sm"
                                />
                                <p class="text-xs text-gray-500 mt-2">
                                    <i class="fas fa-database mr-1"></i>
                                    Streak CRM pipeline data
                                </p>
                            </div>
                        </div>

                        <!-- GOOGLE CHAT Integration -->
                        <div class="p-6 bg-indigo-50 border border-indigo-200 rounded-lg">
                            <h3 class="text-lg font-semibold text-gray-800 mb-3 flex items-center justify-between">
                                <span><i class="fas fa-comments text-indigo-600 mr-2"></i>Google Chat Integration</span>
                                <span id="status-googlechat" class="hidden text-xs font-semibold px-2 py-1 rounded-full bg-indigo-100 text-indigo-700"><i class="fas fa-check-circle mr-1"></i>Configured</span>
                            </h3>
                            <div class="space-y-4">
                                <div>
                                    <label class="text-sm font-medium text-gray-700">Chat Space URL:</label>
                                    <input
                                        type="url"
                                        id="edit-googlechat-url"
                                        placeholder="https://chat.google.com/app/chat/AAAA-..."
                                        class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-mono text-sm"
                                    />
                                    <p class="text-xs text-gray-500 mt-1">
                                        <i class="fas fa-external-link-alt mr-1"></i>
                                        Link to the Google Chat space — used for the "Open Chat" button
                                    </p>
                                </div>
                                <div>
                                    <label class="text-sm font-medium text-gray-700">Webhook URL:</label>
                                    <input
                                        type="url"
                                        id="edit-googlechat-webhook"
                                        placeholder="https://chat.googleapis.com/v1/spaces/..."
                                        class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-mono text-sm"
                                    />
                                    <p class="text-xs text-gray-500 mt-1">
                                        <i class="fas fa-robot mr-1"></i>
                                        Webhook endpoint for automated messages (weekly reminders)
                                    </p>
                                </div>
                            </div>
                        </div>


                        <!-- SCHEDULED MESSAGES -->
                        <div class="p-6 bg-orange-50 border border-orange-200 rounded-lg">
                            <h3 class="text-lg font-semibold text-gray-800 mb-3 flex items-center justify-between">
                                <span><i class="fas fa-paper-plane text-orange-600 mr-2"></i>Scheduled Messages</span>
                                <button type="button" onclick="addMessageRow()" class="text-sm bg-orange-500 hover:bg-orange-600 text-white px-3 py-1 rounded-lg transition-colors">
                                    <i class="fas fa-plus mr-1"></i>Add Message
                                </button>
                            </h3>
                            <p class="text-xs text-gray-600 mb-4">
                                <i class="fas fa-info-circle mr-1"></i>
                                Configure automated messages sent to this company's Google Chat. Use dynamic variables: <code class="bg-orange-100 px-1 rounded">[leads:Lead]</code>, <code class="bg-orange-100 px-1 rounded">[leads:Contacted]</code>, <code class="bg-orange-100 px-1 rounded">[leads:Qualified]</code> etc. to insert live Streak counts.
                            </p>
                            <div id="messages-list" class="space-y-4">
                                <!-- Messages populated dynamically -->
                            </div>
                            <div id="no-messages" class="text-center py-6 text-gray-400">
                                <i class="fas fa-envelope-open text-3xl mb-2"></i>
                                <p class="text-sm">No scheduled messages yet. Click "Add Message" to create one.</p>
                            </div>
                        </div>

                        <!-- Save Button -->
                        <div class="flex items-center space-x-4 pt-4">
                            <button
                                type="button"
                                onclick="saveSourceURLs()"
                                class="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg flex items-center justify-center"
                            >
                                <i class="fas fa-save mr-2"></i>
                                Save Changes
                            </button>
                            <button 
                                type="button"
                                onclick="updateSettingsView()"
                                class="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-all flex items-center"
                            >
                                <i class="fas fa-undo mr-2"></i>
                                Reset
                            </button>
                        </div>

                        <!-- Success/Error Messages -->
                        <div id="edit-sources-message" class="hidden mt-4"></div>
                    </form>

                    <!-- Add New Company Section -->
                    <div class="mt-10 pt-8 border-t-2 border-gray-200">
                        <h2 class="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                            <i class="fas fa-plus-circle text-green-600 mr-3"></i>
                            Add New Company
                        </h2>
                        
                        <div class="bg-gradient-to-r from-green-50 to-blue-50 border-l-4 border-green-500 p-4 mb-6">
                            <p class="text-sm text-gray-800">
                                <i class="fas fa-info-circle mr-2"></i>
                                <strong>Quick Setup:</strong> Add a new company by providing its details below. The company will be immediately available in the dashboard.
                            </p>
                        </div>

                        <form id="add-company-form" class="space-y-6" onsubmit="return false;">
                            <!-- Company Name -->
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">
                                    <i class="fas fa-building text-blue-600 mr-2"></i>
                                    Company Name *
                                </label>
                                <input 
                                    type="text" 
                                    id="new-company-name" 
                                    placeholder="e.g., Acme Corporation"
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    required
                                />
                                <p class="text-xs text-gray-500 mt-1">Display name for the company</p>
                            </div>

                            <!-- Company Key -->
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">
                                    <i class="fas fa-key text-purple-600 mr-2"></i>
                                    Company Key *
                                </label>
                                <input 
                                    type="text" 
                                    id="new-company-key" 
                                    placeholder="e.g., acme-corp"
                                    pattern="[a-z0-9-]+"
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono"
                                    required
                                />
                                <p class="text-xs text-gray-500 mt-1">Lowercase letters, numbers, and hyphens only (e.g., acme-corp)</p>
                            </div>

                            <!-- Group -->
                            <!-- Streak Pipeline Key -->
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">
                                    <i class="fas fa-database text-green-600 mr-2"></i>
                                    Streak Pipeline Key *
                                </label>
                                <textarea
                                    id="new-pipeline-key"
                                    rows="3"
                                    placeholder="e.g., agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F..."
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                                    required
                                ></textarea>
                                <p class="text-xs text-gray-500 mt-1">The unique pipeline identifier from Streak CRM</p>
                            </div>

                            <!-- ENGAGE URL (Streak Pipeline URL) -->
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">
                                    <i class="fas fa-handshake text-green-600 mr-2"></i>
                                    ENGAGE URL (Streak Pipeline URL) *
                                </label>
                                <input 
                                    type="url" 
                                    id="new-engage-url" 
                                    placeholder="https://www.streak.com/a/pipelines/..."
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                                    required
                                />
                                <p class="text-xs text-gray-500 mt-1">Full Streak pipeline URL for CRM data</p>
                            </div>

                            <!-- NETWORK URL (Optional) -->
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">
                                    <i class="fas fa-users text-blue-600 mr-2"></i>
                                    NETWORK URL (Google Sheets URL)
                                    <span class="text-gray-400 text-xs ml-2">(Optional)</span>
                                </label>
                                <input 
                                    type="url" 
                                    id="new-network-url" 
                                    placeholder="https://docs.google.com/spreadsheets/d/..."
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                                />
                                <p class="text-xs text-gray-500 mt-1">Google Sheets URL for LinkedIn networking data</p>
                            </div>

                            <!-- Network Sheet GID (Optional) -->
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">
                                    <i class="fas fa-table text-blue-600 mr-2"></i>
                                    Network Sheet GID
                                    <span class="text-gray-400 text-xs ml-2">(Optional)</span>
                                </label>
                                <input 
                                    type="text" 
                                    id="new-network-gid" 
                                    placeholder="e.g., 608600451"
                                    pattern="[0-9]*"
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono"
                                />
                                <p class="text-xs text-gray-500 mt-1">The gid parameter from your Google Sheets URL (numbers only)</p>
                            </div>

                            <!-- Straight-in Report ID (Optional) -->
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">
                                    <i class="fab fa-linkedin text-cyan-600 mr-2"></i>
                                    Straight-in Report ID
                                    <span class="text-gray-400 text-xs ml-2">(Optional)</span>
                                </label>
                                <input
                                    type="text"
                                    id="new-straightin-report-id"
                                    placeholder="e.g., crp_q0CBl-1utF3wWfppyIX8SgVJo1mWOBB1"
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 font-mono text-sm"
                                />
                                <p class="text-xs text-gray-500 mt-1">From the Straight-in weekly report URL</p>
                            </div>

                            <!-- Services agreed -->
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">
                                    <i class="fas fa-list-check text-slate-600 mr-2"></i>Services agreed
                                </label>
                                <div class="flex flex-wrap gap-4">
                                    <label class="inline-flex items-center gap-2 text-sm font-medium text-gray-700"><input type="checkbox" id="new-svc-promote" class="w-4 h-4" checked>Promote</label>
                                    <label class="inline-flex items-center gap-2 text-sm font-medium text-gray-700"><input type="checkbox" id="new-svc-network" class="w-4 h-4" checked>Network</label>
                                    <label class="inline-flex items-center gap-2 text-sm font-medium text-gray-700"><input type="checkbox" id="new-svc-engage" class="w-4 h-4" checked>Engage</label>
                                </div>
                                <p class="text-xs text-gray-500 mt-1">Unchecked services are excluded from the efficiency score and hidden on the client dashboard.</p>
                            </div>

                            <!-- PROMOTE URL (Optional) -->
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">
                                    <i class="fas fa-bullhorn text-yellow-600 mr-2"></i>
                                    PROMOTE URL
                                    <span class="text-gray-400 text-xs ml-2">(Optional)</span>
                                </label>
                                <input 
                                    type="url" 
                                    id="new-promote-url" 
                                    placeholder="https://..."
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                                />
                                <p class="text-xs text-gray-500 mt-1">URL for marketing campaigns and promotional activities</p>
                            </div>

                            <!-- Google Chat Webhook URL (Optional) -->
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">
                                    <i class="fas fa-comments text-indigo-600 mr-2"></i>
                                    Google Chat Space URL
                                    <span class="text-gray-400 text-xs ml-2">(Optional)</span>
                                </label>
                                <input
                                    type="url"
                                    id="new-googlechat-url"
                                    placeholder="https://chat.google.com/app/chat/AAAA-..."
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-mono text-sm"
                                />
                                <p class="text-xs text-gray-500 mt-1">Link to the Google Chat space for this company</p>
                            </div>

                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">
                                    <i class="fas fa-robot text-indigo-600 mr-2"></i>
                                    Google Chat Webhook URL
                                    <span class="text-gray-400 text-xs ml-2">(Optional)</span>
                                </label>
                                <input
                                    type="url"
                                    id="new-googlechat-webhook"
                                    placeholder="https://chat.googleapis.com/v1/spaces/..."
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-mono text-sm"
                                />
                                <p class="text-xs text-gray-500 mt-1">Webhook endpoint for sending automated messages</p>
                            </div>

                            <!-- Action Buttons -->
                            <div class="flex items-center space-x-4 pt-4">
                                <button
                                    type="button"
                                    onclick="addNewCompany()"
                                    class="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-green-600 hover:to-green-700 transition-all shadow-lg flex items-center justify-center"
                                >
                                    <i class="fas fa-plus-circle mr-2"></i>
                                    Add Company
                                </button>
                                <button 
                                    type="button"
                                    onclick="resetAddCompanyForm()"
                                    class="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-all flex items-center"
                                >
                                    <i class="fas fa-undo mr-2"></i>
                                    Reset
                                </button>
                            </div>

                            <!-- Success/Error Messages -->
                            <div id="add-company-message" class="hidden mt-4"></div>
                        </form>
                    </div>

                    <div class="bg-gray-50 border border-gray-200 rounded-lg p-4 mt-6">
                        <p class="text-sm text-gray-700">
                            <i class="fas fa-shield-alt text-green-600 mr-2"></i>
                            <strong>Note:</strong> New companies are added to the current session only. For persistent storage, please configure in the application settings.
                        </p>
                    </div>
                </div>
            </div>

            <!-- Onboarding View -->

                        <div id="view-onboarding" class="view-content hidden">
                <div class="bg-white rounded-lg shadow p-8">
                    <h2 class="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                        <i class="fas fa-rocket text-green-600 mr-3"></i>
                        <span><span id="onboarding-company-name">Company</span> Onboarding Status</span>
                    </h2>
                    
                    <div class="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
                        <p class="text-sm text-blue-800">
                            <i class="fas fa-info-circle mr-2"></i>
                            <strong>Onboarding Tracker:</strong> Monitor the onboarding progress and status from Notion.so
                        </p>
                    </div>

                    <!-- Notion Integration Status -->
                    <div class="mb-6 p-6 bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg">
                        <h3 class="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                            <i class="fas fa-plug text-purple-600 mr-2"></i>
                            Notion Integration
                        </h3>
                        <div id="notion-status" class="space-y-3">
                            <div class="bg-yellow-50 border-l-4 border-yellow-500 p-4">
                                <p class="text-sm text-yellow-800">
                                    <i class="fas fa-exclamation-triangle mr-2"></i>
                                    <strong>Configuration Needed:</strong> Notion.so URL not configured yet. Please provide the Notion.so link to fetch onboarding data.
                                </p>
                            </div>
                        </div>
                    </div>

                    <!-- Onboarding Data Display -->
                    <div id="onboarding-data" class="hidden">
                        <!-- Onboarding Progress -->
                        <div class="mb-6">
                            <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-tasks text-blue-600 mr-2"></i>
                                Onboarding Progress
                            </h3>
                            <div class="bg-gray-100 rounded-lg p-4">
                                <div class="flex items-center justify-between mb-2">
                                    <span class="text-sm font-medium text-gray-700">Overall Progress</span>
                                    <span id="progress-percentage" class="text-sm font-bold text-blue-600">0%</span>
                                </div>
                                <div class="w-full bg-gray-300 rounded-full h-4">
                                    <div id="progress-bar" class="bg-gradient-to-r from-blue-500 to-green-500 h-4 rounded-full transition-all duration-500" style="width: 0%"></div>
                                </div>
                            </div>
                        </div>

                        <!-- Onboarding Steps -->
                        <div class="mb-6">
                            <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-list-check text-green-600 mr-2"></i>
                                Onboarding Steps
                            </h3>
                            <div id="onboarding-steps" class="space-y-3">
                                <!-- Steps will be dynamically loaded here -->
                            </div>
                        </div>

                        <!-- Next Actions -->
                        <div>
                            <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-arrow-right text-orange-600 mr-2"></i>
                                Next Actions
                            </h3>
                            <div id="next-actions" class="space-y-3">
                                <!-- Next actions will be dynamically loaded here -->
                            </div>
                        </div>
                    </div>

                    <!-- Configuration Form -->
                    <div id="onboarding-config" class="mt-8 p-6 bg-gray-50 border border-gray-200 rounded-lg">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <i class="fas fa-cog text-gray-600 mr-2"></i>
                            Configure Notion Integration
                        </h3>
                        <form id="notion-config-form" class="space-y-4" onsubmit="return false;">
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">
                                    Notion.so Page URL
                                </label>
                                <input 
                                    type="url" 
                                    id="notion-url" 
                                    placeholder="https://www.notion.so/..."
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-mono text-sm"
                                />
                                <p class="text-xs text-gray-500 mt-1">Paste the Notion page URL that contains the onboarding data</p>
                            </div>
                            <button 
                                type="button"
                                onclick="saveNotionConfig()"
                                class="bg-gradient-to-r from-purple-500 to-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-600 hover:to-purple-700 transition-all shadow-lg"
                            >
                                <i class="fas fa-save mr-2"></i>
                                Save & Fetch Data
                            </button>
                        </form>
                    </div>

                    <div class="bg-gray-50 border border-gray-200 rounded-lg p-4 mt-6">
                        <p class="text-sm text-gray-700">
                            <i class="fas fa-lightbulb text-yellow-500 mr-2"></i>
                            <strong>Note:</strong> This feature will fetch onboarding status data from your Notion.so page once configured. Make sure the page is publicly accessible or provide API credentials.
                        </p>
                    </div>
                </div>
            </div>

            <!-- Google Sheets Integration Section -->
            <div class="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg shadow-lg p-8 mt-8 border border-green-200">
                <div class="flex items-center mb-6">
                    <div class="bg-green-500 rounded-full p-3 mr-4">
                        <i class="fas fa-table text-white text-2xl"></i>
                    </div>
                    <div>
                        <h2 class="text-2xl font-bold text-gray-800">Google Sheets Integration</h2>
                        <p class="text-gray-600">Pull live data directly into your spreadsheets</p>
                    </div>
                </div>

                <div class="bg-white rounded-lg p-6 shadow mb-6">
                    <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                        <i class="fas fa-info-circle text-blue-500 mr-2"></i>
                        How to Use
                    </h3>
                    <p class="text-gray-700 mb-4">
                        Use the <code class="bg-gray-100 px-2 py-1 rounded text-sm font-mono">IMPORTDATA()</code> function in Google Sheets to import live data from your pipeline.
                        The data updates automatically when you refresh your sheet.
                    </p>
                    <div class="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                        <p class="text-sm text-blue-800">
                            <strong>Tip:</strong> Copy the formulas below and paste them directly into your Google Sheets cells.
                        </p>
                    </div>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <!-- General Metrics -->
                    <div class="bg-white rounded-lg p-6 shadow">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <i class="fas fa-chart-bar text-purple-500 mr-2"></i>
                            General Metrics
                        </h3>
                        <div class="space-y-3">
                            <div class="border-b pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-1">Total Boxes</p>
                                <code class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/total")
                                </code>
                            </div>

                        </div>
                    </div>

                    <!-- By Stage -->
                    <div class="bg-white rounded-lg p-6 shadow">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <i class="fas fa-layer-group text-blue-500 mr-2"></i>
                            By Stage (Active Stages)
                        </h3>
                        <div class="space-y-3">
                            <div class="border-b pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-1">Closing</p>
                                <code class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/stage/Closing/count")
                                </code>
                            </div>
                            <div class="border-b pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-1">Negotiating</p>
                                <code class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/stage/Negotiating/count")
                                </code>
                            </div>
                            <div class="border-b pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-1">Nurtering</p>
                                <code class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/stage/Nurtering/count")
                                </code>
                            </div>
                            <div class="pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-1">Proposal Sent</p>
                                <code class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/stage/Proposal Sent/count")
                                </code>
                            </div>
                        </div>
                    </div>

                    <!-- By FIT -->
                    <div class="bg-white rounded-lg p-6 shadow">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <i class="fas fa-check-circle text-green-500 mr-2"></i>
                            By FIT
                        </h3>
                        <div class="space-y-3">
                            <div class="border-b pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-1">High FIT</p>
                                <code class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/fit/high/count")
                                </code>
                            </div>
                            <div class="border-b pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-1">Medium FIT</p>
                                <code class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/fit/medium/count")
                                </code>
                            </div>
                            <div class="pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-1">Low FIT</p>
                                <code class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/fit/low/count")
                                </code>
                            </div>
                        </div>
                    </div>
                    
                    <!-- By INTEREST -->
                    <div class="bg-white rounded-lg p-6 shadow">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <i class="fas fa-star text-purple-500 mr-2"></i>
                            By INTEREST
                        </h3>
                        <div class="space-y-3">
                            <div class="border-b pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-1">High INTEREST</p>
                                <code class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/interest/high/count")
                                </code>
                            </div>
                            <div class="border-b pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-1">Medium INTEREST</p>
                                <code class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/interest/medium/count")
                                </code>
                            </div>
                            <div class="pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-1">Low INTEREST</p>
                                <code class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/interest/low/count")
                                </code>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Company-Specific Tracking (Dynamic) -->
                    <div class="bg-white rounded-lg p-6 shadow col-span-1 lg:col-span-2">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <i class="fas fa-building text-indigo-500 mr-2"></i>
                            <span id="sheets-company-title">Company Lead Tracking (10 Leads/Month Objective)</span>
                        </h3>
                        
                        <div class="bg-indigo-50 border-l-4 border-indigo-500 p-4 mb-4 rounded">
                            <p class="text-sm text-indigo-800">
                                <strong>Current Company:</strong> <span id="sheets-company-name" class="font-semibold"></span>
                            </p>
                            <p class="text-sm text-indigo-700 mt-1">
                                These formulas are specific to the currently selected company. Switch companies to see different formulas.
                            </p>
                        </div>
                        
                        <h4 class="text-md font-semibold text-gray-800 mb-3">Total Leads Formula:</h4>
                        <div class="border-b pb-4 mb-4">
                            <p class="text-sm font-medium text-gray-700 mb-2">Get total number of leads for <span id="sheets-total-company"></span></p>
                            <code id="sheets-total-formula" class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                =IMPORTDATA("https://client.gershoncrm.com/api/sheets/mabsilico/total")
                            </code>
                        </div>
                        
                        <h4 class="text-md font-semibold text-gray-800 mb-3">Time-Based Tracking Formulas:</h4>
                        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                            <div class="border-b pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-2">📅 Campaign Duration</p>
                                <code id="sheets-duration-formula" class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/mabsilico/duration/total")
                                </code>
                                <p class="text-xs text-gray-500 mt-1">Returns months</p>
                            </div>
                            <div class="border-b pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-2">🔥 Past Week</p>
                                <code id="sheets-week-formula" class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/mabsilico/week/count")
                                </code>
                            </div>
                            <div class="border-b pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-2">January 2026</p>
                                <code id="sheets-jan-formula" class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/mabsilico/month/2026-01/count")
                                </code>
                            </div>
                            <div class="pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-2">December 2025</p>
                                <code id="sheets-dec-formula" class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/mabsilico/month/2025-12/count")
                                </code>
                            </div>
                        </div>
                        
                        <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                            <h4 class="text-sm font-semibold text-blue-900 mb-2">📋 Formula Patterns:</h4>
                            <div class="space-y-2 text-xs text-blue-800">
                                <p>• <strong>Total Leads:</strong> <code class="bg-white px-2 py-1 rounded">/api/sheets/<span id="pattern-company-1">COMPANY</span>/total</code></p>
                                <p>• <strong>Campaign Duration:</strong> <code class="bg-white px-2 py-1 rounded">/api/sheets/<span id="pattern-company-4">COMPANY</span>/duration/total</code> (months)</p>
                                <p>• <strong>Weekly Leads:</strong> <code class="bg-white px-2 py-1 rounded">/api/sheets/<span id="pattern-company-2">COMPANY</span>/week/count</code></p>
                                <p>• <strong>Monthly Leads:</strong> <code class="bg-white px-2 py-1 rounded">/api/sheets/<span id="pattern-company-3">COMPANY</span>/month/YYYY-MM/count</code></p>
                                <p>• <strong>Achievement %:</strong> <code class="bg-white px-2 py-1 rounded">=IMPORTDATA(url)/10*100</code></p>
                            </div>
                        </div>
                        
                        <div class="mt-4 bg-green-50 border border-green-200 rounded-lg p-3">
                            <p class="text-xs text-green-800">
                                <strong>💡 Tip:</strong> Replace YYYY-MM with any month (e.g., 2026-02, 2025-11) to track different periods.
                            </p>
                        </div>
                    </div>
                </div>

                <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-6">
                    <div class="flex items-start">
                        <i class="fas fa-lightbulb text-yellow-600 text-lg mt-1 mr-3"></i>
                        <div>
                            <h4 class="font-semibold text-yellow-900 mb-2">Advanced Tips</h4>
                            <ul class="text-sm text-yellow-800 space-y-1">
                                <li>• <strong>Company Tracking:</strong> Use /api/sheets/COMPANY_NAME/total for any company</li>
                                <li>• <strong>Monthly Tracking:</strong> Use /api/sheets/COMPANY_NAME/month/YYYY-MM/count</li>
                                <li>• <strong>Objective:</strong> Track progress toward 10 leads/month goal per company</li>
                                <li>• You can also query other stages (e.g., "Contacted", "Pitched", "Scheduled", "Lead") by replacing the stage name in the URL</li>
                                <li>• Use these formulas in your weekly reports for automatic data updates</li>
                                <li>• Combine with Google Sheets charts for custom visualizations</li>
                                <li>• Data refreshes automatically when you reopen or refresh your Google Sheet</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <script>
            // Register Chart.js datalabels plugin
            Chart.register(ChartDataLabels);
            
            let stageChart, fitChart;
            let currentData = null;
            let currentCompany = 'mabsilico'; // Default company
            let isDemoMode = false;
            let realData = null;

            function generateDemoData() {
                const now = new Date();
                const monthlyLeads = [];
                const counts = [8, 12, 15, 11, 18, 22, 14, 19, 25, 21, 28, 32];
                for (let i = 11; i >= 0; i--) {
                    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
                    const y = d.getFullYear();
                    const m = d.getMonth() + 1;
                    const count = counts[11 - i];
                    monthlyLeads.push({
                        month: y + '-' + String(m).padStart(2, '0'),
                        monthName: d.toLocaleString('en-US', { month: 'short', year: 'numeric' }),
                        count: count,
                        objective: 10,
                        percentage: parseFloat(((count / 10) * 100).toFixed(1)),
                        status: count >= 10 ? 'achieved' : 'pending'
                    });
                }
                return {
                    company: 'Acme Corporation',
                    companyKey: 'demo',
                    totalBoxes: 247,
                    campaignDurationMonths: 12,
                    firstLeadDate: new Date(now.getFullYear() - 1, now.getMonth(), 1).toISOString(),
                    networkData: {
                        totalInvitations: 8420,
                        totalAccepted: 3650,
                        avgAcceptanceRate: 43.3,
                        weeklyData: Array.from({length: 52}, (_, i) => ({
                            week: 'W' + (i+1),
                            sent: Math.floor(120 + Math.random() * 80),
                            accepted: Math.floor(45 + Math.random() * 40),
                            rate: parseFloat((35 + Math.random() * 20).toFixed(1))
                        })),
                        monthlyData: Array.from({length: 12}, (_, i) => {
                            const d = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
                            const sent = Math.floor(450 + i * 30 + Math.random() * 100);
                            const accepted = Math.floor(sent * (0.38 + i * 0.008));
                            return {
                                month: d.toLocaleString('en-US', { month: 'short', year: 'numeric' }),
                                sent: sent,
                                accepted: accepted,
                                rate: parseFloat(((accepted/sent)*100).toFixed(1))
                            };
                        })
                    },
                    stageDistribution: { 'Lead': 52, 'Contacted': 68, 'Engaged': 45, 'Call Scheduled': 38, 'Proposal Sent': 22, 'Negotiation': 14, 'Won': 8 },
                    originDistribution: { 'LinkedIn': 112, 'Referral': 48, 'Email Campaign': 42, 'Website': 28, 'Event': 17 },
                    fitDistribution: { 'High': 98, 'Medium': 87, 'Low': 35, 'Not Set': 27 },
                    fitPercentages: { 'High': '39.7', 'Medium': '35.2', 'Low': '14.2', 'Not Set': '10.9' },
                    interestDistribution: { 'High': 82, 'Medium': 95, 'Low': 42, 'Not Set': 28 },
                    interestPercentages: { 'High': '33.2', 'Medium': '38.5', 'Low': '17.0', 'Not Set': '11.3' },
                    countryDistribution: { 'United States': 98, 'United Kingdom': 42, 'France': 35, 'Germany': 28, 'Canada': 24, 'Other': 20 },
                    languageDistribution: { 'English': 172, 'French': 40, 'German': 20, 'Spanish': 15 },
                    freshnessDistribution: { 'High (>0.5)': 85, 'Medium (0.2-0.5)': 102, 'Low (<0.2)': 60 },
                    monthlyLeads: monthlyLeads,
                    leadObjective: 10,
                    averageLeadsPerMonth: 18.8,
                    averagePercentage: 188.0,
                    recentBoxes: [
                        { name: 'Microsoft Corp', stage: 'Negotiation', fit: 'High', interest: 'High', country: 'United States', lastUpdated: new Date(Date.now() - 86400000).toISOString() },
                        { name: 'Salesforce Inc', stage: 'Proposal Sent', fit: 'High', interest: 'High', country: 'United States', lastUpdated: new Date(Date.now() - 172800000).toISOString() },
                        { name: 'SAP SE', stage: 'Call Scheduled', fit: 'High', interest: 'Medium', country: 'Germany', lastUpdated: new Date(Date.now() - 259200000).toISOString() },
                        { name: 'Oracle Corp', stage: 'Engaged', fit: 'High', interest: 'High', country: 'United States', lastUpdated: new Date(Date.now() - 345600000).toISOString() },
                        { name: 'ServiceNow', stage: 'Proposal Sent', fit: 'High', interest: 'High', country: 'United States', lastUpdated: new Date(Date.now() - 432000000).toISOString() },
                        { name: 'Workday Inc', stage: 'Negotiation', fit: 'Medium', interest: 'High', country: 'United States', lastUpdated: new Date(Date.now() - 518400000).toISOString() },
                        { name: 'HubSpot', stage: 'Call Scheduled', fit: 'High', interest: 'Medium', country: 'United States', lastUpdated: new Date(Date.now() - 604800000).toISOString() },
                        { name: 'Datadog', stage: 'Engaged', fit: 'High', interest: 'High', country: 'France', lastUpdated: new Date(Date.now() - 691200000).toISOString() }
                    ]
                };
            }

            function toggleDemoMode() {
                isDemoMode = !isDemoMode;
                var btn = document.getElementById('demo-mode-btn');
                if (isDemoMode) {
                    realData = currentData;
                    currentData = generateDemoData();
                    btn.innerHTML = '<i class="fas fa-stop-circle mr-2"></i>Exit Demo';
                    btn.classList.remove('bg-amber-500', 'hover:bg-amber-400');
                    btn.classList.add('bg-red-500', 'hover:bg-red-400');
                    document.getElementById('dashboard-title').textContent = 'Acme Corporation - Pipeline Report';
                    document.getElementById('loading').classList.add('hidden');
                    document.getElementById('dashboard').classList.remove('hidden');
                    updateDashboard(currentData);
                    updateExecutiveDashboard();
                    updateEngageAnalytics();
                    switchView('executive');
                } else {
                    currentData = realData;
                    btn.innerHTML = '<i class="fas fa-play-circle mr-2"></i>Demo Mode';
                    btn.classList.remove('bg-red-500', 'hover:bg-red-400');
                    btn.classList.add('bg-amber-500', 'hover:bg-amber-400');
                    if (currentData) {
                        var cn = currentData.company || 'Company';
                        document.getElementById('dashboard-title').textContent = cn + ' - Pipeline Report';
                        updateDashboard(currentData);
                        updateExecutiveDashboard();
                        updateEngageAnalytics();
                    }
                    switchView('executive');
                }
            }

            // Company configuration
            const COMPANIES = {
                'mabsilico': {
                    name: 'MabSilico',
                    pipelineKey: 'agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgOqI26zZCAw',
                    sources: {
                        promote: '',
                        network: 'https://docs.google.com/spreadsheets/d/1NzUlKfHTW6v7i-S59GjtBFlzQwTX2AaeK4gQ4fVSAsw/edit?gid=910674612#gid=910674612',
                        engage: 'https://www.streak.com/a/pipelines/agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgOqI26zZCAw'
                    }
                },
                'finance-montreal': {
                    name: 'Finance Montreal (Steve)',
                    pipelineKey: 'agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgI7YkpykCQw'
                },
                'finance-montreal-noza': {
                    name: 'Finance Montreal (Noza)',
                    pipelineKey: 'agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgKWVvvDkCgw'
                },
                'apm-music': {
                    name: 'APM Music',
                    pipelineKey: 'agxzfm1haWxmb29nYWVyRAsSDE9yZ2FuaXphdGlvbiIdYWluYS5hbmRyaWFtYW5nYXNvbkBnbWFpbC5jb20MCxIIV29ya2Zsb3cYgIClnNb8gwsM'
                },
                'ducrocq': {
                    name: 'Ducrocq',
                    pipelineKey: 'agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgNaSl4OGCww'
                },
                'milvue': {
                    name: 'Milvue',
                    pipelineKey: 'agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEhhXb3JrZmxvdxiAgMX-7baZCgw'
                },
                'seekyo': {
                    name: 'Seekyo Therapeutics',
                    pipelineKey: 'agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgLnYo_uUCww'
                },
                'altavia': {
                    name: 'Altavia (Anne)',
                    pipelineKey: 'agxzfm1haWxmb29nYWVyRAsSDE9yZ2FuaXphdGlvbiIdYWluYS5hbmRyaWFtYW5nYXNvbkBnbWFpbC5jb20MCxIIV29ya2Zsb3cYgICFz_elmwgM'
                },
                'valos': {
                    name: 'Valos',
                    pipelineKey: 'agxzfm1haWxmb29nYWVyRAsSDE9yZ2FuaXphdGlvbiIdYWluYS5hbmRyaWFtYW5nYXNvbkBnbWFpbC5jb20MCxIIV29ya2Zsb3cYgICF5ei7lgkM'
                },
                'dab-embedded': {
                    name: 'DAB-Embedded',
                    pipelineKey: 'agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgKWyqIboCww'
                }
            };

            // Switch to a different company
            function switchCompany(companyKey) {
                currentCompany = companyKey;
                // Reset promote cache so new company loads fresh data
                promoteDataCache = null;
                Object.values(promoteCharts).forEach((c) => c.destroy());
                promoteCharts = {};

                // Immediately update header title from dropdown text (before data loads)
                const selector = document.getElementById('company-selector');
                selector.value = companyKey;
                const selectedOption = selector.options[selector.selectedIndex];
                const displayName = selectedOption ? selectedOption.textContent.trim() : companyKey;
                document.getElementById('dashboard-title').innerHTML = \`
                    <i class="fas fa-chart-line mr-3"></i>
                    \${displayName} - Pipeline Report
                \`;

                // Show loading state
                document.getElementById('dashboard').classList.add('hidden');
                document.getElementById('loading').classList.remove('hidden');
                document.getElementById('error').classList.add('hidden');

                // Update Google Sheets formulas for this company
                updateSheetsFormulas();

                // Update Open Chat button visibility
                updateOpenChatButton();

                // Update Settings view
                updateSettingsView();


                // Update Executive Dashboard and Onboarding view
                updateExecutiveDashboard();
                updateOnboardingView();
                // Fetch new company data
                fetchCompanyData(companyKey);
            }

            // Refresh current dashboard
            function refreshDashboard() {
                switchCompany(currentCompany);
            }

            // Fetch data for a specific company
            async function fetchCompanyData(companyKey) {
                try {
                    const response = await fetch(\`/api/analytics?company=\${companyKey}\`);

                    if (!response.ok) {
                        // Surface the actual server error (Streak API issue, missing pipeline key, etc.)
                        let detail = 'Failed to fetch company data';
                        try {
                            const errData = await response.json();
                            detail = errData.error || detail;
                        } catch (_) {}
                        throw new Error(detail);
                    }

                    const data = await response.json();
                    currentData = data;

                    // Use company name from API response (works for both hardcoded and KV companies)
                    const companyName = data.company || (COMPANIES[companyKey] && COMPANIES[companyKey].name) || companyKey;

                    // Update page title with company name
                    document.getElementById('dashboard-title').innerHTML = \`
                        <i class="fas fa-chart-line mr-3"></i>
                        \${companyName} - Pipeline Report
                    \`;
                    
                    // Hide loading, show dashboard
                    document.getElementById('loading').classList.add('hidden');
                    document.getElementById('dashboard').classList.remove('hidden');
                    updateTimestamp();
                    
                    // Update summary cards and charts
                    updateDashboard(data);

                    // Update executive dashboard and engage analytics
                    updateExecutiveDashboard();
                    updateEngageAnalytics();
                    
                } catch (error) {
                    console.error('Error fetching company data:', error);
                    document.getElementById('loading').classList.add('hidden');
                    document.getElementById('error').classList.remove('hidden');
                    document.getElementById('error-message').textContent = error.message;
                }
            }

            // View switching function
            function switchView(viewName) {
                // Hide all views
                document.querySelectorAll('.view-content').forEach(view => {
                    view.classList.add('hidden');
                });
                
                // Remove active class from all tabs
                document.querySelectorAll('.sidebar-nav').forEach(tab => {
                    tab.classList.remove('active', 'bg-white/15', 'text-white');
                    tab.classList.add('text-blue-100');
                });
                
                // Show selected view
                document.getElementById('view-' + viewName).classList.remove('hidden');
                
                // Add active class to selected tab
                const activeTab = document.getElementById('tab-' + viewName);
                activeTab.classList.add('active', 'bg-white/15', 'text-white');
                activeTab.classList.remove('text-blue-100');
                
                // The comprehensive report loads its own data via iframe — no
                // dependency on currentData (the per-client analytics payload).
                if (viewName === 'report') {
                    renderReportView();
                }

                // Render view-specific content
                if (currentData) {
                    if (viewName === 'print') {
                        renderPrintView(currentData);
                    } else if (viewName === 'network' || viewName === 'stage' || viewName === 'fit' || viewName === 'interest') {
                        renderView(viewName, currentData);
                    } else if (viewName === 'executive') {
                        updateExecutiveDashboard();
                    } else if (viewName === 'engage') {
                        updateEngageAnalytics();
                    } else if (viewName === 'onboarding') {
                        updateOnboardingView();
                    } else if (viewName === 'promote') {
                        loadPromoteData();
                    }
                }
            }

            // ── Comprehensive Report View ─────────────────────────────────────
            let reportScope = 'client';   // 'client' | 'all'
            let reportPeriod = 'month';   // 'month' | 'week'
            function reportUrl() {
                let u = '/api/reports/comprehensive?period=' + reportPeriod;
                if (reportScope === 'client' && currentCompany) u += '&company=' + encodeURIComponent(currentCompany);
                return u;
            }
            function renderReportView() {
                const frame = document.getElementById('report-frame');
                const loading = document.getElementById('report-loading');
                if (!frame) return;
                loading.classList.remove('hidden');
                frame.classList.add('hidden');
                frame.onload = () => { loading.classList.add('hidden'); frame.classList.remove('hidden'); };
                frame.src = reportUrl();
            }
            function setReportScope(s) {
                reportScope = s;
                document.getElementById('rpt-scope-client').className = 'px-3 py-1.5 font-medium ' + (s==='client'?'bg-indigo-600 text-white':'bg-white text-gray-600');
                document.getElementById('rpt-scope-all').className = 'px-3 py-1.5 font-medium ' + (s==='all'?'bg-indigo-600 text-white':'bg-white text-gray-600');
                renderReportView();
            }
            function setReportPeriod(p) {
                reportPeriod = p;
                document.getElementById('rpt-period-month').className = 'px-3 py-1.5 font-medium ' + (p==='month'?'bg-indigo-600 text-white':'bg-white text-gray-600');
                document.getElementById('rpt-period-week').className = 'px-3 py-1.5 font-medium ' + (p==='week'?'bg-indigo-600 text-white':'bg-white text-gray-600');
                renderReportView();
            }
            function openReportNewTab() { window.open(reportUrl(), '_blank'); }
            function printReportFrame() {
                const f = document.getElementById('report-frame');
                if (f && f.contentWindow) { f.contentWindow.focus(); f.contentWindow.print(); }
            }

            // ── PROMOTE Section ───────────────────────────────────────────────
            let promoteCharts = {};
            let currentPlatform = 'linkedin';
            let promoteDataCache = null;

            function switchPlatform(platform) {
                currentPlatform = platform;
                // Update tab styles
                ['linkedin','twitter','gmb'].forEach(p => {
                    const tab = document.getElementById('ptab-' + p);
                    if (!tab) return;
                    if (p === platform) {
                        tab.classList.add('border-blue-600','bg-blue-600','text-white');
                        tab.classList.remove('border-gray-300','text-gray-400','bg-white');
                    } else {
                        tab.classList.remove('border-blue-600','bg-blue-600','text-white');
                        tab.classList.add('border-gray-300','text-gray-400','bg-white');
                    }
                });
                if (promoteDataCache) renderPromoteData(promoteDataCache);
            }

            async function loadPromoteData() {
                if (promoteDataCache) { renderPromoteData(promoteDataCache); return; }
                document.getElementById('promote-loading').classList.remove('hidden');
                document.getElementById('promote-error').classList.add('hidden');
                document.getElementById('promote-linkedin').classList.add('hidden');
                try {
                    const res = await fetch(\`/api/promote?company=\${currentCompany}\`);
                    if (!res.ok) {
                        const e = await res.json();
                        throw new Error(e.error || 'Failed to load');
                    }
                    promoteDataCache = await res.json();
                    renderPromoteData(promoteDataCache);
                } catch(err) {
                    document.getElementById('promote-loading').classList.add('hidden');
                    document.getElementById('promote-error').classList.remove('hidden');
                    document.getElementById('promote-error-msg').textContent = err.message;
                }
            }

            function fmtNum(n) {
                if (n >= 1000000) return (n/1000000).toFixed(1) + 'M';
                if (n >= 1000) return (n/1000).toFixed(1) + 'K';
                return n.toString();
            }

            function renderPromoteData(data) {
                document.getElementById('promote-loading').classList.add('hidden');
                const pd = data.platforms && data.platforms[currentPlatform];

                if (!pd) {
                    document.getElementById('promote-linkedin').classList.add('hidden');
                    document.getElementById('promote-error').classList.remove('hidden');
                    document.getElementById('promote-error-msg').textContent =
                        currentPlatform === 'linkedin'
                        ? 'No LinkedIn data in this sheet.'
                        : 'No data available for this platform yet.';
                    return;
                }

                document.getElementById('promote-error').classList.add('hidden');
                document.getElementById('promote-linkedin').classList.remove('hidden');

                // KPI cards
                const growthSign = pd.followersGrowth >= 0 ? '+' : '';
                document.getElementById('p-followers-now').textContent = fmtNum(pd.followersEnd);
                document.getElementById('p-followers-growth').innerHTML =
                    \`<i class="fas fa-\${pd.followersGrowth >= 0 ? 'arrow-up text-green-600' : 'arrow-down text-red-500'}"></i> \${growthSign}\${pd.followersGrowth} (\${growthSign}\${pd.followersGrowthPct}%)\`;
                document.getElementById('p-followers-start').textContent =
                    \`Started at \${fmtNum(pd.followersStart)} · \${pd.dateRange.from} → \${pd.dateRange.to}\`;

                const postColor = pd.avgPostsPerWeek >= 5 ? 'text-green-600' : pd.avgPostsPerWeek >= 3 ? 'text-yellow-600' : 'text-red-500';
                document.getElementById('p-posts-per-week').innerHTML =
                    \`<span class="\${postColor}">\${pd.avgPostsPerWeek}</span><span class="text-base font-normal text-gray-400"> / 5</span>\`;
                const goalPct = Math.min(100, (pd.avgPostsPerWeek / 5) * 100);
                const barColor = pd.avgPostsPerWeek >= 5 ? 'bg-green-500' : pd.avgPostsPerWeek >= 3 ? 'bg-yellow-400' : 'bg-red-400';
                document.getElementById('p-posts-goal-bar').innerHTML =
                    \`<div class="w-full bg-gray-100 rounded-full h-2"><div class="\${barColor} h-2 rounded-full" style="width:\${goalPct}%"></div></div>\`;
                document.getElementById('p-posts-total').textContent = \`\${pd.totalPosts} posts total · \${pd.weeklyBreakdown.length} weeks\`;

                document.getElementById('p-eng-rate').textContent = pd.avgEngRate + '%';
                document.getElementById('p-eng-total').textContent = fmtNum(pd.totalEngagements) + ' total engagements';
                document.getElementById('p-eng-breakdown').textContent =
                    \`\${fmtNum(pd.totalLikes)} likes · \${fmtNum(pd.totalComments)} comments · \${fmtNum(pd.totalShares)} shares\`;

                document.getElementById('p-impressions').textContent = fmtNum(pd.totalImpressions);
                document.getElementById('p-reach').textContent = fmtNum(pd.totalReach) + ' unique reach';
                document.getElementById('p-date-range').textContent = \`\${pd.dateRange.from} → \${pd.dateRange.to}\`;

                // Destroy old charts
                Object.values(promoteCharts).forEach((c) => c.destroy());
                promoteCharts = {};

                const weeks = pd.weeklyBreakdown;
                const weekLabels = weeks.map((w) => {
                    const d = new Date(w.week);
                    return \`\${d.getDate()}/\${d.getMonth()+1}\`;
                });

                // Chart 1 — Follower Growth
                const followerDates = pd.dailyData.map((d) => {
                    const dt = new Date(d.date);
                    return \`\${dt.getDate()}/\${dt.getMonth()+1}\`;
                });
                promoteCharts.followers = new Chart(document.getElementById('p-chart-followers'), {
                    type: 'line',
                    data: {
                        labels: followerDates,
                        datasets: [{
                            label: 'Followers',
                            data: pd.dailyData.map((d) => d.followers),
                            borderColor: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.08)',
                            fill: true, tension: 0.3, pointRadius: 0, borderWidth: 2
                        }]
                    },
                    options: {
                        responsive: true, maintainAspectRatio: false,
                        plugins: { legend: { display: false }, datalabels: { display: false } },
                        scales: {
                            x: { ticks: { maxTicksLimit: 8, font: { size: 10 } }, grid: { display: false } },
                            y: { ticks: { font: { size: 10 } }, grid: { color: 'rgba(0,0,0,0.05)' } }
                        }
                    }
                });

                // Chart 2 — Weekly Posts vs Goal
                const postColors = weeks.map((w) =>
                    w.posts >= 5 ? 'rgba(34,197,94,0.8)' : w.posts >= 3 ? 'rgba(234,179,8,0.8)' : 'rgba(239,68,68,0.8)');
                promoteCharts.posts = new Chart(document.getElementById('p-chart-posts'), {
                    type: 'bar',
                    data: {
                        labels: weekLabels,
                        datasets: [
                            {
                                label: 'Posts',
                                data: weeks.map((w) => w.posts),
                                backgroundColor: postColors, borderRadius: 4
                            },
                            {
                                label: 'Goal (5)',
                                data: weeks.map(() => 5),
                                type: 'line',
                                borderColor: '#ef4444', borderDash: [6,3],
                                borderWidth: 2, pointRadius: 0,
                                backgroundColor: 'transparent'
                            }
                        ]
                    },
                    options: {
                        responsive: true, maintainAspectRatio: false,
                        plugins: { legend: { display: false }, datalabels: { display: false } },
                        scales: {
                            x: { ticks: { font: { size: 10 } }, grid: { display: false } },
                            y: { beginAtZero: true, ticks: { stepSize: 1, font: { size: 10 } }, grid: { color: 'rgba(0,0,0,0.05)' } }
                        }
                    }
                });

                // Chart 3 — Weekly Engagements
                promoteCharts.eng = new Chart(document.getElementById('p-chart-engagements'), {
                    type: 'bar',
                    data: {
                        labels: weekLabels,
                        datasets: [{
                            label: 'Engagements',
                            data: weeks.map((w) => w.engagements),
                            backgroundColor: 'rgba(168,85,247,0.7)', borderRadius: 4
                        }]
                    },
                    options: {
                        responsive: true, maintainAspectRatio: false,
                        plugins: { legend: { display: false }, datalabels: { display: false } },
                        scales: {
                            x: { ticks: { font: { size: 10 } }, grid: { display: false } },
                            y: { beginAtZero: true, ticks: { font: { size: 10 } }, grid: { color: 'rgba(0,0,0,0.05)' } }
                        }
                    }
                });

                // Chart 4 — Impressions & Reach
                promoteCharts.imp = new Chart(document.getElementById('p-chart-impressions'), {
                    type: 'line',
                    data: {
                        labels: weekLabels,
                        datasets: [
                            {
                                label: 'Impressions',
                                data: weeks.map((w) => w.impressions),
                                borderColor: '#22c55e', backgroundColor: 'rgba(34,197,94,0.1)',
                                fill: true, tension: 0.3, pointRadius: 3, borderWidth: 2
                            },
                            {
                                label: 'Reach',
                                data: weeks.map((w) => w.reach),
                                borderColor: '#f59e0b', backgroundColor: 'transparent',
                                tension: 0.3, pointRadius: 3, borderWidth: 2, borderDash: [4,3]
                            }
                        ]
                    },
                    options: {
                        responsive: true, maintainAspectRatio: false,
                        plugins: {
                            legend: { position: 'bottom', labels: { font: { size: 10 }, boxWidth: 12 } },
                            datalabels: { display: false }
                        },
                        scales: {
                            x: { ticks: { font: { size: 10 } }, grid: { display: false } },
                            y: { beginAtZero: true, ticks: { font: { size: 10 } }, grid: { color: 'rgba(0,0,0,0.05)' } }
                        }
                    }
                });

                // Weekly consistency table
                const tableRows = weeks.map((w) => {
                    const dot = w.posts >= 5
                        ? '<span class="inline-block w-3 h-3 rounded-full bg-green-400 mr-2"></span>'
                        : w.posts >= 3
                        ? '<span class="inline-block w-3 h-3 rounded-full bg-yellow-400 mr-2"></span>'
                        : '<span class="inline-block w-3 h-3 rounded-full bg-red-400 mr-2"></span>';
                    const bgRow = w.posts >= 5 ? 'bg-green-50' : w.posts >= 3 ? 'bg-yellow-50' : 'bg-red-50';
                    const d = new Date(w.week);
                    const weekLabel = \`Week of \${d.toLocaleDateString('en-US',{month:'short',day:'numeric'})}\`;
                    return \`<tr class="\${bgRow}">
                        <td class="px-4 py-2 text-sm font-medium text-gray-700">\${dot}\${weekLabel}</td>
                        <td class="px-4 py-2 text-center font-bold \${w.posts >= 5 ? 'text-green-700' : w.posts >= 3 ? 'text-yellow-700' : 'text-red-600'}">\${w.posts} / 5</td>
                        <td class="px-4 py-2 text-center text-sm text-gray-600">\${fmtNum(w.impressions)}</td>
                        <td class="px-4 py-2 text-center text-sm text-gray-600">\${fmtNum(w.engagements)}</td>
                        <td class="px-4 py-2 text-center text-sm text-gray-600">\${fmtNum(w.reach)}</td>
                    </tr>\`;
                }).join('');

                document.getElementById('p-weekly-table').innerHTML = \`
                    <table class="w-full text-left border-collapse text-sm">
                        <thead><tr class="border-b border-gray-200">
                            <th class="px-4 py-2 text-xs font-semibold text-gray-500 uppercase">Week</th>
                            <th class="px-4 py-2 text-xs font-semibold text-gray-500 uppercase text-center">Posts</th>
                            <th class="px-4 py-2 text-xs font-semibold text-gray-500 uppercase text-center">Impressions</th>
                            <th class="px-4 py-2 text-xs font-semibold text-gray-500 uppercase text-center">Engagements</th>
                            <th class="px-4 py-2 text-xs font-semibold text-gray-500 uppercase text-center">Reach</th>
                        </tr></thead>
                        <tbody>\${tableRows}</tbody>
                    </table>\`;
            }



            // Update Engage Analytics (velocity + conversion)
            function updateEngageAnalytics() {
                if (!currentData) return;

                // --- Monthly Lead Velocity Bar Chart ---
                const monthly = currentData.monthlyLeads || [];
                const maxCount = Math.max(...monthly.map(m => m.count), 1);
                let velocityHtml = '';
                monthly.forEach(function(m) {
                    const pct = (m.count / maxCount) * 100;
                    const barColor = m.count >= 10 ? 'bg-green-500' : (m.count >= 5 ? 'bg-yellow-500' : 'bg-red-400');
                    velocityHtml += '<div class="flex items-center gap-3">';
                    velocityHtml += '<span class="text-xs text-gray-500 w-16 text-right flex-shrink-0">' + m.month + '</span>';
                    velocityHtml += '<div class="flex-1 bg-gray-100 rounded-full h-5 relative">';
                    velocityHtml += '<div class="' + barColor + ' h-5 rounded-full transition-all flex items-center justify-end pr-2" style="width:' + Math.max(pct, 8) + '%">';
                    velocityHtml += '<span class="text-xs text-white font-semibold">' + m.count + '</span>';
                    velocityHtml += '</div></div></div>';
                });
                if (velocityHtml) {
                    velocityHtml += '<div class="flex items-center gap-2 mt-3 text-xs text-gray-400">';
                    velocityHtml += '<span class="inline-block w-3 h-3 rounded bg-green-500"></span> ≥10';
                    velocityHtml += '<span class="inline-block w-3 h-3 rounded bg-yellow-500 ml-2"></span> 5-9';
                    velocityHtml += '<span class="inline-block w-3 h-3 rounded bg-red-400 ml-2"></span> <5';
                    velocityHtml += '<span class="ml-auto">Target: 10/mo</span></div>';
                    document.getElementById('lead-velocity-chart').innerHTML = velocityHtml;
                }

                // --- Stage Conversion Funnel ---
                const stages = currentData.stageDistribution || {};
                const stageNames = Object.keys(stages);
                const stageCounts = Object.values(stages);
                const firstStageCount = stageCounts.length > 0 ? Math.max(stageCounts[0], 1) : 1;
                let conversionHtml = '';
                for (let i = 0; i < stageNames.length; i++) {
                    const count = stageCounts[i];
                    const pct = (count / firstStageCount) * 100;
                    const convRate = i > 0 && stageCounts[i-1] > 0 ? ((count / stageCounts[i-1]) * 100).toFixed(0) : '100';
                    const barColor = pct > 60 ? 'bg-blue-500' : (pct > 30 ? 'bg-blue-400' : 'bg-blue-300');
                    conversionHtml += '<div class="flex items-center gap-3">';
                    conversionHtml += '<span class="text-xs text-gray-600 w-28 text-right flex-shrink-0 truncate" title="' + stageNames[i] + '">' + stageNames[i] + '</span>';
                    conversionHtml += '<div class="flex-1 bg-gray-100 rounded-full h-5 relative">';
                    conversionHtml += '<div class="' + barColor + ' h-5 rounded-full transition-all flex items-center justify-end pr-2" style="width:' + Math.max(pct, 8) + '%">';
                    conversionHtml += '<span class="text-xs text-white font-semibold">' + count + '</span>';
                    conversionHtml += '</div></div>';
                    if (i > 0) {
                        conversionHtml += '<span class="text-xs text-gray-400 w-12 flex-shrink-0">' + convRate + '%</span>';
                    } else {
                        conversionHtml += '<span class="text-xs text-gray-400 w-12 flex-shrink-0">entry</span>';
                    }
                    conversionHtml += '</div>';
                }
                if (conversionHtml) {
                    document.getElementById('stage-conversion-chart').innerHTML = conversionHtml;
                }

                // --- Time in Stage (estimated from box data) ---
                // We use stageDistribution counts and campaign duration to estimate average time
                const totalBoxes = currentData.totalBoxes || 0;
                const durationDays = (currentData.campaignDurationMonths || 1) * 30;
                let timeHtml = '';
                const stageColors = ['bg-indigo-500', 'bg-blue-500', 'bg-cyan-500', 'bg-teal-500', 'bg-green-500', 'bg-yellow-500', 'bg-orange-500', 'bg-red-500'];
                for (let i = 0; i < stageNames.length; i++) {
                    const count = stageCounts[i];
                    // Rough estimate: time in stage proportional to count relative to total throughput
                    const estimatedDays = totalBoxes > 0 ? Math.round((count / totalBoxes) * durationDays) : 0;
                    const maxDays = durationDays;
                    const pct = maxDays > 0 ? (estimatedDays / maxDays) * 100 : 0;
                    const color = stageColors[i % stageColors.length];
                    timeHtml += '<div class="flex items-center gap-3">';
                    timeHtml += '<span class="text-xs text-gray-600 w-28 text-right flex-shrink-0 truncate" title="' + stageNames[i] + '">' + stageNames[i] + '</span>';
                    timeHtml += '<div class="flex-1 bg-gray-100 rounded-full h-5 relative">';
                    timeHtml += '<div class="' + color + ' h-5 rounded-full transition-all flex items-center justify-end pr-2" style="width:' + Math.max(pct, 8) + '%">';
                    timeHtml += '<span class="text-xs text-white font-semibold">~' + estimatedDays + 'd</span>';
                    timeHtml += '</div></div></div>';
                }
                if (timeHtml) {
                    document.getElementById('time-in-stage-chart').innerHTML = timeHtml;
                }
            }

            // Update Executive Dashboard
            function updateExecutiveDashboard() {
                const company = COMPANIES[currentCompany];
                document.getElementById('exec-company-name').textContent = company.name;

                if (!currentData) return;

                // --- Acceptance Rate (from Network) ---
                const network = currentData.networkData;
                const acceptRate = network ? network.avgAcceptanceRate : 0;
                const acceptTarget = 20;
                const acceptPct = Math.min((acceptRate / acceptTarget) * 100, 150);
                document.getElementById('exec-acceptance-rate').textContent = acceptRate.toFixed(1) + '%';
                document.getElementById('exec-acceptance-bar').style.width = Math.min(acceptPct, 100) + '%';
                const acceptBadge = document.getElementById('exec-acceptance-badge');
                if (acceptRate >= acceptTarget) {
                    acceptBadge.textContent = Math.round(acceptPct) + '% achieved';
                    acceptBadge.className = 'text-xs font-semibold px-2 py-1 rounded-full bg-green-100 text-green-700';
                    document.getElementById('exec-acceptance-bar').className = 'h-2 rounded-full bg-green-500 transition-all';
                } else {
                    acceptBadge.textContent = Math.round(acceptPct) + '% achieved';
                    acceptBadge.className = 'text-xs font-semibold px-2 py-1 rounded-full bg-yellow-100 text-yellow-700';
                    document.getElementById('exec-acceptance-bar').className = 'h-2 rounded-full bg-blue-500 transition-all';
                }

                // --- Leads per Month (from Streak) ---
                const avgLeads = currentData.averageLeadsPerMonth || 0;
                const leadsTarget = 10;
                const leadsPct = Math.min((avgLeads / leadsTarget) * 100, 150);
                document.getElementById('exec-leads-month').textContent = avgLeads.toFixed(1);
                document.getElementById('exec-leads-bar').style.width = Math.min(leadsPct, 100) + '%';
                const leadsBadge = document.getElementById('exec-leads-badge');
                if (avgLeads >= leadsTarget) {
                    leadsBadge.textContent = Math.round(leadsPct) + '% achieved';
                    leadsBadge.className = 'text-xs font-semibold px-2 py-1 rounded-full bg-green-100 text-green-700';
                    document.getElementById('exec-leads-bar').className = 'h-2 rounded-full bg-green-500 transition-all';
                } else {
                    leadsBadge.textContent = Math.round(leadsPct) + '% achieved';
                    leadsBadge.className = 'text-xs font-semibold px-2 py-1 rounded-full bg-yellow-100 text-yellow-700';
                }

                // --- Followers per Month (from Network accepted connections) ---
                const totalAccepted = network ? (network.totalAccepted || 0) : 0;
                const durationMonths = currentData.campaignDurationMonths || 1;
                const followersPerMonth = durationMonths > 0 ? totalAccepted / durationMonths : 0;
                const followersTarget = 100;
                const followersPct = Math.min((followersPerMonth / followersTarget) * 100, 150);
                document.getElementById('exec-followers-month').textContent = Math.round(followersPerMonth);
                document.getElementById('exec-followers-bar').style.width = Math.min(followersPct, 100) + '%';
                const followersBadge = document.getElementById('exec-followers-badge');
                if (followersPerMonth >= followersTarget) {
                    followersBadge.textContent = Math.round(followersPct) + '% achieved';
                    followersBadge.className = 'text-xs font-semibold px-2 py-1 rounded-full bg-green-100 text-green-700';
                    document.getElementById('exec-followers-bar').className = 'h-2 rounded-full bg-green-500 transition-all';
                } else {
                    followersBadge.textContent = Math.round(followersPct) + '% achieved';
                    followersBadge.className = 'text-xs font-semibold px-2 py-1 rounded-full bg-yellow-100 text-yellow-700';
                }

                // --- Network Summary ---
                document.getElementById('exec-net-invitations').textContent = network ? network.totalInvitations.toLocaleString() : 'N/A';
                document.getElementById('exec-net-accepted').textContent = network ? (network.totalAccepted || 0).toLocaleString() : 'N/A';
                document.getElementById('exec-net-rate').textContent = network ? network.avgAcceptanceRate.toFixed(1) + '%' : 'N/A';

                // --- Engage Summary ---
                document.getElementById('exec-eng-leads').textContent = currentData.totalBoxes || 0;
                document.getElementById('exec-eng-duration').textContent = (currentData.campaignDurationMonths || 0) + ' months';
                document.getElementById('exec-eng-avg').textContent = (currentData.averageLeadsPerMonth || 0).toFixed(1);
            }

            // Update Onboarding View
            function updateOnboardingView() {
                const company = COMPANIES[currentCompany];
                document.getElementById('onboarding-company-name').textContent = company.name;
                
                // Check if Notion URL is configured
                const notionUrl = company.notionUrl || '';
                
                if (!notionUrl) {
                    // Show configuration needed message
                    document.getElementById('onboarding-data').classList.add('hidden');
                    document.getElementById('notion-url').value = '';
                } else {
                    // URL is configured, show placeholder data
                    document.getElementById('notion-url').value = notionUrl;
                    // In a real implementation, you would fetch data from Notion API here
                    displayPlaceholderOnboardingData();
                }
            }

            // Save Notion Configuration
            function saveNotionConfig() {
                const notionUrl = document.getElementById('notion-url').value.trim();
                
                if (!notionUrl) {
                    alert('Please enter a Notion.so URL');
                    return;
                }
                
                if (!notionUrl.includes('notion.so')) {
                    alert('Please enter a valid Notion.so URL');
                    return;
                }
                
                // Save to company
                const company = COMPANIES[currentCompany];
                company.notionUrl = notionUrl;
                
                // Show success message
                const statusDiv = document.getElementById('notion-status');
                statusDiv.innerHTML = \`
                    <div class="bg-green-50 border-l-4 border-green-500 p-4">
                        <p class="text-sm text-green-800">
                            <i class="fas fa-check-circle mr-2"></i>
                            <strong>Configuration Saved!</strong> Notion URL has been configured. Fetching data...
                        </p>
                    </div>
                \`;
                
                // In a real implementation, you would fetch data from Notion API here
                setTimeout(() => {
                    displayPlaceholderOnboardingData();
                }, 1000);
            }

            // Display Placeholder Onboarding Data
            function displayPlaceholderOnboardingData() {
                // Show onboarding data section
                document.getElementById('onboarding-data').classList.remove('hidden');
                
                // Update progress
                document.getElementById('progress-percentage').textContent = '60%';
                document.getElementById('progress-bar').style.width = '60%';
                
                // Display steps
                const stepsHtml = \`
                    <div class="flex items-start space-x-3 p-4 bg-green-50 border-l-4 border-green-500 rounded">
                        <i class="fas fa-check-circle text-green-600 text-xl mt-1"></i>
                        <div class="flex-1">
                            <p class="font-semibold text-gray-800">Initial Setup Completed</p>
                            <p class="text-sm text-gray-600 mt-1">Company profile created and basic information configured</p>
                        </div>
                    </div>
                    <div class="flex items-start space-x-3 p-4 bg-green-50 border-l-4 border-green-500 rounded">
                        <i class="fas fa-check-circle text-green-600 text-xl mt-1"></i>
                        <div class="flex-1">
                            <p class="font-semibold text-gray-800">Streak Pipeline Connected</p>
                            <p class="text-sm text-gray-600 mt-1">CRM pipeline integrated and data flowing</p>
                        </div>
                    </div>
                    <div class="flex items-start space-x-3 p-4 bg-blue-50 border-l-4 border-blue-500 rounded">
                        <i class="fas fa-spinner fa-spin text-blue-600 text-xl mt-1"></i>
                        <div class="flex-1">
                            <p class="font-semibold text-gray-800">Team Training In Progress</p>
                            <p class="text-sm text-gray-600 mt-1">Onboarding team members and setting up permissions</p>
                        </div>
                    </div>
                    <div class="flex items-start space-x-3 p-4 bg-gray-50 border-l-4 border-gray-300 rounded">
                        <i class="fas fa-circle text-gray-400 text-xl mt-1"></i>
                        <div class="flex-1">
                            <p class="font-semibold text-gray-800">Go-Live Preparation</p>
                            <p class="text-sm text-gray-600 mt-1">Final checks and deployment planning</p>
                        </div>
                    </div>
                \`;
                document.getElementById('onboarding-steps').innerHTML = stepsHtml;
                
                // Display next actions
                const actionsHtml = \`
                    <div class="p-4 bg-orange-50 border-l-4 border-orange-500 rounded">
                        <p class="font-semibold text-gray-800 mb-2">Complete Team Training</p>
                        <p class="text-sm text-gray-600 mb-3">Schedule training sessions for remaining team members</p>
                        <button class="text-sm bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600 transition-all">
                            <i class="fas fa-calendar mr-2"></i>Schedule Training
                        </button>
                    </div>
                    <div class="p-4 bg-blue-50 border-l-4 border-blue-500 rounded">
                        <p class="font-semibold text-gray-800 mb-2">Review Data Quality</p>
                        <p class="text-sm text-gray-600 mb-3">Verify pipeline data accuracy and completeness</p>
                        <button class="text-sm bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-all">
                            <i class="fas fa-check mr-2"></i>Review Data
                        </button>
                    </div>
                \`;
                document.getElementById('next-actions').innerHTML = actionsHtml;
                
                // Update status
                document.getElementById('notion-status').innerHTML = \`
                    <div class="bg-green-50 border-l-4 border-green-500 p-4">
                        <p class="text-sm text-green-800">
                            <i class="fas fa-check-circle mr-2"></i>
                            <strong>Connected:</strong> Onboarding data synced from Notion.so
                        </p>
                    </div>
                \`;
            }

            // Update last updated timestamp
            function updateTimestamp() {
                const now = new Date();
                const options = { 
                    weekday: 'short', 
                    year: 'numeric', 
                    month: 'short', 
                    day: 'numeric', 
                    hour: '2-digit', 
                    minute: '2-digit',
                    hour12: true
                };
                document.getElementById('last-updated').textContent = now.toLocaleDateString('en-US', options);
            }

            // Check if it's Monday 8AM and schedule auto-refresh
            function setupAutoRefresh() {
                const checkAndRefresh = () => {
                    const now = new Date();
                    const dayOfWeek = now.getDay(); // 0 = Sunday, 1 = Monday
                    const hour = now.getHours();
                    const minute = now.getMinutes();
                    
                    // If it's Monday (1) at 8:00 AM
                    if (dayOfWeek === 1 && hour === 8 && minute === 0) {
                        console.log('Auto-refreshing dashboard - Monday 8:00 AM');
                        loadDashboard();
                    }
                };
                
                // Check every minute
                setInterval(checkAndRefresh, 60000);
                
                // Also calculate time until next Monday 8AM for console info
                const now = new Date();
                const nextMonday = new Date();
                const daysUntilMonday = (8 - now.getDay()) % 7 || 7; // Days until next Monday
                nextMonday.setDate(now.getDate() + daysUntilMonday);
                nextMonday.setHours(8, 0, 0, 0);
                
                const timeUntilRefresh = nextMonday - now;
                const hoursUntil = Math.floor(timeUntilRefresh / (1000 * 60 * 60));
                console.log(\`Next auto-refresh scheduled for: \${nextMonday.toLocaleString()} (in \${hoursUntil} hours)\`);
            }

            // Render print view with all data
            function renderPrintView(data) {
                // Set company name and date
                const companyName = COMPANIES[currentCompany]?.name || 'Company';
                document.getElementById('print-company-name').textContent = companyName + ' - Pipeline Report';
                document.getElementById('print-date').textContent = new Date().toLocaleDateString('en-US', { 
                    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
                });
                
                // Campaign summary
                document.getElementById('print-total-leads').textContent = data.totalBoxes || '0';
                document.getElementById('print-duration').textContent = (data.campaignDurationMonths || 0) + ' months';
                document.getElementById('print-avg-leads').textContent = data.averageLeadsPerMonth || '0.0';
                document.getElementById('print-achievement').textContent = (data.averagePercentage || 0) + '%';
                
                // Stage distribution table
                let stageHTML = '<table class="print-table"><thead><tr><th>Stage</th><th>Count</th><th>Percentage</th></tr></thead><tbody>';
                const totalBoxes = data.totalBoxes || 1;
                Object.keys(data.stageDistribution || {}).sort((a, b) => (data.stageDistribution[b] || 0) - (data.stageDistribution[a] || 0)).forEach(stage => {
                    const count = data.stageDistribution[stage] || 0;
                    const pct = ((count / totalBoxes) * 100).toFixed(1);
                    stageHTML += '<tr><td>' + stage + '</td><td>' + count + '</td><td>' + pct + '%</td></tr>';
                });
                stageHTML += '</tbody></table>';
                document.getElementById('print-stage-table').innerHTML = stageHTML;
                
                // FIT distribution table
                let fitHTML = '<table class="print-table"><thead><tr><th>FIT Level</th><th>Count</th><th>Percentage</th></tr></thead><tbody>';
                ['High', 'Medium', 'Low', 'Not Set'].forEach(level => {
                    const count = data.fitDistribution[level] || 0;
                    const pct = data.fitPercentages[level] || 0;
                    fitHTML += '<tr><td>' + level + '</td><td>' + count + '</td><td>' + pct + '%</td></tr>';
                });
                fitHTML += '</tbody></table>';
                document.getElementById('print-fit-table').innerHTML = fitHTML;
                
                // INTEREST distribution table
                let interestHTML = '<table class="print-table"><thead><tr><th>INTEREST Level</th><th>Count</th><th>Percentage</th></tr></thead><tbody>';
                ['High', 'Medium', 'Low', 'Not Set'].forEach(level => {
                    const count = data.interestDistribution[level] || 0;
                    const pct = data.interestPercentages[level] || 0;
                    interestHTML += '<tr><td>' + level + '</td><td>' + count + '</td><td>' + pct + '%</td></tr>';
                });
                interestHTML += '</tbody></table>';
                document.getElementById('print-interest-table').innerHTML = interestHTML;
                
                // Country distribution table (top 10)
                let countryHTML = '<table class="print-table"><thead><tr><th>Country</th><th>Count</th><th>Percentage</th></tr></thead><tbody>';
                const countries = Object.keys(data.countryDistribution || {})
                    .sort((a, b) => (data.countryDistribution[b] || 0) - (data.countryDistribution[a] || 0))
                    .slice(0, 10);
                countries.forEach(country => {
                    const count = data.countryDistribution[country] || 0;
                    const pct = ((count / totalBoxes) * 100).toFixed(1);
                    countryHTML += '<tr><td>' + country + '</td><td>' + count + '</td><td>' + pct + '%</td></tr>';
                });
                countryHTML += '</tbody></table>';
                document.getElementById('print-country-table').innerHTML = countryHTML;
                
                // Monthly performance table
                let monthlyHTML = '<table class="print-table"><thead><tr><th>Month</th><th>Leads</th><th>Objective</th><th>Achievement</th><th>Status</th></tr></thead><tbody>';
                (data.monthlyLeads || []).forEach(month => {
                    const status = month.count >= 10 ? '✓ Achieved' : '○ Pending';
                    monthlyHTML += '<tr><td>' + month.monthName + '</td><td>' + month.count + '</td><td>10</td><td>' + month.percentage + '%</td><td>' + status + '</td></tr>';
                });
                monthlyHTML += '</tbody></table>';
                document.getElementById('print-monthly-table').innerHTML = monthlyHTML;
                
                // High value opportunities table (top 20)
                let oppHTML = '<table class="print-table"><thead><tr><th>Name</th><th>Stage</th><th>FIT</th><th>INTEREST</th><th>Country</th></tr></thead><tbody>';
                (data.recentBoxes || []).slice(0, 20).forEach(box => {
                    oppHTML += '<tr><td>' + box.name + '</td><td>' + box.stage + '</td><td>' + (box.fit || 'N/A') + '</td><td>' + (box.interest || 'N/A') + '</td><td>' + (box.country || 'N/A') + '</td></tr>';
                });
                oppHTML += '</tbody></table>';
                document.getElementById('print-opportunities-table').innerHTML = oppHTML;
            }
            
            // Render view-specific content
            function renderView(viewName, data) {
                const contentId = viewName + '-content';
                const contentDiv = document.getElementById(contentId);
                
                if (viewName === 'stage') {
                    contentDiv.innerHTML = renderStageView(data);
                } else if (viewName === 'fit') {
                    contentDiv.innerHTML = renderFitView(data);
                } else if (viewName === 'interest') {
                    contentDiv.innerHTML = renderInterestView(data);
                } else if (viewName === 'network') {
                    contentDiv.innerHTML = renderNetworkView(data);
                }
            }

            function renderStageView(data) {
                const stages = Object.entries(data.stageDistribution).sort((a, b) => b[1] - a[1]);
                return \`
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        \${stages.map(([stage, count]) => {
                            const percentage = ((count / data.totalBoxes) * 100).toFixed(1);
                            return \`
                                <div class="bg-white rounded-lg shadow p-6">
                                    <h3 class="text-lg font-semibold text-gray-800 mb-2">\${stage}</h3>
                                    <div class="flex items-end justify-between">
                                        <div>
                                            <p class="text-3xl font-bold text-blue-600">\${count}</p>
                                            <p class="text-sm text-gray-500">opportunities</p>
                                        </div>
                                        <div class="text-right">
                                            <p class="text-2xl font-semibold text-gray-700">\${percentage}%</p>
                                            <p class="text-xs text-gray-500">of total</p>
                                        </div>
                                    </div>
                                </div>
                            \`;
                        }).join('')}
                    </div>
                \`;
            }

            function renderFitView(data) {
                const fitLevels = [
                    { name: 'High', key: 'High', color: 'green', icon: 'fa-check-circle' },
                    { name: 'Medium', key: 'Medium', color: 'yellow', icon: 'fa-adjust' },
                    { name: 'Low', key: 'Low', color: 'red', icon: 'fa-times-circle' }
                ];
                return \`
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                        \${fitLevels.map(fit => {
                            const count = data.fitDistribution[fit.key] || 0;
                            const percentage = ((count / data.totalBoxes) * 100).toFixed(1);
                            return \`
                                <div class="bg-white rounded-lg shadow p-8 text-center">
                                    <div class="inline-flex items-center justify-center w-16 h-16 bg-\${fit.color}-100 rounded-full mb-4">
                                        <i class="fas \${fit.icon} text-\${fit.color}-600 text-2xl"></i>
                                    </div>
                                    <h3 class="text-xl font-semibold text-gray-800 mb-2">\${fit.name} FIT</h3>
                                    <p class="text-5xl font-bold text-\${fit.color}-600 mb-2">\${count}</p>
                                    <p class="text-sm text-gray-500">\${percentage}% of total</p>
                                </div>
                            \`;
                        }).join('')}
                    </div>
                \`;
            }

            function renderInterestView(data) {
                const interestLevels = [
                    { name: 'High', key: 'High', color: 'purple', icon: 'fa-star' },
                    { name: 'Medium', key: 'Medium', color: 'blue', icon: 'fa-star-half-alt' },
                    { name: 'Low', key: 'Low', color: 'gray', icon: 'fa-star-o' }
                ];
                return \`
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                        \${interestLevels.map(interest => {
                            const count = data.interestDistribution[interest.key] || 0;
                            const percentage = ((count / data.totalBoxes) * 100).toFixed(1);
                            return \`
                                <div class="bg-white rounded-lg shadow p-8 text-center">
                                    <div class="inline-flex items-center justify-center w-16 h-16 bg-\${interest.color}-100 rounded-full mb-4">
                                        <i class="fas \${interest.icon} text-\${interest.color}-600 text-2xl"></i>
                                    </div>
                                    <h3 class="text-xl font-semibold text-gray-800 mb-2">\${interest.name} INTEREST</h3>
                                    <p class="text-5xl font-bold text-\${interest.color}-600 mb-2">\${count}</p>
                                    <p class="text-sm text-gray-500">\${percentage}% of total</p>
                                </div>
                            \`;
                        }).join('')}
                    </div>
                \`;
            }

            function renderNetworkView(data) {
                const network = data.networkData;
                
                if (!network || !network.allData || network.allData.length === 0) {
                    return \`
                        <div class="bg-blue-50 border-l-4 border-blue-500 p-8 rounded-lg">
                            <div class="flex items-center">
                                <i class="fas fa-info-circle text-blue-600 text-4xl mr-4"></i>
                                <div>
                                    <h2 class="text-2xl font-bold text-gray-800">Network Data Not Available</h2>
                                    <p class="text-gray-600 mt-2">LinkedIn networking data will appear here once available.</p>
                                </div>
                            </div>
                        </div>
                    \`;
                }
                
                return \`
                    <!-- Network Performance Summary Cards -->
                    <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                        <!-- Average Acceptance Rate Card (Most Important) -->
                        <div class="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
                            <div class="flex items-center justify-between mb-2">
                                <div>
                                    <p class="text-green-100 text-sm font-medium mb-1">AVERAGE ACCEPTANCE RATE</p>
                                    <p class="text-5xl font-bold">\${network.avgAcceptanceRate}%</p>
                                    <p class="text-sm text-green-100 mt-2">LinkedIn connections</p>
                                </div>
                                <div class="bg-white bg-opacity-20 rounded-full p-4">
                                    <i class="fas fa-user-check text-4xl"></i>
                                </div>
                            </div>
                        </div>

                        <!-- Objective Achievement Card -->
                        <div class="bg-white rounded-lg shadow p-6">
                            <div class="flex items-center justify-between">
                                <div>
                                    <p class="text-gray-500 text-sm font-medium">Objective Achievement</p>
                                    <p class="text-3xl font-bold text-purple-600 mt-1">\${network.objectiveAchievement}%</p>
                                    <p class="text-xs text-gray-500 mt-1">of \${network.networkObjective}% target</p>
                                </div>
                                <div class="bg-purple-100 rounded-full p-3">
                                    <i class="fas fa-bullseye text-purple-600 text-2xl"></i>
                                </div>
                            </div>
                        </div>

                        <!-- Total Invitations Card -->
                        <div class="bg-white rounded-lg shadow p-6">
                            <div class="flex items-center justify-between">
                                <div>
                                    <p class="text-gray-500 text-sm font-medium">Total Invitations</p>
                                    <p class="text-3xl font-bold text-blue-600 mt-1">\${network.totalInvitations}</p>
                                    <p class="text-xs text-gray-500 mt-1">sent</p>
                                </div>
                                <div class="bg-blue-100 rounded-full p-3">
                                    <i class="fas fa-paper-plane text-blue-600 text-2xl"></i>
                                </div>
                            </div>
                        </div>

                        <!-- Total Accepted Card -->
                        <div class="bg-white rounded-lg shadow p-6">
                            <div class="flex items-center justify-between">
                                <div>
                                    <p class="text-gray-500 text-sm font-medium">Accepted</p>
                                    <p class="text-3xl font-bold text-green-600 mt-1">\${network.totalAccepted}</p>
                                    <p class="text-xs text-gray-500 mt-1">connections</p>
                                </div>
                                <div class="bg-green-100 rounded-full p-3">
                                    <i class="fas fa-user-plus text-green-600 text-2xl"></i>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Weekly Comparison -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                        <!-- This Week Card -->
                        <div class="bg-white rounded-lg shadow p-6">
                            <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-calendar-day text-blue-600 mr-2"></i>
                                \${network.thisWeekLabel || 'This Week'}
                            </h3>
                            <div class="space-y-3">
                                <div class="flex justify-between items-center">
                                    <span class="text-gray-600">Invitations Sent:</span>
                                    <span class="text-2xl font-bold text-blue-600">\${network.thisWeek.invitations}</span>
                                </div>
                                <div class="flex justify-between items-center">
                                    <span class="text-gray-600">Acceptance Rate:</span>
                                    <span class="text-2xl font-bold text-green-600">\${network.thisWeek.acceptance}%</span>
                                </div>
                            </div>
                        </div>

                        <!-- Last Week Card -->
                        <div class="bg-white rounded-lg shadow p-6">
                            <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-calendar-week text-indigo-600 mr-2"></i>
                                \${network.lastWeekLabel || 'Last Week'}
                            </h3>
                            <div class="space-y-3">
                                <div class="flex justify-between items-center">
                                    <span class="text-gray-600">Invitations Sent:</span>
                                    <span class="text-2xl font-bold text-blue-600">\${network.lastWeek.invitations}</span>
                                </div>
                                <div class="flex justify-between items-center">
                                    <span class="text-gray-600">Acceptance Rate:</span>
                                    <span class="text-2xl font-bold text-green-600">\${network.lastWeek.acceptance}%</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Recent Weeks Performance -->
                    <div class="bg-white rounded-lg shadow p-6 mb-8">
                        <h3 class="text-xl font-semibold text-gray-800 mb-4">
                            <i class="fas fa-chart-line mr-2 text-purple-600"></i>
                            Recent Weeks Performance
                        </h3>
                        <div class="overflow-x-auto">
                            <table class="min-w-full divide-y divide-gray-200">
                                <thead class="bg-gray-50">
                                    <tr>
                                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Week</th>
                                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Period</th>
                                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Invitations</th>
                                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Messages</th>
                                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acceptance Rate</th>
                                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Opportunities</th>
                                    </tr>
                                </thead>
                                <tbody class="bg-white divide-y divide-gray-200">
                                    \${network.recentWeeks.map(week => {
                                        // Color based on 20% objective: green >= 20%, yellow >= 15%, red < 15%
                                        const rateColor = week.acceptance >= 20 ? 'text-green-600' : week.acceptance >= 15 ? 'text-yellow-600' : 'text-red-600';
                                        return \`
                                            <tr>
                                                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">W\${week.week}</td>
                                                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">\${week.from} - \${week.to}</td>
                                                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">\${week.invitations}</td>
                                                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">\${week.messages}</td>
                                                <td class="px-6 py-4 whitespace-nowrap text-sm font-semibold \${rateColor}">\${week.acceptance}%</td>
                                                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">\${week.opportunities}</td>
                                            </tr>
                                        \`;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                \`;
            }




            async function loadDashboard() {
                // Use the new fetchCompanyData function instead
                fetchCompanyData(currentCompany);
            }
            
            // Show/hide the Promote, Network, Engage tabs based on the services this client subscribed to.
            function applyServiceTabs(services) {
                var svc = services || {};
                var map = { promote: svc.promote !== false, network: svc.network !== false, engage: svc.engage !== false };
                Object.keys(map).forEach(function(k) {
                    var tab = document.getElementById('tab-' + k);
                    if (tab) tab.style.display = map[k] ? '' : 'none';
                });
                // If the active tab was just hidden, fall back to the Executive view.
                var active = document.querySelector('.sidebar-nav.active');
                if (active && active.id && /^tab-(promote|network|engage)$/.test(active.id)) {
                    var key = active.id.replace('tab-', '');
                    if (!map[key]) switchView('executive');
                }
            }

            // Update dashboard with new data
            function updateDashboard(data) {
                currentData = data;
                applyServiceTabs(data.services);

                // Update campaign performance summary cards
                document.getElementById('total-boxes').textContent = data.totalBoxes;
                document.getElementById('campaign-months').textContent = data.campaignDurationMonths || 0;
                document.getElementById('avg-leads').textContent = data.averageLeadsPerMonth || '0.0';
                
                const objectivePercentage = data.averagePercentage || 0;
                document.getElementById('objective-percentage').textContent = objectivePercentage + '%';
                
                // Update objective icon color based on achievement
                const objectiveIcon = document.getElementById('objective-icon');
                const objectiveText = document.getElementById('objective-percentage');
                if (objectivePercentage >= 100) {
                    objectiveIcon.className = 'bg-green-100 rounded-full p-3';
                    objectiveIcon.innerHTML = '<i class="fas fa-check-circle text-green-600 text-2xl"></i>';
                    objectiveText.className = 'text-3xl font-bold text-green-600 mt-1';
                } else if (objectivePercentage >= 75) {
                    objectiveIcon.className = 'bg-yellow-100 rounded-full p-3';
                    objectiveIcon.innerHTML = '<i class="fas fa-exclamation-triangle text-yellow-600 text-2xl"></i>';
                    objectiveText.className = 'text-3xl font-bold text-yellow-600 mt-1';
                } else {
                    objectiveIcon.className = 'bg-red-100 rounded-full p-3';
                    objectiveIcon.innerHTML = '<i class="fas fa-times-circle text-red-600 text-2xl"></i>';
                    objectiveText.className = 'text-3xl font-bold text-red-600 mt-1';
                }

                    // Create stage distribution chart - ALL stages sorted by count
                    const stageEntries = Object.entries(data.stageDistribution || {}).sort((a, b) => b[1] - a[1]);
                    const stageLabels = stageEntries.map(e => e[0]);
                    const stageValues = stageEntries.map(e => e[1]);
                    
                    // Generate colors for all stages
                    const baseColors = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#EC4899', '#14B8A6'];
                    const stageColors = stageLabels.map((_, i) => baseColors[i % baseColors.length]);
                    
                    const stageCtx = document.getElementById('stageChart').getContext('2d');
                    if (stageChart) stageChart.destroy();
                    stageChart = new Chart(stageCtx, {
                        type: 'bar',
                        data: {
                            labels: stageLabels,
                            datasets: [{
                                label: 'Opportunities',
                                data: stageValues,
                                backgroundColor: stageColors.slice(0, stageLabels.length),
                                borderWidth: 2,
                                borderColor: '#ffffff',
                                borderRadius: 8
                            }]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: true,
                            plugins: {
                                legend: { display: false },
                                tooltip: {
                                    callbacks: {
                                        label: function(context) {
                                            const total = stageValues.reduce((a, b) => a + b, 0);
                                            const percentage = ((context.parsed.y / total) * 100).toFixed(1);
                                            return context.parsed.y + ' opportunities (' + percentage + '%)';
                                        }
                                    }
                                },
                                datalabels: {
                                    anchor: 'end',
                                    align: 'top',
                                    formatter: function(value, context) {
                                        const total = stageValues.reduce((a, b) => a + b, 0);
                                        const percentage = ((value / total) * 100).toFixed(1);
                                        return value + '\\n(' + percentage + '%)';
                                    },
                                    font: {
                                        weight: 'bold',
                                        size: 12
                                    },
                                    color: '#1F2937'
                                }
                            },
                            scales: {
                                y: {
                                    beginAtZero: true,
                                    ticks: {
                                        stepSize: 10,
                                        font: { size: 12 }
                                    },
                                    grid: {
                                        color: '#E5E7EB'
                                    }
                                },
                                x: {
                                    ticks: {
                                        font: { size: 11 },
                                        maxRotation: 45,
                                        minRotation: 45
                                    },
                                    grid: {
                                        display: false
                                    }
                                }
                            }
                        }
                    });

                    // Create FIT distribution chart - Low, Medium, High, Not Set
                    const fitLabels = ['Low', 'Medium', 'High', 'Not Set'];
                    const fitKeys = ['Low', 'Medium', 'High', 'Not Set'];
                    const fitValues = fitKeys.map(key => data.fitDistribution[key] || 0);
                    const totalFit = fitValues.reduce((a, b) => a + b, 0);
                    
                    const fitCtx = document.getElementById('fitChart').getContext('2d');
                    if (fitChart) fitChart.destroy();
                    fitChart = new Chart(fitCtx, {
                        type: 'bar',
                        data: {
                            labels: fitLabels,
                            datasets: [{
                                label: 'Opportunities',
                                data: fitValues,
                                backgroundColor: ['#EF4444', '#F59E0B', '#10B981', '#9CA3AF'], // Red, Orange, Green, Gray
                                borderWidth: 2,
                                borderColor: '#ffffff',
                                borderRadius: 8
                            }]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: true,
                            plugins: {
                                legend: { display: false },
                                tooltip: {
                                    callbacks: {
                                        label: function(context) {
                                            const percentage = ((context.parsed.y / totalFit) * 100).toFixed(1);
                                            return context.parsed.y + ' opportunities (' + percentage + '%)';
                                        }
                                    }
                                },
                                datalabels: {
                                    anchor: 'end',
                                    align: 'top',
                                    formatter: function(value, context) {
                                        const percentage = ((value / totalFit) * 100).toFixed(1);
                                        return value + '\\n(' + percentage + '%)';
                                    },
                                    font: {
                                        weight: 'bold',
                                        size: 12
                                    },
                                    color: '#1F2937'
                                }
                            },
                            scales: {
                                y: {
                                    beginAtZero: true,
                                    ticks: {
                                        stepSize: 10,
                                        font: { size: 12 }
                                    },
                                    grid: {
                                        color: '#E5E7EB'
                                    }
                                },
                                x: {
                                    ticks: {
                                        font: { size: 13, weight: 'bold' }
                                    },
                                    grid: {
                                        display: false
                                    }
                                }
                            }
                        }
                    });

                    // Display top origins
                    const originsList = document.getElementById('origins-list');
                    const sortedOrigins = Object.entries(data.originDistribution)
                        .sort((a, b) => b[1] - a[1])
                        .slice(0, 10);
                    
                    originsList.innerHTML = sortedOrigins.map(([name, count]) => \`
                        <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                            <span class="text-gray-700 font-medium">\${name}</span>
                            <span class="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">\${count}</span>
                        </div>
                    \`).join('');

                    // Display recent boxes
                    const recentBoxes = document.getElementById('recent-boxes');
                    // Show boxes with High FIT or High INTEREST
                    recentBoxes.innerHTML = data.recentBoxes.map(box => {
                        const fitColor = box.fit === 'High' ? 'bg-green-100 text-green-800' : 
                                        box.fit === 'Medium' ? 'bg-yellow-100 text-yellow-800' : 
                                        box.fit === 'Low' ? 'bg-red-100 text-red-800' : 
                                        'bg-gray-100 text-gray-600';
                        
                        const interestColor = box.interest === 'High' ? 'bg-purple-100 text-purple-800' : 
                                             box.interest === 'Medium' ? 'bg-blue-100 text-blue-800' : 
                                             box.interest === 'Low' ? 'bg-gray-100 text-gray-800' : 
                                             'bg-gray-100 text-gray-600';
                        
                        return \`
                        <tr class="hover:bg-gray-50">
                            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">\${box.name}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                <span class="px-2 py-1 bg-blue-100 text-blue-800 rounded">\${box.stage}</span>
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                <span class="px-2 py-1 \${fitColor} rounded">\${box.fit}</span>
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                <span class="px-2 py-1 \${interestColor} rounded">\${box.interest}</span>
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                \${new Date(box.lastUpdated).toLocaleDateString()}
                            </td>
                        </tr>
                        \`;
                    }).join('');
            }
            
            // Update Google Sheets formulas based on current company
            function updateSheetsFormulas() {
                const companyName = COMPANIES[currentCompany].name;
                const baseUrl = window.location.origin;
                
                // Update company name displays
                document.getElementById('sheets-company-name').textContent = companyName;
                document.getElementById('sheets-company-title').textContent = companyName + ' Lead Tracking (10 Leads/Month Objective)';
                document.getElementById('sheets-total-company').textContent = companyName;
                
                // Update pattern placeholders
                document.getElementById('pattern-company-1').textContent = currentCompany;
                document.getElementById('pattern-company-2').textContent = currentCompany;
                document.getElementById('pattern-company-3').textContent = currentCompany;
                document.getElementById('pattern-company-4').textContent = currentCompany;
                
                // Update formulas
                document.getElementById('sheets-total-formula').textContent = 
                    '=IMPORTDATA("' + baseUrl + '/api/sheets/' + currentCompany + '/total")';
                
                document.getElementById('sheets-duration-formula').textContent = 
                    '=IMPORTDATA("' + baseUrl + '/api/sheets/' + currentCompany + '/duration/total")';
                
                document.getElementById('sheets-week-formula').textContent = 
                    '=IMPORTDATA("' + baseUrl + '/api/sheets/' + currentCompany + '/week/count")';
                    
                document.getElementById('sheets-jan-formula').textContent = 
                    '=IMPORTDATA("' + baseUrl + '/api/sheets/' + currentCompany + '/month/2026-01/count")';
                    
                document.getElementById('sheets-dec-formula').textContent = 
                    '=IMPORTDATA("' + baseUrl + '/api/sheets/' + currentCompany + '/month/2025-12/count")';
            }

            // Update the green check badges for saved URLs
            function updateSourceStatusBadges(sources, company) {
                const badges = {
                    'status-promote': sources.promote,
                    'status-network': sources.network,
                    'status-engage': sources.engage || company.url
                };
                for (const [id, value] of Object.entries(badges)) {
                    const el = document.getElementById(id);
                    if (el) {
                        if (value) { el.classList.remove('hidden'); }
                        else { el.classList.add('hidden'); }
                    }
                }
            }

            // --- Scheduled Messages Management ---
            let messageCounter = 0;

            function addMessageRow(msg) {
                const list = document.getElementById('messages-list');
                const noMsg = document.getElementById('no-messages');
                if (noMsg) noMsg.classList.add('hidden');

                messageCounter++;
                const id = msg ? msg.id : \`msg_\${Date.now()}_\${messageCounter}\`;
                const text = msg ? msg.text : '';
                const day = msg ? msg.dayOfWeek : 'friday';
                const time = msg ? msg.time : '17:00';
                const enabled = msg ? msg.enabled !== false : true;

                const days = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];
                const dayOptions = days.map(d => \`<option value="\${d}" \${d === day ? 'selected' : ''}>\${d.charAt(0).toUpperCase() + d.slice(1)}</option>\`).join('');

                const row = document.createElement('div');
                row.className = 'bg-white border border-orange-200 rounded-lg p-4 space-y-3';
                row.dataset.messageId = id;
                row.innerHTML = \`
                    <div class="flex items-center justify-between">
                        <div class="flex items-center space-x-3">
                            <label class="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" class="sr-only peer msg-enabled" \${enabled ? 'checked' : ''}>
                                <div class="w-9 h-5 bg-gray-200 peer-focus:ring-2 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-orange-500"></div>
                            </label>
                            <span class="text-sm font-medium text-gray-700">\${enabled ? 'Active' : 'Paused'}</span>
                        </div>
                        <button type="button" onclick="removeMessageRow(this)" class="text-red-400 hover:text-red-600 transition-colors">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </div>
                    <textarea class="msg-text w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500" rows="3" placeholder="As a reminder, you still have [leads:Lead] leads at the stage of LEAD...">\${text}</textarea>
                    <div class="flex items-center space-x-3">
                        <div class="flex-1">
                            <label class="text-xs font-medium text-gray-600">Day</label>
                            <select class="msg-day w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500">
                                \${dayOptions}
                            </select>
                        </div>
                        <div class="flex-1">
                            <label class="text-xs font-medium text-gray-600">Time (EST)</label>
                            <input type="time" class="msg-time w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500" value="\${time}">
                        </div>
                    </div>
                \`;

                // Toggle label update
                const toggle = row.querySelector('.msg-enabled');
                toggle.addEventListener('change', function() {
                    this.closest('.flex').querySelector('span').textContent = this.checked ? 'Active' : 'Paused';
                });

                list.appendChild(row);
            }

            function removeMessageRow(btn) {
                const row = btn.closest('[data-message-id]');
                row.remove();
                const list = document.getElementById('messages-list');
                if (list.children.length === 0) {
                    document.getElementById('no-messages').classList.remove('hidden');
                }
            }

            function collectMessages() {
                const rows = document.querySelectorAll('#messages-list [data-message-id]');
                const messages = [];
                rows.forEach(row => {
                    messages.push({
                        id: row.dataset.messageId,
                        text: row.querySelector('.msg-text').value.trim(),
                        dayOfWeek: row.querySelector('.msg-day').value,
                        time: row.querySelector('.msg-time').value,
                        enabled: row.querySelector('.msg-enabled').checked
                    });
                });
                return messages;
            }

            function renderMessages(messages) {
                const list = document.getElementById('messages-list');
                const noMsg = document.getElementById('no-messages');
                list.innerHTML = '';
                if (!messages || messages.length === 0) {
                    noMsg.classList.remove('hidden');
                    return;
                }
                noMsg.classList.add('hidden');
                messages.forEach(msg => addMessageRow(msg));
            }

            function updateOpenChatButton() {
                const company = COMPANIES[currentCompany];
                const btn = document.getElementById('open-chat-btn');
                if (!btn) return;
                if (company && company.googleChatUrl) {
                    btn.href = company.googleChatUrl;
                    btn.classList.remove('hidden');
                } else {
                    btn.classList.add('hidden');
                }
            }

            // Streak API Key management in Settings (no Google Sign-In required)
            function checkStreakKeyStatus() {
                fetch('/api/admin/streak-health')
                .then(function(r) { return r.json(); })
                .then(function(data) {
                    var badge = document.getElementById('streak-key-badge');
                    if (badge) {
                        if (data.ok) {
                            badge.className = 'text-sm font-medium px-3 py-1 rounded-full bg-green-100 text-green-700';
                            badge.innerHTML = '<i class="fas fa-check-circle mr-1"></i>Connected (' + data.latency + 'ms)';
                        } else {
                            badge.className = 'text-sm font-medium px-3 py-1 rounded-full bg-red-100 text-red-700';
                            badge.innerHTML = '<i class="fas fa-times-circle mr-1"></i>Disconnected';
                        }
                    }
                });
                fetch('/api/admin/streak-key/status')
                .then(function(r) { return r.json(); })
                .then(function(data) {
                    var el = document.getElementById('streak-key-masked');
                    if (el) {
                        if (data.configured) {
                            el.textContent = data.maskedKey;
                        } else {
                            el.innerHTML = '<span class="text-red-500">Not configured</span>';
                        }
                    }
                });
            }

            function saveStreakKeyFromSettings() {
                var keyInput = document.getElementById('streak-key-input-settings');
                var key = keyInput.value.trim();
                if (!key) { alert('Please enter a Streak API key.'); return; }
                var msgEl = document.getElementById('streak-key-msg');
                msgEl.innerHTML = '<span class="text-yellow-600"><i class="fas fa-spinner fa-spin mr-1"></i>Saving...</span>';
                fetch('/api/admin/streak-key', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ key: key })
                })
                .then(function(r) { return r.json(); })
                .then(function(data) {
                    if (data.success) {
                        msgEl.innerHTML = '<span class="text-green-600"><i class="fas fa-check-circle mr-1"></i>Key saved successfully! Reload the page to use the new key.</span>';
                        keyInput.value = '';
                        checkStreakKeyStatus();
                    } else {
                        msgEl.innerHTML = '<span class="text-red-600"><i class="fas fa-exclamation-circle mr-1"></i>' + (data.error || 'Failed to save') + '</span>';
                    }
                })
                .catch(function() {
                    msgEl.innerHTML = '<span class="text-red-600">Network error. Try again.</span>';
                });
            }

            setTimeout(checkStreakKeyStatus, 500);

            function updateSettingsView() {
                const company = COMPANIES[currentCompany];
                const sources = company.sources || { promote: '', network: '', engage: '' };

                // Update company name in settings header
                document.getElementById('settings-company-name').textContent = company.name;

                // Populate input fields with current values
                document.getElementById('edit-promote-url').value = sources.promote || '';
                document.getElementById('edit-network-url').value = sources.network || '';
                document.getElementById('edit-network-gid').value = company.networkSheetGid || '';
                document.getElementById('edit-straightin-report-id').value = company.straightInReportId || '';
                document.getElementById('edit-engage-url').value = sources.engage || company.url || '';

                // Populate services-agreed checkboxes (from live data; default all on)
                var svcCfg = (currentData && currentData.services) || company.services || {};
                document.getElementById('edit-svc-promote').checked = svcCfg.promote !== false;
                document.getElementById('edit-svc-network').checked = svcCfg.network !== false;
                document.getElementById('edit-svc-engage').checked = svcCfg.engage !== false;

                // Populate Google Chat fields
                document.getElementById('edit-googlechat-url').value = company.googleChatUrl || '';
                document.getElementById('edit-googlechat-webhook').value = company.googleChatWebhookUrl || '';

                // Show Google Chat status badge
                const gcBadge = document.getElementById('status-googlechat');
                if (company.googleChatUrl || company.googleChatWebhookUrl) {
                    gcBadge.classList.remove('hidden');
                } else {
                    gcBadge.classList.add('hidden');
                }

                // Render scheduled messages
                renderMessages(company.messages || []);

                // Show green badges for already-saved URLs
                updateSourceStatusBadges(sources, company);

                // Hide any previous messages
                const messageEl = document.getElementById('edit-sources-message');
                if (messageEl) {
                    messageEl.classList.add('hidden');
                }
            }

            // Save Source URLs Function
            async function saveSourceURLs() {
                const company = COMPANIES[currentCompany];

                // Get values from input fields
                const promoteUrl = document.getElementById('edit-promote-url').value.trim();
                const networkUrl = document.getElementById('edit-network-url').value.trim();
                const networkGid = document.getElementById('edit-network-gid').value.trim();
                const engageUrl = document.getElementById('edit-engage-url').value.trim();
                const googleChatUrl = document.getElementById('edit-googlechat-url').value.trim();
                const googleChatWebhookUrl = document.getElementById('edit-googlechat-webhook').value.trim();
                const straightInReportId = document.getElementById('edit-straightin-report-id').value.trim();
                const services = {
                    promote: document.getElementById('edit-svc-promote').checked,
                    network: document.getElementById('edit-svc-network').checked,
                    engage: document.getElementById('edit-svc-engage').checked
                };

                // Validate URLs if provided
                if (promoteUrl && !isValidURL(promoteUrl)) {
                    showEditMessage('error', 'PROMOTE URL is not valid. Please enter a valid URL or leave it empty.');
                    return;
                }
                if (networkUrl && !isValidURL(networkUrl)) {
                    showEditMessage('error', 'NETWORK URL is not valid. Please enter a valid URL or leave it empty.');
                    return;
                }
                if (engageUrl && !isValidURL(engageUrl)) {
                    showEditMessage('error', 'ENGAGE URL is not valid. Please enter a valid URL.');
                    return;
                }
                if (networkGid && !/^[0-9]*$/.test(networkGid)) {
                    showEditMessage('error', 'Network Sheet GID must contain only numbers.');
                    return;
                }
                if (googleChatUrl && !isValidURL(googleChatUrl)) {
                    showEditMessage('error', 'Google Chat Space URL is not valid.');
                    return;
                }
                if (googleChatWebhookUrl && !isValidURL(googleChatWebhookUrl)) {
                    showEditMessage('error', 'Google Chat Webhook URL is not valid.');
                    return;
                }

                // Collect scheduled messages
                const messages = collectMessages();

                try {
                    const res = await fetch(\`/api/companies/\${currentCompany}\`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ promoteUrl, networkUrl, networkGid, engageUrl, googleChatUrl, googleChatWebhookUrl, straightInReportId, messages, services })
                    });
                    const data = await res.json();
                    if (!res.ok) throw new Error(data.error || 'Save failed');

                    // Update local object so dashboard reflects immediately
                    if (!company.sources) company.sources = {};
                    company.sources.promote = promoteUrl;
                    company.sources.network = networkUrl;
                    company.sources.engage = engageUrl || company.url;
                    company.straightInReportId = straightInReportId;
                    company.services = services;
                    if (currentData) currentData.services = services;
                    applyServiceTabs(services);
                    if (networkGid) { company.networkSheetGid = networkGid; } else { delete company.networkSheetGid; }
                    if (engageUrl) company.url = engageUrl;
                    company.googleChatUrl = googleChatUrl || '';
                    company.googleChatWebhookUrl = googleChatWebhookUrl || '';
                    company.messages = messages;

                    // Refresh status badges
                    updateSourceStatusBadges(company.sources, company);
                    showEditMessage('success', \`Source URLs for \${company.name} saved and persisted successfully!\`);
                    loadDashboard();
                } catch (err) {
                    showEditMessage('error', \`Failed to save: \${err.message}\`);
                }
            }

            // Validate URL
            function isValidURL(string) {
                try {
                    new URL(string);
                    return true;
                } catch (_) {
                    return false;
                }
            }

            // Show Edit Message Function
            function showEditMessage(type, message) {
                const messageEl = document.getElementById('edit-sources-message');
                messageEl.classList.remove('hidden');
                
                if (type === 'success') {
                    messageEl.className = 'bg-green-50 border-l-4 border-green-500 p-4 mt-4';
                    messageEl.innerHTML = \`
                        <div class="flex items-center">
                            <i class="fas fa-check-circle text-green-600 text-xl mr-3"></i>
                            <div>
                                <p class="text-sm font-semibold text-green-800">Success!</p>
                                <p class="text-sm text-green-700 mt-1">\${message}</p>
                            </div>
                        </div>
                    \`;
                    
                    // Auto-hide after 5 seconds
                    setTimeout(() => {
                        messageEl.classList.add('hidden');
                    }, 5000);
                } else {
                    messageEl.className = 'bg-red-50 border-l-4 border-red-500 p-4 mt-4';
                    messageEl.innerHTML = \`
                        <div class="flex items-center">
                            <i class="fas fa-exclamation-circle text-red-600 text-xl mr-3"></i>
                            <div>
                                <p class="text-sm font-semibold text-red-800">Error</p>
                                <p class="text-sm text-red-700 mt-1">\${message}</p>
                            </div>
                        </div>
                    \`;
                }
            }

            // Add New Company Function
            async function addNewCompany() {
                // Get form values
                const name = document.getElementById('new-company-name').value.trim();
                const key = document.getElementById('new-company-key').value.trim();
                const pipelineKey = document.getElementById('new-pipeline-key').value.trim();
                const engageUrl = document.getElementById('new-engage-url').value.trim();
                const networkUrl = document.getElementById('new-network-url').value.trim();
                const networkGid = document.getElementById('new-network-gid').value.trim();
                const straightInReportId = document.getElementById('new-straightin-report-id').value.trim();
                const promoteUrl = document.getElementById('new-promote-url').value.trim();
                const googleChatUrl = document.getElementById('new-googlechat-url').value.trim();
                const googleChatWebhookUrl = document.getElementById('new-googlechat-webhook').value.trim();
                const services = {
                    promote: document.getElementById('new-svc-promote').checked,
                    network: document.getElementById('new-svc-network').checked,
                    engage: document.getElementById('new-svc-engage').checked
                };

                // Validate required fields
                if (!name || !key || !pipelineKey || !engageUrl) {
                    showMessage('error', 'Please fill in all required fields (marked with *)');
                    return;
                }

                // Validate key format (lowercase, numbers, hyphens only)
                if (!/^[a-z0-9-]+$/.test(key)) {
                    showMessage('error', 'Company Key must contain only lowercase letters, numbers, and hyphens');
                    return;
                }

                // Check if key already exists
                if (COMPANIES[key]) {
                    showMessage('error', \`Company key "\${key}" already exists. Please use a different key.\`);
                    return;
                }

                // Create new company object
                const newCompany = {
                    name: name,
                    pipelineKey: pipelineKey,
                    url: engageUrl,
                    sources: {
                        promote: promoteUrl || '',
                        network: networkUrl || '',
                        engage: engageUrl
                    }
                };

                // Add optional fields
                if (networkGid) newCompany.networkSheetGid = networkGid;
                if (straightInReportId) newCompany.straightInReportId = straightInReportId;
                if (googleChatUrl) newCompany.googleChatUrl = googleChatUrl;
                if (googleChatWebhookUrl) newCompany.googleChatWebhookUrl = googleChatWebhookUrl;

                try {
                    const res = await fetch('/api/companies', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ name, pipelineKey, networkUrl, promoteUrl, engageUrl, networkGid, key, googleChatUrl, googleChatWebhookUrl, straightInReportId, services })
                    });
                    const data = await res.json();
                    if (!res.ok) throw new Error(data.error || 'Failed to add company');

                    // Add company to local COMPANIES object
                    COMPANIES[key] = newCompany;

                    // Add to dropdown
                    const selector = document.getElementById('company-selector');
                    const option = document.createElement('option');
                    option.value = key;
                    option.textContent = name;
                    selector.appendChild(option);

                    // Switch to the new company
                    currentCompany = key;
                    selector.value = key;

                    updateSheetsFormulas();
                    updateSettingsView();
                    updateOpenChatButton();
                    loadDashboard();

                    showMessage('success', \`Company "\${name}" added and saved permanently!\`);
                    resetAddCompanyForm();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                } catch (err) {
                    showMessage('error', \`Failed to add company: \${err.message}\`);
                }
            }

            // Reset Add Company Form
            function resetAddCompanyForm() {
                document.getElementById('new-company-name').value = '';
                document.getElementById('new-company-key').value = '';
                document.getElementById('new-pipeline-key').value = '';
                document.getElementById('new-engage-url').value = '';
                document.getElementById('new-network-url').value = '';
                document.getElementById('new-network-gid').value = '';
                document.getElementById('new-straightin-report-id').value = '';
                document.getElementById('new-promote-url').value = '';
                document.getElementById('new-googlechat-url').value = '';
                document.getElementById('new-googlechat-webhook').value = '';

                // Hide message
                const messageEl = document.getElementById('add-company-message');
                messageEl.classList.add('hidden');
            }

            // Show Message Function
            function showMessage(type, message) {
                const messageEl = document.getElementById('add-company-message');
                messageEl.classList.remove('hidden');
                
                if (type === 'success') {
                    messageEl.className = 'bg-green-50 border-l-4 border-green-500 p-4 mt-4';
                    messageEl.innerHTML = \`
                        <div class="flex items-center">
                            <i class="fas fa-check-circle text-green-600 text-xl mr-3"></i>
                            <div>
                                <p class="text-sm font-semibold text-green-800">Success!</p>
                                <p class="text-sm text-green-700 mt-1">\${message}</p>
                            </div>
                        </div>
                    \`;
                } else {
                    messageEl.className = 'bg-red-50 border-l-4 border-red-500 p-4 mt-4';
                    messageEl.innerHTML = \`
                        <div class="flex items-center">
                            <i class="fas fa-exclamation-circle text-red-600 text-xl mr-3"></i>
                            <div>
                                <p class="text-sm font-semibold text-red-800">Error</p>
                                <p class="text-sm text-red-700 mt-1">\${message}</p>
                            </div>
                        </div>
                    \`;
                }

                // Auto-hide success messages after 5 seconds
                if (type === 'success') {
                    setTimeout(() => {
                        messageEl.classList.add('hidden');
                    }, 5000);
                }
            }

            // Load KV companies on startup and merge into COMPANIES + dropdown
            async function loadKVCompanies() {
                try {
                    const res = await fetch('/api/companies');
                    const data = await res.json();
                    if (!data.companies) return;
                    var selector = document.getElementById('company-selector');
                    // Clear any existing options
                    if (selector) selector.innerHTML = '';
                    data.companies.forEach(function(company) {
                        // Merge into COMPANIES object
                        if (!COMPANIES[company.key]) {
                            COMPANIES[company.key] = company;
                        } else {
                            // Override hardcoded entry with KV version (has saved URLs)
                            COMPANIES[company.key] = { ...COMPANIES[company.key], ...company };
                        }
                        // Always add to dropdown (all companies, not just KV-only)
                        if (selector) {
                            var option = document.createElement('option');
                            option.value = company.key;
                            option.textContent = company.name;
                            selector.appendChild(option);
                        }
                    });
                    // Sync currentCompany and dropdown to URL param
                    var urlParams = new URLSearchParams(window.location.search);
                    var urlCompany = urlParams.get('company');
                    if (urlCompany && COMPANIES[urlCompany]) {
                        currentCompany = urlCompany;
                        if (selector) selector.value = urlCompany;
                    } else if (selector && selector.options.length > 0) {
                        currentCompany = selector.options[0].value;
                    }
                } catch (e) {
                    console.warn('Could not load KV companies:', e);
                }
            }

            // Load dashboard on page load and setup auto-refresh
            loadKVCompanies().then(function() {
                updateSheetsFormulas();
                updateSettingsView();
                updateOnboardingView();
                updateOpenChatButton();
                loadDashboard();
            });
            setupAutoRefresh();
        <\/script>
    </body>
    </html>
  `):e.redirect("/dashboard"):e.html(Bd())});const ip="/api/matrix-stats",lp="7031a38bde30c34db677585e85f696f51d78cc417e40d38572d20ebeb1c77569",cp=new Set(["ag","intl","international","inc","incorporated","llc","ltd","limited","gmbh","sa","sas","sarl","sl","srl","spa","bv","nv","plc","corp","corporation","co","company","group","holding","holdings","na","usa","us","the","bioinformatics","biotech"]);async function dp(e){const t=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(e));return Array.from(new Uint8Array(t)).map(n=>n.toString(16).padStart(2,"0")).join("")}function Ja(e){const t=String(e||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/&/g," and ").replace(/[^a-z0-9]+/g," ").trim().split(/\s+/).filter(Boolean);for(;t.length>1&&cp.has(t[t.length-1]);)t.pop();for(;t.length>1&&t[0]==="the";)t.shift();return t}function vo(e,t){if(!e.length||!t.length)return!1;const n=e.join(" "),a=t.join(" ");if(n===a||n.replace(/ /g,"")===a.replace(/ /g,""))return!0;const[s,o]=e.length<=t.length?[e,t]:[t,e];return s.join("").length<4?!1:s.every((r,l)=>o[l]===r)}const pp=e=>Ja(e).join("-");function mp(e){const t=Ja(e);if(!t.length)return null;const n=pp(e),a=he.find(s=>vo(t,Ja(s.name))||s.keys.some(o=>o===n||o.startsWith(n+"-")));return a?{kind:"client",entry:a}:Ho.some(s=>s===n||vo(t,s.split("-")))?{kind:"lost"}:null}const na=(e,t=200)=>new Response(JSON.stringify(e),{status:t,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});async function up(e,t){if(e.method!=="POST")return na({ok:!1},405);let n=null;try{n=await e.json()}catch{n=null}const a=(e.headers.get("authorization")||"").replace(/^Bearer\s+/i,""),s=typeof(n==null?void 0:n.secret)=="string"&&n.secret?n.secret:a;if(!s||await dp(s)!==lp)return na({ok:!1},401);try{const o=Array.isArray(n==null?void 0:n.people)?n.people.slice(0,200):[],r=[ye().key,Ze()],l=new Map,i=p=>(l.has(p)||l.set(p,(async()=>{for(const m of r)try{const g=await t.COMPANIES_KV.get(`v3:cm10:${m}:${p}`);if(g)return{month:m,cm:JSON.parse(g)}}catch{}return null})()),l.get(p)),c=[];for(const p of o){const m=String((p==null?void 0:p.key)??""),g=mp(typeof(p==null?void 0:p.company)=="string"?p.company:"");if(!g){c.push({key:m,ok:!1,note:"no client no."});continue}if(g.kind==="lost"){c.push({key:m,ok:!1,note:"lost client"});continue}const d=await i(g.entry.no);let u=`#${g.entry.no}`;if(d){const h=gn(d.cm),f=ye(d.month).short.slice(0,3);u+=h==null?` · no data ${f}`:` · score ${h}% ${f}`}c.push({key:m,ok:!0,note:u})}return na({ok:!0,platform:"client",as_of:new Date().toISOString(),results:c})}catch(o){return console.error("matrix-stats failed",{message:o==null?void 0:o.message}),na({ok:!1},500)}}const gp=`/* Gershon — show/hide eye on every password field (v1).
   Drop-in: load this file once per page (script tag, or inlined). No dependencies.
   The button lives in <body>, positioned over the field, so the page's own markup
   (React, Next, plain HTML) is never touched. */
(function () {
  if (window.__gershonPwEye) return;
  window.__gershonPwEye = true;
  var EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var EYE_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.1 10.1 0 0 1 12 19c-6.5 0-10-7-10-7a18.4 18.4 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.1 9.1 0 0 1 12 5c6.5 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><path d="M1 1l22 22"/></svg>';
  var css = '.gpw-eye{position:absolute;z-index:2147483000;width:30px;height:30px;margin:0;padding:0;border:0;border-radius:6px;background:transparent;color:#6b7280;cursor:pointer;display:flex;align-items:center;justify-content:center}' +
    '.gpw-eye:hover,.gpw-eye:focus-visible{color:#FE1B04;outline:none;background:rgba(254,27,4,.06)}.gpw-eye svg{width:18px;height:18px}.gpw-pad{padding-right:38px!important}';
  var items = []; // {input, btn}

  function addStyle() {
    if (document.getElementById('gpw-eye-css')) return;
    var s = document.createElement('style');
    s.id = 'gpw-eye-css';
    s.textContent = css;
    (document.head || document.documentElement).appendChild(s);
  }
  function known(input) {
    for (var i = 0; i < items.length; i++) if (items[i].input === input) return true;
    return false;
  }
  function setIcon(it) {
    var shown = it.input.type === 'text';
    it.btn.innerHTML = shown ? EYE_OFF : EYE;
    it.btn.setAttribute('aria-label', shown ? 'Hide password' : 'Show password');
    it.btn.title = shown ? 'Hide password' : 'Show password';
    it.btn.setAttribute('aria-pressed', shown ? 'true' : 'false');
  }
  function enhance(input) {
    if (known(input) || input.hasAttribute('data-no-eye')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'gpw-eye';
    btn.tabIndex = 0;
    var it = { input: input, btn: btn };
    btn.addEventListener('mousedown', function (e) { e.preventDefault(); }); // keep focus/caret in the field
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      input.type = input.type === 'password' ? 'text' : 'password';
      setIcon(it);
      try { input.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
    });
    if (getComputedStyle(input).boxSizing === 'border-box') input.classList.add('gpw-pad');
    setIcon(it);
    document.body.appendChild(btn);
    items.push(it);
    place(it);
  }
  function place(it) {
    var r = it.input.getBoundingClientRect();
    var visible = it.input.isConnected && r.width > 40 && r.height > 10 && getComputedStyle(it.input).visibility !== 'hidden';
    if (!visible) { it.btn.style.display = 'none'; return; }
    it.btn.style.display = 'flex';
    it.btn.style.top = (window.scrollY + r.top + (r.height - 30) / 2) + 'px';
    it.btn.style.left = (window.scrollX + r.right - 34) + 'px';
  }
  function scan() {
    if (!document.body) return;
    addStyle();
    var list = document.querySelectorAll('input[type="password"]');
    for (var i = 0; i < list.length; i++) enhance(list[i]);
    for (var j = items.length - 1; j >= 0; j--) {
      if (!items[j].input.isConnected) { items[j].btn.remove(); items.splice(j, 1); }
      else place(items[j]);
    }
  }
  var queued = false;
  function soon() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; scan(); }); }
  function start() {
    scan();
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) { var t = muts[i].target; if (!(t.classList && t.classList.contains('gpw-eye'))) { soon(); return; } }
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['type', 'style', 'class', 'hidden'] });
    window.addEventListener('resize', soon);
    window.addEventListener('scroll', soon, true);
    setInterval(scan, 1000); // catches layout shifts (fonts, animations) the observer cannot see
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
`,ba=new Xa;ba.all(ip,e=>up(e.req.raw,e.env));const fp="1.4.56",hp=[["<title>Sign in — client.gershonCRM</title>","<title>Client by Gershon.AI</title>"],['letter-spacing:-.02em;line-height:1">Gershon</div>','letter-spacing:-.02em;line-height:1">Client</div>'],['text-transform:uppercase">Client results</div>','text-transform:uppercase">by Gershon.AI</div>'],[">Gershon Consulting — internal use only</p>",">Client by Gershon.AI · v"+fp+" · Internal use only</p>"]];ba.use("/login",async(e,t)=>{if(await t(),e.req.method!=="GET"||!(e.res.headers.get("content-type")||"").includes("text/html"))return;let n=await e.res.text();for(const[s,o]of hp)n=n.split(s).join(o);n=n.replace("</body>","<script>"+gp+"<\/script></body>");const a=new Headers(e.res.headers);a.delete("content-length"),e.res=new Response(n,{status:e.res.status,headers:a})});ba.route("/",W);const xo=new Xa,yp=Object.assign({"/src/entry.ts":ba});let ei=!1;for(const[,e]of Object.entries(yp))e&&(xo.route("/",e),xo.notFound(e.notFoundHandler),ei=!0);if(!ei)throw new Error("Can't import modules from ['/src/entry.ts']");export{xo as default};
