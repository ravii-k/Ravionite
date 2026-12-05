// World units are shared with the cart. The extra terrain keeps the camera edges painted.
const route = [
  [-500, 535], [-210, 505], [0, 471], [150, 458], [300, 420], [398, 387],
  [503, 359], [598, 362], [677, 371], [754, 353], [836, 319], [925, 302],
  [1010, 310], [1105, 304], [1200, 277], [1410, 258], [1660, 222]
];

function roadY(x) {
  let i = 0;
  while (i < route.length - 2 && route[i + 1][0] < x) i++;
  const a = route[i], b = route[i + 1];
  const before = route[Math.max(0, i - 1)], after = route[Math.min(route.length - 1, i + 2)];
  const span = b[0] - a[0];
  const t = Math.max(0, Math.min(1, (x - a[0]) / span));
  const m = (b[1] - before[1]) / (b[0] - before[0]) * span;
  const n = (after[1] - a[1]) / (after[0] - a[0]) * span;
  return a[1] + t * (m + t * (3 * (b[1] - a[1]) - 2 * m - n +
    t * (2 * (a[1] - b[1]) + m + n)));
}

export function lane(t) {
  const x = 300 + 625 * Math.max(0, Math.min(1, t));
  return { x, y: roadY(x) };
}

const halfRoad = x => 47 + Math.max(0, Math.min(24, (950 - x) * .031));
const verge = (x, side) => roadY(x) + side * (halfRoad(x) + 2.6 * Math.sin(x * .042) + 1.3 * Math.sin(x * .085));

// The seeded marks stay fixed in the earth when the cart moves or the viewport resizes.
function printRandom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function polygon(c, color, points) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) c.lineTo(...points[i]);
  c.closePath();
  c.fill();
}

function shape(c, color, path) {
  c.fillStyle = color;
  c.fill(new Path2D(path));
}

function ink(c, color, width, path) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke(new Path2D(path));
}

function line(c, color, width, x, y, xx, yy) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(xx, yy);
  c.lineWidth = width;
  c.strokeStyle = color;
  c.stroke();
}

function oval(c, color, x, y, rx, ry, angle = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  c.fill();
}

function strip(c, fill, edge1, edge2, left = -410, right = 1610) {
  const points = [];
  for (let x = left; x < right; x += 8) points.push([x, edge1(x)]);
  points.push([right, edge1(right)], [right, edge2(right)]);
  for (let x = right - 8; x >= left; x -= 8) points.push([x, edge2(x)]);
  polygon(c, fill, points);
}

function distance(c, r) {
  const sky = c.createLinearGradient(0, -60, 0, 175);
  sky.addColorStop(0, '#dfa978');
  sky.addColorStop(.55, '#f2cb91');
  sky.addColorStop(1, '#f6dca8');
  c.fillStyle = sky;
  c.fillRect(-410, -260, 2020, 1130);
  const halo = c.createRadialGradient(732, 56, 15, 732, 56, 136);
  halo.addColorStop(0, '#ffe5aa');
  halo.addColorStop(1, 'rgba(255,224,161,0)');
  c.fillStyle = halo;
  c.fillRect(595, -82, 274, 278);
  oval(c, '#ffe8b2', 732, 56, 25, 25);
  for (let i = 0; i < 44; i++) {
    const x = -410 + r() * 2020, y = 9 + r() * 105;
    oval(c, 'rgba(255,238,184,.23)', x, y, 9 + r() * 37, .3 + r() * .8);
  }
  strip(c, '#ccb887', x => 126 + 5 * Math.sin(x * .011) + 4 * Math.sin(x * .032), () => 180);
  for (let x = -410; x < 1610; x += 6) {
    const y = 133 + 4 * Math.sin(x * .016) + 3 * Math.cos(x * .05);
    oval(c, '#adab83', x + r() * 4, y + 2, 7 + r() * 6, 3 + r() * 5);
  }
  for (const [x, y, w] of [[-30,129,46],[447,128,30],[482,130,53],[604,131,37],[1028,128,49],[1153,124,48]]) {
    polygon(c, '#c0a383', [[x,y-9],[x+w,y-9],[x+w,y+4],[x,y+4]]);
    polygon(c, '#a38f76', [[x+w,y-9],[x+w+10,y-13],[x+w+10,y],[x+w,y+4]]);
    polygon(c, '#e2bd91', [[x-2,y-10],[x+7,y-15],[x+w+11,y-14],[x+w,y-9]]);
    for (let d = 7; d < w - 1; d += 13) {
      c.fillStyle = '#b29b7d'; c.fillRect(x + d, y - 5, 3, 5);
    }
  }
  for (const [x,y,height] of [[392,136,22],[398,136,15],[544,135,24],[552,135,19],
    [711,134,18],[721,135,24],[1086,135,27],[1094,135,20],[1178,131,19]]) {
    line(c, '#a39977', 1.4, x, y, x + 1, y - height + 1);
    shape(c, '#959b77', `M${x} ${y-3} q-7 -4 -3 -13 q0 -4 4 ${-height+14} q-1 6 3 11 q4 12 -4 ${height-9}Z`);
  }
  const far = c.createLinearGradient(0, 138, 0, 412);
  far.addColorStop(0, '#b3ad79');
  far.addColorStop(.32, '#b0aa68');
  far.addColorStop(1, '#a59659');
  strip(c, far, x => 136 + 2 * Math.sin(x * .014), () => 860);
  // Strips narrow toward the horizon, as they do on the irrigated plain.
  const fields = [
    ['#d4b777',[[-410,147],[125,143],[402,151],[-318,161]]],
    ['#c5b16c',[[10,150],[476,144],[682,151],[184,165]]],
    ['#bab16f',[[467,145],[973,140],[1010,147],[673,153]]],
    ['#9ea371',[[833,146],[1610,136],[1610,151],[887,156]]],
    ['#d3b56d',[[-410,167],[334,154],[499,169],[-410,199]]],
    ['#a3aa70',[[362,155],[697,149],[826,159],[525,170]]],
    ['#d6bd79',[[550,171],[842,158],[1114,176],[688,198]]],
    ['#c4aa62',[[857,156],[1610,149],[1610,161],[1090,170]]],
    ['#939e65',[[-410,205],[91,185],[330,205],[-255,239]]],
    ['#b4a55c',[[104,184],[492,169],[649,199],[341,211]]],
    ['#a5a061',[[685,199],[987,182],[1287,199],[847,226]]],
    ['#c4ad67',[[1110,175],[1610,165],[1610,200],[1332,198]]]
  ];
  fields.forEach(([color, pts]) => polygon(c, color, pts));
  for (let i = 0; i < 1200; i++) {
    const x = -410 + r() * 2020, y = 143 + r() * 117;
    line(c, r() > .44 ? 'rgba(249,218,148,.34)' : 'rgba(98,107,63,.26)',
      .5 + r() * .65, x, y, x + 1 + r() * (y - 140) * .18, y - r() * .65);
  }
  ink(c, '#dac18b', 3.2, 'M-410 223 Q8 214 325 186 Q546 165 763 165 Q1008 164 1290 142');
  ink(c, '#b09e68', 1, 'M-410 226 Q8 217 326 188 Q546 167 763 166');
  // A handful of distant kites for scale.
  for (const [x,y,s] of [[548,59,1],[566,62,.72],[583,50,.6]]) {
    c.save(); c.translate(x,y); c.scale(s,s);
    ink(c, '#786f58', 1.3, 'M-6 -1 Q-3 -2 0 1 Q3 -3 7 -3');
    c.restore();
  }
}

function sugarLeaf(c, x, y, length, bend, width, color) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(x + bend * .35, y - length - width, x + bend, y - length * .66);
  c.quadraticCurveTo(x + bend * .43, y - length * .84, x + Math.sign(bend) * width, y);
  c.fill();
}

function cane(c, r, x, y, size) {
  const colors = ['#667348','#7f884c','#536a48','#9e9e57'];
  const h = size * (.8 + .3 * r());
  line(c, '#909357', size * .07, x, y, x + size * .12, y - h);
  for (let j = 0; j < 4; j++) {
    const v = j / 5;
    sugarLeaf(c, x + v * size * .12, y - v * h, h * (.78 - v * .45),
      (j % 2 ? 1 : -1) * size * (.3 + .29 * r()), size * .12, colors[Math.floor(r()*4)]);
  }
}

function granaryFields(c, r) {
  // Taller stems gather at the irrigation banks, leaving the distant fields quiet.
  for (let row = 0; row < 5; row++) {
    for (let x = -410; x < 1610; x += 8 + r() * 10) {
      if ((x > 350 && x < 530) || (x > 880 && x < 1070)) continue;
      const y = 218 + row * 5 + 7 * Math.sin(x * .012) + x * -.023;
      cane(c, r, x + r() * 4, y, 7 + row + r() * 6);
    }
  }
  for (let x = -400; x < 1605; x += 26) {
    const y = 260 - .045 * x + 3 * Math.cos(x * .025);
    line(c, '#8c885b', 2, x, y, x - 1, y - 11);
    if (x % 3) line(c, '#a09060', 1.15, x, y - 6, x + 25, y - 7);
  }
}

function road(c, r) {
  strip(c, '#9a965c', x => verge(x, -1) - 26, x => verge(x, 1) + 28);
  strip(c, '#bea66a', x => verge(x, -1) - 13, x => verge(x, 1) + 13);
  strip(c, '#c7a06b', x => verge(x, -1) - 3.5, x => verge(x, 1) + 5);
  const dust = c.createLinearGradient(190, 600, 960, 167);
  dust.addColorStop(0, '#dcb27b');
  dust.addColorStop(.48, '#e0bb81');
  dust.addColorStop(1, '#e8c994');
  strip(c, dust, x => verge(x, -1), x => verge(x, 1));
  for (let k = 0; k < 2; k++) {
    const sign = k ? 1 : -1;
    const track = x => roadY(x) + sign * halfRoad(x) * .43 + 2 * Math.sin(x * .024 + k * 2);
    strip(c, 'rgba(170,124,76,.23)', x => track(x) - 1, x => track(x) + 1.8);
    strip(c, 'rgba(255,221,157,.37)', x => track(x) + 2, x => track(x) + 3.1);
  }
  for (let i = 0; i < 1850; i++) {
    const x = -408 + r() * 2015, pos = r() * 2 - 1, y = roadY(x) + pos * halfRoad(x);
    if (r() < Math.abs(pos) * .75 + .18) {
      const w = .6 + r() * r() * 4;
      line(c, r() > .38 ? 'rgba(162,112,68,.3)' : 'rgba(255,235,178,.54)',
        .6 + r() * .65, x, y, x + w, y - w * .14);
    }
  }
  for (let i = 0; i < 1650; i++) {
    const x = -408 + r() * 2015, side = r() < .5 ? -1 : 1;
    const y = verge(x, side) + side * (3 + r() * 21);
    const color = r() < .6 ? '#979052' : '#b0a369';
    line(c, color, .7 + r() * .7, x, y, x + 1.6, y - 1 - r() * 3.8);
    if (r() < .2) line(c, color, .7, x, y, x - 1, y - 2.5);
  }
}

function leafCluster(c, r, x, y, w, h, color) {
  const pts = [];
  const count = 32;
  for (let i = 0; i < count; i++) {
    const a = i * Math.PI * 2 / count;
    const radius = .92 + .13 * r();
    pts.push([x + Math.cos(a) * w * radius, y + Math.sin(a) * h * radius]);
  }
  c.beginPath();
  c.moveTo((pts[0][0]+pts[count-1][0])/2, (pts[0][1]+pts[count-1][1])/2);
  for (let i = 0; i < count; i++) {
    const p = pts[i], n = pts[(i+1) % count];
    c.quadraticCurveTo(p[0], p[1], (p[0]+n[0])/2, (p[1]+n[1])/2);
  }
  c.fillStyle = color;
  c.fill();
}

function charpai(c, x, y, s) {
  c.save(); c.translate(x,y); c.scale(s,s);
  polygon(c,'rgba(83,72,50,.23)',[[-19,9],[43,12],[73,-2],[17,-8]]);
  for (const [dx, dy] of [[-25,-2],[35,3],[59,-8],[0,-13]]) {
    polygon(c,'#6f4c37',[[dx-2,dy],[dx+2,dy],[dx+1,dy+11],[dx-1,dy+12]]);
    oval(c,'#93623b',dx,dy+5,2.7,1.8);
  }
  polygon(c,'#78513a',[[-27,-3],[-1,-17],[62,-10],[36,5]]);
  polygon(c,'#cba174',[[-23,-4],[0,-15],[57,-10],[35,2]]);
  for (let i=0; i<13; i++) {
    const t = i / 13;
    line(c,'#846448',1.05,-22+t*56,-4+t*5,2+t*55,-15+t*5);
  }
  for (let i=0; i<5; i++) {
    line(c,'#e4bd83',1,-23+i*4.5,-4-i*2,35+i*4.4,1-i*2);
  }
  ink(c,'#a97749',2.6,'M-27 -4 L-1 -17 L62 -11 M-27 -4 L36 3 L62 -11');
  c.restore();
}

function softShadow(c, x, y, rx, ry, opacity) {
  c.save();
  c.translate(x,y);
  c.scale(rx,ry);
  const shadow=c.createRadialGradient(0,0,.18,0,0,1);
  shadow.addColorStop(0,`rgba(48,61,47,${opacity})`);
  shadow.addColorStop(.72,`rgba(48,61,47,${opacity*.76})`);
  shadow.addColorStop(1,'rgba(48,61,47,0)');
  c.fillStyle=shadow;
  c.fillRect(-1,-1,2,2);
  c.restore();
}

function banyan(c, r) {
  softShadow(c,91,342,227,54,.16);
  for (let i=0;i<84;i++) {
    const x=-98+r()*298, y=337+r()*33-x*.11;
    oval(c,'rgba(87,83,52,.11)',x,y,2+r()*6,1+r()*2.3,-.17);
  }
  // A masonry chabutra with a woven cot, tea kettle and steel cups in its shade.
  shape(c,'rgba(68,72,49,.22)','M-69 336 Q-26 311 73 304 Q222 270 310 298 Q327 314 287 335 Q143 373 -34 366 Q-74 361 -69 336Z');
  polygon(c,'#9f7654',[[18,314],[57,290],[222,276],[299,291],[312,310],[266,331],[89,347],[18,331]]);
  polygon(c,'#ad8058',[[18,310],[89,327],[266,311],[312,290],[312,310],[267,333],[89,348],[18,331]]);
  for (let i=0; i<3; i++) {
    line(c,'#cba074',1,88,331+i*6,266,315+i*6);
    line(c,'#9b7151',1,267,315+i*6,310,296+i*6);
    for (let x=95+(i%2)*9; x<266;x+=18) line(c,'#9d7553',1,x,331+i*6-(x-90)*.094,x+1,335+i*6-(x-90)*.094);
  }
  polygon(c,'#cfb485',[[16,309],[58,284],[227,271],[305,286],[315,292],[266,314],[87,331]]);
  polygon(c,'#dcc396',[[16,309],[87,326],[266,310],[315,288],[315,293],[267,315],[88,331],[16,315]]);
  polygon(c,'#b59569',[[246,326],[281,311],[295,314],[261,331],[247,329]]);
  polygon(c,'#c9a979',[[249,331],[295,311],[302,315],[258,337],[246,334]]);
  polygon(c,'#d8b98a',[[245,336],[303,312],[307,315],[251,340],[239,338]]);
  shape(c,'rgba(67,75,54,.24)','M22 310 Q68 287 146 284 Q222 278 242 286 Q248 299 207 308 Q125 325 51 321Z');
  // Fused trunk, broad buttresses, and suspended aerial roots are specific to the banyan.
  const bark = '#71573f';
  shape(c,bark,'M68 312 Q110 301 120 281 Q129 255 124 223 Q119 198 92 180 Q74 169 42 158 L46 152 Q93 161 121 181 Q132 190 139 203 Q136 170 104 132 L112 128 Q139 151 148 174 Q149 148 158 120 L166 120 Q157 160 160 184 Q170 168 195 152 Q210 142 224 119 L231 122 Q221 149 201 166 Q178 184 174 202 Q205 184 222 184 Q253 180 279 158 L284 162 Q260 190 230 196 Q194 204 179 225 Q165 246 174 274 Q180 294 221 301 Q195 307 168 300 Q160 296 155 293 Q144 313 119 318 Q134 307 135 295 Q111 311 68 312Z');
  shape(c,'#95764e','M112 306 Q132 286 134 255 Q133 226 129 210 Q144 233 141 260 Q141 287 128 304Z M151 294 Q159 272 155 246 Q152 216 168 190 Q177 177 190 170 Q164 198 164 221 Q160 246 168 268 Q172 290 185 297 Q167 295 163 284 Q160 293 151 302Z');
  shape(c,'#4c4b39','M92 310 Q126 300 130 274 Q136 256 130 233 Q140 255 136 277 Q128 305 104 312Z M160 221 Q172 199 192 195 Q166 211 164 236Z');
  for (const [x,y,h] of [[42,140,108],[60,146,77],[77,152,76],[98,144,51],[195,143,86],[205,141,88],
    [226,142,133],[234,153,122],[250,145,83],[265,141,101],[281,141,75]]) {
    ink(c, '#706e49', 1.1 + r(), `M${x} ${y} q2 ${h*.34} -1 ${h*.57} t1 ${h*.43}`);
  }
  shape(c,'#817054','M218 287 Q231 277 229 254 L229 205 Q226 193 230 183 Q230 203 233 206 L235 254 Q233 282 247 285 Q234 285 231 280 Q227 286 218 287Z');
  for (const [x,y,w,h,fill] of [
    [42,147,113,48,'#455a44'],[124,126,113,65,'#4a6047'],[231,128,124,53,'#425c47'],
    [289,144,65,35,'#4d6349'],[18,123,88,48,'#5d704b'],[147,102,91,57,'#5b714c'],
    [237,103,78,43,'#71804e'],[93,101,94,48,'#67784d'],[292,118,57,31,'#65794d'],
    [48,106,55,27,'#788452'],[177,82,70,34,'#788650'],[238,90,50,28,'#869052']
  ]) {
    leafCluster(c,r,x,y,w,h,fill);
    for (let i=0;i<Math.floor(w*.52);i++) {
      const angle = r()*Math.PI*2, radius=Math.sqrt(r())*.93;
      const dx=x+Math.cos(angle)*radius*w, dy=y+Math.sin(angle)*radius*h;
      const length=2+r()*4;
      const leaf=r()>.46?'rgba(202,180,102,.36)':'rgba(41,70,51,.24)';
      line(c,leaf,1.2+r(),dx,dy,dx+length,dy-1.2-r()*1.4);
      if (r()<.45) line(c,leaf,1,dx+2,dy+2,dx+length+3,dy);
    }
  }
  // Individual leaf tips break the printed silhouette at the hanging ends.
  for (const [x,y,w] of [[-3,175,57],[77,165,53],[175,157,40],[249,167,61],[303,159,39]]) {
    for (let i=0;i<13;i++) {
      const a=r()*Math.PI, dx=x+Math.cos(a)*w, dy=y+Math.sin(a)*9;
      shape(c,'#52684b',`M${dx} ${dy} q4 -1 7 -4 q-1 5 -6 6Z`);
    }
  }
  for (let i=0;i<45;i++) {
    const x=179+(r()-.5)*119,y=68+r()*34;
    line(c,'rgba(222,194,113,.41)',1.6,x,y,x+2+r()*4,y-1.5);
  }
  charpai(c,239,297,.76);
  charpai(c,66,305,.55);
  oval(c,'#5d6656',67,297,5,3);
  shape(c,'#747a68','M62 296 Q60 291 64 289 L69 289 Q73 290 72 296Z');
  ink(c,'#555b50',1.2,'M63 290 Q66 280 70 289 M71 291 Q76 284 77 287 L73 293');
  c.fillStyle='#baa889'; c.fillRect(79,294,3,4); c.fillRect(84,293,3,4);
}

function jar(c,x,y,s,color) {
  c.save(); c.translate(x,y); c.scale(s,s);
  shape(c,color,'M-4 -19 Q-2 -15 -6 -12 Q-13 -6 -8 0 Q0 5 8 0 Q12 -6 6 -12 Q2 -15 4 -19Z');
  oval(c,'#845d49',0,-19,4.8,1.7);
  ink(c,'#dfa676',1.4,'M-6 -10 Q-10 -4 -6 -1');
  c.restore();
}

function workshop(c,r) {
  // Flat lime terrace over a warm brick plinth. The workshop's indigo shade is visible from the chaupal.
  softShadow(c,866,258,160,26,.2);
  // Stacked old brick along the yard and a trace of lime over the face joints.
  polygon(c,'#b18b6d',[[1038,202],[1123,184],[1123,202],[1038,222]]);
  polygon(c,'#d5b48a',[[1035,202],[1121,182],[1128,184],[1042,205]]);
  for (let i=0;i<3;i++) {
    line(c,'#c7a481',1,1041,207+i*4.3,1123,188+i*4.3);
    for (let x=1047+(i%2)*8;x<1121;x+=15) {
      const y=206+i*4.3-(x-1041)*.233;
      line(c,'#c7a481',.8,x,y,x,y+3);
    }
  }
  polygon(c,'rgba(78,73,47,.22)',[[720,257],[828,213],[1069,225],[1039,254],[937,286],[782,279]]);
  polygon(c,'#c19868',[[783,245],[1007,254],[1077,214],[1088,230],[1015,273],[780,262]]);
  polygon(c,'#d2b384',[[780,243],[997,255],[1070,215],[1086,222],[1009,267],[770,254]]);
  polygon(c,'#c59570',[[798,157],[1004,166],[1004,253],[797,241]]);
  polygon(c,'#b88a70',[[1004,166],[1070,132],[1070,218],[1004,255]]);
  polygon(c,'#dcbb8c',[[798,153],[1006,163],[1006,241],[798,231]]);
  polygon(c,'#caa47e',[[1006,162],[1070,129],[1070,202],[1006,239]]);
  for (let i=0;i<270;i++) {
    const x=800+r()*202, y=166+(x-800)*.048+r()*62;
    const color=r()>.52?'rgba(250,218,165,.46)':'rgba(146,106,78,.21)';
    line(c,color,.65+r()*.45,x,y,x+1+r()*3,y+.2);
  }
  for (let i=0;i<4;i++) {
    line(c,'#a77658',1,798,232+i*3,1005,242+i*3);
    for (let j=803+(i%2)*7;j<1005;j+=16) line(c,'#a9795c',1,j,232+i*3+(j-798)*.05,j,235+i*3+(j-798)*.05);
  }
  // A broken patch of plaster exposes the brick bond.
  for (const [x,y,w] of [[809,205,10],[822,205,11],[805,209,12],[819,209,11],[832,210,9],[810,214,12],
    [825,214,13],[811,218,8],[973,228,12],[988,229,12],[981,234,12],[969,233,9]]) {
    polygon(c,'#bd8c6c',[[x,y],[x+w,y+.6],[x+w-.4,y+3],[x,y+2.7]]);
  }
  polygon(c,'#805f49',[[793,156],[1007,169],[1077,131],[1077,136],[1007,174],[793,162]]);
  polygon(c,'#c39469',[[791,150],[1007,161],[1007,168],[790,156]]);
  polygon(c,'#ae8264',[[1007,161],[1077,125],[1077,132],[1007,169]]);
  polygon(c,'#e3bf8d',[[789,150],[856,114],[1077,125],[1007,162]]);
  polygon(c,'#bb9570',[[801,146],[858,119],[1062,128],[1003,157]]);
  polygon(c,'#f0cf99',[[790,143],[857,108],[1076,118],[1078,123],[857,114],[790,149]]);
  polygon(c,'#d3aa7b',[[790,143],[1006,154],[1006,160],[790,149]]);
  polygon(c,'#c09976',[[1006,154],[1078,117],[1078,124],[1006,161]]);
  // Cut shadows from the inside of the roof parapet onto the lime terrace.
  polygon(c,'#b6926e',[[803,145],[859,120],[1059,129],[1042,134],[864,125],[817,147]]);
  for (const [x,y] of [[1001,144],[1016,138]]) {
    oval(c,'#ad8f6b',x-4,y+1,8,1.4,-.16);
    polygon(c,'#a97859',[[x-3,y-6],[x+4,y-6],[x+2.5,y],[x-2,y]]);
    sugarLeaf(c,x,y-6,8,-6,1.5,'#7c845c');
    sugarLeaf(c,x,y-6,10,5,1.5,'#92935b');
    sugarLeaf(c,x,y-6,8,2,1.2,'#637557');
  }
  // Two narrow side windows and a deeply recessed doorway.
  for (const [x,y] of [[1026,171],[1049,159]]) {
    polygon(c,'#dcb88c',[[x-2,y],[x+11,y-7],[x+11,y+21],[x-2,y+28]]);
    polygon(c,'#706d58',[[x,y+1],[x+9,y-4],[x+9,y+19],[x,y+24]]);
    for (let j=4;j<22;j+=4) line(c,'#ad9977',1,x,y+j,x+9,y+j-5);
  }
  polygon(c,'#bf9971',[[872,178],[922,181],[922,245],[871,242]]);
  polygon(c,'#655e4e',[[877,181],[918,183],[918,245],[877,243]]);
  polygon(c,'#4e554b',[[881,184],[916,186],[916,244],[881,242]]);
  polygon(c,'#8e8466',[[878,185],[886,189],[886,241],[878,243]]);
  for (let j=0;j<3;j++) line(c,'#707258',1,879+j*2.5,187+j,879+j*2.5,240);
  polygon(c,'#a98a68',[[867,242],[922,245],[932,250],[864,246]]);
  polygon(c,'#dec296',[[864,246],[932,250],[930,253],[861,250]]);
  polygon(c,'#b99371',[[861,250],[930,253],[926,256],[859,254]]);
  polygon(c,'#8f7b64',[[949,191],[978,193],[978,216],[948,214]]);
  polygon(c,'#5f624f',[[951,194],[976,195],[976,212],[951,211]]);
  line(c,'#d9ba88',2,947,215,980,217);
  for (const [x,y] of [[956,208],[965,209],[973,210]]) jar(c,x,y,.25,'#ba8963');
  // Lit brackets and the folded canvas with mismatched stitched stripes.
  polygon(c,'rgba(94,80,72,.22)',[[834,189],[970,195],[965,213],[833,208]]);
  for (const [x,y] of [[832,175],[973,182]]) line(c,'#73563d',3.2,x,y,x-11,y+26);
  polygon(c,'#354958',[[832,174],[974,181],[964,202],[821,194]]);
  const stripeColors=['#3d526b','#4c6681','#344e69','#526b85','#405873','#536b81'];
  for (let i=0;i<10;i++) {
    const x=832+14.2*i, y=174+.7*i;
    polygon(c,stripeColors[i%6],[[x,y],[x+14.3,y+.7],[x+4.3,y+21.6],[x-10.2,y+21]]);
    line(c,'#72848a',.7,x+3,y+.3,x-7.2,y+20.8);
    line(c,'#8a9898',.65,x+4.5,y+.3,x-5.7,y+20.8);
    shape(c,i%2?'#435a6c':'#3b5264',`M${x-10.1} ${y+20} l14.3 .75 l-.4 3 q-2 4.5 -7 4 q-5 -.2 -7 -3.8Z`);
  }
  for (let i=0;i<10;i++) {
    const x=825+14.2*i, y=196.3+.7*i;
    polygon(c,'#b0b5a5',[[x,y],[x+1.6,y-1.1],[x+3.4,y+.1],[x+1.7,y+1.3]]);
  }
  line(c,'#cbb586',1.15,832,174,975,181);
  line(c,'#819394',1.1,821,194,964,201.8);
  for (const [x,y] of [[822,196],[962,203]]) {
    line(c,'#695a43',2.7,x,y,x-1,y+56);
    line(c,'#cfad7d',.9,x+.9,y,x,y+53);
  }
  // Bench with a vice, tool pegs and a wheel waiting for its new rim.
  for (const [x,y] of [[840,238],[865,240],[878,235]]) line(c,'#695641',2.6,x,y,x-1,y+13);
  polygon(c,'#9a7854',[[833,237],[850,232],[881,234],[868,241]]);
  polygon(c,'#705b47',[[833,237],[868,241],[868,244],[833,240]]);
  line(c,'#665c49',1.8,844,236,854,232);
  polygon(c,'#707065',[[852,230],[857,228],[859,232],[854,234]]);
  line(c,'#826a4f',2.7,848,208,867,209);
  for (const [x,l] of [[850,7],[855,10],[862,5]]) {
    line(c,'#675f4c',1.45,x,209,x-1,209+l);
    line(c,'#876746',2.3,x-1,209+l,x-1.6,212+l);
  }
  for (const [x,y,h] of [[984,248,27],[989,246,34]]) {
    polygon(c,'#927453',[[x-4,y],[x,y-h],[x+4,y-h],[x+.3,y+1]]);
    line(c,'#b39468',.8,x-2,y-2,x+1,y-h+2);
  }
  const wx=974,wy=240;
  c.beginPath(); c.ellipse(wx,wy,11.5,14.5,.12,0,Math.PI*2);
  c.lineWidth=2.4; c.strokeStyle='#7a6247'; c.stroke();
  for (let i=0;i<10;i++) {
    const a=i/10*Math.PI*2;
    line(c,'#876d4d',1.2,wx,wy,wx+Math.cos(a)*11,wy+Math.sin(a)*14);
  }
  oval(c,'#725a43',wx,wy,2.2,2.9);
  jar(c,803,247,.88,'#af7855'); jar(c,811,250,.56,'#bc8960');
}

function wheat(c,r,x,y,s) {
  const lean = (r()-.34)*s*.43, topX=x+lean, topY=y-s;
  const seed = r()<.5 ? '#d6b664' : '#c8ac60';
  line(c,'#9a9551',Math.max(.65,s*.052),x,y,topX,topY);
  line(c,'#ac9f57',Math.max(.65,s*.052),x,y-1,x-s*.22,y-s*.48);
  line(c,'#c2aa5c',Math.max(.65,s*.05),x+lean*.27,y-s*.27,x+s*.3,y-s*.63);
  for (let i=0;i<3;i++) {
    const yy=topY+i*s*.09, xx=topX-lean*i*.075;
    line(c,seed,Math.max(.8,s*.084),xx,yy+s*.065,xx-(s*.10),yy-s*.045);
    line(c,seed,Math.max(.8,s*.084),xx,yy+s*.035,xx+s*.085,yy-s*.10);
  }
  line(c,'#ddc17a',.7,topX,topY,topX+.9,topY-s*.18);
}

function foreground(c,r) {
  const edge = x => verge(x,1)+22+6*Math.sin(x*.021);
  strip(c,'#9c9b5c',edge,() => 860);
  const wheatBound = x => edge(x) + 6;
  strip(c,'#b2a15b',wheatBound,() => 860,-410,680);
  for (let i=0;i<16;i++) {
    const left=-530+52*i;
    shape(c,i%3?'#c0a85f':'#aa9958',`M${left} 858 Q${left+64} 615 ${left+132} 451 L${left+139} 451 Q${left+80} 615 ${left+25} 858Z`);
  }
  // The near plots follow the curved road bank; clip the long furrows to that plot.
  // All foreground strokes stay below its edge, clear of hooves and wagon wheels.
  for (let row=0;row<23;row++) {
    for (let x=-406;x<692;x+=5+r()*9) {
      const y=wheatBound(x)+row*14+r()*9;
      wheat(c,r,x+r()*4,y,6+row*.43+r()*5);
    }
  }
  const bank = y => 650 - (y-407)*.47 + 4*Math.sin(y*.038);
  polygon(c,'#a39b60',[[686,388],[741,390],[549,860],[451,860]]);
  const furrow = [];
  for (let y=413;y<870;y+=8) furrow.push([bank(y),y]);
  polygon(c,'#8d8f54',[...furrow,[1610,860],[1610,350],[1050,390],[786,413]]);
  for (let row=0;row<22;row++) {
    const offset=row*17;
    const left=bank(414+offset);
    for (let x=left+r()*6;x<1610;x+=9+r()*15) {
      const y=edge(x)+3+offset+r()*9;
      if (x<bank(y)) continue;
      cane(c,r,x,y,11+row*.84+r()*12);
    }
  }
  // Mature cane on the near bank has jointed stems and alternating ribbon leaves.
  for (const [x,y,s] of [[850,533,.54],[884,535,.48],[1001,497,.47],[1078,555,.74],
    [1117,564,.58],[1195,472,.48],[1297,521,.69],[760,615,.62],[968,636,.72]]) {
    for (let j=0;j<5;j++) {
      const xx=x+(j-2)*s*4.6, yy=y+r()*5;
      const h=(40+27*r())*s, lean=(j-2)*s*2.2;
      line(c,'#667047',3*s,xx,yy,xx+lean,yy-h);
      for (let k=1;k<=4;k++) {
        const t=k/4, sx=xx+lean*t, sy=yy-h*t;
        line(c,'#c1ad67',1.6*s,sx-s,sy,sx+s,sy+.2);
        sugarLeaf(c,sx,sy,15*s+(h*.27),((j+k)%2?1:-1)*(17+15*r())*s,
          (2.2+2*r())*s,k%2?'#687747':'#858b47');
      }
    }
  }
}

export function drawLandscape(c) {
  const r=printRandom(69173);
  c.save();
  c.lineCap='round';
  c.lineJoin='round';
  distance(c,r);
  granaryFields(c,r);
  // Clip farmland at the lane. Its facing bank is drawn later over the cut edge.
  c.save();
  const floor=[[-410,860],[1610,860]];
  for (let x=1610;x>=-410;x-=8) floor.push([x,verge(x,1)+10]);
  c.beginPath(); c.moveTo(...floor[0]);
  for (const p of floor.slice(1)) c.lineTo(...p);
  c.closePath(); c.clip();
  foreground(c,r);
  c.restore();
  road(c,r);
  workshop(c,r);
  banyan(c,r);
  c.restore();
}
