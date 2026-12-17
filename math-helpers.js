(function (global) {
  'use strict';

  function mulberry32(seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hashSeed(str) {
    let h = 2166136261 >>> 0;
    const s = String(str);
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function createRng(seed) {
    return mulberry32(typeof seed === 'number' ? seed : hashSeed(seed));
  }

  function randInt(rng, min, max) {
    return Math.floor(rng() * (max - min + 1)) + min;
  }

  function pick(rng, arr) {
    return arr[Math.floor(rng() * arr.length)];
  }

  function shuffle(rng, arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b) {
      const t = a % b;
      a = b;
      b = t;
    }
    return a || 1;
  }

  function lcm(a, b) {
    return Math.abs(a * b) / gcd(a, b);
  }

  function frac(n, d = 1) {
    if (d === 0) throw new Error('Division by zero in frac');
    if (d < 0) { n = -n; d = -d; }
    if (n === 0) return { n: 0, d: 1 };
    const g = gcd(n, d);
    return { n: n / g, d: d / g };
  }

  const Frac = {
    make: frac,
    add: (a, b) => frac(a.n * b.d + b.n * a.d, a.d * b.d),
    sub: (a, b) => frac(a.n * b.d - b.n * a.d, a.d * b.d),
    mul: (a, b) => frac(a.n * b.n, a.d * b.d),
    div: (a, b) => frac(a.n * b.d, a.d * b.n),
    eq: (a, b) => a.n === b.n && a.d === b.d,
    val: (a) => a.n / a.d,
    tex(f) {
      if (f.d === 1) return String(f.n);
      return f.n < 0
        ? `-\\dfrac{${-f.n}}{${f.d}}`
        : `\\dfrac{${f.n}}{${f.d}}`;
    },
    texInline(f) {
      if (f.d === 1) return String(f.n);
      return f.n < 0
        ? `-\\frac{${-f.n}}{${f.d}}`
        : `\\frac{${f.n}}{${f.d}}`;
    },
    plain(f) {
      return f.d === 1 ? String(f.n) : `${f.n}/${f.d}`;
    }
  };

  function simplifySqrt(n) {
    if (n <= 0) return { k: 0, r: 0, tex: '0' };
    let k = 1;
    let r = n;
    for (let i = 2; i * i <= r; i++) {
      while (r % (i * i) === 0) {
        k *= i;
        r /= i * i;
      }
    }
    let tex;
    if (r === 1) tex = String(k);
    else if (k === 1) tex = `\\sqrt{${r}}`;
    else tex = `${k}\\sqrt{${r}}`;
    return { k, r, tex };
  }

  function fmtSqrtCoeff(k, r) {
    if (k === 0) return '0';
    if (r === 1) return String(k);
    if (k === 1) return `\\sqrt{${r}}`;
    if (k === -1) return `-\\sqrt{${r}}`;
    return `${k}\\sqrt{${r}}`;
  }

  function fmtPoly(a, b, c, v = 'x') {
    const parts = [];
    if (a !== 0) {
      if (a === 1) parts.push(`${v}^2`);
      else if (a === -1) parts.push(`-${v}^2`);
      else parts.push(`${a}${v}^2`);
    }
    if (b !== 0) {
      const sign = b > 0 ? (parts.length ? ' + ' : '') : (parts.length ? ' - ' : '-');
      const absB = Math.abs(b);
      parts.push(`${sign}${absB === 1 ? '' : absB}${v}`);
    }
    if (c !== 0 || parts.length === 0) {
      const sign = c >= 0 ? (parts.length ? ' + ' : '') : (parts.length ? ' - ' : '-');
      parts.push(`${sign}${Math.abs(c)}`);
    }
    return parts.join('');
  }

  function fmtLinearPair(a, b, c) {
    const parts = [];
    if (a !== 0) {
      if (a === 1) parts.push('x');
      else if (a === -1) parts.push('-x');
      else parts.push(`${a}x`);
    }
    if (b !== 0) {
      const sign = b > 0 ? (parts.length ? ' + ' : '') : (parts.length ? ' - ' : '-');
      const absB = Math.abs(b);
      parts.push(`${sign}${absB === 1 ? '' : absB}y`);
    }
    return `${parts.join('')} = ${c}`;
  }

  function fmtSystem(a1, b1, c1, a2, b2, c2) {
    return `\\begin{cases} ${fmtLinearPair(a1, b1, c1)} \\\\ ${fmtLinearPair(a2, b2, c2)} \\end{cases}`;
  }

  function fmtSignedNum(n) {
    return n >= 0 ? `+ ${n}` : `- ${Math.abs(n)}`;
  }

  function makeMcqOptions(rng, correctTex, distractorsTex) {
    const uniq = [correctTex];
    for (const d of distractorsTex) {
      if (d !== correctTex && !uniq.includes(d)) uniq.push(d);
    }
    while (uniq.length < 4) {
      uniq.push(`${uniq.length + 11}`);
    }
    const four = uniq.slice(0, 4);
    const indexed = four.map((t, idx) => ({ t, isCorrect: idx === 0 }));
    const mixed = shuffle(rng, indexed);
    const letters = ['A', 'B', 'C', 'D'];
    const correctIndex = mixed.findIndex((x) => x.isCorrect);
    return {
      options: mixed.map((x) => x.t),
      answerIndex: correctIndex,
      answerLetter: letters[correctIndex]
    };
  }

  function parseNumericAnswer(raw) {
    if (!raw) return null;
    const s = String(raw).trim().replace(/,/g, '.').replace(/\s+/g, '');
    if (!s) return null;
    if (/^[+-]?\d+\/[+-]?\d+$/.test(s)) {
      const [num, den] = s.split('/').map(Number);
      if (!den) return null;
      return num / den;
    }
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
  }

  function parsePairAnswer(raw) {
    if (!raw) return null;
    const cleaned = String(raw).replace(/[()\[\]{}]/g, '').trim();
    const parts = cleaned.split(/[;,]/).map((p) => parseNumericAnswer(p));
    if (parts.length !== 2 || parts[0] === null || parts[1] === null) return null;
    return parts;
  }

  function renderMath(root) {
    if (!root) return;
    if (typeof global.renderMathInElement === 'function') {
      global.renderMathInElement(root, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false },
          { left: '\\(', right: '\\)', display: false },
          { left: '\\[', right: '\\]', display: true }
        ],
        throwOnError: false,
        strict: false
      });
    }
  }

  // --- SVG Diagram Helpers ---
  function svgWrap(w, h, body, caption = '') {
    return `<figure class="svg-diagram"><svg viewBox="0 0 ${w} ${h}" width="100%" style="max-width:${w}px;height:auto" xmlns="http://www.w3.org/2000/svg">${body}</svg>${caption ? `<figcaption>${caption}</figcaption>` : ''}</figure>`;
  }

  function svgRightTriangle({ A = 'A', B = 'B', C = 'C', ab = '', ac = '', bc = '', markAngle = 'C' }) {
    // Right angle at A(46, 136), B(46, 26), C(220, 136)
    const body = `
      <polygon points="46,26 46,136 220,136" fill="#eff6ff" fill-opacity="0.55" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>
      <polyline points="46,122 60,122 60,136" fill="none" stroke="#1e293b" stroke-width="1.5"/>
      ${markAngle === 'C' ? '<path d="M 192 136 A 28 28 0 0 1 196 121" fill="none" stroke="#b45309" stroke-width="2"/>' : ''}
      ${markAngle === 'B' ? '<path d="M 46 54 A 28 28 0 0 0 68 41" fill="none" stroke="#b45309" stroke-width="2"/>' : ''}
      <text x="32" y="148" font-size="14" font-weight="600" fill="#0f172a">${A}</text>
      <text x="34" y="22" font-size="14" font-weight="600" fill="#0f172a">${B}</text>
      <text x="225" y="145" font-size="14" font-weight="600" fill="#0f172a">${C}</text>
      ${ab ? `<text x="12" y="84" font-size="12" fill="#1d4ed8">${ab}</text>` : ''}
      ${ac ? `<text x="126" y="156" font-size="12" fill="#1d4ed8">${ac}</text>` : ''}
      ${bc ? `<text x="136" y="72" font-size="12" fill="#1d4ed8">${bc}</text>` : ''}
    `;
    return svgWrap(260, 170, body);
  }

  function svgSolid({ kind, rText = 'R', hText = 'h' }) {
    if (kind === 'sphere') {
      return svgWrap(200, 160, `
        <circle cx="100" cy="80" r="56" fill="#eff6ff" fill-opacity="0.55" stroke="#1e293b" stroke-width="2"/>
        <ellipse cx="100" cy="80" rx="56" ry="16" fill="none" stroke="#1e293b" stroke-width="1.3" stroke-dasharray="4 3"/>
        <line x1="100" y1="80" x2="156" y2="80" stroke="#b45309" stroke-width="1.8"/>
        <circle cx="100" cy="80" r="2.6" fill="#1e293b"/>
        <text x="90" y="74" font-size="12" font-weight="600" fill="#0f172a">O</text>
        <text x="120" y="74" font-size="12" fill="#b45309">${rText}</text>
      `);
    }
    if (kind === 'cylinder') {
      return svgWrap(200, 170, `
        <ellipse cx="100" cy="36" rx="48" ry="14" fill="#eff6ff" stroke="#1e293b" stroke-width="2"/>
        <path d="M52 36 L52 132 A48 14 0 0 0 148 132 L148 36" fill="#eff6ff" fill-opacity="0.45" stroke="#1e293b" stroke-width="2"/>
        <ellipse cx="100" cy="132" rx="48" ry="14" fill="none" stroke="#1e293b" stroke-width="1.4" stroke-dasharray="4 3"/>
        <line x1="100" y1="36" x2="100" y2="132" stroke="#64748b" stroke-width="1.3" stroke-dasharray="4 3"/>
        <line x1="100" y1="132" x2="148" y2="132" stroke="#b45309" stroke-width="1.8"/>
        <text x="118" y="127" font-size="12" fill="#b45309">${rText}</text>
        <text x="155" y="88" font-size="12" fill="#1d4ed8">${hText}</text>
      `);
    }
    if (kind === 'cone-in-sphere') {
      return svgWrap(210, 175, `
        <circle cx="105" cy="88" r="64" fill="#f8fafc" stroke="#1e293b" stroke-width="1.8"/>
        <ellipse cx="105" cy="88" rx="64" ry="16" fill="none" stroke="#94a3b8" stroke-width="1.1" stroke-dasharray="4 3"/>
        <ellipse cx="105" cy="118" rx="56" ry="14" fill="#dbeafe" fill-opacity="0.55" stroke="#1e293b" stroke-width="1.5" stroke-dasharray="4 3"/>
        <path d="M49 118 A56 14 0 0 0 161 118" fill="none" stroke="#1e293b" stroke-width="1.8"/>
        <line x1="105" y1="24" x2="49" y2="118" stroke="#1e293b" stroke-width="1.8"/>
        <line x1="105" y1="24" x2="161" y2="118" stroke="#1e293b" stroke-width="1.8"/>
        <line x1="105" y1="24" x2="105" y2="118" stroke="#1d4ed8" stroke-width="1.3" stroke-dasharray="4 3"/>
        <circle cx="105" cy="88" r="2.5" fill="#1e293b"/>
        <text x="110" y="92" font-size="12" fill="#0f172a">O</text>
        <text x="102" y="18" font-size="12" font-weight="600" fill="#0f172a">S</text>
        <text x="110" y="64" font-size="11" fill="#1d4ed8">${hText}</text>
      `);
    }
    // cone
    return svgWrap(200, 170, `
      <ellipse cx="100" cy="134" rx="50" ry="14" fill="#eff6ff" fill-opacity="0.55" stroke="#1e293b" stroke-width="1.4" stroke-dasharray="4 3"/>
      <path d="M50 134 A50 14 0 0 0 150 134" fill="none" stroke="#1e293b" stroke-width="2"/>
      <line x1="100" y1="26" x2="50" y2="134" stroke="#1e293b" stroke-width="2"/>
      <line x1="100" y1="26" x2="150" y2="134" stroke="#1e293b" stroke-width="2"/>
      <line x1="100" y1="26" x2="100" y2="134" stroke="#1d4ed8" stroke-width="1.3" stroke-dasharray="4 3"/>
      <line x1="100" y1="134" x2="150" y2="134" stroke="#b45309" stroke-width="1.8"/>
      <text x="120" y="129" font-size="12" fill="#b45309">${rText}</text>
      <text x="106" y="84" font-size="12" fill="#1d4ed8">${hText}</text>
    `);
  }

  function svgTwoTangents({ O = 'O', A = 'A', M = 'M', N = 'N', P = 'P', Q = 'Q', H = 'H', I = '', J = '', showSecant = true }) {
    // Circle center (210, 105), r = 64. External point A(45, 105)
    // OA = 165, sin(theta) = 64/165, cos = 152.08/165
    // Tangent points: x_t = 210 - 64*64/165 = 185.2, y_t = 105 +/- 64*152.08/165 = 105 +/- 59.0 => (185, 46) & (185, 164)
    const ox = 210, oy = 105, r = 64;
    const ax = 42, ay = 105;
    const tx = 185, ty1 = 46, ty2 = 164;
    const hx = 185, hy = 105;
    const ix = 113.5, iy = 105;
    // Line through M(185,46) and I(113.5,105) -> slope = 59 / -71.5 -> let's pick secant meeting circle cleanly:
    // Actually if secant through M and I intersects circle at J:
    // Let's compute exact intersection J of line MI with circle (ox,oy,r)!
    const dx = ix - tx, dy = iy - ty1;
    const len2 = dx * dx + dy * dy;
    const fx = tx - ox, fy = ty1 - oy;
    const t2 = -2 * (fx * dx + fy * dy) / len2;
    const jx = tx + t2 * dx, jy = ty1 + t2 * dy;
    return svgWrap(315, 200, `
      <circle cx="${ox}" cy="${oy}" r="${r}" fill="#f8fafc" stroke="#1e293b" stroke-width="2"/>
      <line x1="${ax}" y1="${ay}" x2="${tx}" y2="${ty1}" stroke="#1e293b" stroke-width="1.8"/>
      <line x1="${ax}" y1="${ay}" x2="${tx}" y2="${ty2}" stroke="#1e293b" stroke-width="1.8"/>
      <line x1="${ax}" y1="${ay}" x2="${ox + r + 14}" y2="${oy}" stroke="#475569" stroke-width="1.4"/>
      <line x1="${tx}" y1="${ty1}" x2="${tx}" y2="${ty2}" stroke="#1d4ed8" stroke-width="1.5"/>
      <line x1="${ox}" y1="${oy}" x2="${tx}" y2="${ty1}" stroke="#64748b" stroke-width="1.2" stroke-dasharray="4 3"/>
      <line x1="${ox}" y1="${oy}" x2="${tx}" y2="${ty2}" stroke="#64748b" stroke-width="1.2" stroke-dasharray="4 3"/>
      ${showSecant && J ? `
        <line x1="${tx}" y1="${ty1}" x2="${ix}" y2="${iy}" stroke="#b45309" stroke-width="1.4"/>
        <line x1="${hx}" y1="${hy}" x2="${jx.toFixed(1)}" y2="${jy.toFixed(1)}" stroke="#047857" stroke-width="1.4" stroke-dasharray="4 2"/>
      ` : ''}
      <circle cx="${ax}" cy="${ay}" r="2.8" fill="#0f172a"/>
      <circle cx="${ox}" cy="${oy}" r="2.8" fill="#0f172a"/>
      <circle cx="${tx}" cy="${ty1}" r="2.8" fill="#0f172a"/>
      <circle cx="${tx}" cy="${ty2}" r="2.8" fill="#0f172a"/>
      <circle cx="${hx}" cy="${hy}" r="2.5" fill="#1d4ed8"/>
      ${P ? `<circle cx="${ox - r}" cy="${oy}" r="2.5" fill="#0f172a"/>` : ''}
      ${Q ? `<circle cx="${ox + r}" cy="${oy}" r="2.5" fill="#0f172a"/>` : ''}
      ${I ? `<circle cx="${ix}" cy="${iy}" r="2.5" fill="#b45309"/>` : ''}
      ${J ? `<circle cx="${jx.toFixed(1)}" cy="${jy.toFixed(1)}" r="2.8" fill="#047857"/>` : ''}
      <text x="${ax - 14}" y="${ay + 4}" font-size="13" font-weight="600" fill="#0f172a">${A}</text>
      <text x="${ox + 4}" y="${oy - 6}" font-size="13" font-weight="600" fill="#0f172a">${O}</text>
      <text x="${tx + 4}" y="${ty1 - 6}" font-size="13" font-weight="600" fill="#0f172a">${M}</text>
      <text x="${tx + 4}" y="${ty2 + 14}" font-size="13" font-weight="600" fill="#0f172a">${N}</text>
      ${H ? `<text x="${hx + 4}" y="${hy + 14}" font-size="12" font-weight="600" fill="#1d4ed8">${H}</text>` : ''}
      ${P ? `<text x="${ox - r - 13}" y="${oy - 6}" font-size="12" font-weight="600" fill="#0f172a">${P}</text>` : ''}
      ${Q ? `<text x="${ox + r + 5}" y="${oy - 6}" font-size="12" font-weight="600" fill="#0f172a">${Q}</text>` : ''}
      ${I ? `<text x="${ix - 4}" y="${iy - 7}" font-size="12" font-weight="600" fill="#b45309">${I}</text>` : ''}
      ${J ? `<text x="${jx - 13}" y="${jy + 14}" font-size="12" font-weight="600" fill="#047857">${J}</text>` : ''}
    `);
  }

  function svgAcuteInscribed({ A = 'A', B = 'B', C = 'C', O = 'O', E = 'E', F = 'F', H = 'H', I = 'I', M = '', N = '', Q = '' }) {
    // Circle (160, 108), r = 74
    // A(135, 38), B(94, 142), C(228, 138)
    const ox = 160, oy = 108, r = 74;
    const ax = 136, ay = 38;
    const bx = 94, by = 142;
    const cx = 228, cy = 136;
    // Let's compute exact foot E of altitude from B to AC, F of altitude from C to AB, and H!
    function proj(px, py, x1, y1, x2, y2) {
      const vx = x2 - x1, vy = y2 - y1;
      const t = ((px - x1) * vx + (py - y1) * vy) / (vx * vx + vy * vy);
      return [x1 + t * vx, y1 + t * vy];
    }
    const [ex, ey] = proj(bx, by, ax, ay, cx, cy);
    const [fx, fy] = proj(cx, cy, ax, ay, bx, by);
    // Intersection of BE and CF:
    function intersect(x1, y1, x2, y2, x3, y3, x4, y4) {
      const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
      const px = ((x1 * y2 - y1 * x2) * (x3 - x4) - (x1 - x2) * (x3 * y4 - y3 * x4)) / den;
      const py = ((x1 * y2 - y1 * x2) * (y3 - y4) - (y1 - y2) * (x3 * y4 - y3 * x4)) / den;
      return [px, py];
    }
    const [hx, hy] = intersect(bx, by, ex, ey, cx, cy, fx, fy);
    const ix = (bx + cx) / 2, iy = (by + cy) / 2;
    const [dxA, dyA] = proj(ax, ay, bx, by, cx, cy);
    let extraLines = '';
    if (M && N && Q) {
      // Line through I perpendicular to IH: direction is (-(hy-iy), hx-ix)
      const px2 = ix - (hy - iy) * 2, py2 = iy + (hx - ix) * 2;
      const [mx, my] = intersect(ix, iy, px2, py2, ax, ay, bx, by);
      const [nx, ny] = intersect(ix, iy, px2, py2, ax, ay, cx, cy);
      const [qx, qy] = intersect(ix, iy, px2, py2, ax, ay, dxA, dyA);
      extraLines = `
        <line x1="${ix.toFixed(1)}" y1="${iy.toFixed(1)}" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="#b45309" stroke-width="1.2" stroke-dasharray="3 3"/>
        <line x1="${mx.toFixed(1)}" y1="${my.toFixed(1)}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="#047857" stroke-width="1.5"/>
        <line x1="${ax}" y1="${ay}" x2="${qx.toFixed(1)}" y2="${qy.toFixed(1)}" stroke="#64748b" stroke-width="1.2" stroke-dasharray="4 2"/>
        <circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="2.5" fill="#047857"/>
        <circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="2.5" fill="#047857"/>
        <circle cx="${qx.toFixed(1)}" cy="${qy.toFixed(1)}" r="2.5" fill="#047857"/>
        <text x="${mx - 14}" y="${my + 4}" font-size="12" font-weight="600" fill="#047857">${M}</text>
        <text x="${nx + 5}" y="${ny + 4}" font-size="12" font-weight="600" fill="#047857">${N}</text>
        <text x="${qx + 4}" y="${qy - 5}" font-size="12" font-weight="600" fill="#047857">${Q}</text>
      `;
    }
    return svgWrap(315, 205, `
      <circle cx="${ox}" cy="${oy}" r="${r}" fill="#f8fafc" stroke="#1e293b" stroke-width="1.9"/>
      <polygon points="${ax},${ay} ${bx},${by} ${cx},${cy}" fill="#eff6ff" fill-opacity="0.45" stroke="#1e293b" stroke-width="1.8"/>
      <line x1="${bx}" y1="${by}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="#1d4ed8" stroke-width="1.4"/>
      <line x1="${cx}" y1="${cy}" x2="${fx.toFixed(1)}" y2="${fy.toFixed(1)}" stroke="#1d4ed8" stroke-width="1.4"/>
      ${extraLines}
      <circle cx="${ox}" cy="${oy}" r="2.6" fill="#0f172a"/>
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="2.6" fill="#dc2626"/>
      ${I ? `<circle cx="${ix}" cy="${iy}" r="2.6" fill="#b45309"/>` : ''}
      <text x="${ax - 4}" y="${ay - 8}" font-size="13" font-weight="600" fill="#0f172a">${A}</text>
      <text x="${bx - 14}" y="${by + 14}" font-size="13" font-weight="600" fill="#0f172a">${B}</text>
      <text x="${cx + 5}" y="${cy + 14}" font-size="13" font-weight="600" fill="#0f172a">${C}</text>
      <text x="${ox + 5}" y="${oy + 12}" font-size="12" font-weight="600" fill="#0f172a">${O}</text>
      <text x="${ex + 5}" y="${ey - 3}" font-size="12" font-weight="600" fill="#1d4ed8">${E}</text>
      <text x="${fx - 13}" y="${fy - 3}" font-size="12" font-weight="600" fill="#1d4ed8">${F}</text>
      <text x="${hx + 4}" y="${hy - 4}" font-size="12" font-weight="600" fill="#dc2626">${H}</text>
      ${I ? `<text x="${ix - 3}" y="${iy + 15}" font-size="12" font-weight="600" fill="#b45309">${I}</text>` : ''}
    `);
  }

  function svgSemicircleTangents({ A = 'A', B = 'B', O = 'O', M = 'M', C = 'C', D = 'D', E = 'E', F = 'F' }) {
    // Semicircle center (160, 155), r = 80 -> A(80,155), B(240,155)
    // M at angle 120 deg from +x? Wait: let M be at 125 deg -> cos=-0.5736, sin=0.819 -> (114.1, 89.5)
    const ox = 160, oy = 155, r = 80;
    const ax = 80, bx = 240;
    const mx = 120, my = 85.7; // (120-160)^2 + (85.7-155)^2 = 1600 + 4800 = 6400
    // Tangent at M: (x - 160)*(-40) + (y - 155)*(-69.28) = 6400
    // At x = 80: 3200 - 69.28*(y - 155) = 6400 -> y = 155 - 46.19 = 108.8 (C)
    // At x = 240: -3200 - 69.28*(y - 155) = 6400 -> y = 155 - 138.56 = 16.4 (D)
    const cy = 108.8, dy = 16.4;
    const ex = (ax + mx) / 2, ey = (oy + my) / 2;
    const fx = (bx + mx) / 2, fy = (oy + my) / 2;
    return svgWrap(315, 185, `
      <path d="M ${ax} ${oy} A ${r} ${r} 0 0 1 ${bx} ${oy} Z" fill="#eff6ff" fill-opacity="0.5" stroke="#1e293b" stroke-width="1.9"/>
      <line x1="${ax}" y1="${oy}" x2="${ax}" y2="20" stroke="#1e293b" stroke-width="1.6"/>
      <line x1="${bx}" y1="${oy}" x2="${bx}" y2="10" stroke="#1e293b" stroke-width="1.6"/>
      <line x1="${ax}" y1="${cy}" x2="${bx}" y2="${dy}" stroke="#1d4ed8" stroke-width="1.7"/>
      <line x1="${ox}" y1="${oy}" x2="${ax}" y2="${cy}" stroke="#64748b" stroke-width="1.3"/>
      <line x1="${ox}" y1="${oy}" x2="${bx}" y2="${dy}" stroke="#64748b" stroke-width="1.3"/>
      <line x1="${ax}" y1="${oy}" x2="${mx}" y2="${my}" stroke="#0f172a" stroke-width="1.2" stroke-dasharray="3 2"/>
      <line x1="${bx}" y1="${oy}" x2="${mx}" y2="${my}" stroke="#0f172a" stroke-width="1.2" stroke-dasharray="3 2"/>
      <line x1="${ex}" y1="${ey}" x2="${fx}" y2="${fy}" stroke="#047857" stroke-width="1.5"/>
      <circle cx="${ox}" cy="${oy}" r="2.5" fill="#0f172a"/>
      <circle cx="${mx}" cy="${my}" r="2.7" fill="#1d4ed8"/>
      <text x="${ax - 13}" y="${oy + 14}" font-size="13" font-weight="600" fill="#0f172a">${A}</text>
      <text x="${bx + 4}" y="${oy + 14}" font-size="13" font-weight="600" fill="#0f172a">${B}</text>
      <text x="${ox - 5}" y="${oy + 15}" font-size="12" font-weight="600" fill="#0f172a">${O}</text>
      <text x="${mx - 6}" y="${my - 9}" font-size="12" font-weight="600" fill="#1d4ed8">${M}</text>
      <text x="${ax - 14}" y="${cy + 3}" font-size="12" font-weight="600" fill="#0f172a">${C}</text>
      <text x="${bx + 5}" y="${dy + 6}" font-size="12" font-weight="600" fill="#0f172a">${D}</text>
      ${E ? `<text x="${ex - 13}" y="${ey}" font-size="11" font-weight="600" fill="#047857">${E}</text>` : ''}
      ${F ? `<text x="${fx + 4}" y="${fy}" font-size="11" font-weight="600" fill="#047857">${F}</text>` : ''}
    `);
  }

  function svgOpenBox({ aLabel = 'a', hLabel = 'h' }) {
    return svgWrap(220, 160, `
      <polygon points="45,55 135,55 170,30 80,30" fill="none" stroke="#1e293b" stroke-width="1.6" stroke-dasharray="4 3"/>
      <polygon points="45,55 135,55 135,125 45,125" fill="#eff6ff" fill-opacity="0.55" stroke="#1e293b" stroke-width="1.9"/>
      <polygon points="135,55 170,30 170,100 135,125" fill="#dbeafe" fill-opacity="0.55" stroke="#1e293b" stroke-width="1.9"/>
      <line x1="80" y1="30" x2="80" y2="100" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="4 3"/>
      <line x1="45" y1="125" x2="80" y2="100" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="4 3"/>
      <line x1="80" y1="100" x2="170" y2="100" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="4 3"/>
      <text x="84" y="142" font-size="12" fill="#1d4ed8">${aLabel}</text>
      <text x="155" y="122" font-size="12" fill="#1d4ed8">${aLabel}</text>
      <text x="176" y="70" font-size="12" fill="#b45309">${hLabel}</text>
    `);
  }

  function svgRightTrianglePond({ ab = '6', ac = '8' }) {
    return svgWrap(250, 160, `
      <polygon points="40,25 40,135 205,135" fill="#f8fafc" stroke="#1e293b" stroke-width="1.9"/>
      <rect x="40" y="80" width="82.5" height="55" fill="#bbf7d0" fill-opacity="0.6" stroke="#047857" stroke-width="1.8"/>
      <circle cx="122.5" cy="80" r="3" fill="#b45309"/>
      <text x="26" y="146" font-size="12" font-weight="600">A</text>
      <text x="26" y="24" font-size="12" font-weight="600">B</text>
      <text x="210" y="144" font-size="12" font-weight="600">C</text>
      <text x="24" y="84" font-size="12" font-weight="600" fill="#047857">D</text>
      <text x="118" y="149" font-size="12" font-weight="600" fill="#047857">E</text>
      <text x="128" y="77" font-size="12" font-weight="600" fill="#b45309">M</text>
      <text x="10" y="55" font-size="11" fill="#1d4ed8">${ab}</text>
      <text x="155" y="150" font-size="11" fill="#1d4ed8">${ac}</text>
    `);
  }

  global.MathHelpers = {
    createRng, hashSeed, randInt, pick, shuffle,
    gcd, lcm, frac, Frac,
    simplifySqrt, fmtSqrtCoeff, fmtPoly, fmtLinearPair, fmtSystem, fmtSignedNum,
    makeMcqOptions, parseNumericAnswer, parsePairAnswer, renderMath,
    svgWrap, svgRightTriangle, svgSolid, svgTwoTangents, svgAcuteInscribed,
    svgSemicircleTangents, svgOpenBox, svgRightTrianglePond
  };
})(window);
