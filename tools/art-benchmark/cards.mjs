import {G,st,ridge,pine,cloud,defs,grad,finish,shoot,rng} from './kit.mjs';
const INK='#1d2b33';
const card=(body,g='')=>`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">${defs}${g}${body}${finish(512,512)}</svg>`;
const P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`;
const C={};
// mountain: three true strokes become three lit peaks, the base stroke is the valley floor
C.山=card(`<rect width="512" height="512" fill="url(#a)"/><circle cx="352" cy="128" r="58" fill="#fff0c9"/>
<g filter="url(#paint)">${P(ridge(5,-20,532,300,90,520),'#e9a58a')}${P(ridge(8,-20,532,330,70,520),'#c97f7c')}
${P('M252,50C236,92 214,140 206,196C196,262 180,330 160,420H350C334,330 318,250 300,190C290,142 268,92 252,50Z','#5f9aa0')}${P('M252,50C262,110 250,150 268,200C258,260 286,330 276,420H350C334,330 318,250 300,190C290,142 268,92 252,50Z','#3f7c88')}
${P('M104,196C92,240 66,300 40,420H190C176,340 140,250 104,196Z','#74aaa8')}${P('M104,196C112,250 104,300 124,420H190C176,340 140,250 104,196Z','#4f8c92')}
${P('M410,180C392,230 350,320 330,420H486C470,320 440,240 410,180Z','#74aaa8')}${P('M410,180C414,250 400,320 424,420H486C470,320 440,240 410,180Z','#4f8c92')}
${P('M252,50C244,74 232,98 226,122C236,114 240,128 248,118C256,130 262,116 270,126C276,118 280,122 282,124C272,98 262,74 252,50Z','#fff5df')}</g>
<g filter="url(#b12)" fill="#fbe3c8"><ellipse cx="110" cy="402" rx="190" ry="26" opacity=".9"/><ellipse cx="400" cy="380" rx="170" ry="20" opacity=".75"/><ellipse cx="250" cy="330" rx="120" ry="10" opacity=".55"/></g>
<g filter="url(#rough)">${st('山',null,'#fff3d8',34)}${st('山',null,'#16323c',12)}</g>
${[[60,452,54],[92,462,70],[128,456,48],[420,458,62],[456,466,80],[386,464,44]].map(([x,y,h],i)=>pine(x,y+18,h,'#14323a',i)).join('')}${P('M0,466C120,440 260,486 512,452V512H0Z','#14323a')}
<g transform="translate(300,214)" fill="#b8352a"><path d="M-20,0Q0,-6 0,-16Q0,-6 20,0L16,3H-16Z"/><path d="M-11,3h3v14h-3zM8,3h3v14h-3zM-12,16h24v3h-24z"/></g>
<g stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"><path d="M70,120q9,-9 17,0q9,-9 17,0M116,92q6,-7 12,0q6,-7 12,0"/></g>`,
grad('a',[0,'#f3b77d'],[.45,'#f7cf9f'],[1,'#f9e6c6']));
// water: the hook is a falling river, the side strokes its thrown water
const wv=(d,w,c)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
C.水=card(`<rect width="512" height="512" fill="url(#a)"/>
<g filter="url(#paint)">${P('M0,0H190C196,90 170,150 186,230C120,250 70,330 0,350Z','#1c6a72')}${P('M512,0H320C316,80 344,140 322,210C390,250 440,330 512,350Z','#1c6a72')}${P('M0,0H120C130,90 96,160 110,220C70,250 40,300 0,310Z','#124f5b')}${P('M512,0H396C386,80 410,150 398,215C440,250 470,300 512,310Z','#124f5b')}
${P('M214,0H306C300,120 312,260 300,420H212C200,260 222,120 214,0Z','#d8f1e6')}${P('M236,0H262C258,120 268,260 256,420H232C240,260 228,120 236,0Z','#8fd3cc')}${P('M284,0H296C292,120 300,250 290,420H280C286,260 280,120 284,0Z','#a9dfd6')}
${P('M0,392C60,366 110,418 170,396C220,380 260,410 320,392C380,372 440,414 512,384V512H0Z','#3aa39c')}${P('M0,430C70,408 130,452 200,432C280,410 350,456 420,434C460,422 490,430 512,424V512H0Z','#1f7d80')}</g>
<g filter="url(#b12)" fill="#effaf1"><ellipse cx="256" cy="404" rx="110" ry="20" opacity=".9"/></g>
<g filter="url(#rough)">${st('水',null,'#0c2f3c',14)}</g>
${wv('M92,186C130,186 160,180 186,190C188,230 150,300 96,350',5,'#d8f1e6')}${wv('M378,122C370,150 340,180 306,208',5,'#d8f1e6')}${wv('M286,232C330,290 380,326 452,346',5,'#d8f1e6')}
${wv('M40,452q26,-14 52,0t52,0M330,470q26,-14 52,0t52,0M196,486q22,-12 44,0t44,0',4,'#bfeade')}
<g fill="#effaf1">${[[70,378,7],[52,352,4],[110,392,4],[452,372,6],[478,352,4],[430,392,4],[388,92,6],[402,76,3.5]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
<g transform="translate(372,448) rotate(-12)"><path d="M-34,0C-18,-16 14,-14 30,0C14,14 -18,14 -34,0Z" fill="#e2573c"/><path d="M-30,0L-52,-13L-46,1L-52,14Z" fill="#e2573c"/><path d="M-6,-11C2,-22 12,-20 14,-10Z" fill="#b93d28"/><path d="M4,-8C0,-2 0,4 4,9" stroke="#fff5df" stroke-width="3" fill="none"/><circle cx="18" cy="-3" r="2.4" fill="${INK}"/></g>`,
grad('a',[0,'#bfe6da'],[1,'#5cb9b0']));
// fire
const fl=(x,y,h,w,c,l=0)=>P(`M${x},${y}C${x-w},${y-h*.18} ${x-w*.9},${y-h*.5} ${x-w*.2+l},${y-h*.68}C${x-w*.1+l},${y-h*.82} ${x+l},${y-h*.9} ${x+l*1.4},${y-h}C${x+w*.5+l},${y-h*.78} ${x+w*.35+l*.5},${y-h*.64} ${x+w*.75},${y-h*.46}C${x+w*1.15},${y-h*.26} ${x+w*.8},${y-h*.06} ${x},${y}Z`,c);
C.火=card(`<rect width="512" height="512" fill="url(#a)"/><ellipse cx="256" cy="330" rx="230" ry="200" fill="#e2573c" opacity=".55" filter="url(#b30)"/>
<g filter="url(#paint)">${fl(252,462,440,150,'#b93323',-14)}${fl(118,446,270,70,'#b93323',-22)}${fl(392,446,300,74,'#b93323',24)}${fl(252,460,380,118,'#ee6a2c',-10)}${fl(128,446,196,46,'#ee6a2c',-16)}${fl(384,446,216,50,'#ee6a2c',18)}${fl(252,458,290,82,'#fbb040',-4)}${fl(252,456,170,50,'#ffe9a8')}</g>
<g filter="url(#rough)">${st('火',null,'#2a0f16',12)}</g>
<g fill="#ffd27a">${Array.from({length:26},(_,i)=>{const r=rng(i+3);r();const x=40+r()*432,y=30+r()*330,s=1.5+r()*3.5;return `<path d="M${x},${y-s*1.8}L${x+s},${y}L${x},${y+s*1.8}L${x-s},${y}Z"/>`}).join('')}</g>
${P('M0,470C90,440 150,468 256,452C360,440 430,468 512,448V512H0Z','#1d0c14')}`,
grad('a',[0,'#33131f'],[1,'#7a2223']));
// tree
const leafs=(seed,cx,cy,R,n,c)=>{const r=rng(seed);return `<g fill="${c}">${Array.from({length:n},()=>{const a=r()*6.28,d=Math.sqrt(r())*R;return `<circle cx="${cx+Math.cos(a)*d*1.35}" cy="${cy+Math.sin(a)*d*.8}" r="${R*(.16+r()*.17)}"/>`}).join('')}</g>`};
C.木=card(`<rect width="512" height="512" fill="url(#a)"/>${cloud(120,250,300,31,['#fffdf0','#eef5e0','#cfe3d2'])}${cloud(430,200,240,32,['#fffdf0','#eef5e0','#cfe3d2'])}
<g filter="url(#paint)">${P(ridge(15,-20,532,350,50,520),'#a8cfa0')}${P('M0,400C130,350 330,360 512,404V512H0Z','#6fa85a')}${P('M0,440C160,400 340,410 512,446V512H0Z','#3f7f48')}
${leafs(1,252,128,128,70,'#2f6b45')}${leafs(2,110,196,66,34,'#2f6b45')}${leafs(3,402,186,66,34,'#2f6b45')}${leafs(4,236,104,104,50,'#4f9450')}${leafs(5,98,180,48,24,'#4f9450')}${leafs(6,390,170,48,24,'#4f9450')}${leafs(7,212,76,66,26,'#93c25a')}${leafs(8,84,166,28,12,'#93c25a')}${leafs(9,376,156,28,12,'#93c25a')}</g>
<g filter="url(#rough)">${st('木',null,'#3a2418',16)}</g><g filter="url(#dry)" opacity=".55">${st('木',1,'#8a5a34',-30)}</g>
<g fill="#3f7f48">${Array.from({length:40},(_,i)=>{const r=rng(i+90);r();const x=r()*512,y=452+r()*56,h=10+r()*16;return `<path d="M${x-3},${y}q2,${-h} ${4+r()*6},${-h}q-5,${h*.5} ${-2},${h}z" fill="${r()>.5?'#2c6038':'#7db653'}"/>`}).join('')}</g>
<g transform="translate(310,452) scale(.9)"><path d="M-9,0L-5,-26Q0,-31 5,-26L9,0Z" fill="#c8402f"/><circle cy="-31" r="6" fill="#f0c39a"/><path d="M-13,-32Q0,-48 13,-32Z" fill="#e8c775"/></g>`,
grad('a',[0,'#8fcbe0'],[.7,'#dff0df'],[1,'#f3f3d8']));
// person: the two strokes are a traveller's wind-blown coat, mid-stride
C.人=card(`<rect width="512" height="512" fill="url(#a)"/><circle cx="256" cy="250" r="150" fill="#fbe7b6"/>
<g filter="url(#paint)">${P(ridge(25,-20,532,372,60,520),'#d98a5b')}${P(ridge(26,-20,532,410,40,520),'#a8553f')}</g>
<g filter="url(#rough)">${P('M262,118C330,108 392,92 486,122C452,128 436,146 396,142C352,138 312,158 270,152Z','#c8402f')}${P('M262,128C310,126 350,124 396,142C352,138 312,158 270,152Z','#96281f')}
${st('人',null,'#1d2b33',18)}</g><g filter="url(#dry)" opacity=".7">${st('人',1,'#3f6b74',-22)}</g>
<circle cx="251" cy="88" r="26" fill="#f0c39a"/>${P('M225,92C226,70 276,66 278,92C270,84 236,82 225,92Z','#1d2b33')}${P('M196,84Q250,20 306,82Q250,68 196,84Z','#e0b65c')}${P('M250,40Q286,58 306,82Q276,72 250,72Z','#b98a38')}
<g filter="url(#rough)"><path d="M150,58L372,262" stroke="#5a3520" stroke-width="9" stroke-linecap="round"/>${P('M152,62C128,56 104,40 92,14C122,20 148,32 160,50Z','#1d2b33')}${P('M150,52l14,14l-8,8l-14,-14z','#c8402f')}</g>
${P('M0,436C140,410 360,414 512,440V512H0Z','#4a2230')}`,
grad('a',[0,'#f08f58'],[.6,'#f7be7d'],[1,'#fbdca6']));
// big: a stance that takes up the sky
C.大=card(`<rect width="512" height="512" fill="url(#a)"/>${cloud(250,420,560,44,['#fff6e4','#f6d9c8','#c99fb0'])}
<g fill="none" stroke="#fff6e4" stroke-linecap="round" filter="url(#paint)"><path d="M40,300C60,120 210,40 300,60C430,90 490,220 440,330" stroke-width="10" opacity=".85"/><path d="M76,270C110,140 220,90 292,104C390,126 430,210 410,280" stroke-width="5" opacity=".6"/><path d="M420,352C452,330 470,290 474,250" stroke-width="5" opacity=".7"/></g>
<g filter="url(#rough)">${st('大',null,'#1d2b33',20)}${P('M206,262C240,250 262,250 290,262L286,284C262,274 236,274 208,284Z','#c8402f')}${P('M214,272C180,300 166,340 120,352C150,362 196,344 226,284Z','#c8402f')}${P('M92,212l34,-4l4,36l-32,6z','#c8402f')}${P('M382,176l28,6l-4,30l-30,-4z','#c8402f')}</g>
<circle cx="232" cy="68" r="31" fill="#f0c39a"/>${P('M202,68C198,28 262,22 264,64C252,48 222,44 202,68Z','#1d2b33')}${P('M222,30C224,10 246,8 246,28C242,34 228,36 222,30Z','#1d2b33')}<circle cx="88" cy="228" r="15" fill="#f0c39a"/><circle cx="416" cy="190" r="15" fill="#f0c39a"/>
${P(ridge(51,-20,532,470,30,520),'#5b3a63')}`,
grad('a',[0,'#3b6f9c'],[.5,'#8fb7c9'],[1,'#f6d9c8']));
// moon
C.月=card(`<rect width="512" height="512" fill="url(#a)"/><circle cx="262" cy="230" r="196" fill="#f6e7ae" opacity=".25" filter="url(#b30)"/>
<g fill="#fbf0c8">${Array.from({length:40},(_,i)=>{const r=rng(i+200);r();return `<circle cx="${r()*512}" cy="${r()*330}" r="${.8+r()*1.8}"/>`}).join('')}</g>
<g filter="url(#paint)"><path d="M300,22A214,214 0 1 0 430,388A196,214 0 0 1 300,22Z" fill="#f6e0a0"/><path d="M300,22A214,214 0 0 0 110,330A230,240 0 0 1 300,22Z" fill="#fff6d6"/></g>
${cloud(90,430,330,61,['#7f93cf','#5a6cb0','#3b4a8c'])}${cloud(430,456,330,62,['#8fa2da','#6173b8','#42519a'])}
<g filter="url(#rough)">${st('月',null,'#fff6d6',30)}${st('月',null,'#0e1838',12)}</g>
<g filter="url(#paint)">${P(ridge(66,-20,532,470,36,520),'#121c40')}</g>`,
grad('a',[0,'#17224f'],[.6,'#34448c'],[1,'#7a78b8']));
// bright: sun and moon share one sky
C.明=card(`<rect width="512" height="512" fill="#f4b65f"/><path d="M232,0H512V512H190Z" fill="#26356f"/><circle cx="134" cy="206" r="128" fill="#fff0c0" opacity=".55" filter="url(#b30)"/>
<g filter="url(#paint)"><circle cx="134" cy="206" r="116" fill="#e9552f"/><circle cx="134" cy="206" r="92" fill="#f7863a"/><path d="M402,40A170,170 0 1 0 480,356A150,166 0 0 1 402,40Z" fill="#f6e7b6"/></g>
<g fill="#fbf0c8">${Array.from({length:22},(_,i)=>{const r=rng(i+320);r();return `<circle cx="${262+r()*240}" cy="${r()*360}" r="${.8+r()*1.8}"/>`}).join('')}</g>
<g filter="url(#paint)">${P(ridge(71,-20,532,420,50,520),'#7c3a4a')}${P(ridge(73,-20,532,456,36,520),'#3c2040')}</g>
<g filter="url(#rough)">${st('明',[0,1,2,3],'#2a0f16',12)}${st('明',[4,5,6,7],'#fff6d6',30)}${st('明',[4,5,6,7],'#0d1638',12)}</g>
`);
const order=[...'山水火木人大月明'];
await shoot(`<div style="display:grid;grid-template-columns:repeat(4,300px);gap:14px;padding:16px;background:#f7efdd">${order.map(c=>C[c].replace('width="512" height="512"','width="300" height="300" style="border-radius:26px;display:block"').replaceAll('url(#a)',`url(#a${c.codePointAt(0)})`).replaceAll('id="a"',`id="a${c.codePointAt(0)}"`)).join('')}</div>`,'cards.png',1290,662,1.5);
export {C};
