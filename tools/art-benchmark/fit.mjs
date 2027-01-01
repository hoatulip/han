import {G,st,ridge,pine,cloud,defs,grad,finish,shoot,rng} from './kit.mjs';
const P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`;
const mask=(id,c,w,extra='',i=null)=>`<mask id="${id}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="560" height="560"><g filter="url(#rough)">${st(c,i,'#fff',w)}${extra}</g></mask>`;
const R='<rect x="-20" y="-20" width="560" height="560" fill="';
// body in shade, then the same body shifted toward the light and clipped to itself: one light source, two tones
const body=(id,c,w,sh,lit,hi,extra='',i=null)=>`${mask(id,c,w,extra,i)}<g mask="url(#${id})">${R}${sh}"/><g transform="translate(-11,-5)">${`<g mask="url(#${id})">${R}${lit}"/></g>`}</g><g transform="translate(-27,-10)"><g mask="url(#${id})">${R}${hi}"/></g></g>`;
const card=(bg,b,g='')=>`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">${defs}${g}<rect width="512" height="512" fill="${bg}"/>${b}${finish(512,512)}</svg>`;
const T=(x,y,h,i,c='#1f5a4c')=>pine(x,y,h,c,i);
const C={};
// 山: the three uprights ARE the peaks, the long stroke IS the foothill
{const ex=`<path fill="#fff" d="M254,8C240,40 222,70 214,112L206,330H312L296,118C290,76 270,40 254,8ZM106,186C92,214 78,250 78,300L70,420H176L164,280C150,240 122,214 106,186ZM410,150C394,184 380,214 372,260L352,436H456L452,240C446,206 428,180 410,150ZM70,420C120,330 200,384 262,352C330,330 390,330 456,436Z"/>`;
C.山=card('#f6c58f',`<circle cx="360" cy="104" r="46" fill="#fff0c9"/>${body('m1','山',26,'#1f4a58','#34717c','#5b9a9a',ex)}
<g fill="#fff6e2" filter="url(#rough)"><path d="M254,8C242,36 228,62 221,92L233,80L241,98L252,78L264,100L273,82L288,96C282,62 268,36 254,8Z"/><path d="M106,186C98,202 91,218 86,238L98,228L106,242L116,228L130,238C124,220 116,204 106,186Z"/><path d="M410,150C400,172 390,192 384,216L396,206L406,222L416,204L436,216C430,192 420,170 410,150Z"/></g>
<g stroke="#1f4a58" stroke-width="5" fill="none" opacity=".55" stroke-linecap="round"><path d="M262,120C254,170 276,210 262,262M244,150C240,200 230,240 236,300M108,262C116,300 104,330 112,360M414,240C404,290 420,330 410,380"/></g></g>
${[[96,414,40],[124,404,50],[152,398,36],[196,386,44],[224,378,34],[300,366,40],[330,366,52],[362,376,38],[394,420,44],[428,426,36]].map(([x,y,h],i)=>T(x,y+8,h,i)).join('')}
<g fill="none" stroke="#fff6e2" stroke-width="13" stroke-linecap="round" opacity=".92" filter="url(#paint)"><path d="M26,442C110,426 190,444 262,432C330,422 420,446 488,436"/><path d="M60,466C150,456 300,470 450,460" stroke-width="8"/></g>
<g stroke="#1f4a58" stroke-width="4" fill="none" stroke-linecap="round"><path d="M44,120q10,-10 19,0q10,-10 19,0M92,86q7,-8 14,0q7,-8 14,0"/></g>`)}
// 火: every stroke is a tongue of fire
{const ex=`<path fill="#fff" d="M238,0C196,80 262,120 210,214C180,300 130,360 40,452C150,420 240,350 268,250C300,180 290,70 238,0ZM96,128C70,190 98,240 128,262C172,290 190,250 172,216C150,190 110,180 96,128ZM410,86C400,130 350,160 318,204C290,250 312,262 340,250C400,230 440,170 410,86ZM246,236C270,330 350,410 486,452C476,420 440,400 410,384C350,350 300,300 286,232Z"/>`;
C.火=card('#3a1526',`<ellipse cx="256" cy="300" rx="220" ry="190" fill="#b93323" opacity=".45" filter="url(#b30)"/>${mask('f1','火',34,ex)}${mask('f2','火',8)}${mask('f3','火',-22)}
<g mask="url(#f1)">${R}#d93a22"/></g><g mask="url(#f2)">${R}#f9982f"/></g><g mask="url(#f3)">${R}#ffe79c"/></g>
<g fill="#ffc35a">${Array.from({length:22},(_,i)=>{const r=rng(i+3);r();const x=40+r()*432,y=20+r()*330,s=2+r()*4;return `<path d="M${x},${y-s*2.2}Q${x+s*1.2},${y} ${x},${y+s}Q${x-s*1.2},${y} ${x},${y-s*2.2}Z"/>`}).join('')}</g>`)}
// 水: every stroke is moving water
{const ex=`<path fill="#fff" d="M224,0H292C284,60 300,130 290,230L286,420C284,470 230,470 186,420C150,400 160,390 180,392C206,420 232,416 232,380L230,120ZM60,196C100,170 170,166 206,188C214,230 160,330 40,414C30,410 36,400 44,390C110,330 150,270 160,222C120,216 80,222 60,196ZM366,84C396,90 410,120 394,148C366,180 330,210 296,236L286,206C330,176 360,140 366,84ZM280,206C330,270 400,320 502,348C500,372 430,384 392,366C340,330 300,280 272,226Z"/>`;
C.水=card('#f3e3c0',`${body('w1','水',26,'#12606f','#2a97a0','#7cd0c8',ex)}
<g stroke="#eafaf3" stroke-width="6" fill="none" stroke-linecap="round"><path d="M246,40C242,120 252,220 246,330C246,370 244,390 236,402M268,20C264,110 274,200 268,300M84,198C120,190 160,186 184,198C186,236 140,310 74,376M382,112C376,140 346,172 312,206M300,244C344,296 396,330 470,350"/></g>
<g fill="#eafaf3"><path d="M150,392C160,376 186,378 192,392C206,388 212,400 204,410C186,420 160,414 150,392Z"/><path d="M470,336C486,330 500,340 498,354C490,366 470,360 466,350Z"/><path d="M28,396C36,380 56,384 58,398C54,412 34,412 28,396Z"/><path d="M372,76C384,68 400,78 396,92C384,100 372,92 372,76Z"/></g>
<g fill="#2a97a0">${[[24,362,7],[62,424,5],[128,430,6],[424,70,7],[444,96,4],[486,388,6],[214,462,5]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
<g transform="translate(330,452) rotate(-10) scale(1.1)"><path d="M-34,0C-18,-16 14,-14 30,0C14,14 -18,14 -34,0ZM-30,0L-52,-13L-46,1L-52,14Z" fill="#d94a30"/><circle cx="18" cy="-3" r="2.6" fill="#1d2b33"/></g>`)}
// 木: trunk, branches, roots, and leaves only where a branch ends
{const lf=(x,y,R,s)=>{const r=rng(s);return ['#2f6b45','#4f9450','#93c25a'].map((c,k)=>`<g fill="${c}">${Array.from({length:12-k*3},()=>{const a=r()*6.28,d=Math.sqrt(r())*R*(1-k*.25);return `<circle cx="${x-k*R*.18+Math.cos(a)*d*1.2}" cy="${y-k*R*.22+Math.sin(a)*d*.8}" r="${R*(.3-k*.05)}"/>`}).join('')}</g>`).join('')};
const ex=`<path fill="#fff" d="M232,420C226,450 200,470 176,478H330C300,470 284,450 280,420Z"/>`;
C.木=card('#bfe0d2',`<path d="M0,452C140,430 360,436 512,456V512H0Z" fill="#6fa85a"/>${body('t1','木',24,'#4a2c1c','#7a4a2c','#a8713f',ex)}
<g stroke="#3a2216" stroke-width="4" fill="none" opacity=".6" stroke-linecap="round"><path d="M246,110C252,170 242,230 250,300M262,210C258,280 268,340 260,420M244,330C248,370 242,400 246,440"/></g>
<g filter="url(#paint)">${lf(248,50,54,1)}${lf(112,186,42,2)}${lf(398,160,46,3)}${lf(56,392,24,7)}${lf(478,372,24,8)}</g>
<path d="M0,478C140,462 360,466 512,480V512H0Z" fill="#3f7f48"/><g transform="translate(318,478) scale(.8)"><path d="M-10,0L-5,-28Q0,-33 5,-28L10,0Z" fill="#c8402f"/><path d="M-14,-32Q0,-50 14,-32Z" fill="#e8c775"/></g>`)}
const o=[...'山水火木'];
await shoot(`<div style="display:grid;grid-template-columns:repeat(4,300px);gap:14px;padding:16px;background:#f7efdd">${o.map(c=>C[c].replace('width="512" height="512"','width="300" height="300" style="border-radius:26px;display:block"')).join('')}</div>`,'fit.png',1290,332,1.5);
