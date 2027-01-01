// Jing and the Moon Weaver. Different bones, different age, different hair: nobody is Mo in a wig.
// Local units, skull centre at 0,0, facing right. Draw with fx = -1 to turn.
import { at, dryShape, form, ink, line, mix, rib, shape } from './kit.mjs';
const n1 = v => Math.round(v * 10) / 10, D = '#2a2233';
export const J = { skin: '#efd0b4', skinD: '#c08f86', hair: '#39404f', hairD: '#232836', hairL: '#66738c', coat: '#d3d5d8', coatD: '#8e97a8', cream: '#fbf8f0', creamD: '#bfc2cf', cord: '#6f7f94' };
export const V = { skin: '#e3b795', skinD: '#b07a72', hair: '#d9d5ea', hairD: '#9d97c4', hairL: '#f7f4ff', coat: '#454a92', coatD: '#2c2c62', shawl: '#8d8cd0', shawlD: '#5d5aa4', thread: '#f6dc98' };

/** Jing: a long oval with a sharp chin, everything in its place. Hair scraped into a topknot; when Jing forgets to be perfect, one strand gets out. */
export function jingHead(m = 'idle') {
  const loose = m === 'happy' || m === 'wow' || m === 'sad', open = { idle: .66, happy: 0, wow: 1.08, sad: .56, sleepy: 0 }[m], c = mix(J.skin, J.skinD, .85), o = { dark: J.skinD, line: '#6f4440', sh: [0, 0], flat: 1 }, H = { dark: J.hairD, line: '#1c202c', sh: [-6, -6], flat: 1 };
  const eye = (x, y, k) => { const w = 13 * k, e = 11.5 * open, id = `j${x}${m}`.replace('-', 'n'), q = `M${-w} 2C${n1(-w * .5)} ${n1(-e)} ${n1(w * .4)} ${n1(-e * 1.05)} ${n1(w)} -4C${n1(w * .6)} ${n1(e * .55 + 1)} ${n1(-w * .4)} ${n1(e * .6 + 2)} ${-w} 2Z`, dx = m === 'sad' ? -2 : 2.4;
    if (!open) return at(ink(m === 'happy' ? `${-w},3 0,-5 ${w},0` : `${-w},-1 0,4 ${w},-2`, D, 4.2), x, y);
    return at(`<clipPath id="${id}"><path d="${q}"/></clipPath><path d="${q}" fill="#f8f4f0"/><g clip-path="url(#${id})"><ellipse cx="${n1(dx * k)}" cy="${m === 'sad' ? 1.5 : -.5}" rx="${n1(5.6 * k)}" ry="6.6" fill="#2e3441"/><ellipse cx="${n1(dx * k)}" cy="3" rx="${n1(3.8 * k)}" ry="3" fill="#737a8c"/></g><circle cx="${n1((dx - 2) * k)}" cy="-1.6" r="1.6" fill="#fff"/>` + ink(`${-w - 1},3 ${-w * .4},${n1(-e * .72)} ${w * .4},${n1(-e * .86)} ${w + 1.5},-3`, D, 4) + line(`${-w * .5},${n1(-e - 3)} ${w * .2},${n1(-e - 5)} ${w},${n1(-e - 2)}`, '#b0807a', 1.6), x, y, 1, m === 'sad' ? 6 : -2); };
  const brow = { idle: ['-12,-14 2,-18 15,-15', '24,-15 32,-18 39,-15'], happy: ['-12,-17 2,-22 15,-18', '24,-18 32,-22 39,-18'], wow: ['-12,-22 2,-27 15,-23', '24,-23 32,-27 39,-22'], sad: ['-13,-10 2,-18 14,-21', '24,-21 31,-18 39,-11'], sleepy: ['-12,-13 2,-17 15,-15', '24,-15 32,-17 39,-14'] }[m];
  const mouth = { idle: ink('13,39 21,40 30,38', '#7a423e', 3), happy: shape('12,35 22,38 33,33 30,42 21,46 15,42', '#7d2f30') + shape('14,36 22,38 32,34 29,38 20,40', '#fff8ec'), wow: shape('18,37 24,35 28,39 25,46 19,45', '#7d2f30'), sad: ink('13,42 21,38 30,42', '#7a423e', 3), sleepy: ink('15,39 22,41 28,39', '#7a423e', 2.8) }[m];
  return [['-8,-72 -40,-78 -58,-58 -62,-26', 17, 15], ['-8,-70 -32,-66 -44,-44 -42,-18', 13, 12]].map(([p, a, b]) => form(rib(p, [a, b, 7, 1], 0), J.hair, H)).join('')
    + form('-30,16 -46,-6 -42,-38 -20,-62 8,-68 -6,-20 -20,14', J.hair, H) + form('-26,-28 -18,-50 10,-56 34,-48 41,-26 39,-9 42,3 40,17 35,32 26,47 17,54 8,52 -9,41 -23,23 -28,0', J.skin, { ...o, in: shape('-40,-60 50,-60 50,-34 20,-40 -4,-34 -14,-12 -18,16 -40,20', c) + shape('-24,18 -8,34 8,45 18,49 28,42 20,70 -20,60', c) + '' + (m === 'happy' || m === 'sad' ? `<ellipse cx="-4" cy="18" rx="10" ry="4.5" fill="#dc7560" opacity=".4"/><ellipse cx="35" cy="17" rx="5" ry="4" fill="#dc7560" opacity=".4"/>` : '') })
    + form('-22,2 -34,-5 -37,6 -32,19 -23,18', J.skin, { ...o, in: ink('-25,4 -32,4 -28,14', J.skinD, 2.4) }) + eye(1, 5, 1) + eye(31, 4, .66) + brow.map((p, i) => ink(p, J.hairD, i ? 3.2 : 3.8)).join('') + line('25,12 30,20 24,23', '#a8685c', 2.1) + at(mouth, 0, -4)
    // hair drawn tight, each line combed
    + form('-38,2 -47,-14 -43,-40 -20,-62 10,-69 36,-58 46,-32 42,-12 35,-34 12,-45 -6,-40 -15,-24 -17,-6 -19,12! -25,-4', J.hair, { ...H, in: [['-38,0 -34,-36 -4,-62'], ['-30,-6 -24,-34 2,-58'], ['34,-44 24,-56 8,-62']].map(([p]) => ink(p, J.hairL, 3.4)).join('') + ink('-22,-30 -6,-48 14,-50', J.hairD, 3) })
    + form('-12,-64 -26,-82 -16,-102 6,-106 22,-92 18,-74 8,-64', J.hair, { ...H, in: ink('-16,-82 -8,-98 8,-98', J.hairL, 5) }) + form('-16,-60 -14,-72 12,-74 16,-62 2,-58', J.cream, { dark: J.creamD, line: '#5d6678', sh: [-3, -4], flat: 1 }) + line('16,-68 30,-78 36,-66', J.cream, 3.4)
    + (loose ? shape(rib(m === 'wow' ? '14,-62 34,-50 24,-28 36,-14' : '12,-62 30,-44 18,-22 24,0', [4, 7, 6, 1], 0), J.hair) + shape(rib('10,-64 -2,-88 14,-112 32,-110', [3, 5, 4, 1], 0), J.hair) : '');
}
/** The Moon Weaver: round, soft, old. Her hair is wound like thread into a crescent, with a needle through it. */
export function weaverHead(m = 'idle') {
  const c = mix(V.skin, V.skinD, .75), o = { dark: V.skinD, line: '#6a3f48', sh: [0, 0], flat: 1 }, H = { dark: V.hairD, line: '#6d679a', sh: [-8, -7], flat: 1 }, w = '#a8706a';
  const eye = (x, y, k) => m === 'happy' ? at(ink(`${-12 * k},4 0,-5 ${12 * k},4`, D, 4.6), x, y) : m === 'sleepy' || m === 'sad' ? at(ink(`${-12 * k},-2 0,4 ${12 * k},0`, D, 4.4), x, y) : at(`<ellipse cy="1" rx="${7.4 * k}" ry="${m === 'wow' ? 7.6 : 5.4}" fill="${D}"/><circle cx="${-2 * k}" cy="-1.4" r="1.9" fill="#fff"/>` + ink(`${-12 * k},2 ${-2 * k},${m === 'wow' ? -9 : -6.4} ${12 * k},3`, D, 4.4), x, y);
  const folds = [[`-14,6 -24,2`], [`-14,10 -25,11`], [`-13,14 -22,19`], [`-8,15 2,19 12,16`], [`26,15 34,18 41,14`], [`-14,-27 2,-31 16,-29`], [`10,25 3,33 4,43`], [`40,24 44,32 42,40`]].map(([p], i) => line(p, w, i > 5 ? 2.6 : 2)).join('');
  const mouth = { idle: ink('14,41 24,44 36,39', '#7a3e42', 3.2), happy: shape('11,37 24,41 39,34 35,46 24,50 15,46', '#7d2f30') + shape('14,38 24,41 37,36 33,41 22,43', '#fff8ec'), wow: shape('20,40 26,37 31,41 28,48 21,47', '#7d2f30'), sad: ink('15,44 24,41 34,43', '#7a3e42', 3), sleepy: ink('16,42 24,44 32,41', '#7a3e42', 3) }[m];
  return form('-46,26 -82,22 -104,-18 -96,-66 -58,-98 -12,-98 22,-76! -14,-78 -44,-64 -56,-34 -44,-4', V.hair, { ...H, in: [['-88,8 -92,-44 -50,-84'], ['-74,12 -78,-38 -42,-74'], ['-60,6 -66,-32 -34,-66'], ['-56,-86 -20,-90 8,-80']].map(([p]) => ink(p, V.hairD, 5)).join('') + ink('-98,-24 -84,-64 -48,-90', V.hairL, 8) })
    + form('-40,-20 -24,-48 10,-56 38,-44 47,-18 45,0 51,14 49,30 38,46 22,56 2,55 -20,46 -38,28 -44,4', V.skin, { ...o, in: shape('-50,-60 56,-60 54,-34 20,-42 -10,-34 -26,-14 -32,12 -52,16', c) + shape('-42,22 -22,38 2,48 24,49 42,38 30,70 -30,66', c) + `<ellipse cx="-2" cy="26" rx="12" ry="7" fill="#d8705c" opacity=".36"/><ellipse cx="44" cy="22" rx="6" ry="6" fill="#d8705c" opacity=".36"/>` })
    + folds + eye(1, 2, 1) + eye(33, 1, .78) + ink(m === 'sad' ? '-14,-12 0,-19 13,-21' : '-14,-15 0,-22 14,-18', V.hairL, 7) + ink(m === 'sad' ? '25,-20 33,-18 42,-12' : '24,-18 33,-22 43,-15', V.hairL, 5.6)
    + ink('22,2 21,12 24,18', w, 2.4) + form('18,18 20,12 30,11 35,17 33,24 24,26 19,23', V.skin, { ...o, sh: [-2, -4], ln: 1.2 }) + mouth
    + form('-34,8 -47,2 -50,16 -43,30 -32,26', V.skin, { ...o, in: ink('-36,8 -44,10 -39,20', V.skinD, 2.6) }) + line('-43,30 -44,42', V.thread, 2.4) + at(shape('0,-6 5,1 0,7 -5,1', V.thread), -44, 47)
    + form('-44,22 -58,-10 -46,-48 -14,-72 20,-72 44,-52 52,-20 40,-34 16,-46 -8,-42 -26,-24 -32,2', V.hair, { ...H, in: [['-46,-6 -40,-40 -8,-62'], ['-38,2 -30,-32 2,-54'], ['42,-38 26,-54 6,-60']].map(([p]) => ink(p, V.hairD, 4)).join('') + ink('-34,-50 -12,-66 14,-66', V.hairL, 6) })
    // the needle, still threaded
    + line('-108,-72 -14,-58', '#e8c66a', 5) + line('-106,-72 -60,-65', '#fff3c0', 1.8) + line('-106,-73 -128,-52 -112,-20 -130,20 -118,60', V.thread, 2.4);
}
void dryShape;
