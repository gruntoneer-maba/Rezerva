/* Rezerva step pictures for the skill cards. Original line drawings, no words inside (except the N on a
   compass dial), so they work in every language. Colours come from the app's theme through CSS classes:
   k ink line, t thin ink, m muted, a accent line, af accent fill, kf ink fill, sf soft fill + ink line,
   bf background fill, wd wood, w water line, wf water fill, p/pa thick person limbs, d dashed.
   Each frame names the step(s) it shows: s is the position of the item in the card's list (1 = first). */
(function () {
  function at(o) { var s = ''; for (var k in o) s += ' ' + k + '="' + o[k] + '"'; return s; }
  function line(x1, y1, x2, y2, c) { return '<line' + at({ x1: x1, y1: y1, x2: x2, y2: y2, 'class': c || 'k' }) + '/>'; }
  function path(d, c) { return '<path' + at({ d: d, 'class': c || 'k' }) + '/>'; }
  function circ(x, y, r, c) { return '<circle' + at({ cx: x, cy: y, r: r, 'class': c || 'k' }) + '/>'; }
  function rect(x, y, w, h, rx, c) { return '<rect' + at({ x: x, y: y, width: w, height: h, rx: rx || 0, 'class': c || 'k' }) + '/>'; }
  function ell(x, y, rx, ry, c) { return '<ellipse' + at({ cx: x, cy: y, rx: rx, ry: ry, 'class': c || 'k' }) + '/>'; }
  function r1(n) { return Math.round(n * 10) / 10; }
  function head(px, py, x, y, c) {
    var t = Math.atan2(y - py, x - px), L = 11;
    return path('M' + r1(x - L * Math.cos(t - 0.45)) + ' ' + r1(y - L * Math.sin(t - 0.45)) + 'L' + x + ' ' + y + 'L' + r1(x - L * Math.cos(t + 0.45)) + ' ' + r1(y - L * Math.sin(t + 0.45)), c || 'a');
  }
  function arrow(x1, y1, x2, y2, c) { return line(x1, y1, x2, y2, c || 'a') + head(x1, y1, x2, y2, c); }
  function arrow2(x1, y1, x2, y2, c) { return arrow(x1, y1, x2, y2, c) + head(x2, y2, x1, y1, c); }
  /* Arc arrow around (cx, cy): angles in degrees, 0 = east, increasing = clockwise on screen. */
  function arc(cx, cy, r, a0, a1, c) {
    var R = Math.PI / 180, x0 = cx + r * Math.cos(a0 * R), y0 = cy + r * Math.sin(a0 * R), x1 = cx + r * Math.cos(a1 * R), y1 = cy + r * Math.sin(a1 * R);
    var big = Math.abs(a1 - a0) > 180 ? 1 : 0, sw = a1 > a0 ? 1 : 0, dir = a1 > a0 ? 1 : -1;
    var px = x1 + dir * 6 * Math.sin(a1 * R), py = y1 - dir * 6 * Math.cos(a1 * R);
    return path('M' + r1(x0) + ' ' + r1(y0) + 'A' + r + ' ' + r + ' 0 ' + big + ' ' + sw + ' ' + r1(x1) + ' ' + r1(y1), c || 'a') + head(r1(px), r1(py), r1(x1), r1(y1), c);
  }
  function flame(x, y, s) {
    return path('M' + x + ' ' + y + 'C' + (x - 13 * s) + ' ' + y + ' ' + (x - 13 * s) + ' ' + (y - 14 * s) + ' ' + x + ' ' + (y - 34 * s) + 'C' + (x + 13 * s) + ' ' + (y - 14 * s) + ' ' + (x + 13 * s) + ' ' + y + ' ' + x + ' ' + y + 'Z', 'af') +
      path('M' + x + ' ' + (y - 2 * s) + 'C' + (x - 6 * s) + ' ' + (y - 2 * s) + ' ' + (x - 6 * s) + ' ' + (y - 9 * s) + ' ' + x + ' ' + (y - 17 * s) + 'C' + (x + 6 * s) + ' ' + (y - 9 * s) + ' ' + (x + 6 * s) + ' ' + (y - 2 * s) + ' ' + x + ' ' + (y - 2 * s) + 'Z', 'f2');
  }
  function drop(x, y, s, c) {
    return path('M' + x + ' ' + (y - 8 * s) + 'C' + (x + 6 * s) + ' ' + (y - s) + ' ' + (x + 6 * s) + ' ' + (y + 6 * s) + ' ' + x + ' ' + (y + 6 * s) + 'C' + (x - 6 * s) + ' ' + (y + 6 * s) + ' ' + (x - 6 * s) + ' ' + (y - s) + ' ' + x + ' ' + (y - 8 * s) + 'Z', c || 'wf');
  }
  function smoke(x, y) { return path('M' + x + ' ' + y + 'c-6-8 6-12 0-20s6-12 0-20', 'm'); }
  function ground(y) { return line(16, y, 304, y, 'm'); }
  function tinder(x, y, s) { s = s || 1; return ell(x, y, 20 * s, 11 * s, 'tn') + path('M' + (x - 14 * s) + ' ' + y + 'q6-9 12-2t12-3t8 4M' + (x - 10 * s) + ' ' + (y + 4 * s) + 'q8-5 14 0t10-1', 't'); }
  function pot(x, y, w, h) {   // pot centred on x, top at y
    return rect(x - w / 2, y, w, h, 8, 'sf') + line(x - w / 2 - 8, y, x + w / 2 + 8, y) + path('M' + (x - 10) + ' ' + y + 'q10-12 20 0', 'k') + line(x - w / 2 - 10, y + 14, x - w / 2, y + 14) + line(x + w / 2, y + 14, x + w / 2 + 10, y + 14);
  }
  function bucket(x, y, w, h) { return path('M' + (x - w / 2) + ' ' + y + 'L' + (x + w / 2) + ' ' + y + 'L' + (x + w / 2 - 6) + ' ' + (y + h) + 'L' + (x - w / 2 + 6) + ' ' + (y + h) + 'Z', 'sf'); }
  function lid(x, y, w) { return rect(x - w / 2 - 4, y - 8, w + 8, 8, 3, 'sf') + rect(x - 8, y - 14, 16, 6, 2, 'sf'); }
  function clock(x, y, r, a) {   // a = minutes shown as a filled wedge (0-60)
    var R = Math.PI / 180, e = -90 + a * 6, ex = x + r * Math.cos(e * R), ey = y + r * Math.sin(e * R);
    return circ(x, y, r, 'sf') + (a >= 60 ? circ(x, y, r - 4, 'af') : path('M' + x + ' ' + y + 'L' + x + ' ' + (y - r + 4) + 'A' + (r - 4) + ' ' + (r - 4) + ' 0 ' + (a > 30 ? 1 : 0) + ' 1 ' + r1(x + (r - 4) * Math.cos(e * R)) + ' ' + r1(y + (r - 4) * Math.sin(e * R)) + 'Z', 'af')) +
      line(x, y - r, x, y - r + 5, 't') + line(x + r, y, x + r - 5, y, 't') + line(x, y + r, x, y + r - 5, 't') + line(x - r, y, x - r + 5, y, 't') + circ(x, y, 2.5, 'kf');
  }
  function torch(x, y) { return rect(x, y - 9, 34, 18, 4, 'sf') + path('M' + (x + 34) + ' ' + (y - 9) + 'l12-6v30l-12-6Z', 'sf') + rect(x + 10, y - 4, 8, 8, 2, 'kf'); }
  function svg(b) { return '<svg viewBox="0 0 320 200" class="fg" aria-hidden="true" focusable="false">' + b + '</svg>'; }
  function stick(x, y) { return circ(x, y, 6, 'wd'); }

  var F = {};

  /* ---- fire ---- */
  F['fire-build'] = [
    { s: [1, 2], v: svg(ground(176) + path('M60 186q10-5 20 0t20 0M210 186q10-5 20 0t20 0', 'w') +
      [104, 117, 130, 143, 156, 169, 182, 195, 208].map(function (x) { return stick(x, 167); }).join('') + tinder(156, 146, 1.2)) },
    { s: [3, 4], v: svg(ground(176) + tinder(160, 160, 1) +
      [[118, 175, 158, 66], [182, 176, 161, 64], [200, 175, 162, 66], [210, 172, 163, 70], [170, 176, 160, 63]].map(function (q) { return line(q[0], q[1], q[2], q[3], 'stk'); }).join('') +
      flame(146, 166, 0.6) + path('M30 118q12-8 24 0t24 0', 'm') + head(66, 118, 78, 118, 'm') + path('M24 140q12-8 24 0t24 0', 'm') + head(60, 140, 72, 140, 'm') + path('M34 162q12-8 24 0t24 0', 'm') + head(70, 162, 82, 162, 'm')) },
    { s: [6], v: svg(ground(178) + flame(160, 150, 2.4) +
      stick(110, 166) + stick(210, 166) + rect(96, 140, 128, 14, 7, 'wd') + stick(116, 128) + stick(204, 128) + rect(102, 104, 116, 14, 7, 'wd') + stick(122, 92) + stick(198, 92)) }
  ];
  F['fire-ferro'] = [
    { s: [1, 2, 3], v: svg(ground(176) + path('M70 176q8-26 46-28q38 2 46 28', 'tn') + tinder(116, 162, 1) +
      line(120, 158, 228, 74, 'rod') + line(228, 74, 254, 54, 'hdl') + line(134, 112, 166, 154, 'hdl') +
      arrow(194, 132, 236, 99)) },
    { s: [4], v: svg(ground(176) + path('M70 176q8-26 46-28q38 2 46 28', 'tn') + tinder(116, 162, 1) +
      line(150, 132, 228, 74, 'rod') + line(228, 74, 254, 54, 'hdl') + line(134, 112, 166, 154, 'hdl') +
      [[146, 140, 130, 152], [142, 136, 120, 140], [150, 142, 142, 158], [138, 132, 112, 132], [146, 146, 128, 160], [140, 140, 116, 150]].map(function (q) { return line(q[0], q[1], q[2], q[3], 'spk'); }).join('') +
      smoke(104, 146) + smoke(118, 142)) }
  ];
  F['fire-friction'] = [
    { s: [1, 2], v: svg(rect(36, 150, 150, 20, 4, 'wd') + rect(206, 40, 14, 130, 6, 'wd') + path('M246 42Q300 105 246 168', 'stk') + line(246, 42, 246, 168, 't') + rect(50, 70, 64, 30, 14, 'stone')) },
    { s: [3], v: svg(rect(50, 50, 220, 96, 6, 'wd') + circ(220, 112, 15, 'hole') + path('M206 146L220 112L234 146Z', 'bf') + line(206, 146, 220, 114, 't') + line(234, 146, 220, 114, 't') +
      line(50, 146, 270, 146)) },
    { s: [4, 5], v: svg(ground(184) + rect(40, 162, 210, 14, 4, 'wd') + rect(136, 64, 12, 98, 5, 'wd') + rect(116, 46, 52, 20, 9, 'stone') +
      path('M40 124Q160 66 290 124', 'stk') + line(40, 124, 136, 120, 't') + line(148, 120, 290, 124, 't') + ell(142, 120, 10, 4, 't') +
      arrow2(78, 146, 232, 146) + arrow(142, 10, 142, 38) + path('M154 176l14 8h20l-10-8Z', 'tn') + circ(168, 178, 4, 'af') + smoke(166, 166) + smoke(176, 166)) }
  ];

  /* ---- first aid ---- */
  var torso = path('M84 46Q160 28 236 46L252 92L242 200M84 46L68 92L78 200', 'k') + circ(160, 6, 26, 'sf') + circ(128, 102, 3, 'kf') + circ(192, 102, 3, 'kf');
  F['aid-cpr'] = [
    { s: [2], v: svg(torso + circ(160, 112, 30, 'a') + line(150, 200, 152, 130, 'p') + line(170, 200, 168, 130, 'p') + ell(160, 114, 24, 15, 'skin') + ell(160, 108, 22, 13, 'skin') +
      line(146, 104, 174, 104, 't') + line(144, 110, 176, 110, 't')) },
    { s: [3], v: svg(ground(176) + path('M30 176Q46 118 160 112Q274 118 290 176', 'sf') + path('M110 134Q160 128 210 134', 'd') +
      line(160, 20, 160, 100, 'p') + rect(140, 98, 40, 14, 6, 'skin') + arrow(206, 52, 206, 104) +
      line(222, 112, 236, 112, 't') + line(222, 134, 236, 134, 't') + line(229, 112, 229, 134, 't') +
      [244, 256, 268, 280, 292].map(function (x) { return line(x, 30, x, 46, 'ab'); }).join('')) },
    { s: [4], v: svg(rect(30, 56, 104, 96, 14, 'sf') + path('M82 120c-26-16-26-38-10-40c6 0 10 4 10 8c0-4 4-8 10-8c16 2 16 24-10 40Z', 'af') + path('M86 88l-8 14h8l-6 14', 'bolt') +
      path('M142 82q8 10 0 20M150 76q14 16 0 32', 'm') +
      path('M196 46Q250 34 304 46L312 96L306 200M196 46L184 96L190 200', 'k') + rect(204, 72, 26, 34, 5, 'pad') + rect(270, 120, 26, 34, 5, 'pad') +
      path('M134 100C170 104 186 88 212 86', 't') + path('M134 120C190 150 240 150 278 140', 't')) }
  ];
  /* Lying on the back, head on the left; the rescuer kneels below the picture. */
  var head0 = circ(52, 100, 17, 'kf');
  F['aid-recovery'] = [
    { s: [1], v: svg(head0 + line(76, 100, 190, 100, 'pt') + line(96, 92, 168, 80, 'p') + line(96, 108, 96, 152, 'pa') + line(96, 152, 56, 152, 'pa') +
      line(190, 94, 292, 86, 'p') + line(190, 106, 292, 114, 'p') + circ(60, 152, 3, 'bf')) },
    { s: [2, 3], v: svg(head0 + line(76, 100, 190, 100, 'pt') + line(96, 108, 96, 152, 'p') + line(96, 152, 56, 152, 'p') +
      path('M98 92L118 124L66 116', 'pa') + line(190, 106, 292, 114, 'p') + path('M190 94L246 60L262 96', 'pa') + arc(246, 98, 46, -60, 40)) },
    { s: [4], v: svg(circ(50, 104, 17, 'kf') + line(74, 100, 190, 100, 'pt') + line(96, 108, 96, 152, 'p') + line(96, 152, 56, 152, 'p') +
      path('M98 94L80 128L58 120', 'p') + line(190, 98, 292, 98, 'p') + path('M190 104L212 152L272 152', 'p') + arc(50, 104, 30, 150, 230)) }
  ];
  F['aid-bleed'] = [
    { s: [1, 2], v: svg(rect(24, 120, 272, 44, 22, 'skin') + line(150, 140, 172, 140, 'wound') + rect(126, 106, 68, 20, 4, 'pad') + rect(120, 88, 80, 18, 4, 'd') +
      path('M124 82V58Q124 46 136 46H186Q196 46 196 58V82Z', 'skin') + line(140, 46, 140, 60, 't') + line(156, 46, 156, 60, 't') + line(172, 46, 172, 60, 't') +
      arrow(160, 6, 160, 38) + arrow(110, 50, 110, 92) + arrow(210, 50, 210, 92)) },
    { s: [4], v: svg(rect(24, 80, 272, 44, 22, 'skin') + rect(116, 74, 88, 56, 6, 'pad') +
      [0, 1, 2, 3, 4, 5].map(function (i) { return line(116 + i * 16, 130, 132 + i * 16, 74, 't'); }).join('') + path('M204 102q30 20 20 50', 't')) }
  ];

  /* ---- water ---- */
  F['water-rain'] = [
    { s: [1], v: svg(ground(186) + line(56, 186, 56, 66, 'k') + line(264, 186, 264, 96, 'k') + path('M56 70Q150 126 206 122L264 100', 'tarp') +
      line(206, 126, 206, 148, 'w') + bucket(206, 150, 46, 36) + line(188, 168, 224, 168, 'w') +
      [[90, 30], [130, 22], [170, 34], [210, 24], [250, 40], [110, 56], [190, 62], [150, 70], [236, 70]].map(function (q) { return drop(q[0], q[1], 1); }).join('')) },
    { s: [3, 4], v: svg(bucket(56, 100, 56, 60) + lid(56, 100, 56) + line(36, 132, 76, 132, 'w') + arrow(94, 128, 118, 128, 'm') +
      path('M134 70h48v20l-6 70h-36l-6-70Z', 'sf') + rect(140, 74, 36, 24, 3, 'filt') + line(144, 130, 172, 130, 'w') + drop(158, 112, 0.9) + arrow(196, 128, 220, 128, 'm') +
      pot(268, 96, 64, 50) + path('M254 84c-4-6 4-8 0-14M268 82c-4-6 4-8 0-14M282 84c-4-6 4-8 0-14', 'm') + flame(256, 180, 0.6) + flame(268, 180, 0.8) + flame(280, 180, 0.6)) }
  ];

  /* ---- cooking ---- */
  var box = rect(60, 76, 200, 104, 6, 'sf') + path('M60 76L36 52M260 76L284 52', 'k');
  F['cook-haybox'] = [
    { s: [1], v: svg(box + rect(72, 82, 176, 90, 22, 'blank') + path('M84 110q14-8 28 0t28 0t28 0t28 0t28 0M84 140q14-8 28 0t28 0t28 0t28 0t28 0', 't') + ell(160, 100, 52, 14, 'bf')) },
    { s: [2], v: svg(pot(140, 82, 110, 64) + path('M118 70c-5-8 5-10 0-18M140 66c-5-8 5-10 0-18M162 70c-5-8 5-10 0-18', 'm') +
      flame(118, 184, 0.9) + flame(140, 186, 1.2) + flame(162, 184, 0.9) + clock(264, 70, 30, 5)) },
    { s: [3], v: svg(box + path('M68 100Q160 40 252 100', 'blank') + path('M84 92q20-14 40-8M150 66q30-4 50 8', 't') + rect(116, 120, 88, 50, 8, 'd') + clock(282, 150, 24, 60)) }
  ];

  /* ---- sanitation ---- */
  F['san-toilet'] = [
    { s: [1, 2], v: svg(ground(184) + bucket(86, 96, 92, 88) + lid(86, 96, 92) + line(52, 164, 120, 164, 'w') + drop(86, 132, 1.6) +
      bucket(230, 96, 92, 88) + path('M184 96q-6 14 4 22M276 96q6 14-4 22', 't') + rect(214, 128, 32, 22, 4, 'sf') + circ(246, 139, 11, 'sf') + circ(246, 139, 4, 't') +
      path('M244 44l24-8l6 16l-24 8Z', 'sf') + [[232, 64], [238, 74], [228, 80], [236, 86], [242, 66]].map(function (q) { return circ(q[0], q[1], 2.5, 'saw'); }).join('')) },
    { s: [3], v: svg(path('M16 100H70M126 100H150', 'm') + path('M70 100v56h56v-56', 'k') + line(64, 100, 64, 156, 't') + line(60, 100, 68, 100, 't') + line(60, 156, 68, 156, 't') +
      path('M22 100q20-24 44-2', 'tn') + path('M136 30L114 92', 'stk') + path('M106 86l16 6l-4 14l-16-6Z', 'sf') + line(166, 30, 166, 186, 'm') +
      path('M196 120q-4-30 22-34l-4-8l16 0l-4 8q26 4 22 34q-4 30-26 30t-26-30Z', 'sf') + arrow(254, 126, 268, 126, 'm') + rect(274, 92, 36, 92, 4, 'sf') + rect(270, 82, 44, 12, 3, 'sf') + circ(282, 186, 6, 'sf') + circ(302, 186, 6, 'sf')) }
  ];

  /* ---- home ---- */
  F['home-water'] = [
    { s: [1], v: svg(rect(30, 40, 260, 14, 2, 'sf') + path('M120 40v-10h80v10', 'k') + path('M160 30V12h24', 'k') + rect(40, 54, 240, 136, 4, 'sf') + rect(52, 64, 216, 116, 3, 'bf') +
      path('M150 54v40q0 10 10 10h0q10 0 10-10v-40', 'k') + line(160, 104, 160, 180, 'pipe') + rect(150, 140, 20, 16, 4, 'kf') + line(160, 140, 160, 126, 'k') + line(150, 126, 170, 126, 'k') + circ(160, 146, 26, 'a')) },
    { s: [2], v: svg(line(20, 140, 300, 140, 'pipe2') + rect(130, 120, 60, 40, 8, 'sf') + line(160, 120, 160, 94, 'k') + circ(160, 70, 26, 'sf') +
      [0, 60, 120, 180, 240, 300].map(function (a) { var R = Math.PI / 180; return line(160, 70, r1(160 + 22 * Math.cos(a * R)), r1(70 + 22 * Math.sin(a * R)), 't'); }).join('') + circ(160, 70, 5, 'kf') + arc(160, 70, 42, -160, 40)) }
  ];
  F['home-power'] = [
    { s: [2], v: svg(rect(30, 40, 260, 146, 8, 'sf') + rect(46, 72, 228, 70, 4, 'bf') +
      [0, 1, 2, 3, 4, 5, 6].map(function (i) { var x = 58 + i * 30, down = i === 4; return rect(x, 80, 22, 50, 3, down ? 'swa' : 'sf') + rect(x + 6, down ? 108 : 86, 10, 16, 2, 'kf'); }).join('') +
      arrow(189, 172, 189, 142) + torch(226, 18)) }
  ];

  /* ---- communications ---- */
  F['comms-signal'] = [
    { s: [1], v: svg(torch(24, 60) + path('M70 50L130 34M70 70L130 86', 'm') + circ(226, 62, 18, 'sf') + rect(226, 44, 46, 14, 4, 'sf') + circ(226, 62, 5, 'kf') +
      [0, 1, 2, 3, 4, 5].map(function (i) { return circ(30 + i * 20, 150, 7, 'af'); }).join('') + line(146, 150, 196, 150, 'd') +
      [0, 1, 2, 3, 4, 5].map(function (i) { return circ(206 + i * 18, 150, 6, 'af2'); }).join('') + line(24, 172, 132, 172, 't') + line(24, 166, 24, 178, 't') + line(132, 166, 132, 178, 't')) },
    { s: [2], v: svg(torch(130, 50) + path('M176 40L236 24M176 60L236 76', 'm') +
      [30, 50, 70].map(function (x) { return circ(x, 140, 8, 'af'); }).join('') + [96, 140, 184].map(function (x) { return rect(x, 133, 34, 14, 7, 'af'); }).join('') + [244, 264, 284].map(function (x) { return circ(x, 140, 8, 'af'); }).join('')) }
  ];

  /* ---- navigation ---- */
  F['nav-map'] = [
    { s: [2], v: svg(path('M30 190L82 90M140 190L94 90', 'k') + line(88, 180, 88, 168, 'm') + line(88, 150, 88, 138, 'm') + line(88, 120, 88, 110, 'm') + path('M120 96v-30l10-14l10 14v30Z', 'sf') + line(130, 52, 130, 40, 'k') + line(125, 45, 135, 45, 'k') +
      ground(90) + '<g transform="rotate(-24 230 120)">' + rect(178, 66, 104, 108, 4, 'sf') + path('M200 174L218 66', 'road') + path('M238 104v-14l6-8l6 8v14Z', 'kf') + '</g>' + arc(230, 120, 74, -130, -70)) }
  ];
  /* Compass dial: rot turns the dial (and its N), needle is where the needle points; degrees clockwise from up. */
  function dial(x, y, r, rot, needle) {
    var R = Math.PI / 180, n = needle * R, k = r / 38, ticks = '';
    for (var i = 0; i < 12; i++) { var a = (i * 30) * R; ticks += line(r1(x + (r - 2) * Math.sin(a)), r1(y - (r - 2) * Math.cos(a)), r1(x + (r - 7 * k) * Math.sin(a)), r1(y - (r - 7 * k) * Math.cos(a)), 't'); }
    return circ(x, y, r, 'sf') + '<g transform="rotate(' + rot + ' ' + x + ' ' + y + ')">' + ticks +
      path('M' + r1(x - 9 * k) + ' ' + r1(y + 18 * k) + 'L' + x + ' ' + r1(y - 24 * k) + 'L' + r1(x + 9 * k) + ' ' + r1(y + 18 * k), 'm') +
      '<text x="' + x + '" y="' + r1(y - r + 18 * k) + '" class="tx" style="font-size:' + r1(13 * k) + 'px">N</text></g>' +
      path('M' + r1(x + 28 * k * Math.sin(n)) + ' ' + r1(y - 28 * k * Math.cos(n)) + 'L' + r1(x + 5 * k * Math.cos(n)) + ' ' + r1(y + 5 * k * Math.sin(n)) + 'L' + r1(x - 5 * k * Math.cos(n)) + ' ' + r1(y - 5 * k * Math.sin(n)) + 'Z', 'af') +
      path('M' + r1(x - 28 * k * Math.sin(n)) + ' ' + r1(y + 28 * k * Math.cos(n)) + 'L' + r1(x + 5 * k * Math.cos(n)) + ' ' + r1(y + 5 * k * Math.sin(n)) + 'L' + r1(x - 5 * k * Math.cos(n)) + ' ' + r1(y - 5 * k * Math.sin(n)) + 'Z', 'kf') + circ(x, y, 2.5 * k, 'bf');
  }
  function compass(x, y, needle, rot) { return rect(x - 44, y - 104, 88, 160, 10, 'plate') + arrow(x, y - 52, x, y - 94, 'a') + dial(x, y, 38, rot, needle); }
  function tree(x, y, s) { return path('M' + x + ' ' + (y - 34 * s) + 'l' + (14 * s) + ' ' + (26 * s) + 'h' + (-28 * s) + 'Z', 'sf') + line(x, y - 8 * s, x, y, 'k'); }
  F['nav-compass'] = [
    { s: [1], v: svg('<g transform="translate(0 34)">' + compass(160, 110, -40, 0) + '</g>' + line(160, 38, 160, 22, 'd') + path('M104 26l34-18l24 12l30-10l26 16Z', 'sf')) },
    { s: [2], v: svg(dial(160, 104, 72, 0, 40) + arc(160, 104, 86, -86, -56)) },
    { s: [3, 4], v: svg('<g transform="translate(112 86) scale(0.6)">' + compass(80, 110, 0, 0) + '</g>' + line(160, 92, 160, 72, 'd') + tree(160, 68, 0.85) + line(160, 36, 160, 28, 'd') +
      tree(160, 26, 0.45)) }
  ];
  function star(x, y, r, c) { return circ(x, y, r, c || 'kf'); }
  F['nav-natural'] = [
    { s: [1], v: svg(ground(160) + path('M44 160Q160 -40 276 160', 'd') + path('M28 160a16 16 0 0 1 32 0', 'af') + arrow(44, 136, 58, 116) +
      circ(160, 60, 16, 'af') + path('M260 160a16 16 0 0 1 32 0', 'af') + arrow(262, 116, 276, 136)) },
    { s: [2], v: svg([[40, 102], [80, 112], [118, 124], [154, 134], [160, 172], [214, 176], [222, 134]].map(function (q) { return star(q[0], q[1], 5); }).join('') +
      path('M40 102L80 112L118 124L154 134L160 172L214 176L222 134L154 134', 't') + line(214, 176, 246, 34, 'd') + star(248, 26, 9, 'af') + path('M248 10v32M232 26h32', 'a')) }
  ];

  window.FIGS = F;
})();
