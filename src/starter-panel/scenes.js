// ── The scene of each tab ──
// The panel's top bar draws one scene per tab: the home cut open under a magnifier (Analysis), the rocket on its pad
// (Recommendations), parcels coming down to a mailbox (What's new), a crane placing tiles on a big screen (Dashboard),
// the workshop (Settings). Each one follows its tab's state (`active`), day and night (the theme).
// Layers, from back to front: the sky and the land stretch to any width; the drawing keeps its own size, to the right
// of the title; a fade under the title; the ground. Coordinates of the drawings: x 380 to 980, the ground at y 80.
export const starterTabScene = (() => {
let U=0;const uid=()=>`stt${U++}_`;
const D=s=>`<defs>${s}</defs>`;
let I={};
const lg=(id,a,b,h)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${h?1:0}" y2="${h?0:1}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const house=(x,y,s,o={})=>{const u=uid(),n=o.n,lit=o.lit??true,R=o.roof??(n?["#b8461c","#93300f"]:["#ff6a2a","#f6461a"]);
 const g=(k,a,b,h)=>lg(u+k,a,b,h);
 const W=n?["#2a4666","#2c3e56"]:["#3f6790","#48607f"],V=n?["#233b58","#26374d"]:["#375a80","#405874"];
 const win=(x0,w)=>{const p=(w-40)/2;return `<rect x="${x0}" y="412" width="${w}" height="138" rx="4" fill="${n?"#7a4b0b":"#a5680f"}"/><rect x="${x0+12}" y="423" width="${p}" height="118" fill="url(#${u}g)"/><rect x="${x0+28+p}" y="423" width="${p}" height="118" fill="url(#${u}g)"/><path d="M${x0+12} 482H${x0+w-12}" stroke="${n?"#7a4b0b":"#a5680f"}" stroke-width="5"/><path d="M${x0+24} 536L${x0+p} 440M${x0+40+p} 536L${x0+w-22} 440" stroke="#fff" stroke-width="9" opacity="${lit?.4:.18}"/>`};
 let pv="";const cell=(a,b,w,h,f,st)=>{const k=60/103;return `<path d="M${a} ${b}h${w}l${(h*k).toFixed(1)} ${h}h${-w}Z" fill="${f}" stroke="${st}" stroke-width="5"/>`};
 const st=n?"#5b7fc0":"#cfe0ff";
 if(Array.isArray(o.pv)){pv=o.pv.map((v,i)=>{const r=i/5|0,c=i%5;return cell(752+c*76+r*46,186+r*74,70,67,v?"#ef5b62":`url(#${u}p)`,v?"#ffd0d2":st)+(v?"":`<path d="M${760+c*76+r*46} ${219+r*74}h66" stroke="${st}" stroke-width="2.5" opacity=".7"/>`)}).join("")}
 else if(o.pv!==0)pv=[756,820,948,1012].map(a=>cell(a,197,62,103,`url(#${u}p)`,st)).join("")+`<path d="M786 249H913M978 249H1105" stroke="${st}" stroke-width="4"/>`;
 const edge=o.edge??(n?"#d0662f":"#ff9a4a"),low=o.low??(n?"#7a270b":"#dd3a10");
 const door=o.open?`<path d="M880 414H1010V668H880Z" fill="#ffdf8a"/><path d="M880 414L930 440V690L880 668Z" fill="url(#${u}d)"/><circle cx="921" cy="560" r="7" fill="#e6c25a"/>`:`<path d="M880 414H1010V668H880Z" fill="#1b3350"/><rect x="882" y="420" width="112" height="250" fill="url(#${u}d)"/><rect x="917" y="465" width="42" height="44" fill="${lit?"#ffe680":"#8fb0c0"}"/><circle cx="894" cy="556" r="8" fill="#e6c25a"/>`;
 return D(g("w",...W)+g("v",...V)+g("r",...R)+g("p",...(n?["#1a3f88","#12306c"]:["#1f63dc","#1450bd"]))+g("c",...(n?["#666c76","#858b95"]:["#8f8f8f","#b9b9b9"]),1)+g("g",...(lit?["#fff0a0","#ffd94a"]:n?["#33475e","#22334a"]:["#cfe6f5","#93bfdf"]))+g("d",...(n?["#0f9c86","#0a7f6d"]:["#17d0b4","#0bb79c"])))+
 `<g transform="translate(${(x-863*s).toFixed(2)} ${(y-690*s).toFixed(2)}) scale(${s})"><ellipse cx="863" cy="692" rx="470" ry="16" fill="#0b2239" opacity=".22"/><path d="M445 350L638 190L820 350V690H445Z" fill="url(#${u}w)"/><path d="M820 345H1285V690H820Z" fill="url(#${u}v)"/><path d="M820 345H1285V378H820Z" fill="#0c1f38" opacity=".3"/><path d="M445 420h375M445 480h375M445 560h375M445 620h375M820 420h465M820 560h465M820 620h465" stroke="#0c1f38" stroke-width="3" opacity=".13"/><path d="M676 82H772V190H730L676 160Z" fill="url(#${u}c)"/><rect x="661" y="45" width="126" height="38" rx="7" fill="${n?"#767c86":"#a6a6a6"}"/><path d="M638 160H1085L1312 345V356H832Z" fill="url(#${u}r)"/><path d="M700 212h440M765 270h447M812 322h465" stroke="#5c1500" stroke-width="3" opacity=".14"/><path d="M830 342H1312V357H830Z" fill="${low}"/><path d="M414 345L638 163L834 340V357H820L638 197L446 357H414Z" fill="url(#${u}r)"/><path d="M416 344L638 164L832 341" stroke="${edge}" stroke-width="6" fill="none"/>${pv}<circle cx="638" cy="286" r="25" fill="${lit?"#ffe27a":"#17304f"}" stroke="#5a7796" stroke-width="5"/>${win(531,210)}${win(1057,178)}${door}<rect x="855" y="669" width="177" height="21" rx="3" fill="#8593a3"/></g>`+(n&&lit?`<radialGradient id="${u}h"><stop offset="0" stop-color="#ffd45a" stop-opacity=".38"/><stop offset="1" stop-color="#ffd45a" stop-opacity="0"/></radialGradient><ellipse cx="${x-230*s}" cy="${y-205*s}" rx="${250*s}" ry="${200*s}" fill="url(#${u}h)"/><ellipse cx="${x+285*s}" cy="${y-205*s}" rx="${230*s}" ry="${200*s}" fill="url(#${u}h)"/>`:"")};
const cloud=(x,y,s,t="day",op=1)=>{const u=uid(),T={day:["#ffffff","#cfe1f2","#b7cfe6"],night:["#5a6f92","#36486a","#2c3c5b"],rain:["#9aa8b8","#66778c","#55657a"],rainn:["#4a5a72","#2f3d54","#263247"],warm:["#fffaf0","#ffd9b0","#f3bf92"],green:["#fff","#cfe9dc","#b5d8c6"]}[t];
 return `<g transform="translate(${x} ${y}) scale(${s})" opacity="${op}"><defs><linearGradient id="${u}" gradientUnits="userSpaceOnUse" x1="0" y1="-20" x2="0" y2="8"><stop offset="0" stop-color="${T[0]}"/><stop offset=".45" stop-color="${T[0]}"/><stop offset="1" stop-color="${T[1]}"/></linearGradient></defs><g fill="url(#${u})"><circle cx="-17" cy="0" r="7.5"/><circle cx="-8" cy="-7" r="9.5"/><circle cx="5" cy="-10" r="12"/><circle cx="17" cy="-3" r="9"/><circle cx="25" cy="2" r="5.6"/><rect x="-25" y="-2" width="56" height="9.6" rx="4.8"/></g><path d="M-15 -6a9 9 0 0 1 9 -7M-1 -17a11 11 0 0 1 9 -2.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="${t==="day"?1:.22}"/><path d="M-7 3a7 7 0 0 1 9 -5M9 4a8 8 0 0 1 9 -6" stroke="${T[2]}" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".75"/></g>`};
const sun=(x,y,r=7.5,k="#ffb400")=>{const u=uid();return D(`<radialGradient id="${u}"><stop offset="0" stop-color="#ffdf70" stop-opacity=".75"/><stop offset=".4" stop-color="#ffdf70" stop-opacity=".3"/><stop offset="1" stop-color="#ffdf70" stop-opacity="0"/></radialGradient><radialGradient id="${u}b" cx=".38" cy=".35"><stop offset="0" stop-color="#fff3ad"/><stop offset="1" stop-color="${k}"/></radialGradient>`)+`<circle cx="${x}" cy="${y}" r="${r*3}" fill="url(#${u})"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${u}b)"/>`};
const moon=(x,y,r=6.5)=>{const u=uid();return D(`<radialGradient id="${u}"><stop offset="0" stop-color="#dfe8ff" stop-opacity=".4"/><stop offset="1" stop-color="#dfe8ff" stop-opacity="0"/></radialGradient>`)+`<circle cx="${x}" cy="${y}" r="${r*3}" fill="url(#${u})"/><circle cx="${x}" cy="${y}" r="${r}" fill="#f1ecd2"/><g fill="#d6cfae" opacity=".8"><circle cx="${x-2}" cy="${y-1.5}" r="${r*.24}"/><circle cx="${x+2.2}" cy="${y+1.4}" r="${r*.3}"/><circle cx="${x-.6}" cy="${y+3.4}" r="${r*.15}"/></g>`};
const tree=(x,y,s,n)=>{const u=uid();return D(lg(u,...(n?["#3c6b45","#234a35"]:["#a8cf3f","#6fae28"])))+`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="13" ry="2" fill="#0b2239" opacity=".2"/><path d="M-1.8 0L-1.2 -17H1.2L1.8 0Z" fill="${n?"#4a3020":"#6e4027"}"/><g fill="url(#${u})"><circle cx="-8" cy="-22" r="8"/><circle cx="8" cy="-21" r="8.5"/><circle cx="-4" cy="-31" r="9"/><circle cx="6" cy="-32" r="8"/><circle cx="0" cy="-24" r="9"/></g><path d="M0 -14V-28M0 -20L-5 -25M0 -22L5 -27" stroke="${n?"#4a3020":"#6e4027"}" stroke-width="1.3" stroke-linecap="round"/><g fill="none" stroke="${n?"#5c8f60":"#d3ea7a"}" stroke-width="1.2" stroke-linecap="round" opacity=".8"><path d="M-10 -34a7 7 0 0 1 5 -4.500M3 -38a6 6 0 0 1 6 0M-14 -25a6 6 0 0 1 2 -3"/></g></g>`};
const bush=(x,y,s,n)=>{const u=uid();return D(lg(u,...(n?["#35633f","#204632"]:["#8cc63a","#5a9e24"])))+`<g transform="translate(${x} ${y}) scale(${s})" fill="url(#${u})"><circle cx="-6" cy="-3.500" r="4.500"/><circle cx="0" cy="-6" r="5.500"/><circle cx="6.500" cy="-4" r="5"/><rect x="-10.500" y="-4" width="22" height="4" rx="2"/></g>`};
const tufts=(L,n)=>`<path d="${L.map(([x,y])=>`M${x} ${y}q-1 -3 -2.400 -4M${x} ${y}q0 -3 .3 -5M${x} ${y}q1 -3 2.600 -3.600`).join("")}" stroke="${n?"#3d7a55":"#4d9438"}" stroke-width=".9" stroke-linecap="round" fill="none"/>`;
const flowers=(L,n)=>L.map(([x,y,c])=>`<path d="M${x} ${y}v-4" stroke="${n?"#3d7a55":"#4d9438"}" stroke-width=".8"/><circle cx="${x}" cy="${y-4.600}" r="1.500" fill="${c}" opacity="${n?.6:1}"/><circle cx="${x}" cy="${y-4.600}" r=".55" fill="#fff3b0"/>`).join("");
const windowp=(x,y,w,h,n,o={})=>{const u=uid(),f=n?"#8b95a6":"#fff";return D(lg(u,...(n?["#14233f","#2a406a"]:["#8fcbf3","#dff2fd"]))+`<clipPath id="${u}c"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>`)+`<rect x="${x-2.500}" y="${y-2.500}" width="${w+5}" height="${h+5}" rx="1.500" fill="${f}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${u})"/><g clip-path="url(#${u}c)">${n?moon(x+w*.7,y+h*.28,3.200):sun(x+w*.72,y+h*.3,3.600)}${cloud(x+w*.3,y+h*.42,.32,n?"night":"day")}<path d="M${x} ${y+h*.82}q${w*.3} ${-h*.18} ${w*.6} ${-h*.05}t${w*.5} 0V${y+h}H${x}Z" fill="${n?"#1f4a3a":"#8ccb6d"}"/></g><path d="M${x+w/2} ${y}V${y+h}M${x} ${y+h/2}H${x+w}" stroke="${f}" stroke-width="1.700"/><rect x="${x-4.500}" y="${y+h+2}" width="${w+9}" height="2.400" rx="1" fill="${n?"#717b8c":"#e6e9ee"}"/>${o.curtain?`<rect x="${x-9}" y="${y-6}" width="${w+18}" height="1.800" rx=".9" fill="${n?"#6b5a48":"#9a7650"}"/>${[[x-7,1],[x+w+7,-1]].map(([a,d])=>`<path d="M${a} ${y-4.500}h${d*10}q${-d*1} ${h*.6} ${-d*5} ${h+9}h${-d*5}Z" fill="${o.curtain}"/><path d="M${a+d*3} ${y-4}v${h+8}M${a+d*6} ${y-4}q0 ${h*.5} ${-d*2} ${h+7}" stroke="#000" stroke-width=".7" opacity=".14" fill="none"/>`).join("")}`:""}`};
const plant=(x,y,s,n)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -10Q-9 -16 -10 -27Q-1 -22 0 -10M0 -10Q9 -15 11 -25Q2 -21 0 -10M0 -10Q-3 -22 1 -33Q5 -22 0 -10M0 -10Q-10 -10 -14 -17Q-5 -18 0 -10M0 -10Q9 -9 14 -15Q6 -17 0 -10" fill="${n?"#2f7a4e":"#4aa564"}"/><path d="M0 -10Q-5 -18 -9 -25M0 -10Q5 -17 10 -24M0 -10Q0 -22 1 -31" stroke="${n?"#235e3b":"#2f8048"}" stroke-width=".8" fill="none"/><path d="M-7 -11H7L5 0H-5Z" fill="${n?"#8a4a2c":"#d0744a"}"/><rect x="-8" y="-13" width="16" height="3.200" rx="1" fill="${n?"#9b5635":"#e08a5e"}"/></g>`;
const sofa=(x,y,s,n,c)=>{const u=uid(),[a,b,d]=c;return D(lg(u,a,b))+`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="35" cy="0" rx="38" ry="2" fill="#000" opacity=".16"/><path d="M8 -4v4M62 -4v4" stroke="${n?"#3c2b20":"#7a5438"}" stroke-width="2.600" stroke-linecap="round"/><path d="M8 -28Q8 -33 13 -33H57Q62 -33 62 -28V-10H8Z" fill="url(#${u})"/><path d="M35 -32V-15" stroke="${d}" stroke-width="1"/><rect x="8" y="-17" width="54" height="10" rx="2.500" fill="${a}"/><path d="M35 -17v10M10 -7.500H60" stroke="${d}" stroke-width="1"/><path d="M0 -18Q0 -23 5 -23Q10 -23 10 -18V-4H2Q0 -4 0 -6ZM60 -18Q60 -23 65 -23Q70 -23 70 -18V-6Q70 -4 68 -4H60Z" fill="url(#${u})" stroke="${d}" stroke-width=".7"/><rect x="13" y="-28" width="13" height="12" rx="2.500" fill="#ffd166" transform="rotate(-8 19 -22)" opacity="${n?.75:1}"/></g>`};
const C=n=>n?"night":"day";
const R=(x,y,w,h,f,r=0,e="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${r?` rx="${r}"`:""} ${e}/>`;
const P=(d,f,e="")=>`<path d="${d}" fill="${f}" ${e}/>`;
const L=(d,c,w=1,e="")=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
const O=(x,y,r,f,e="")=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const G=(a,b,h)=>{const u=uid();return [D(lg(u,a,b,h)),`url(#${u})`]};
const T=(x,y,s,k,c)=>`<path transform="translate(${x-12*s} ${y-12*s}) scale(${s})" fill="${c}" d="${I[k]}"/>`;
const orb=(n,x,y,r)=>n?moon(x,y,r?r*.85:6.5):sun(x,y,r);
const pine=(x,y,s,n)=>{const c=n?["#2a5a48","#1f4637"]:["#4f9d62","#357a4b"];return `<g transform="translate(${x} ${y}) scale(${s})">${R(-1.5,-6,3,6,n?"#4a3020":"#7a5236")}${P("M0 -40L9 -24H5L12 -14H7L14 -4H-14L-7 -14H-12L-5 -24H-9Z",c[0])}${P("M0 -40L9 -24H5L12 -14H7L14 -4H0Z",c[1])}</g>`};
const tick=(x,y,s=1)=>O(x,y,4.6*s,"#2f9e55",'stroke="#fff" stroke-width="1"')+L(`M${x-2*s} ${y}l${1.5*s} ${1.6*s}l${2.6*s} ${-3*s}`,"#fff",1.3*s);
const bub=(n,x,y,k,c,o={})=>{const r=o.r??11;return O(x,y,r+2.6,c,'opacity=".22"')+O(x,y,r,n?"#1c2a42":"#fff",`stroke="${c}" stroke-width="1.4"`)+T(x,y,r/15.5,k,c)+(o.ok?tick(x+r*.75,y+r*.7):"")};
const dots=(d,c,w=1.8)=>L(d,c,w,'stroke-dasharray=".1 5"');
const spark=(x,y,r,c)=>P(`M${x} ${y-r}Q${x+r*.15} ${y-r*.15} ${x+r} ${y}Q${x+r*.15} ${y+r*.15} ${x} ${y+r}Q${x-r*.15} ${y+r*.15} ${x-r} ${y}Q${x-r*.15} ${y-r*.15} ${x} ${y-r}Z`,c);
const gear=(x,y,r,c,hole,t=9,cls="")=>{let d="";for(let i=0;i<t;i++){const a=i/t*2*Math.PI,s=Math.PI/t;for(const [q,k] of [[-.62,.78],[-.36,1],[.36,1],[.62,.78]])d+=(d?"L":"M")+(Math.cos(a+q*s)*r*k).toFixed(2)+" "+(Math.sin(a+q*s)*r*k).toFixed(2)}
 return `<g transform="translate(${x} ${y})"><g class="${cls}">${P(d+"Z",c)}${O(0,0,r*.34,hole)}</g></g>`};
// The rocket standing, its foot at (x, y), 54·s high
const rocket=(x,y,s,n,o={})=>{const [d,g]=G(n?"#dfe8f3":"#ffffff",n?"#8fa3bd":"#c9d8e6",1),[e,h]=G("#14b3d4","#0b7f9d");
 return `<g transform="translate(${x} ${y}) scale(${s})" class="${o.cls??""}">${d+e}${o.fire?P("M-6 -5Q-9 8 0 20Q9 8 6 -5Z","#ff9f1a")+P("M-3.400 -5Q-5 4 0 11Q5 4 3.400 -5Z","#ffe27a"):""}
 ${P("M-9 -24Q-19 -15 -18 -2L-8 -8ZM9 -24Q19 -15 18 -2L8 -8Z",h)}${P("M0 -56Q13 -44 11 -20L8 -5H-8L-11 -20Q-13 -44 0 -56Z",g)}${P("M0 -56Q7.500 -49.500 10 -40H-10Q-7.500 -49.500 0 -56Z",h)}
 ${o.open?"":O(0,-29,5.4,"#0b7f9d")+O(0,-29,3.7,n?"#ffe27a":"#bfeaf6")+L("M-1.800 -30.500a2.500 2.500 0 0 1 2 -1.300","#fff",.9)}${R(-9.2,-15,18.4,2.6,"#f2602c")}${P("M-7 -5H7L5 0H-5Z",n?"#4a5a72":"#5f7186")}</g>`};
const smoke=(x,y,n,k=1)=>`<g fill="${n?"#5a6f92":"#fff"}" opacity=".95">${[[-26,-3,6],[-15,-6,8],[0,-5,8],[14,-6,8],[26,-3,6.5],[-36,-1.5,4],[36,-1.5,4]].map(([a,b,r])=>O(x+a*k,y+b*k,r*k,n?"#5a6f92":"#fff")).join("")}</g>`;
const hills=(a,b)=>{const [d,g]=G(...a),[e,h]=G(...b);return d+e+P("M0 72Q160 56 330 66T640 58T930 62T1280 52V90H0Z",g)+P("M0 80Q220 70 430 76T820 70T1280 73V90H0Z",h)};
const edge=n=>R(0,80,1280,1.2,"#fff",0,`opacity="${n?.08:.25}"`);
const grass=n=>R(0,80,1280,10,n?"#2b5a38":"#69b84a")+Array.from({length:32},(_,i)=>R(i*40,80,20,10,n?"#254f31":"#5aa83d")).join("")+edge(n);
const GREEN=n=>n?["#23503f","#183a2d"]:["#9ad07a","#6fb552"];
const TABS={
analysis:{sky:n=>n?["#14233f","#294468"]:["#e3f2fd","#9fd0f5"],land:n=>hills(n?["#24485a","#1d3b46"]:["#c4e4b8","#9fd08f"],GREEN(n)),ground:grass,right:-42,
 draw(n,alt){const wall=(x,y,w,h,a,b)=>{const [d,g]=G(a,b);return d+R(x,y,w,h,g)},fr=n?"#8a5a3c":"#a86a42",sl=n?"#c9d3e2":"#fff";
 const found=(x,y,on=1)=>on?O(x,y,5.5,"#19c0de",'opacity=".28"')+O(x,y,2.2,"#0891b2",'stroke="#fff" stroke-width=".9"'):O(x,y,2.2,"#9aa8b8",'stroke="#fff" stroke-width=".9"');
 let s=orb(n,614,16)+cloud(500,20,.8,C(n))+cloud(934,18,.7,C(n));
 s+=tree(626,81,1.05,n)+pine(598,81,.85,n)+bush(576,81,1.1,n)+pine(946,81,.8,n)+bush(925,81,1.1,n);
 // the devices found, on the line that leads to the house
 const B=[[424,46,"floorLamp","#f59f00"],[466,30,"radiator","#ef6c00"],[508,50,"cctv","#e5484d"],[550,32,"robotVacuum","#7c4dff"]];
 s+=dots("M424 46L466 30L508 50L550 32Q600 20 664 42",n?"#5fd0e6":"#0891b2")+B.map(([x,y,k,c],i)=>alt&&i<2?`<g opacity=".45">${bub(n,x,y,k,"#8b98a8")}</g>`:bub(n,x,y,k,c,{ok:1})).join("");
 // the house, cut open
 s+=wall(652,31,84,23,...(n?["#4b4a72","#3d3c60"]:["#e9e2ff","#d8cdfa"]))+wall(738,31,84,23,...(n?["#2f5a66","#264a56"]:["#d6f3ee","#bfe7df"]))+wall(652,56,84,24,...(n?["#6b5636","#574528"]:["#fff0cf","#fde2ad"]))+wall(738,56,84,24,...(n?["#5a3e48","#4a323c"]:["#ffe1da","#fbcabf"]))+wall(824,52,66,28,...(n?["#46536a","#384459"]:["#e3e9ef","#ccd6df"]));
 // bedroom
 s+=R(660,45,34,6,n?"#7d8fc4":"#6f8fe8",2)+R(660,42,9,5,"#fff",2)+R(657,37,2.6,17,n?"#6e4a30":"#9a6a44",1)+R(660,51,34,3,n?"#6e4a30":"#9a6a44")+R(702,36,15,12,n?"#ffd86b":"#a9dcf7",.8,`stroke="${sl}" stroke-width="1.3"`)+L("M709.500 36v12",sl,1)+R(724,42,8,12,n?"#6e4a30":"#b98256",1);
 // office
 s+=R(748,43,30,2.2,n?"#6e4a30":"#9a6a44",.6)+L("M751 45v9M775 45v9",n?"#6e4a30":"#9a6a44",1.6)+R(756,33.5,14,8.5,"#22324a",1)+R(757.2,34.7,11.6,6,"#36c0dc",.5)+plant(812,54,.55,n);
 // living room
 s+=sofa(657,80,.5,n,n?["#3b8b98","#2a6975","#1d4f59"]:["#38b6c9","#1f93a8","#127387"])+R(700,60,26,13,"#1c2736",1)+R(701.4,61.4,23.2,10.2,"#3f86e8",.6)+R(697,75.5,32,4.5,n?"#6e4a30":"#a5744a",1);
 // kitchen
 s+=R(742,69,46,11,n?"#c9c2cf":"#fff",1)+L("M757 69v11M772 69v11",n?"#8f8797":"#d3b9b3",.9)+R(741,67,48,2.4,n?"#6b5a62":"#8b6a5f",.6)+R(744,58,26,5,n?"#9b8a93":"#f29b86",.8)+R(798,58,17,22,n?"#aab6c6":"#eef3f7",1.4,'stroke="#93a2b3" stroke-width=".8"')+L("M798 66.500h17M801 61v3M801 69v5","#93a2b3",.9);
 // garage and car
 s+=P("M834 75q1 -5 7 -6l5 -6q2 -2 5 -2h12q3 0 5 2.500l4 5.500q8 .5 8 6v2h-46Z",n?"#c44a3a":"#ef5a44")+P("M848 68l4 -4.500q1 -1 2.500 -1h3v5.500ZM859.500 68v-5.500h4q1.500 0 2.500 1.500l3 4Z",n?"#ffd86b":"#cdeafa")+O(845,77,3.4,"#26313f")+O(845,77,1.4,"#aab6c6")+O(869,77,3.4,"#26313f")+O(869,77,1.4,"#aab6c6");
 // walls, floors and roof
 s+=R(649,30,3.4,50,fr)+R(735.5,31,2.8,49,fr)+R(821.5,31,3.4,49,fr)+R(649,53.4,176,2.8,fr)+R(888,50,3.4,30,fr)+R(822,48.6,74,4,n?"#5b687c":"#7b8794",1);
 const [d,g]=G(n?"#b8461c":"#ff6a2a",n?"#93300f":"#e8481a");s+=d+R(792,8,11,16,n?"#666c76":"#b9b9b9")+R(790,6,15,4,n?"#767c86":"#9a9a9a",1)+P("M640 32L686 7H788L834 32Z",g)+L("M664 20H810M654 26H820M676 13.500H798","#5c1500",.8,'opacity=".25"')+R(638,30.500,198,2.6,n?"#7a270b":"#c93d12",1);
 if(!alt)s+=[[666,40],[762,49],[712,66],[806,71],[757,61],[857,58]].map(([x,y])=>found(x,y)).join("");
 else s+=[[666,40,1],[712,66,1],[762,49,0],[757,61,0],[806,71,0],[857,58,0]].map(q=>found(...q)).join("");
 if(alt){const u=uid();s+=D(`<linearGradient id="${u}" x1="0" x2="1"><stop offset="0" stop-color="#19c0de" stop-opacity="0"/><stop offset="1" stop-color="#19c0de" stop-opacity=".62"/></linearGradient>`)+`<g class="st-sweep"><rect x="676" y="4" width="62" height="76" fill="url(#${u})"/>${L("M738 3V80",n?"#8ff0ff":"#0891b2",2)}</g>`}
 // the magnifier
 const mx=alt?738:806,my=43;s+=`<g class="${alt?"st-sweep":""}">${L(`M${mx+15} ${my+15}L${mx+29} ${my+30}`,"#0b2239",8,'opacity=".18"')}${L(`M${mx+16} ${my+16}L${mx+28} ${my+28}`,n?"#c98850":"#8a5428",6.4)}${L(`M${mx+16} ${my+16}l3 3`,"#e9c46a",6.4)}${O(mx,my,21,n?"#17304a":"#effbff",'opacity=".97"')}${T(mx,my,1.05,"radiator",n?"#ff9a4a":"#ef6c00")}${O(mx,my,21,"none",`stroke="${n?"#dfe8f3":"#22405e"}" stroke-width="4"`)}${L(`M${mx-14} ${my-6}a15 15 0 0 1 8 -8`,"#fff",2.2,'opacity=".9"')}${alt?"":tick(mx+15,my-15,1.35)}</g>`;
 return s+tufts([[560,81],[700,81],[905,81]],n)}},
recommend:{sky:n=>n?["#10263d","#1d5368"]:["#e2f7fb","#8fdcea"],land:n=>hills(n?["#1f4d5c","#1a3f4b"]:["#bfe6df","#93d0c4"],GREEN(n)),ground:grass,right:-40,
 draw(n,alt,o){let s=orb(n,398,20)+cloud(700,20,.75,C(n))+cloud(948,16,.6,C(n));
 const B=[[452,48,"floorLamp","#f59f00"],[498,24,"radiator","#ef6c00"],[546,46,"cctv","#e5484d"],[594,22,"robotVacuum","#7c4dff"],[640,44,"magnify","#2563eb"]];B[4][2]="floorPlan";
 s+=dots("M452 48L498 24L546 46L594 22L640 44Q700 60 740 22T"+(alt?"806 6":"806 14"),n?"#7fe3f5":"#0891b2",2);
 s+=B.map(([x,y,k,c],i)=>bub(n,x,y,k,c,{r:12,ok:i<o.ticks})).join("");
 s+=[[474,66],[570,64],[668,24]].map(([x,y],i)=>spark(x,y,[4,3.4,4.4][i],n?"#ffe27a":"#ffb400")).join("");
 // launch pad and tower
 const m=n?"#8b9bb0":"#8495a8",k=n?"#e06a4a":"#e5533a";
 s+=pine(716,81,.8,n)+tree(738,81,.8,n);
 s+=R(770,76,76,5,n?"#5b687c":"#aab6c2",1)+R(778,72,60,4.4,n?"#6f7f95":"#c6d0d9",1);
 s+=L("M830 72V12M842 72V12M830 12H842",k,2)+L([12,22,32,42,52,62].map(y=>`M830 ${y}L842 ${y+10}M842 ${y}L830 ${y+10}M830 ${y}H842`).join(""),k,1)+R(827,8,18,4,m,1)+L("M836 8V2",m,1.4)+O(836,2,1.8,"#ff5247");
 s+=alt||o.done?L("M830 34H824M830 56H824",m,2.6):L("M830 34H817M830 56H815",m,2.6);
 s+=alt?smoke(806,77,n,1)+`<g class="st-lift">${rocket(806,56,.9,n,{fire:1})}</g>`:o.done?`<g transform="translate(702 40) rotate(-62)">${rocket(0,0,.62,n,{fire:1})}</g>`:rocket(806,72.500,1.1,n);
 if(!alt&&!o.done)s+=`<g opacity=".9">${O(786,75,4,n?"#5a6f92":"#fff")+O(793,77,3.4,n?"#5a6f92":"#fff")+O(780,77.500,3,n?"#5a6f92":"#fff")}</g>`;
 s+=house(908,81,.096,{n,lit:true})+bush(862,81,.9,n)+bush(962,81,1,n);
 return s+flowers([[700,80,"#ff7aa8"],[756,80,"#ffb400"],[856,81,"#ff7aa8"]],n)}},
news:{sky:n=>n?["#1a1f42","#3b3768"]:["#f4eeff","#c9b8f7"],land:n=>hills(n?["#3a3a68","#2c2f56"]:["#d5cdf3","#b9c9d8"],GREEN(n)),ground:grass,right:-30,
 // `active`: nothing new, the sky is empty and the mailbox flag is down
 draw(n,alt,o){let s=orb(n,480,18)+cloud(592,22,.8,C(n))+cloud(900,16,.75,C(n))+(alt?cloud(760,24,.95,C(n)):"");
 // a balloon, far away
 s+=`<g transform="translate(532 42)">${P("M-15 -14Q-15 -32 0 -32T15 -14Q14 -4 5 4H-5Q-14 -4 -15 -14Z",n?"#7a5fd0":"#8f6bf2")}${P("M-6 -14Q-6 -31 0 -32Q6 -31 6 -14Q6 -4 2.500 4H-2.500Q-6 -4 -6 -14Z",n?"#e8a24a":"#ffc24a")}${L("M-4 5L-3 11M4 5L3 11",n?"#aab":"#6b5a48",.8)}${R(-4,11,8,6,n?"#8a5a3c":"#b07a4a",1)}</g>`;
 // the parcels under their parachute
 const drop=(x,y,a,b,k,c,cls)=>{const [d,g]=G(n?"#c98850":"#e3aa6c",n?"#a86a38":"#c98a4e");return `<g class="${cls}">`+d+P(`M${x-27} ${y+17}Q${x-26} ${y-9} ${x} ${y-9}T${x+27} ${y+17}Q${x+22} ${y+12} ${x+18} ${y+17}Q${x+13} ${y+12} ${x+9} ${y+17}Q${x} ${y+11} ${x-9} ${y+17}Q${x-13} ${y+12} ${x-18} ${y+17}Q${x-22} ${y+12} ${x-27} ${y+17}Z`,a)+P(`M${x-9} ${y+17}Q${x-8} ${y-6} ${x} ${y-9}Q${x+8} ${y-6} ${x+9} ${y+17}Q${x} ${y+11} ${x-9} ${y+17}Z`,b)+L(`M${x-26} ${y+17}L${x-9} ${y+31}M${x-9} ${y+16}L${x-4} ${y+31}M${x+9} ${y+16}L${x+4} ${y+31}M${x+26} ${y+17}L${x+9} ${y+31}`,n?"#c9d3e2":"#6b7a90",.9)+R(x-12,y+31,24,20,g,1.6)+R(x-12,y+31,24,4,"#fff",1,'opacity=".25"')+O(x,y+42,7.6,"#fff")+T(x,y+42,.46,k,c)+"</g>"};
 if(!alt)s+=(o.count>1?drop(664,14,"#f2558a","#ffd1e0","floorLamp","#e08600","st-sway"):"")+drop(752,9.5,"#0fa3c0","#c8f1f8","cctv","#e5484d","st-sway st-b")+spark(708,20,5,"#ffb400")+spark(798,24,4.4,"#ffb400")+spark(622,34,3.6,"#f2558a");
 // fence and mailbox
 const w=n?"#8f9ab5":"#fff";
 s+=tree(612,81,.8,n);
 for(let x=836;x<968;x+=11)s+=P(`M${x} 81V63l3 -4l3 4V81Z`,w);s+=R(834,66,136,2.6,w)+R(834,74,136,2.6,w);
 const [d,g]=G(n?"#d8405c":"#ff6178",n?"#9c2a42":"#dd3651");
 s+=d+R(808,56,5,25,n?"#7a5236":"#9a6a44",1)+P("M786 60V46Q786 34 797 34H824Q836 34 836 46V60Z",g)+P("M786 60V46Q786 34 797 34T808 46V60Z",n?"#7e2136":"#b8283f")+P("M789 58V46.500Q789 37 797 37T805 46.500V58Z",n?"#5a1627":"#8f1c30")+R(784,58.500,54,3,n?"#6e1c2f":"#a32339",1);
 s+=alt?L("M822 50H834","#ffc24a",2.4)+R(829,46,7,6,"#ffc24a",1):P("M791 55L789.500 43L804 40.500L805.500 52.500Z","#fff",'stroke="#d5dbe6" stroke-width=".7"')+L("M790 43.500L798 48L804 41","#b9c3d3",.9)+L("M824 50V26","#ffc24a",2.6)+R(824,24,13,9,"#ffc24a",1);
 if(alt)s+=`<g transform="translate(812 34)">${P("M-9 -4Q-6 -11 1 -10Q3 -14 7 -12L11 -10.500L7.500 -9Q8 -1 0 0Q-5 0 -9 -4Z",n?"#6b8fe0":"#3f86e8")}${O(6,-10.300,.9,"#0b2239")}${L("M-2 0v2M1 0v2","#e08600",1)}</g>`;
 return s+flowers([[775,81,"#ff7aa8"],[847,82,"#ffb400"],[905,82,"#8f6bf2"],[650,81,"#ffb400"]],n)+tufts([[730,81],[880,82]],n)}},
dashboard:{sky:n=>n?["#1c2440","#4a3f52"]:["#fff3e2","#ffcf98"],land:n=>hills(...(n?[["#46435c","#393850"],["#5a4a40","#463a34"]]:[["#fbdcae","#efc58c"],["#e9c48a","#d8a968"]])),right:25,
 ground:n=>R(0,80,1280,10,n?"#5a4a3c":"#cfa36c")+Array.from({length:32},(_,i)=>P(`M${i*40} 80h20l-8 10h-20Z`,n?"#4c3e33":"#c0935b")).join("")+edge(n),
 // `active`: the dashboard is created, the screen is full
 draw(n,alt){const y1=n?"#d99a1c":"#ffb81f",y2=n?"#a8730f":"#e08f00";let s=orb(n,440,20)+cloud(530,22,.8,n?"night":"warm")+cloud(960,18,.6,n?"night":"warm");
 // buildings
 s+=`<g opacity="${n?.75:.6}">${[[470,40,22],[494,52,18],[514,34,20],[560,48,24]].map(([x,y,w])=>R(x,y,w,81-y,n?"#3c4468":"#f0b57a")+Array.from({length:6},(_,i)=>R(x+4+(i%2)*(w-13),y+5+(i/2|0)*9,5,5,n?"#ffd86b":"#fff2dc")).join("")).join("")}</g>`;
 // the dashboard, a big screen
 const [d,g]=G(n?"#26344e":"#ffffff",n?"#1c283e":"#eef3f8");
 s+=R(724,70,5,12,n?"#59667a":"#7b8794")+R(887,70,5,12,n?"#59667a":"#7b8794")+d+R(704,19,208,56,n?"#0f1826":"#22324a",5)+R(707.5,22.5,201,49,g,2.4)+R(707.5,22.5,201,8,"#0891b2",2)+O(713.5,26.5,1.9,"#fff")+R(718,25.2,22,2.6,"#fff",1.3)+R(872,25.2,9,2.6,"#fff",1.3,'opacity=".6"')+R(884,25.2,9,2.6,"#fff",1.3,'opacity=".6"')+R(896,25.2,9,2.6,"#fff",1.3,'opacity=".6"');
 const cs=[["floorLamp","#f59f00"],["radiator","#ef6c00"],["cctv","#e5484d"],["robotVacuum","#7c4dff"],["floorPlan","#2563eb"],["bellOutline","#2f9e55"]];
 const tile=(x,y,[k,c],e="")=>`<g ${e}>`+R(x,y,60,17.5,n?"#33435f":"#fff",2.6,`stroke="${n?"#4a5d80":"#d5dee8"}" stroke-width=".8"`)+O(x+9,y+8.7,6,c,'opacity=".2"')+T(x+9,y+8.7,.4,k,c)+R(x+19,y+4.8,26,3,n?"#c9d3e2":"#33445c",1.5)+R(x+19,y+10.4,18,2.4,c,1.2,'opacity=".75"')+"</g>";
 cs.forEach((c,i)=>{const x=712+(i%3)*65,y=33.2+(i/3|0)*19;s+=!alt&&(i===2||i===5)?R(x,y,60,17.5,"none",2.6,`stroke="${n?"#7f93b8":"#93a5ba"}" stroke-width="1.100" stroke-dasharray="3 2.500"`):tile(x,y,c)});
 // the crane
 s+=R(640,76,34,5,n?"#59667a":"#8b98a8",1)+L("M651 76V10M663 76V10",y1,2.4)+L([10,21,32,43,54,65].map(y=>`M651 ${y}L663 ${y+11}M663 ${y}L651 ${y+11}`).join(""),y2,1.1)+R(662,10,11,10,y1,1.5)+R(665.5,12,6,5,n?"#ffe27a":"#bfe2f7",.8);
 s+=L("M612 5H894M612 10H894M612 5V10M894 5V10",y1,1.8)+L(Array.from({length:23},(_,i)=>`M${612+i*12.2} ${i%2?5:10}L${624.2+i*12.2} ${i%2?10:5}`).join(""),y2,.9)+R(610,9,22,11,n?"#59667a":"#8b98a8",1);
 const hx=alt?690:872;s+=R(hx-6,9,12,3.4,"#3a4656",1)+(alt?L(`M${hx} 12V16`,"#3a4656",1.1)+L(`M${hx} 16q3 2 0 4q-2 0 -2 -1.500`,"#3a4656",1.5):`<g class="st-bob">${L(`M${hx} 12V22M${hx} 22L${hx-26} 31M${hx} 22L${hx+26} 31`,n?"#dfe8f3":"#3a4656",1.1)}${`<g transform="rotate(-3 ${hx} 38)">`+R(hx-31,30.500,64,20,"#0b2239",3,'opacity=".2"')+tile(hx-30,29.500,cs[2])+"</g>"}</g>`);
 // cones and tiles still to place
 const cone=x=>P(`M${x-6} 80L${x-1.4} 65H${x+1.4}L${x+6} 80Z`,"#ff6a2a")+P(`M${x-3.700} 72.500L${x-2.500} 69H${x+2.500}L${x+3.700} 72.500Z`,"#fff")+R(x-8,79,16,2.4,"#d94c14",1);
 if(!alt){s+=cone(930)+cone(952)+["#2563eb","#7c4dff","#2f9e55"].map((c,i)=>R(588+i*2,74.5-i*6,38-i*4,5.6,n?"#33435f":"#fff",1.2,`stroke="${n?"#4a5d80":"#c4cfdb"}" stroke-width=".7"`)+R(591+i*2,76.300-i*6,9,2,c,1)).join("")}
 else s+=tick(908,22,1.9)+tree(944,81,.9,n)+bush(604,81,1.1,n);
 return s}},
settings:{indoor:true,sky:n=>n?["#1d2b35","#2b3f49"]:["#eef5f2","#cfe2da"],right:10,
 land:n=>L(Array.from({length:10},(_,i)=>`M0 ${7+i*7}H1280`).join(""),n?"#22323b":"#dbe9e2",.8,'opacity=".8"')+R(0,75,1280,5,n?"#34474f":"#fff",0,'opacity=".9"'),
 ground:n=>R(0,80,1280,10,n?"#5b4130":"#c79a6b")+L(`M0 85H1280${Array.from({length:32},(_,i)=>`M${i*40+(i%2)*4} 80v5M${i*40+20} 85v5`).join("")}`,n?"#412d20":"#a57a4e",.9)+edge(n),
 // `active`: a setting is changed and not saved yet
 draw(n,alt){let s=""+windowp(452,14,50,36,n);
 // shelf
 s+=R(396,46,42,2.6,n?"#6e4a30":"#b07a4a",.8)+["#ef5a44","#0891b2","#ffb400"].map((c,i)=>R(400+i*12,34-(i%2)*3,9,12+(i%2)*3,c,1)+R(402+i*12,38,5,3,"#fff",.5)).join("");
 // tool board
 s+=R(530,8,104,46,n?"#6b4a32":"#d9a873",3)+R(533,11,98,40,n?"#7d583c":"#e6bb8a",2)+Array.from({length:60},(_,i)=>O(538+(i%12)*8,15+(i/12|0)*8,.7,n?"#573a26":"#b98652")).join("");
 const st=n?"#b9c5d6":"#7e8ea1";
 s+=`<g transform="translate(548 31)">${L("M0 -8V14",st,4.4)}${P("M-7 -15Q-7 -7 0 -6T7 -15L4 -17V-12L0 -10L-4 -12V-17Z",st)}</g>`;
 s+=R(564.8,14,2.6,16,st)+P("M562.600 29h7l1 17q-4.500 4 -9 0Z","#e5484d")+L("M566 32v12","#fff",1,'opacity=".5"');
 s+=R(582,22,3.6,26,n?"#9a6a44":"#8a5428",1)+P("M573 15h17q5 0 6 5l-6 3h-17Z",st);
 s+=L("M606 16Q604 24 607 30M614 16Q616 24 613 30",st,2.6)+L("M607 30Q600 36 603 47M613 30Q620 36 617 47","#0891b2",4)+O(610,29,1.8,"#fff");
 s+=O(625,22,5,"none",`stroke="#ffb400" stroke-width="3"`);
 // lamp
 const u=uid();s+=D(`<linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a" stop-opacity="${n?.5:.38}"/><stop offset="1" stop-color="#ffe27a" stop-opacity="0"/></linearGradient>`)+P("M692 17L652 76H764L724 17Z",`url(#${u})`)+L("M708 0V8","#4a5a6c",1.6)+P("M690 17Q692 7 708 7T726 17Z","#0891b2")+P("M701 17a7 4.500 0 0 0 14 0Z","#fff3ad");
 // the box of switches and sliders
 s+=R(806,7,92,48,n?"#3a4c5c":"#fff",4,`stroke="${n?"#5c7084":"#b3c3cc"}" stroke-width="1.6"`)+R(806,7,92,9,n?"#4a6072":"#dbe7ec",4)+O(891,11.5,2.4,alt?"#ff9f1a":"#35b55a")+(alt?O(891,11.5,5,"#ff9f1a",'opacity=".3"'):"")+R(812,10.2,24,2.6,n?"#c9d3e2":"#5f7186",1.3);
 const tg=(x,y,on,c="#0891b2")=>R(x,y,18,9,on?c:(n?"#5c7084":"#c3ced6"),4.5)+O(x+(on?13.5:4.5),y+4.5,3.4,"#fff");
 s+=[[21,1],[32,alt?0:1],[43,0]].map(([y,on],i)=>T(816,y+4.5,.42,["bellOutline","eye","newBox"][i],n?"#c9d3e2":"#5f7186")+tg(824,y,on,"#0891b2")).join("");
 s+=[[24,.7,"#ef6c00"],[35,.35,"#7c4dff"],[46,alt?.85:.55,"#2f9e55"]].map(([y,p,c])=>R(851,y,40,3,n?"#5c7084":"#d5dee4",1.5)+R(851,y,40*p,3,c,1.5)+O(851+40*p,y+1.5,3.6,"#fff",`stroke="${c}" stroke-width="1.6"`)).join("");
 s+=L("M852 55V61Q852 65 840 65H776",n?"#8b98a8":"#5f7186",1.6);
 // workbench
 const [d,g]=G(n?"#8a5e3e":"#cf9560",n?"#6b462c":"#a86f40");
 s+=R(546,69,8,12,n?"#5a3c28":"#8a5a34")+R(880,69,8,12,n?"#5a3c28":"#8a5a34")+R(816,69,58,9.500,n?"#6b462c":"#b98050",1)+O(845,73.700,1.500,"#ffe27a")+d+R(536,63.500,362,6,g,1.4)+R(536,63.500,362,1.4,"#fff",.7,'opacity=".3"');
 // the rocket on its cradle, its hatch open
 s+=P("M668 63.500L673 54H679L684 63.500ZM722 63.500L727 54H733L738 63.500Z",n?"#59667a":"#8b98a8")+`<g transform="translate(666 45) rotate(90)">${rocket(0,0,1.32,n,{open:1})}</g>`;
 s+=R(692,37.500,19,15,n?"#1b2836":"#33475c",2)+gear(698,45,6,"#ffb400",n?"#1b2836":"#33475c",8,alt?"st-spin":"")+gear(706.5,48,3.9,"#5fd0e6",n?"#1b2836":"#33475c",7,alt?"st-spin st-r":"");
 // gears, toolbox and plant
 s+=gear(642,52,11.500,n?"#8b9bb0":"#9fb0c0",n?"#26363f":"#e4efe9",10,alt?"st-spin":"")+gear(657.500,58,5.500,"#0891b2",n?"#26363f":"#e4efe9",8,alt?"st-spin st-r":"");
 s+=R(770,55,34,8.500,n?"#c44a3a":"#e5484d",1.500)+R(768,53.500,38,3,n?"#97342a":"#b8323a",1)+L("M780 53.500v-3h14v3",n?"#8b98a8":"#5f7186",1.800);
 s+=plant(926,80,1.050,n);
 return s}},
};
// `state`: { active, done (everything is installed), ticks (projects installed, out of 5), count (news) }
return (tab,night,state,paths)=>{U=0;I=paths||{};
 const s=TABS[tab]||TABS.recommend,o={ticks:0,count:0,...state},[a,b]=s.sky(night);
 const wide=(cls,body)=>`<svg class="scene ${cls}" viewBox="0 0 1280 90" preserveAspectRatio="none" aria-hidden="true">${body}</svg>`;
 const stars=night&&!s.indoor?`<svg class="scene st-back" viewBox="0 0 1280 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="#fff" opacity=".75">${Array.from({length:46},(_,i)=>O((i*197+61)%1280,4+(i*29)%40,.5+(i%4)*.17,"#fff")).join("")}</g></svg>`:"";
 return `<div class="st-sky${night?" st-night":""}" style="background:linear-gradient(180deg,${a},${b})"></div>${stars}${wide("st-back",s.land(night))}<svg class="scene st-art" style="--st-x:${s.right}px" viewBox="380 0 600 90" aria-hidden="true">${s.draw(night,Boolean(o.active),o)}</svg><div class="st-fade${night?" st-night":""}"></div>${wide("st-back",s.ground(night))}`;
};
})();

export const STARTER_SCENE_CSS = `
  .st-sky { position:absolute; inset:0; }
  .banner .scene.st-back { inset:auto 0 0; height:90px; }
  .banner .scene.st-art { inset:auto 290px 0 auto; width:600px; height:90px; overflow:visible; }
  .st-fade { --st-base:#fbfdff; position:absolute; inset:0 0 10px; background:linear-gradient(90deg, var(--st-base) 270px, transparent 480px); }
  .st-fade.st-night { --st-base:#141d31; }
  @media (max-width: 900px) { .banner .scene.st-art { right:0; } .st-fade { background:linear-gradient(90deg, var(--st-base) 260px, transparent 400px); } }
  @media (max-width: 600px) {
    .banner .scene.st-art { right:var(--st-x, 0px); }
    .st-fade { background:linear-gradient(90deg, var(--st-base) calc(170px + var(--ph-l,0px)), transparent calc(236px + var(--ph-l,0px))); }
  }
  .st-spin, .st-sway { transform-box:fill-box; }
  .st-spin { transform-origin:center; animation:st-spin 8s linear infinite; }
  .st-spin.st-r { animation-duration:4s; animation-direction:reverse; }
  .st-sway { transform-origin:50% 0; animation:st-sway 4s ease-in-out infinite; }
  .st-sway.st-b { animation-direction:reverse; animation-delay:-1s; }
  .st-sweep { animation:st-sweep 4s ease-in-out infinite; }
  .st-lift { animation:st-lift 2s ease-in-out infinite; }
  .st-bob { animation:st-bob 4s ease-in-out infinite; }
  @keyframes st-spin { to { transform:rotate(360deg); } }
  @keyframes st-sway { 0%,100% { transform:rotate(-3deg); } 50% { transform:rotate(3deg); } }
  @keyframes st-sweep { 0%,100% { transform:translateX(-60px); } 50% { transform:translateX(130px); } }
  @keyframes st-lift { 0%,100% { transform:translateY(3px); } 50% { transform:translateY(-4px); } }
  @keyframes st-bob { 0%,100% { transform:translateY(-2px); } 50% { transform:translateY(3px); } }
  @media (prefers-reduced-motion: reduce) { .st-spin, .st-sway, .st-sweep, .st-lift, .st-bob { animation:none; } }
`;
