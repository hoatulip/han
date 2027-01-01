import {G,st,ridge,pine,cloud,defs,grad,finish,shoot,rng} from './kit.mjs';
const P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`;const W=1080,H=1500;const r=rng(5);
// key art: the traveller writes 火 in the air above a fading valley; the blank is coming from the right
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defs}${grad('sky',[0,'#2d6d9a'],[.35,'#78b7cc'],[.62,'#f3dfb5'],[1,'#f7cf9a'])}${grad('fade',[0,'#f4efe2',0],[1,'#f4efe2',1])}
<linearGradient id="blank" x1="0" x2="1"><stop offset=".55" stop-color="#f3eee0" stop-opacity="0"/><stop offset="1" stop-color="#f3eee0" stop-opacity=".96"/></linearGradient>
<rect width="${W}" height="${H}" fill="url(#sky)"/>
${cloud(250,560,760,81,['#fffaf0','#f3e6d8','#bfc4d6'])}${cloud(860,470,620,82,['#fffaf0','#f5e8da','#c9cad8'])}${cloud(560,690,900,83,['#fff6e2','#f6dcc0','#d3b3b0'])}
<g filter="url(#paint)">${P(ridge(91,-40,W+40,760,190,H,.5,[[-40,800],[150,640],[300,800],[520,560],[700,790],[880,660],[1120,800]]),'#93b8c2')}${P(ridge(92,-40,W+40,860,160,H,.5,[[-40,820],[120,900],[330,760],[560,900],[820,770],[1120,900]]),'#6d9da4')}</g>
<g filter="url(#b30)"><ellipse cx="540" cy="900" rx="620" ry="44" fill="#fbeed2" opacity=".8"/></g>
<g filter="url(#paint)">${P(ridge(93,-40,W+40,960,120,H,.5),'#4f8a78')}${P('M560,930C640,960 500,1010 590,1060C680,1110 470,1160 540,1230L760,1230C700,1140 790,1090 690,1040C630,1000 700,960 600,930Z','#bfe3dc')}</g>
<g>${Array.from({length:34},(_,i)=>{const x=r()*W,y=1000+r()*90;return Math.abs(x-620)<110?'':pine(x,y,60+r()*60,['#2f6658','#3a7562','#285a50'][i%3],i)}).join('')}</g>
<g transform="translate(250,985)" fill="#8c2f2a"><path d="M-60,0Q0,-14 0,-46Q0,-14 60,0L48,8H-48Z"/><path d="M-44,40Q0,28 0,8Q0,28 44,40" transform="translate(0,-6)"/><path d="M-34,8h68v46h-68z" fill="#e9c996"/><path d="M-8,20h16v34h-16z" fill="#5a2a22"/></g>
<rect width="${W}" height="${H}" fill="url(#blank)"/>
<g filter="url(#paint)">${P('M0,1210C200,1120 420,1150 620,1220C800,1280 960,1270 1080,1230V1500H0Z','#2f6b4a')}${P('M0,1290C220,1210 420,1250 640,1320C820,1370 960,1360 1080,1330V1500H0Z','#1d4a3a')}</g>
<g>${Array.from({length:120},()=>{const x=r()*W,y=1260+r()*210,h=18+r()*34;return `<path d="M${x-4},${y}q3,${-h} ${8+r()*10},${-h}q-8,${h*.5} ${-2},${h}z" fill="${['#3f8a55','#6fae57','#2b6444'][r()*3|0]}"/>`}).join('')}</g>
<g transform="translate(470,120) scale(1.05)"><g filter="url(#b30)">${st('火',null,'#ff9a3c',90)}</g><g filter="url(#rough)">${st('火',null,'#e2472a',44)}${st('火',null,'#ffb43f',22)}${st('火',null,'#fff3c4',-6)}</g></g>
<g fill="#ffcf70">${Array.from({length:60},()=>{const x=430+r()*600,y=90+r()*620,s=2+r()*6;return `<path d="M${x},${y-s*2}L${x+s},${y}L${x},${y+s*2}L${x-s},${y}Z" opacity="${.4+r()*.6}"/>`}).join('')}</g>
<g transform="translate(330,1290) scale(1.5)" filter="url(#rough)">
 ${P('M-6,-150C-70,-170 -150,-150 -215,-110C-180,-112 -176,-96 -140,-98C-100,-100 -60,-118 -4,-122Z','#c8402f')}${P('M-6,-138C-60,-140 -110,-120 -140,-98C-100,-100 -60,-118 -4,-122Z','#93271f')}
 ${P('M-34,-20C-46,10 -62,40 -76,58L-50,64C-36,44 -20,20 -8,-8Z','#22333c')}${P('M10,-16C22,10 36,28 44,58L70,54C62,24 48,-4 34,-26Z','#22333c')}${P('M-80,54l34,10l-4,14h-36z','#5a3520')}${P('M42,56l30,-4l12,14l-40,6z','#5a3520')}
 ${P('M-26,-146C-46,-100 -56,-50 -66,4C-30,20 30,18 62,0C48,-48 40,-100 24,-148Z','#2f6f78')}${P('M0,-148C4,-100 2,-40 10,14C34,12 50,8 62,0C48,-48 40,-100 24,-148Z','#225660')}${P('M-50,-62C-20,-50 20,-50 44,-64L46,-50C20,-36 -24,-36 -54,-48Z','#e9b64c')}
 ${P('M14,-138C50,-150 84,-176 112,-212L128,-198C104,-156 66,-120 24,-106Z','#2f6f78')}<circle cx="122" cy="-208" r="10" fill="#edbd94"/>
 ${P('M-20,-132C-50,-118 -72,-92 -76,-62L-58,-56C-50,-80 -34,-98 -10,-106Z','#225660')}<circle cx="-68" cy="-56" r="9" fill="#edbd94"/>
 <path d="M96,-172L176,-292" stroke="#6b4026" stroke-width="8" stroke-linecap="round"/>${P('M168,-286C176,-312 196,-334 224,-346C222,-318 206,-292 184,-276Z','#22333c')}${P('M214,-340C218,-344 222,-346 224,-346C223,-334 219,-322 213,-310C206,-318 206,-330 214,-340Z','#ff8a3a')}
 <ellipse cx="2" cy="-174" rx="25" ry="28" fill="#edbd94"/>${P('M-26,-168C-40,-214 -4,-226 18,-212C40,-204 34,-176 26,-160C28,-182 14,-194 0,-194C-10,-190 -14,-176 -12,-152C-22,-154 -26,-160 -26,-168Z','#1d2024')}${P('M-16,-212C-34,-236 -14,-250 0,-238C10,-228 0,-212 -6,-210Z','#1d2024')}${P('M-16,-216l16,4l-2,7l-16,-4z','#c8402f')}
 <path d="M8,-178q5,-3 9,0M6,-160q5,3 10,0" stroke="#3a2018" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="13" cy="-173" rx="2.6" ry="3.8" fill="#1d2024"/></g>
<g transform="translate(560,1330) scale(1.25)" filter="url(#rough)">${P('M-44,40C-58,0 -36,-34 -6,-38C0,-64 34,-68 44,-46C60,-40 62,-26 48,-20C44,-6 48,20 44,40Z','#7a4a2c')}${P('M-4,40C-10,10 0,-14 20,-20C36,-14 38,14 34,40Z','#e8cfa6')}${P('M-42,34C-80,44 -110,24 -128,-4C-136,-22 -128,-40 -118,-50C-112,-30 -100,-20 -84,-8C-70,2 -56,4 -46,8Z','#7a4a2c')}${P('M-128,-4C-140,-26 -132,-44 -112,-62C-112,-38 -104,-26 -92,-14Z','#1d2024')}<circle cx="30" cy="-44" r="3.4" fill="#1d2024"/><ellipse cx="47" cy="-34" rx="4" ry="3" fill="#1d2024"/><circle cx="6" cy="-60" r="7" fill="#7a4a2c"/></g>
<g filter="url(#paint)" opacity=".92"><path d="M900,1240C890,1090 905,960 950,900C996,960 1016,1090 1010,1240Z" fill="#e9e3d3"/><path d="M950,900C965,1000 960,1120 975,1240H1010C1016,1090 996,960 950,900Z" fill="#cfc8b8"/><ellipse cx="950" cy="884" rx="30" ry="38" fill="#faf7ee"/><path d="M905,862Q950,800 995,862Q950,846 905,862Z" fill="#b9b2a4"/><path d="M905,1020C860,1060 842,1120 838,1180L856,1186C866,1130 888,1090 916,1060Z" fill="#dcd5c5"/></g>
<g stroke="#f4efe2" stroke-width="5" opacity=".8" stroke-linecap="round">${Array.from({length:22},()=>{const x=780+r()*290,y=820+r()*400;return `<path d="M${x},${y}l${10+r()*26},${-4-r()*8}"/>`}).join('')}</g>
${finish(W,H)}</svg>`;
await shoot(svg,'hero.png',W,H,1);
