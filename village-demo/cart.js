// Coordinates are relative to the team, with the road just below the hooves.
const ink = '#493c2c';
const wood = '#895333';
const ochre = '#ce9256';
const bridle = '#a84131';
const paths = new Map();

function shape(ctx, description, fill, stroke, weight = 1.25) {
  let path = paths.get(description);
  if (!path) {
    path = new Path2D(description);
    paths.set(description, path);
  }
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill(path);
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = weight;
    ctx.stroke(path);
  }
}

function line(ctx, points, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.stroke();
}

function oval(ctx, x, y, rx, ry, color, angle = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  ctx.fill();
}

function leg(ctx, x, y, step, hind, shade) {
  const kneeX = x + (hind ? 3 : -1.5) + 3 * Math.sin(step);
  const footX = x + (hind ? -3 : 1) + 6.5 * Math.sin(step);
  const footY = -1 - 3.8 * Math.max(0, Math.cos(step));
  const kneeY = y + (footY - y) * 0.51;
  const joints = [x, y, kneeX, kneeY, footX, footY - 2];
  line(ctx, joints, ink, 4.5);
  line(ctx, joints, shade, 3.05);
  line(ctx, [footX, footY - 2, footX + 0.2, footY, footX + 2.2, footY + 0.1], '#514738', 2.75);
}

function ox(ctx, x, y, phase, near) {
  const coat = near ? '#f3e3b8' : '#d3c39b';
  const sun = near ? '#fff2cb' : '#eddbb2';
  const shade = near ? '#cfb891' : '#ad9c7a';
  ctx.save();
  ctx.translate(x, y);
  leg(ctx, -24, -28, phase + Math.PI, true, shade);
  leg(ctx, 13, -28, phase, false, shade);

  // Tail and brush, followed by the two legs on the lit flank.
  shape(ctx, 'M-28 -41 Q-33 -40 -34 -30 T-39 -14', null, ink, 1.6);
  shape(ctx, 'M-38 -17 Q-41 -16 -42 -10 Q-39 -10 -37 -14 Z', '#5c503b');
  leg(ctx, -29, -27, phase, true, coat);
  leg(ctx, 19, -27, phase + Math.PI, false, coat);

  // Rounded rump, high withers, folded dewlap and narrow muzzle.
  shape(ctx, 'M-32 -35 C-33 -43 -28 -47 -19 -46 Q-9 -44 -4 -46 C1 -47 2 -55 7 -57 Q13 -59 18 -51 L24 -47 Q30 -47 32 -52 Q34 -57 39 -56 Q45 -56 46 -51 L49 -43 Q54 -40 52 -36 Q50 -33 44 -35 L38 -38 Q31 -37 29 -31 Q25 -23 19 -21 Q17 -25 13 -26 Q-1 -22 -13 -26 L-23 -25 Q-30 -24 -32 -35 Z', coat, ink, 1.55);
  shape(ctx, 'M-32 -35 Q-29 -28 -22 -28 Q-17 -29 -13 -28 Q1 -24 14 -30 Q19 -29 21 -34 Q24 -39 30 -40 Q29 -33 25 -27 L20 -22 Q17 -26 13 -26 Q-2 -22 -13 -26 L-23 -25 Q-30 -25 -32 -35Z', shade);
  shape(ctx, 'M-28 -42 Q-23 -46 -15 -44 Q-5 -42 0 -48 Q4 -51 6 -55 Q11 -56 13 -53 Q7 -54 4 -48 Q0 -40 -11 -40 Q-22 -43 -28 -40Z', sun);
  shape(ctx, 'M17 -50 Q21 -42 28 -45 M19 -46 Q22 -40 26 -41 M24 -34 Q22 -30 20 -29 M-28 -39 Q-24 -42 -20 -41', null, shade, 1.1);
  shape(ctx, 'M10 -48 Q14 -46 13 -40 Q12 -36 8 -33 M-24 -38 Q-19 -34 -22 -30 M25 -39 Q24 -35 22 -33', null, shade, 0.95);
  shape(ctx, 'M-22 -30 l4 -1 M-18 -28 l3 -1 M-10 -42 l4 .5 M5 -52 l2 -2', null, '#a99776', 0.72);

  // The far horn rises above the forehead. The near horn sweeps back.
  shape(ctx, 'M39 -54 C41 -60 46 -63 45 -70 Q51 -63 43 -53Z', '#ddc6a0', ink, 1.05);
  shape(ctx, 'M44.8 -70 Q48 -67.5 47.1 -64.3 L45.3 -65Z', '#4b4438');
  shape(ctx, 'M36 -54 C31 -58 25 -64 27 -72 C26 -67 31 -62 38 -59 L39 -55Z', sun, ink, 1.15);
  shape(ctx, 'M27 -72 Q25.4 -67 28.5 -63.5 L29.6 -64.3 Q27.3 -68 27 -72Z', '#4b4438');
  shape(ctx, 'M35 -50 Q27 -54 22 -50 Q27 -43 35 -47Z', coat, ink);
  shape(ctx, 'M32 -49 Q27 -51 25 -50 Q28 -47 32 -48Z', near ? '#cc937c' : '#b38a70');
  shape(ctx, 'M39 -53 Q41 -55 44 -53', null, sun, 1.8);
  oval(ctx, 41.8, -49.8, 1.45, 1.13, '#312e27', -0.17);
  oval(ctx, 42.1, -50.15, 0.34, 0.34, '#fff7da');
  shape(ctx, 'M48 -41 Q52 -40 52 -37 L50 -35 Q46 -35 45 -37Z', '#756759');
  oval(ctx, 50.5, -38.3, 0.93, 0.6, ink);
  shape(ctx, 'M46 -36.1 Q48 -35.2 50 -35.7', null, ink, 0.8);
  shape(ctx, 'M36 -54 Q34 -47 37 -40 L47 -37 M45.6 -42 Q45 -39 48 -35.5', null, bridle, 1.65);
  // A small brass ghunghroo hangs from the neck strap.
  shape(ctx, 'M25 -47 Q28 -40 24 -32', null, bridle, 2.8);
  oval(ctx, 24.6, -31.4, 1.6, 1.85, '#e7aa49');
  oval(ctx, 24.8, -30.4, 0.7, 0.43, ink);
  ctx.restore();
}

function wheel(ctx, x, y, angle, near) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(0.86, 1);
  const radius = near ? 15.5 : 14.7;
  // Narrow iron tyre on a timber rim; the road shows between the spokes.
  ctx.beginPath();
  ctx.arc(0, 0, radius - 1.4, 0, Math.PI * 2);
  ctx.strokeStyle = near ? '#413d31' : '#4e4a36';
  ctx.lineWidth = 3.7;
  ctx.stroke();
  ctx.strokeStyle = near ? '#b77a45' : '#84623f';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5 + angle;
    const tip = [Math.cos(a) * (radius - 2.6), Math.sin(a) * (radius - 2.6)];
    line(ctx, [0, 0, ...tip], near ? '#efb46f' : '#be9964', 1.85);
  }
  oval(ctx, 0, 0, 3.8, 3.8, '#805235');
  oval(ctx, -0.65, -0.6, 2.1, 2.1, '#e5b57b');
  oval(ctx, -0.8, -0.4, 0.85, 0.85, ink);
  ctx.restore();
}

function wagon(ctx, phase) {
  wheel(ctx, -57, -24, phase * 0.37, false);
  // Lime-washed timber bed, raised plank ends and a tied indigo blanket.
  shape(ctx, 'M-110 -35 L-91 -48 L-34 -44 L-49 -30Z', '#cd975b', ink, 1.45);
  for (let i = 0; i < 6; i++) {
    const x = -101 + i * 9;
    line(ctx, [x, -35 + i * 0.7, x + 15, -46.2 + i * 0.53], '#9a663e', 0.95);
  }
  shape(ctx, 'M-109 -35 L-49 -30 L-49 -26 L-108 -30Z', ochre, ink);
  shape(ctx, 'M-49 -30 L-34 -44 L-34 -40 L-49 -26Z', wood, ink);
  line(ctx, [-77, -15, -57, -24], ink, 5.2);
  line(ctx, [-81, -17, -54, -31], wood, 3.5);
  // Far rail and cargo: a rolled mat and a woven cotton cover.
  line(ctx, [-92, -47, -93, -60, -35, -55, -34, -43], wood, 2.8);
  line(ctx, [-91, -54, -36, -49], ochre, 2.2);
  shape(ctx, 'M-99 -40 L-85 -52 L-67 -50 L-79 -37Z', '#c09a63', ink, 1.1);
  shape(ctx, 'M-95 -40 L-81 -51 M-90 -39 L-76 -50 M-85 -38 L-71 -50', null, '#755e41', 1.2);
  shape(ctx, 'M-93 -38 L-80 -47 L-67 -46 L-77 -36 L-77 -29 L-93 -31Z', '#3c6672', '#3d4a45', 1);
  shape(ctx, 'M-90 -37 L-90 -32 M-86 -37 L-86 -31 M-81 -36 L-81 -30', null, '#c2b58b', 1);
  // Seated carter faces the team, holding slack reins.
  shape(ctx, 'M-61 -44 Q-56 -47 -51 -43 L-46 -37 L-48 -30 L-52 -31 L-52 -36 L-63 -38Z', '#d5c098', ink, 1.2);
  shape(ctx, 'M-51 -32 Q-48 -33 -45 -31 L-44 -29 L-51 -29Z', ink);
  shape(ctx, 'M-62 -47 Q-62 -54 -59 -58 Q-55 -60 -52 -55 L-50 -45 Q-55 -42 -63 -43Z', '#426771', ink, 1.2);
  shape(ctx, 'M-55 -54 L-51 -50 L-47 -49 L-41 -50', null, ink, 3.6);
  shape(ctx, 'M-55 -54 L-51 -50 L-47 -49 L-41 -50', null, '#b47b54', 2.45);
  shape(ctx, 'M-59 -62 Q-57 -68 -52 -65 Q-49 -63 -50 -61 L-48 -59 L-50 -58 L-50 -56 Q-52 -54 -55 -55 L-56 -53 L-59 -55Z', '#b78359', ink, 1.1);
  shape(ctx, 'M-59 -61 Q-64 -63 -61 -66 Q-59 -69 -54 -68 Q-50 -69 -49 -65 L-50 -63 Q-55 -65 -59 -61Z', '#b95838', ink, 1);
  shape(ctx, 'M-61 -65 Q-55 -68 -50 -65', null, '#ebaa63', 1);
  // Near rail and exposed end grain.
  line(ctx, [-108, -32, -110, -47, -96, -60, -95, -47], wood, 3.2);
  line(ctx, [-109, -42, -96, -53], ochre, 2.5);
  line(ctx, [-106, -34, -107, -42, -51, -37, -50, -28], wood, 2.7);
  line(ctx, [-106, -42.3, -52, -37.4], '#edb678', 1.15);
  line(ctx, [-76, -41, -75, -32], wood, 2.5);
  wheel(ctx, -78, -14, phase * 0.37, true);
}

export function drawCart(ctx, x, y, phase, moving) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  // Layered contact shadows pool below the load, hooves and axle.
  oval(ctx, -26, -6, 103, 9, 'rgba(90,62,34,.12)', -0.035);
  oval(ctx, -70, -8, 43, 6, 'rgba(80,62,38,.15)', -0.08);
  oval(ctx, 13, -3, 41, 5, 'rgba(80,62,38,.13)');
  oval(ctx, 44, -22, 38, 4, 'rgba(80,62,38,.13)');

  const stride = moving ? phase : 0.88;
  ox(ctx, 43, -21, stride + 1.65, false);
  wagon(ctx, phase);
  line(ctx, [-47, -31, -9, -37, 58, -58], ink, 4.8);
  line(ctx, [-47, -31.6, -9, -37.6, 58, -58.6], ochre, 2.8);
  shape(ctx, 'M-42 -50 Q-8 -45 25 -54 Q49 -58 76 -64', null, '#6d4733', 0.93);
  ox(ctx, 18, 0, stride, true);
  // A tapered wooden yoke spans both necks and crosses the centre pole.
  shape(ctx, 'M35 -48 L62 -70 Q65 -72 68 -69 L65 -67 L39 -44 Q36 -44 35 -48Z', ochre, ink, 1.15);
  line(ctx, [37, -48, 64, -69], '#f1c885', 1.0);
  for (const [a, b] of [[40, -49], [52, -58], [62, -66]]) {
    line(ctx, [a - 0.8, b - 1, a + 1.1, b + 1.7], '#784831', 1.45);
  }
  ctx.restore();
}
