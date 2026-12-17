(function (global) {
  'use strict';
  const H = global.MathHelpers;
  const { createRng, randInt, pick, shuffle, gcd, Frac, simplifySqrt, fmtSqrtCoeff,
    fmtPoly, fmtLinearPair, fmtSystem, makeMcqOptions,
    svgRightTriangle, svgSolid, svgTwoTangents, svgAcuteInscribed,
    svgSemicircleTangents, svgOpenBox, svgRightTrianglePond } = H;

  const TOPICS_META = [
    { id: 1, part: 'Phần I • Trắc nghiệm', code: 'Dạng 1', title: 'Căn bậc hai & Rút gọn biểu thức số', haTinhRef: 'Câu 1 đề Hà Tĩnh', kind: 'mcq', count: 35 },
    { id: 2, part: 'Phần I • Trắc nghiệm', code: 'Dạng 2', title: 'Phương trình & Bất phương trình bậc nhất', haTinhRef: 'Câu 2–3 đề Hà Tĩnh', kind: 'mcq', count: 35 },
    { id: 3, part: 'Phần I • Trắc nghiệm', code: 'Dạng 3', title: 'Hàm số y = ax² & Phương trình bậc hai', haTinhRef: 'Câu 5 đề Hà Tĩnh', kind: 'mcq', count: 35 },
    { id: 4, part: 'Phần I • Trắc nghiệm', code: 'Dạng 4', title: 'Tỉ số lượng giác & Tam giác vuông', haTinhRef: 'Câu 6 đề Hà Tĩnh', kind: 'mcq', count: 35 },
    { id: 5, part: 'Phần I • Trắc nghiệm', code: 'Dạng 5', title: 'Hình học không gian (Trụ, Nón, Cầu)', haTinhRef: 'Câu 7 đề Hà Tĩnh', kind: 'mcq', count: 35 },
    { id: 6, part: 'Phần I • Trắc nghiệm', code: 'Dạng 6', title: 'Thống kê & Xác suất cơ bản', haTinhRef: 'Câu 4 & 8 đề Hà Tĩnh', kind: 'mcq', count: 35 },
    { id: 7, part: 'Phần II • Tự luận', code: 'Dạng 7 (Câu 9)', title: 'Rút gọn biểu thức chứa căn bậc hai', haTinhRef: 'Câu 9 (1,0đ) Hà Tĩnh', kind: 'essay', count: 35 },
    { id: 8, part: 'Phần II • Tự luận', code: 'Dạng 8 (Câu 10)', title: 'Hệ thức Viète & Biểu thức nghiệm', haTinhRef: 'Câu 10 (1,0đ) Hà Tĩnh', kind: 'essay', count: 35 },
    { id: 9, part: 'Phần II • Tự luận', code: 'Dạng 9 (Câu 11)', title: 'Hệ phương trình bậc nhất hai ẩn', haTinhRef: 'Câu 11 (1,0đ) Hà Tĩnh', kind: 'essay', count: 35 },
    { id: 10, part: 'Phần II • Tự luận', code: 'Dạng 10 (Câu 12a)', title: 'Xác suất & Không gian mẫu', haTinhRef: 'Câu 12a (1,0đ) Hà Tĩnh', kind: 'essay', count: 35 },
    { id: 11, part: 'Phần II • Tự luận', code: 'Dạng 11 (Câu 12b)', title: 'Giải bài toán lập PT / Hệ PT', haTinhRef: 'Câu 12b (1,0đ) Hà Tĩnh', kind: 'essay', count: 35 },
    { id: 12, part: 'Phần II • Tự luận', code: 'Dạng 12 (Câu 13)', title: 'Hình học đường tròn & Tứ giác nội tiếp', haTinhRef: 'Câu 13 (2,0đ) Hà Tĩnh', kind: 'essay', count: 35 },
    { id: 13, part: 'Phần II • Tự luận', code: 'Dạng 13 (Câu 14a)', title: 'Cực trị hình học thực tế', haTinhRef: 'Câu 14a (0,5đ) Hà Tĩnh', kind: 'essay', count: 35 },
    { id: 14, part: 'Phần II • Tự luận', code: 'Dạng 14 (Câu 14b)', title: 'Bất đẳng thức & Cực trị đại số', haTinhRef: 'Câu 14b (0,5đ) Hà Tĩnh', kind: 'essay', count: 35 }
  ];

  function levelByIdx(idx) {
    if (idx < 10) return 'Nhận biết';
    if (idx < 23) return 'Thông hiểu';
    if (idx < 31) return 'Vận dụng';
    return 'Vận dụng cao';
  }

  // ==================== DẠNG 1: CĂN BẬC HAI ====================
  function genTopic1(rng, idx) {
    const sub = idx % 5;
    if (sub === 0) {
      const r = pick(rng, [2, 3, 5, 6, 7]);
      const m = randInt(rng, 2, 4);
      const n = randInt(rng, 1, 3);
      const a = randInt(rng, 2, 5);
      const c = randInt(rng, 1, 4);
      const sign = idx % 2 === 0 ? 1 : -1;
      const res = a * m + sign * c * n;
      const b1 = r * m * m;
      const b2 = r * n * n;
      const term1 = `${a}\\sqrt{${b1}}`;
      const term2 = c === 1 ? `\\sqrt{${b2}}` : `${c}\\sqrt{${b2}}`;
      const op = sign === 1 ? '+' : '-';
      const ans = fmtSqrtCoeff(res, r);
      const d1 = fmtSqrtCoeff(res + (sign === 1 ? 2 : -2) || 1, r);
      const d2 = fmtSqrtCoeff(Math.abs(a - sign * c) + 1, r);
      const d3 = String(Math.abs(res) + r);
      const mcq = makeMcqOptions(rng, `$${ans}$`, [`$${d1}$`, `$${d2}$`, `$${d3}$`]);
      return {
        level: 'Nhận biết', kind: 'mcq',
        prompt: `Kết quả rút gọn biểu thức $A = ${term1} ${op} ${term2}$ là:`,
        ...mcq,
        solution: `Ta có: $${term1} ${op} ${term2} = ${a}\\cdot ${m}\\sqrt{${r}} ${op} ${c === 1 ? '' : c + '\\cdot '}${n}\\sqrt{${r}} = ${a * m}\\sqrt{${r}} ${op} ${c * n}\\sqrt{${r}} = ${ans}$.`
      };
    }
    if (sub === 1) {
      const n = randInt(rng, 5, 19);
      const mode = idx % 3;
      if (mode === 0) {
        const val = n * n;
        const mcq = makeMcqOptions(rng, `$${n}$`, [`$-${n}$`, `$\\pm ${n}$`, `$${val}$`]);
        return {
          level: 'Nhận biết', kind: 'mcq',
          prompt: `Giá trị của căn bậc hai số học của $${val}$ bằng:`,
          ...mcq,
          solution: `Vì $${n} > 0$ và $${n}^2 = ${val}$ nên căn bậc hai số học của $${val}$ là $\\sqrt{${val}} = ${n}$.`
        };
      }
      if (mode === 1) {
        const val = n * n;
        const mcq = makeMcqOptions(rng, `$${n}$ và $-${n}$`, [`$${n}$`, `$-${n}$`, `$${val}$ và $-${val}$`]);
        return {
          level: 'Nhận biết', kind: 'mcq',
          prompt: `Các căn bậc hai của $${val}$ là:`,
          ...mcq,
          solution: `Số dương $${val}$ có đúng hai căn bậc hai đối nhau là $\\sqrt{${val}} = ${n}$ và $-\\sqrt{${val}} = -${n}$.`
        };
      }
      const k = randInt(rng, 2, 7);
      const sign = idx % 2 === 0 ? -1 : 1;
      const cube = sign * k * k * k;
      const ans = sign * k;
      const mcq = makeMcqOptions(rng, `$${ans}$`, [`$${-ans}$`, `$\\pm ${k}$`, `$${k * k}$`]);
      return {
        level: 'Thông hiểu', kind: 'mcq',
        prompt: `Giá trị của $\\sqrt[3]{${cube}}$ bằng:`,
        ...mcq,
        solution: `Ta có $(${ans})^3 = ${cube}$ nên $\\sqrt[3]{${cube}} = ${ans}$.`
      };
    }
    if (sub === 2) {
      const a = randInt(rng, 2, 6);
      const b = randInt(rng, a * a + 1, a * a + 7);
      // đảm bảo b không là số chính phương
      const bVal = Math.sqrt(b) === Math.floor(Math.sqrt(b)) ? b + 1 : b;
      const c = randInt(rng, 1, 5);
      // sqrt((a - sqrt(bVal))^2) + c = sqrt(bVal) - a + c (do a < sqrt(bVal))
      const tail = c - a;
      const ans = tail === 0 ? `\\sqrt{${bVal}}` : (tail > 0 ? `\\sqrt{${bVal}} + ${tail}` : `\\sqrt{${bVal}} - ${-tail}`);
      const wrong1 = (a + c) === 0 ? `-\\sqrt{${bVal}}` : `${a + c} - \\sqrt{${bVal}}`;
      const wrong2 = `\\sqrt{${bVal}} ${tail >= 0 ? '-' : '+'} ${Math.abs(tail) + 2}`;
      const wrong3 = `${a + c}`;
      const mcq = makeMcqOptions(rng, `$${ans}$`, [`$${wrong1}$`, `$${wrong2}$`, `$${wrong3}$`]);
      return {
        level: 'Thông hiểu', kind: 'mcq',
        prompt: `Giá trị của biểu thức $B = \\sqrt{(${a} - \\sqrt{${bVal}})^2} + ${c}$ là:`,
        ...mcq,
        solution: `Ta có $B = |${a} - \\sqrt{${bVal}}| + ${c}$. Vì $${a} = \\sqrt{${a * a}} < \\sqrt{${bVal}}$ nên $|${a} - \\sqrt{${bVal}}| = \\sqrt{${bVal}} - ${a}$. Do đó $B = \\sqrt{${bVal}} - ${a} + ${c} = ${ans}$.`
      };
    }
    if (sub === 3) {
      const neg = idx % 2 === 1;
      const a = neg ? -randInt(rng, 2, 6) : randInt(rng, 2, 6);
      const root = randInt(rng, -5, 6);
      const b = -a * root;
      const expr = b >= 0 ? `${a}x + ${b}` : `${a}x - ${-b}`;
      const inDenom = idx % 4 === 3;
      const ansSign = neg ? (inDenom ? '<' : '\\le') : (inDenom ? '>' : '\\ge');
      const w1 = neg ? (inDenom ? '>' : '\\ge') : (inDenom ? '<' : '\\le');
      const w2 = `${ansSign} ${root + 1}`;
      const w3 = `${w1} ${-root}`;
      const mcq = makeMcqOptions(rng, `$x ${ansSign} ${root}$`, [`$x ${w1} ${root}$`, `$x ${w2}$`, `$x ${w3}$`]);
      const condTex = inDenom ? `${expr} > 0` : `${expr} \\ge 0`;
      return {
        level: 'Thông hiểu', kind: 'mcq',
        prompt: `Điều kiện xác định của biểu thức $${inDenom ? `\\dfrac{1}{\\sqrt{${expr}}}` : `\\sqrt{${expr}}`}$ là:`,
        ...mcq,
        solution: `Biểu thức xác định khi $${condTex} \\Leftrightarrow ${a}x ${inDenom ? '>' : '\\ge'} ${-b} \\Leftrightarrow x ${ansSign} ${root}$ ${neg ? '(chia cả hai vế cho số âm nên đổi chiều bất đẳng thức)' : ''}.`
      };
    }
    // sub === 4: trục căn thức
    const m = randInt(rng, 2, 18);
    const sqM = Math.sqrt(m) === Math.floor(Math.sqrt(m)) ? m + 1 : m;
    const f = Frac.make(2, sqM - 1);
    const fW1 = Frac.make(2, sqM + 1);
    const fW2 = Frac.make(1, sqM - 1);
    const fW3 = Frac.mul(f, Frac.make(sqM, 1));
    const mcq = makeMcqOptions(rng, `$${Frac.tex(f)}$`, [`$${Frac.tex(fW1)}$`, `$${Frac.tex(fW2)}$`, `$${Frac.tex(fW3)}$`]);
    return {
      level: 'Vận dụng', kind: 'mcq',
      prompt: `Giá trị của biểu thức $C = \\dfrac{1}{\\sqrt{${sqM}} - 1} - \\dfrac{1}{\\sqrt{${sqM}} + 1}$ là:`,
      ...mcq,
      solution: `Quy đồng hoặc trục căn thức:\n$$C = \\dfrac{(\\sqrt{${sqM}} + 1) - (\\sqrt{${sqM}} - 1)}{(${sqM}) - 1} = \\dfrac{2}{${sqM - 1}} = ${Frac.tex(f)}.$$`
    };
  }

  // ==================== DẠNG 2: PT & BPT BẬC NHẤT ====================
  function genTopic2(rng, idx) {
    const sub = idx % 5;
    if (sub === 0) {
      const a = randInt(rng, 2, 9);
      const x0 = randInt(rng, -6, 8) || 3;
      const b = randInt(rng, -12, 12) || 4;
      const c = a * x0 + b;
      const lhs = `${a}x ${b >= 0 ? '+ ' + b : '- ' + (-b)} = ${c}`;
      const mcq = makeMcqOptions(rng, `$x = ${x0}$`, [`$x = ${-x0}$`, `$x = ${x0 + 2}$`, `$x = ${c - b}$`]);
      return {
        level: 'Nhận biết', kind: 'mcq',
        prompt: `Nghiệm của phương trình $${lhs}$ là:`,
        ...mcq,
        solution: `Ta có $${lhs} \\Leftrightarrow ${a}x = ${c - b} \\Leftrightarrow x = ${x0}$.`
      };
    }
    if (sub === 1) {
      const a = randInt(rng, 2, 7);
      const x0 = randInt(rng, -5, 8);
      const b = -a * x0;
      const op = pick(rng, ['<', '>', '\\le', '\\ge']);
      const oppOp = { '<': '>', '>': '<', '\\le': '\\ge', '\\ge': '\\le' }[op];
      const expr = b >= 0 ? `${a}x + ${b}` : `${a}x - ${-b}`;
      const mcq = makeMcqOptions(rng, `$x ${op} ${x0}$`, [`$x ${oppOp} ${x0}$`, `$x ${op} ${-x0}$`, `$x ${oppOp} ${x0 + a}$`]);
      return {
        level: 'Nhận biết', kind: 'mcq',
        prompt: `Nghiệm của bất phương trình $${expr} ${op} 0$ là:`,
        ...mcq,
        solution: `Ta có $${expr} ${op} 0 \\Leftrightarrow ${a}x ${op} ${-b} \\Leftrightarrow x ${op} ${x0}$.`
      };
    }
    if (sub === 2) {
      const a = -randInt(rng, 2, 6);
      const x0 = randInt(rng, -4, 7);
      const b = -a * x0;
      const op = pick(rng, ['<', '>', '\\le', '\\ge']);
      const flipped = { '<': '>', '>': '<', '\\le': '\\ge', '\\ge': '\\le' }[op];
      const expr = b >= 0 ? `${a}x + ${b}` : `${a}x - ${-b}`;
      const mcq = makeMcqOptions(rng, `$x ${flipped} ${x0}$`, [`$x ${op} ${x0}$`, `$x ${flipped} ${-x0}$`, `$x ${op} ${-x0}$`]);
      return {
        level: 'Thông hiểu', kind: 'mcq',
        prompt: `Nghiệm của bất phương trình $${expr} ${op} 0$ là:`,
        ...mcq,
        solution: `Ta có $${expr} ${op} 0 \\Leftrightarrow ${a}x ${op} ${-b}$. Chia hai vế cho $${a} < 0$ (đổi chiều) được $x ${flipped} ${x0}$.`
      };
    }
    if (sub === 3) {
      const a = randInt(rng, 1, 4);
      const r1 = randInt(rng, -5, 5);
      let r2 = randInt(rng, -5, 5);
      if (r2 === r1) r2 = r1 + 2;
      const c = randInt(rng, 1, 3);
      const b = -a * r1;
      const d = -c * r2;
      const eq = `(${a === 1 ? '' : a}x ${b >= 0 ? '+ ' + b : '- ' + (-b)})(${c === 1 ? '' : c}x ${d >= 0 ? '+ ' + d : '- ' + (-d)}) = 0`;
      const sum = r1 + r2;
      const mcq = makeMcqOptions(rng, `$${sum}$`, [`$${-sum}$`, `$${r1 * r2}$`, `$${sum + 2}$`]);
      return {
        level: 'Thông hiểu', kind: 'mcq',
        prompt: `Tổng các nghiệm của phương trình $${eq}$ là:`,
        ...mcq,
        solution: `Phương trình tích cho hai nghiệm $x_1 = ${r1}$ và $x_2 = ${r2}$. Vậy tổng các nghiệm là $${r1} + (${r2}) = ${sum}$.`
      };
    }
    // sub === 4: PT chứa ẩn ở mẫu
    const m = randInt(rng, 1, 4);
    const n = m + randInt(rng, 2, 5);
    const a = randInt(rng, 2, 5);
    const b = a + randInt(rng, 1, 3);
    // a/(x-m) = b/(x-n) => a(x-n) = b(x-m) => (b-a)x = bm - an
    const f = Frac.make(b * m - a * n, b - a);
    const fW1 = Frac.make(b * m + a * n, b - a);
    const fW2 = Frac.make(-(b * m - a * n), b - a);
    const fW3 = Frac.make(b * m - a * n, b + a);
    const mcq = makeMcqOptions(rng, `$x = ${Frac.tex(f)}$`, [`$x = ${Frac.tex(fW1)}$`, `$x = ${Frac.tex(fW2)}$`, `$x = ${Frac.tex(fW3)}$`]);
    return {
      level: 'Vận dụng', kind: 'mcq',
      prompt: `Nghiệm của phương trình $\\dfrac{${a}}{x - ${m}} = \\dfrac{${b}}{x - ${n}}$ là:`,
      ...mcq,
      solution: `ĐKXĐ: $x \\neq ${m}, x \\neq ${n}$. Quy đồng khử mẫu: $${a}(x - ${n}) = ${b}(x - ${m}) \\Leftrightarrow ${b - a}x = ${b * m - a * n} \\Leftrightarrow x = ${Frac.tex(f)}$ (thỏa mãn ĐKXĐ).`
    };
  }

  // ==================== DẠNG 3: HÀM SỐ y = ax^2 & PT BẬC HAI ====================
  function genTopic3(rng, idx) {
    const sub = idx % 5;
    if (sub === 0) {
      const a = pick(rng, [-3, -2, -1, 1, 2, 3, 4]);
      const x0 = pick(rng, [-2, -1, 1, 2, 3]);
      const y0 = a * x0 * x0;
      const aStr = a === 1 ? '' : (a === -1 ? '-' : String(a));
      const mcq = makeMcqOptions(rng, `$(${x0}; ${y0})$`, [
        `$(${x0}; ${-y0})$`,
        `$(${x0}; ${a * x0})$`,
        `$(${x0 + 1}; ${y0 + 1})$`
      ]);
      return {
        level: 'Nhận biết', kind: 'mcq',
        prompt: `Đồ thị của hàm số $y = ${aStr}x^2$ đi qua điểm nào sau đây?`,
        ...mcq,
        solution: `Thay $x = ${x0}$ vào hàm số ta được $y = ${a === 1 ? '' : (a + '\\cdot')}(${x0})^2 = ${y0}$. Vậy đồ thị đi qua điểm $(${x0}; ${y0})$.`
      };
    }
    if (sub === 1) {
      const a = pick(rng, [-4, -3, -2, 2, 3, 5]);
      const x0 = pick(rng, [-3, -2, 2, 3]);
      const y0 = a * x0 * x0;
      const mcq = makeMcqOptions(rng, `$a = ${a}$`, [`$a = ${-a}$`, `$a = ${a * 2}$`, `$a = ${y0 / x0}$`]);
      return {
        level: 'Thông hiểu', kind: 'mcq',
        prompt: `Biết đồ thị hàm số $y = ax^2$ đi qua điểm $M(${x0}; ${y0})$. Giá trị của hệ số $a$ là:`,
        ...mcq,
        solution: `Thay $x = ${x0}, y = ${y0}$ vào $y = ax^2$: $${y0} = a \\cdot (${x0})^2 = ${x0 * x0}a \\Rightarrow a = ${a}$.`
      };
    }
    if (sub === 2) {
      const a = pick(rng, [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
      const aStr = a === 1 ? '' : (a === -1 ? '-' : String(a));
      const dir = a > 0 ? 'đồng biến khi $x > 0$ và nghịch biến khi $x < 0$' : 'nghịch biến khi $x > 0$ và đồng biến khi $x < 0$';
      const wrong1 = a < 0 ? 'đồng biến khi $x > 0$ và nghịch biến khi $x < 0$' : 'nghịch biến khi $x > 0$ và đồng biến khi $x < 0$';
      const mcq = makeMcqOptions(rng, dir, [wrong1, 'luôn đồng biến trên $\\mathbb{R}$', 'luôn nghịch biến trên $\\mathbb{R}$']);
      return {
        level: 'Nhận biết', kind: 'mcq',
        prompt: `Hàm số $y = ${aStr}x^2$ có tính chất:`,
        ...mcq,
        solution: `Với $a = ${a} ${a > 0 ? '> 0' : '< 0'}$, hàm số $y = ${aStr}x^2$ ${dir}.`
      };
    }
    if (sub === 3) {
      const r1 = randInt(rng, -5, 5);
      let r2 = randInt(rng, -5, 5);
      if (r2 === r1) r2 = r1 + 3;
      const b = -(r1 + r2);
      const c = r1 * r2;
      const poly = fmtPoly(1, b, c);
      const minR = Math.min(r1, r2), maxR = Math.max(r1, r2);
      const mcq = makeMcqOptions(rng, `$x_1 = ${minR};\\; x_2 = ${maxR}$`, [
        `$x_1 = ${-maxR};\\; x_2 = ${-minR}$`,
        `$x_1 = ${minR - 1};\\; x_2 = ${maxR + 1}$`,
        'Phương trình vô nghiệm'
      ]);
      return {
        level: 'Thông hiểu', kind: 'mcq',
        prompt: `Tập nghiệm của phương trình $${poly} = 0$ là:`,
        ...mcq,
        solution: `Ta có $\\Delta = (${b})^2 - 4\\cdot(${c}) = ${b * b - 4 * c} > 0$, phương trình có hai nghiệm phân biệt $x_1 = ${minR}$ và $x_2 = ${maxR}$.`
      };
    }
    // sub === 4: giao điểm parabol và đường thẳng
    const r1 = randInt(rng, -3, 2);
    const r2 = r1 + randInt(rng, 2, 4);
    // x^2 = (r1+r2)x - r1*r2
    const m = r1 + r2;
    const n = -r1 * r2;
    const dStr = fmtPoly(0, m, n);
    const sumY = r1 * r1 + r2 * r2;
    const mcq = makeMcqOptions(rng, `$${sumY}$`, [`$${m}$`, `$${r1 * r2}$`, `$${sumY + 4}$`]);
    return {
      level: 'Vận dụng', kind: 'mcq',
      prompt: `Gọi $A(x_1; y_1)$ và $B(x_2; y_2)$ là hai giao điểm của parabol $(P): y = x^2$ và đường thẳng $(d): y = ${dStr}$. Giá trị của $y_1 + y_2$ là:`,
      ...mcq,
      solution: `Phương trình hoành độ giao điểm: $x^2 = ${dStr} \\Leftrightarrow x^2 - ${m}x ${n >= 0 ? '- ' + n : '+ ' + (-n)} = 0$, giải ra hai hoành độ $x_1 = ${r1}, x_2 = ${r2}$. Suy ra $y_1 = ${r1 * r1}, y_2 = ${r2 * r2} \\Rightarrow y_1 + y_2 = ${sumY}$.`
    };
  }

  // ==================== DẠNG 4: LƯỢNG GIÁC TAM GIÁC VUÔNG ====================
  const PYTH_TRIPLES = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [7, 24, 25], [9, 12, 15], [9, 40, 41]];
  function genTopic4(rng, idx) {
    const sub = idx % 5;
    if (sub === 0) {
      const [a, b, c] = pick(rng, PYTH_TRIPLES);
      const ratioName = pick(rng, ['sin C', 'cos C', 'tan C', 'sin B', 'cos B', 'tan B']);
      const map = {
        'sin C': Frac.make(a, c),
        'cos C': Frac.make(b, c),
        'tan C': Frac.make(a, b),
        'sin B': Frac.make(b, c),
        'cos B': Frac.make(a, c),
        'tan B': Frac.make(b, a)
      };
      const ansF = map[ratioName];
      const allVals = [Frac.make(a, c), Frac.make(b, c), Frac.make(a, b), Frac.make(b, a), Frac.make(c, a)];
      const dist = allVals.filter((f) => !Frac.eq(f, ansF)).map((f) => `$${Frac.tex(f)}$`);
      const mcq = makeMcqOptions(rng, `$${Frac.tex(ansF)}$`, dist);
      const giveHyp = idx % 2 === 1;
      const promptSides = giveHyp
        ? `Biết $AB = ${a}\\text{ cm}, BC = ${c}\\text{ cm}$.`
        : `Biết $AB = ${a}\\text{ cm}, AC = ${b}\\text{ cm}$.`;
      return {
        level: 'Nhận biết', kind: 'mcq',
        svg: svgRightTriangle({
          ab: `${a} cm`,
          ac: giveHyp ? '' : `${b} cm`,
          bc: giveHyp ? `${c} cm` : '',
          markAngle: ratioName.endsWith('C') ? 'C' : 'B'
        }),
        prompt: `Cho tam giác $ABC$ vuông tại $A$. ${promptSides} Giá trị $\\${ratioName}$ bằng:`,
        ...mcq,
        solution: `${giveHyp ? `Theo định lí Pytago: $AC = \\sqrt{BC^2 - AB^2} = \\sqrt{${c}^2 - ${a}^2} = ${b}\\text{ cm}$. ` : `Theo định lí Pytago: $BC = \\sqrt{AB^2 + AC^2} = \\sqrt{${a}^2 + ${b}^2} = ${c}\\text{ cm}$. `}Từ đó $\\${ratioName} = ${Frac.tex(ansF)}$.`
      };
    }
    if (sub === 1) {
      const [a, b, c] = pick(rng, PYTH_TRIPLES);
      const bh = Frac.make(a * a, c);
      const ch = Frac.make(b * b, c);
      const ah = Frac.make(a * b, c);
      const askAH = idx % 2 === 0;
      const ansF = askAH ? ah : bh;
      const mcq = makeMcqOptions(rng, `$${Frac.tex(ansF)}\\text{ cm}$`, [
        `$${Frac.tex(askAH ? bh : ah)}\\text{ cm}$`,
        `$${Frac.tex(ch)}\\text{ cm}$`,
        `$${Frac.tex(Frac.add(ansF, Frac.make(1, 2)))}\\text{ cm}$`
      ]);
      return {
        level: 'Thông hiểu', kind: 'mcq',
        svg: svgRightTriangle({ ab: `${a} cm`, ac: `${b} cm`, markAngle: '' }),
        prompt: `Cho $\\triangle ABC$ vuông tại $A$ có $AB = ${a}\\text{ cm}, AC = ${b}\\text{ cm}$, đường cao $AH$. Độ dài đoạn $${askAH ? 'AH' : 'BH'}$ bằng:`,
        ...mcq,
        solution: `Cạnh huyền $BC = ${c}\\text{ cm}$. ${askAH ? `Ta có $AH \\cdot BC = AB \\cdot AC \\Rightarrow AH = \\dfrac{${a}\\cdot ${b}}{${c}} = ${Frac.tex(ah)}\\text{ cm}$.` : `Theo hệ thức lượng: $AB^2 = BH \\cdot BC \\Rightarrow BH = \\dfrac{${a}^2}{${c}} = ${Frac.tex(bh)}\\text{ cm}$.`}`
      };
    }
    if (sub === 2) {
      const ang = pick(rng, [25, 30, 32, 35, 38, 40, 42, 45, 50, 55]);
      const comp = 90 - ang;
      const mode = idx % 2;
      if (mode === 0) {
        const mcq = makeMcqOptions(rng, `$\\cos ${comp}^\\circ$`, [`$\\sin ${comp}^\\circ$`, `$\\tan ${comp}^\\circ$`, `$\\cos ${ang}^\\circ$`]);
        return {
          level: 'Nhận biết', kind: 'mcq',
          prompt: `Giá trị của $\\sin ${ang}^\\circ$ bằng:`,
          ...mcq,
          solution: `Vì $${ang}^\\circ + ${comp}^\\circ = 90^\\circ$ là hai góc phụ nhau nên $\\sin ${ang}^\\circ = \\cos ${comp}^\\circ$.`
        };
      }
      const k = randInt(rng, 2, 5);
      const ans = k + 1;
      const mcq = makeMcqOptions(rng, `$${ans}$`, [`$${k}$`, `$${k - 1}$`, `$${2 * k}$`]);
      return {
        level: 'Thông hiểu', kind: 'mcq',
        prompt: `Giá trị của biểu thức $M = \\sin^2 ${ang}^\\circ + \\cos^2 ${ang}^\\circ + ${k}\\tan ${ang}^\\circ \\cdot \\cot ${ang}^\\circ$ là:`,
        ...mcq,
        solution: `Ta có $\\sin^2 ${ang}^\\circ + \\cos^2 ${ang}^\\circ = 1$ và $\\tan ${ang}^\\circ \\cdot \\cot ${ang}^\\circ = 1$, suy ra $M = 1 + ${k}\\cdot 1 = ${ans}$.`
      };
    }
    if (sub === 3) {
      const ang = pick(rng, [30, 45, 60]);
      const hyp = pick(rng, [6, 8, 10, 12, 16]);
      const is30 = ang === 30, is60 = ang === 60;
      const ansTex = is30 ? `${hyp / 2}` : (is60 ? `${hyp / 2}\\sqrt{3}` : `${hyp / 2}\\sqrt{2}`);
      const w1 = is30 ? `${hyp / 2}\\sqrt{3}` : `${hyp / 2}`;
      const w2 = `${hyp}\\sqrt{2}`;
      const w3 = `${hyp / 2}\\sqrt{5}`;
      const mcq = makeMcqOptions(rng, `$${ansTex}\\text{ cm}$`, [`$${w1}\\text{ cm}$`, `$${w2}\\text{ cm}$`, `$${w3}\\text{ cm}$`]);
      return {
        level: 'Thông hiểu', kind: 'mcq',
        svg: svgRightTriangle({ bc: `${hyp} cm`, markAngle: 'C' }),
        prompt: `Cho $\\triangle ABC$ vuông tại $A$ có $BC = ${hyp}\\text{ cm}$ và $\\widehat{C} = ${ang}^\\circ$. Độ dài cạnh $AB$ bằng:`,
        ...mcq,
        solution: `Trong tam giác vuông $ABC$, ta có $AB = BC \\cdot \\sin C = ${hyp} \\cdot \\sin ${ang}^\\circ = ${ansTex}\\text{ cm}$.`
      };
    }
    // sub === 4: bài toán thực tế
    const dist = pick(rng, [6, 8, 10, 12, 15, 20]);
    const ang = pick(rng, [30, 35, 38, 40, 42, 48, 52, 60]);
    const h = (dist * Math.tan(ang * Math.PI / 180)).toFixed(2);
    const hNum = parseFloat(h);
    const mcq = makeMcqOptions(rng, `$${h.replace('.', ',')}\\text{ m}$`, [
      `$${(hNum + 1.45).toFixed(2).replace('.', ',')}\\text{ m}$`,
      `$${(Math.max(1, hNum - 1.32)).toFixed(2).replace('.', ',')}\\text{ m}$`,
      `$${(dist * Math.sin(ang * Math.PI / 180)).toFixed(2).replace('.', ',')}\\text{ m}$`
    ]);
    return {
      level: 'Vận dụng', kind: 'mcq',
      prompt: `Một cột đèn có bóng trên mặt đất dài $${dist}\\text{ m}$. Các tia nắng mặt trời tạo với mặt đất một góc $${ang}^\\circ$. Chiều cao cột đèn (làm tròn đến 2 chữ số thập phân) xấp xỉ:`,
      ...mcq,
      solution: `Chiều cao cột đèn là $h = ${dist} \\cdot \\tan ${ang}^\\circ \\approx ${h.replace('.', ',')}\\text{ m}$.`
    };
  }

  // ==================== DẠNG 5: HÌNH HỌC KHÔNG GIAN ====================
  function genTopic5(rng, idx) {
    const sub = idx % 5;
    if (sub === 0) {
      const r = randInt(rng, 2, 9);
      const askVol = idx % 2 === 1 && r % 3 === 0;
      if (askVol) {
        const coeff = (4 * r * r * r) / 3;
        const mcq = makeMcqOptions(rng, `$${coeff}\\pi\\text{ cm}^3$`, [
          `$${4 * r * r}\\pi\\text{ cm}^3$`, `$${coeff}\\text{ cm}^3$`, `$${2 * coeff}\\pi\\text{ cm}^3$`
        ]);
        return {
          level: 'Nhận biết', kind: 'mcq', svg: svgSolid({ kind: 'sphere', rText: `${r} cm` }),
          prompt: `Một hình cầu có bán kính $R = ${r}\\text{ cm}$. Thể tích của hình cầu đó bằng:`,
          ...mcq,
          solution: `Thể tích hình cầu: $V = \\dfrac{4}{3}\\pi R^3 = \\dfrac{4}{3}\\pi \\cdot ${r}^3 = ${coeff}\\pi\\text{ cm}^3$.`
        };
      }
      const coeff = 4 * r * r;
      const mcq = makeMcqOptions(rng, `$${coeff}\\pi\\text{ cm}^2$`, [
        `$${2 * r * r}\\pi\\text{ cm}^2$`, `$${r * r}\\pi\\text{ cm}^2$`, `$${coeff}\\text{ cm}^2$`
      ]);
      return {
        level: 'Nhận biết', kind: 'mcq', svg: svgSolid({ kind: 'sphere', rText: `${r} cm` }),
        prompt: `Một hình cầu có bán kính bằng $${r}\\text{ cm}$. Diện tích mặt cầu đó bằng:`,
        ...mcq,
        solution: `Diện tích mặt cầu: $S = 4\\pi R^2 = 4\\pi \\cdot ${r}^2 = ${coeff}\\pi\\text{ cm}^2$.`
      };
    }
    if (sub === 1) {
      const r = randInt(rng, 2, 7);
      const h = randInt(rng, 4, 12);
      const askVol = idx % 2 === 1;
      if (askVol) {
        const v = r * r * h;
        const mcq = makeMcqOptions(rng, `$${v}\\pi\\text{ cm}^3$`, [
          `$${2 * r * h}\\pi\\text{ cm}^3$`, `$${Math.round(v / 3) || v + 2}\\pi\\text{ cm}^3$`, `$${v}\\text{ cm}^3$`
        ]);
        return {
          level: 'Nhận biết', kind: 'mcq', svg: svgSolid({ kind: 'cylinder', rText: `${r} cm`, hText: `${h} cm` }),
          prompt: `Một hình trụ có bán kính đáy $r = ${r}\\text{ cm}$ và chiều cao $h = ${h}\\text{ cm}$. Thể tích hình trụ bằng:`,
          ...mcq,
          solution: `Thể tích hình trụ: $V = \\pi r^2 h = \\pi \\cdot ${r}^2 \\cdot ${h} = ${v}\\pi\\text{ cm}^3$.`
        };
      }
      const s = 2 * r * h;
      const mcq = makeMcqOptions(rng, `$${s}\\pi\\text{ cm}^2$`, [
        `$${r * h}\\pi\\text{ cm}^2$`, `$${r * r * h}\\pi\\text{ cm}^2$`, `$${2 * r * (r + h)}\\pi\\text{ cm}^2$`
      ]);
      return {
        level: 'Nhận biết', kind: 'mcq', svg: svgSolid({ kind: 'cylinder', rText: `${r} cm`, hText: `${h} cm` }),
        prompt: `Một hình trụ có bán kính đáy $r = ${r}\\text{ cm}$, chiều cao $h = ${h}\\text{ cm}$. Diện tích xung quanh hình trụ bằng:`,
        ...mcq,
        solution: `Diện tích xung quanh hình trụ: $S_{xq} = 2\\pi r h = 2\\pi \\cdot ${r} \\cdot ${h} = ${s}\\pi\\text{ cm}^2$.`
      };
    }
    if (sub === 2) {
      const [r, h, l] = pick(rng, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]);
      const askSxq = idx % 2 === 0;
      if (askSxq) {
        const s = r * l;
        const mcq = makeMcqOptions(rng, `$${s}\\pi\\text{ cm}^2$`, [
          `$${r * h}\\pi\\text{ cm}^2$`, `$${2 * r * l}\\pi\\text{ cm}^2$`, `$${r * (r + l)}\\pi\\text{ cm}^2$`
        ]);
        return {
          level: 'Thông hiểu', kind: 'mcq', svg: svgSolid({ kind: 'cone', rText: `${r} cm`, hText: `${h} cm` }),
          prompt: `Một hình nón có bán kính đáy $r = ${r}\\text{ cm}$, chiều cao $h = ${h}\\text{ cm}$. Diện tích xung quanh của hình nón bằng:`,
          ...mcq,
          solution: `Độ dài đường sinh $l = \\sqrt{r^2 + h^2} = \\sqrt{${r}^2 + ${h}^2} = ${l}\\text{ cm}$. Vậy $S_{xq} = \\pi r l = \\pi \\cdot ${r} \\cdot ${l} = ${s}\\pi\\text{ cm}^2$.`
        };
      }
      const v = (r * r * h) / 3;
      const mcq = makeMcqOptions(rng, `$${v}\\pi\\text{ cm}^3$`, [
        `$${r * r * h}\\pi\\text{ cm}^3$`, `$${r * l}\\pi\\text{ cm}^3$`, `$${2 * v}\\pi\\text{ cm}^3$`
      ]);
      return {
        level: 'Thông hiểu', kind: 'mcq', svg: svgSolid({ kind: 'cone', rText: `${r} cm`, hText: `${h} cm` }),
        prompt: `Một hình nón có bán kính đáy $r = ${r}\\text{ cm}$ và chiều cao $h = ${h}\\text{ cm}$. Thể tích của hình nón bằng:`,
        ...mcq,
        solution: `Thể tích hình nón: $V = \\dfrac{1}{3}\\pi r^2 h = \\dfrac{1}{3}\\pi \\cdot ${r}^2 \\cdot ${h} = ${v}\\pi\\text{ cm}^3$.`
      };
    }
    if (sub === 3) {
      const r = randInt(rng, 3, 7);
      const h = randInt(rng, 5, 11);
      const sxq = 2 * r * h;
      const mcq = makeMcqOptions(rng, `$${h}\\text{ cm}$`, [`$${2 * h}\\text{ cm}$`, `$${h + 2}\\text{ cm}$`, `$${Math.max(2, h - 2)}\\text{ cm}$`]);
      return {
        level: 'Vận dụng', kind: 'mcq',
        prompt: `Một hình trụ có diện tích xung quanh bằng $${sxq}\\pi\\text{ cm}^2$ và bán kính đáy bằng $${r}\\text{ cm}$. Chiều cao của hình trụ là:`,
        ...mcq,
        solution: `Từ $S_{xq} = 2\\pi r h \\Rightarrow h = \\dfrac{S_{xq}}{2\\pi r} = \\dfrac{${sxq}\\pi}{2\\pi \\cdot ${r}} = ${h}\\text{ cm}$.`
      };
    }
    // sub === 4: cung tròn & hình quạt
    const R = pick(rng, [6, 9, 12, 18]);
    const n = pick(rng, [30, 40, 60, 90, 120]);
    const f = Frac.make(R * R * n, 360);
    const lF = Frac.make(R * n, 180);
    const mcq = makeMcqOptions(rng, `$${Frac.tex(f)}\\pi\\text{ cm}^2$`, [
      `$${Frac.tex(lF)}\\pi\\text{ cm}^2$`,
      `$${Frac.tex(Frac.mul(f, Frac.make(2, 1)))}\\pi\\text{ cm}^2$`,
      `$${R * R}\\pi\\text{ cm}^2$`
    ]);
    return {
      level: 'Thông hiểu', kind: 'mcq',
      prompt: `Diện tích hình quạt tròn bán kính $R = ${R}\\text{ cm}$ ứng với cung có số đo $${n}^\\circ$ bằng:`,
      ...mcq,
      solution: `Áp dụng công thức $S_q = \\dfrac{\\pi R^2 n}{360} = \\dfrac{\\pi \\cdot ${R}^2 \\cdot ${n}}{360} = ${Frac.tex(f)}\\pi\\text{ cm}^2$.`
    };
  }

  // ==================== DẠNG 6: THỐNG KÊ & XÁC SUẤT CƠ BẢN ====================
  function genTopic6(rng, idx) {
    const sub = idx % 5;
    if (sub === 0) {
      const mode = idx % 3;
      if (mode === 0) {
        const n = randInt(rng, 4, 15);
        const mcq = makeMcqOptions(rng, `$${n}$`, [`$${n - 1}$`, `$${n + 2}$`, `$1$`]);
        return {
          level: 'Nhận biết', kind: 'mcq',
          prompt: `Một hộp đựng $${n}$ thẻ cùng loại được đánh số từ $1$ đến $${n}$. Rút ngẫu nhiên một thẻ từ hộp. Số phần tử của không gian mẫu là:`,
          ...mcq,
          solution: `Vì rút ngẫu nhiên $1$ thẻ trong $${n}$ thẻ đánh số từ $1$ đến $${n}$ nên có $${n}$ kết quả có thể xảy ra: $n(\\Omega) = ${n}$.`
        };
      }
      if (mode === 1) {
        const coins = pick(rng, [1, 2, 3]);
        const ans = Math.pow(2, coins);
        const mcq = makeMcqOptions(rng, `$${ans}$`, [`$${ans + 2}$`, `$${coins * 2 + 1}$`, `$6$`]);
        return {
          level: 'Nhận biết', kind: 'mcq',
          prompt: `Tung một đồng xu cân đối $${coins}$ lần liên tiếp. Số phần tử của không gian mẫu là:`,
          ...mcq,
          solution: `Mỗi lần tung có $2$ khả năng (Sấp hoặc Ngửa), suy ra $n(\\Omega) = 2^{${coins}} = ${ans}$.`
        };
      }
      const dice = idx % 2 === 0 ? 1 : 2;
      const ans = dice === 1 ? 6 : 36;
      const mcq = makeMcqOptions(rng, `$${ans}$`, [`$${dice === 1 ? 12 : 12}$`, `$${dice === 1 ? 4 : 18}$`, `$${dice === 1 ? 2 : 6}$`]);
      return {
        level: 'Nhận biết', kind: 'mcq',
        prompt: `Gieo một con xúc xắc cân đối đồng chất $${dice}$ lần. Số phần tử của không gian mẫu là:`,
        ...mcq,
        solution: `Mỗi lần gieo có $6$ mặt, do đó $n(\\Omega) = 6^{${dice}} = ${ans}$.`
      };
    }
    if (sub === 1 || sub === 4) {
      // Bảng tần số -> tần số tương đối %
      const total = pick(rng, [50, 100, 200, 40]);
      const base = [12, 16, 22, 18, 28, 4];
      const scale = total / 100;
      const freqs = base.map((v, i) => i === 5 ? total - base.slice(0, 5).reduce((s, x) => s + Math.round(x * scale), 0) : Math.round(v * scale));
      const vals = [5, 6, 7, 8, 9, 10];
      const targetIdx = randInt(rng, 0, 5);
      const targetFreq = freqs[targetIdx];
      const pct = (targetFreq * 100) / total;
      const pctStr = Number.isInteger(pct) ? `${pct}\\%` : `${pct.toFixed(1).replace('.', ',')}\\%`;
      const table = `<table class="mini-table"><tr><th>Điểm</th>${vals.map((v) => `<td>${v}</td>`).join('')}</tr><tr><th>Tần số</th>${freqs.map((f) => `<td>${f}</td>`).join('')}</tr></table>`;
      if (sub === 1) {
        const mcq = makeMcqOptions(rng, `$${pctStr}$`, [
          `$${targetFreq}\\%$`, `$${pct + 10}\\%$`, `$${Math.max(2, pct - 5)}\\%$`
        ]);
        return {
          level: 'Thông hiểu', kind: 'mcq',
          htmlExtra: table,
          prompt: `Bảng thống kê điểm kiểm tra của $${total}$ học sinh khối $9$ như trên. Điểm $${vals[targetIdx]}$ có tần số tương đối là:`,
          ...mcq,
          solution: `Tổng số học sinh $N = ${total}$, điểm $${vals[targetIdx]}$ xuất hiện $m = ${targetFreq}$ lần. Tần số tương đối: $f = \\dfrac{${targetFreq}}{${total}} \\cdot 100\\% = ${pctStr}$.`
        };
      }
      // sub === 4: hỏi cỡ mẫu hoặc tần số còn thiếu
      const hideIdx = randInt(rng, 1, 4);
      const hiddenVal = freqs[hideIdx];
      const tableMiss = `<table class="mini-table"><tr><th>Điểm</th>${vals.map((v) => `<td>${v}</td>`).join('')}</tr><tr><th>Tần số</th>${freqs.map((f, i) => `<td>${i === hideIdx ? '?' : f}</td>`).join('')}</tr></table>`;
      const mcq = makeMcqOptions(rng, `$${hiddenVal}$`, [`$${hiddenVal + 3}$`, `$${Math.max(1, hiddenVal - 2)}$`, `$${hiddenVal + 6}$`]);
      return {
        level: 'Thông hiểu', kind: 'mcq',
        htmlExtra: tableMiss,
        prompt: `Bảng tần số điểm kiểm tra của $${total}$ học sinh có một ô bị mờ (kí hiệu "?"). Giá trị của ô đó là:`,
        ...mcq,
        solution: `Tổng các tần số bằng cỡ mẫu $N = ${total}$, nên giá trị cần tìm là $${total} - (${freqs.filter((_, i) => i !== hideIdx).join(' + ')}) = ${hiddenVal}$.`
      };
    }
    if (sub === 2) {
      // Đếm tần số từ bảng dữ liệu thô (kiểu Hà Tĩnh 2025)
      const choices = [37, 38, 39, 40, 41];
      const target = pick(rng, [38, 39, 40]);
      const data = Array.from({ length: 16 }, () => pick(rng, choices));
      const freq = data.filter((v) => v === target).length;
      const tbl = `<table class="mini-table"><tr>${data.slice(0, 8).map((v) => `<td>${v}</td>`).join('')}</tr><tr>${data.slice(8).map((v) => `<td>${v}</td>`).join('')}</tr></table>`;
      const mcq = makeMcqOptions(rng, `$${freq}$`, [`$${freq + 1}$`, `$${Math.max(0, freq - 1)}$`, `$${freq + 2}$`]);
      return {
        level: 'Nhận biết', kind: 'mcq',
        htmlExtra: tbl,
        prompt: `Khảo sát cỡ giày của $16$ bạn nam thu được bảng số liệu trên. Tần số của giá trị cỡ giày $${target}$ là:`,
        ...mcq,
        solution: `Đếm trực tiếp trong $16$ số liệu ở bảng trên, giá trị $${target}$ xuất hiện đúng $${freq}$ lần.`
      };
    }
    // sub === 3: xác suất biến cố 1 phép thử
    const n = pick(rng, [6, 8, 9, 10, 12, 15]);
    const k = pick(rng, [2, 3, 4]);
    const fav = Math.floor(n / k);
    const pF = Frac.make(fav, n);
    const mcq = makeMcqOptions(rng, `$${Frac.tex(pF)}$`, [
      `$${Frac.tex(Frac.make(fav + 1, n))}$`,
      `$${Frac.tex(Frac.make(1, n))}$`,
      `$${Frac.tex(Frac.make(n - fav, n))}$`
    ]);
    return {
      level: 'Thông hiểu', kind: 'mcq',
      prompt: `Một hộp có $${n}$ thẻ giống nhau đánh số từ $1$ đến $${n}$. Rút ngẫu nhiên $1$ thẻ. Xác suất để số trên thẻ rút được chia hết cho $${k}$ là:`,
      ...mcq,
      solution: `Có $n(\\Omega) = ${n}$. Các số từ $1$ đến $${n}$ chia hết cho $${k}$ gồm $${Array.from({ length: fav }, (_, i) => (i + 1) * k).join('; ')}$, có $${fav}$ số. Vậy $P = \\dfrac{${fav}}{${n}} = ${Frac.tex(pF)}$.`
    };
  }

  // ==================== DẠNG 7 (CÂU 9): RÚT GỌN BIỂU THỨC ====================
  function genTopic7(rng, idx) {
    const sub = idx % 5;
    const m = pick(rng, [1, 2, 3, 4, 5, 6, 7]);
    const m2 = m * m;
    if (sub === 0) {
      // Kiểu Hà Tĩnh 2026: (a/(sqrt(x)+m) + am/(x-m^2)) * (x-m^2)/(kx) = a/(k*sqrt(x))
      const a = randInt(rng, 1, 5);
      const k = randInt(rng, 2, 6);
      const b = a * m;
      const ansF = Frac.make(a, k);
      const ansTex = `\\dfrac{${ansF.n}}{${ansF.d === 1 ? '' : ansF.d}\\sqrt{x}}`;
      const xTest = pick(rng, [4, 9, 16, 25, 36].filter((v) => v !== m2));
      const valAtTest = Frac.div(ansF, Frac.make(Math.sqrt(xTest), 1));
      return {
        level: idx < 15 ? 'Thông hiểu' : 'Vận dụng', kind: 'essay',
        prompt: `Cho $x > 0$ và $x \\neq ${m2}$. Rút gọn biểu thức:\n$$A = \\left(\\dfrac{${a}}{\\sqrt{x} + ${m}} + \\dfrac{${b}}{x - ${m2}}\\right) \\cdot \\dfrac{x - ${m2}}{${k}x}.$$`,
        checkHint: `Tính giá trị $A$ tại $x = ${xTest}$ (nhập số hoặc phân số):`,
        expectedNumber: Frac.val(valAtTest),
        expectedText: `$A = ${ansTex}$`,
        solution: `Với $x > 0$ và $x \\neq ${m2}$, ta có $x - ${m2} = (\\sqrt{x} - ${m})(\\sqrt{x} + ${m})$:\n` +
          `$$A = \\left[\\dfrac{${a}(\\sqrt{x} - ${m}) + ${b}}{(\\sqrt{x} - ${m})(\\sqrt{x} + ${m})}\\right] \\cdot \\dfrac{x - ${m2}}{${k}x}$$\n` +
          `$$= \\dfrac{${a}\\sqrt{x} - ${b} + ${b}}{x - ${m2}} \\cdot \\dfrac{x - ${m2}}{${k}x} = \\dfrac{${a}\\sqrt{x}}{${k}x} = ${ansTex}.$$\n` +
          `Kiểm tra tại $x = ${xTest}$: $A = ${Frac.tex(valAtTest)}$.`
      };
    }
    if (sub === 1) {
      // Kiểu Hà Tĩnh 2025: (a*sqrt(x)/(sqrt(x)+m) + am/(sqrt(x)-m)) * (sqrt(x)+m)/(x+m^2) = a/(sqrt(x)-m)
      const a = randInt(rng, 1, 4);
      const am = a * m;
      const xTest = pick(rng, [4, 9, 16, 25, 36].filter((v) => v !== m2));
      const valAtTest = Frac.make(a, Math.sqrt(xTest) - m);
      return {
        level: 'Thông hiểu', kind: 'essay',
        prompt: `Cho $x \\ge 0$ và $x \\neq ${m2}$. Rút gọn biểu thức:\n$$A = \\left(\\dfrac{${a === 1 ? '' : a}\\sqrt{x}}{\\sqrt{x} + ${m}} + \\dfrac{${am}}{\\sqrt{x} - ${m}}\\right) \\cdot \\dfrac{\\sqrt{x} + ${m}}{x + ${m2}}.$$`,
        checkHint: `Tính giá trị $A$ tại $x = ${xTest}$:`,
        expectedNumber: Frac.val(valAtTest),
        expectedText: `$A = \\dfrac{${a}}{\\sqrt{x} - ${m}}$`,
        solution: `Với $x \\ge 0, x \\neq ${m2}$:\n` +
          `$$A = \\dfrac{${a === 1 ? '' : a}\\sqrt{x}(\\sqrt{x} - ${m}) + ${am}(\\sqrt{x} + ${m})}{(\\sqrt{x} + ${m})(\\sqrt{x} - ${m})} \\cdot \\dfrac{\\sqrt{x} + ${m}}{x + ${m2}}$$\n` +
          `$$= \\dfrac{${a === 1 ? '' : a}(x - ${m}\\sqrt{x} + ${m}\\sqrt{x} + ${m2})}{(\\sqrt{x} + ${m})(\\sqrt{x} - ${m})} \\cdot \\dfrac{\\sqrt{x} + ${m}}{x + ${m2}} = \\dfrac{${a}}{\\sqrt{x} - ${m}}.$$\n` +
          `Kiểm tra tại $x = ${xTest}$: $A = ${Frac.tex(valAtTest)}$.`
      };
    }
    if (sub === 2) {
      const k = randInt(rng, 2, 7);
      const xTest = pick(rng, [4, 9, 16, 25, 36].filter((v) => v !== m2));
      return {
        level: 'Thông hiểu', kind: 'essay',
        prompt: `Cho $x \\ge 0$ và $x \\neq ${m2}$. Rút gọn biểu thức:\n$$B = \\left(\\dfrac{\\sqrt{x}}{\\sqrt{x} - ${m}} - \\dfrac{${m}}{\\sqrt{x} + ${m}}\\right) \\cdot \\dfrac{${k}(x - ${m2})}{x + ${m2}}.$$`,
        checkHint: `Tính giá trị của $B$ tại $x = ${xTest}$:`,
        expectedNumber: k,
        expectedText: `$B = ${k}$`,
        solution: `Với $x \\ge 0, x \\neq ${m2}$:\n` +
          `$$B = \\dfrac{\\sqrt{x}(\\sqrt{x} + ${m}) - ${m}(\\sqrt{x} - ${m})}{x - ${m2}} \\cdot \\dfrac{${k}(x - ${m2})}{x + ${m2}} = \\dfrac{x + ${m2}}{x - ${m2}} \\cdot \\dfrac{${k}(x - ${m2})}{x + ${m2}} = ${k}.$$`
      };
    }
    if (sub === 3) {
      // ((sqrt(x)+m)/(sqrt(x)-m) - (sqrt(x)-m)/(sqrt(x)+m)) * (x-m^2)/(k*sqrt(x)) = 4m/k
      const k = pick(rng, [2, 4]);
      const f = Frac.make(4 * m, k);
      const xTest = pick(rng, [4, 9, 16, 25].filter((v) => v !== m2));
      return {
        level: 'Vận dụng', kind: 'essay',
        prompt: `Cho $x > 0$ và $x \\neq ${m2}$. Rút gọn biểu thức:\n$$C = \\left(\\dfrac{\\sqrt{x} + ${m}}{\\sqrt{x} - ${m}} - \\dfrac{\\sqrt{x} - ${m}}{\\sqrt{x} + ${m}}\\right) \\cdot \\dfrac{x - ${m2}}{${k}\\sqrt{x}}.$$`,
        checkHint: `Giá trị rút gọn không đổi của $C$ là:`,
        expectedNumber: Frac.val(f),
        expectedText: `$C = ${Frac.tex(f)}$`,
        solution: `Với $x > 0, x \\neq ${m2}$:\n` +
          `$$C = \\dfrac{(\\sqrt{x}+${m})^2 - (\\sqrt{x}-${m})^2}{x - ${m2}} \\cdot \\dfrac{x - ${m2}}{${k}\\sqrt{x}} = \\dfrac{${4 * m}\\sqrt{x}}{${k}\\sqrt{x}} = ${Frac.tex(f)}.$$\n` +
          `(Thử tại $x = ${xTest}$ vẫn cho kết quả $${Frac.tex(f)}$).`
      };
    }
    // sub === 4: (1/(sqrt(x)-m) + 1/(sqrt(x)+m)) : (2*sqrt(x)/(x - m^2)) = 1 hoặc * (sqrt(x)-m)/2 = sqrt(x)/(sqrt(x)+m)
    const a = randInt(rng, 2, 4);
    const xTest = pick(rng, [4, 9, 16, 25].filter((v) => v !== m2));
    const valAtTest = Frac.make(a * Math.sqrt(xTest), Math.sqrt(xTest) + m);
    return {
      level: 'Vận dụng', kind: 'essay',
      prompt: `Cho $x \\ge 0$ và $x \\neq ${m2}$. Rút gọn biểu thức:\n$$D = \\left(\\dfrac{1}{\\sqrt{x} - ${m}} + \\dfrac{1}{\\sqrt{x} + ${m}}\\right) \\cdot \\dfrac{${a}(\\sqrt{x} - ${m})}{2}.$$`,
      checkHint: `Tính giá trị $D$ tại $x = ${xTest}$:`,
      expectedNumber: Frac.val(valAtTest),
      expectedText: `$D = \\dfrac{${a}\\sqrt{x}}{\\sqrt{x} + ${m}}$`,
      solution: `Với $x \\ge 0, x \\neq ${m2}$:\n` +
        `$$D = \\dfrac{(\\sqrt{x} + ${m}) + (\\sqrt{x} - ${m})}{(\\sqrt{x} - ${m})(\\sqrt{x} + ${m})} \\cdot \\dfrac{${a}(\\sqrt{x} - ${m})}{2} = \\dfrac{2\\sqrt{x}}{(\\sqrt{x} - ${m})(\\sqrt{x} + ${m})} \\cdot \\dfrac{${a}(\\sqrt{x} - ${m})}{2} = \\dfrac{${a}\\sqrt{x}}{\\sqrt{x} + ${m}}.$$\n` +
        `Tại $x = ${xTest}$: $D = ${Frac.tex(valAtTest)}$.`
    };
  }

  // ==================== DẠNG 8 (CÂU 10): ĐỊNH LÍ VIÈTE ====================
  function genTopic8(rng, idx) {
    const sub = idx % 5;
    // Chọn PT x^2 + b*x + c = 0 với c < 0 (luôn có 2 nghiệm phân biệt vì ac < 0) hoặc b^2 - 4c > 0 và không chính phương
    let b, c, delta;
    do {
      b = pick(rng, [-7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
      c = -randInt(rng, 2, 8);
      delta = b * b - 4 * c;
    } while (delta <= 0);
    const S = -b; // x1 + x2
    const P = c;  // x1 * x2
    const eqTex = fmtPoly(1, b, c) + ' = 0';

    if (sub === 0) {
      // Kiểu Hà Tĩnh 2026: T = k*x1/(x2+p) + k*x2/(x1+p)
      let p = pick(rng, [1, 2, -1, 3]);
      if (P + p * S + p * p === 0) p += 2;
      const k = randInt(rng, 1, 3);
      // T = k * [x1(x1+p) + x2(x2+p)] / [(x2+p)(x1+p)]
      // = k * (S^2 - 2P + pS) / (P + pS + p^2)
      const num = k * (S * S - 2 * P + p * S);
      const den = P + p * S + p * p;
      const ans = Frac.make(num, den);
      const pTex = p >= 0 ? `+ ${p}` : `- ${-p}`;
      const kStr = k === 1 ? '' : String(k);
      return {
        level: 'Vận dụng', kind: 'essay',
        prompt: `Biết phương trình $${eqTex}$ có hai nghiệm $x_1, x_2$. Không giải phương trình, tính giá trị của biểu thức:\n$$T = \\dfrac{${kStr}x_1}{x_2 ${pTex}} + \\dfrac{${kStr}x_2}{x_1 ${pTex}}.$$`,
        checkHint: `Nhập giá trị biểu thức $T$ (số nguyên hoặc phân số a/b):`,
        expectedNumber: Frac.val(ans),
        expectedText: `$T = ${Frac.tex(ans)}$`,
        solution: `Do $a\\cdot c = 1 \\cdot (${c}) < 0$ nên phương trình có hai nghiệm phân biệt $x_1, x_2$. Theo định lí Viète: $x_1 + x_2 = ${S}$ và $x_1 x_2 = ${P}$.\n` +
          `Ta có: $(x_2 ${pTex})(x_1 ${pTex}) = x_1x_2 ${p >= 0 ? `+ ${p}` : `- ${-p}`}(x_1+x_2) + ${p * p} = ${P} + ${p}\\cdot(${S}) + ${p * p} = ${den} \\neq 0$.\n` +
          `Tử số quy đồng: $${kStr}\\left[(x_1^2 + x_2^2) ${p >= 0 ? `+ ${p}` : `- ${-p}`}(x_1+x_2)\\right] = ${kStr}\\left[(x_1+x_2)^2 - 2x_1x_2 ${p >= 0 ? `+ ${p}` : `- ${-p}`}(x_1+x_2)\\right] = ${num}$.\n` +
          `Vậy $T = ${Frac.tex(ans)}$.`
      };
    }
    if (sub === 1) {
      // Kiểu Hà Tĩnh 2025: T = (x1 + p)^2 + (x2 + p)^2
      const p = pick(rng, [1, 2, 3, -1, -2]);
      const pTex = p >= 0 ? `+ ${p}` : `- ${-p}`;
      const ans = S * S - 2 * P + 2 * p * S + 2 * p * p;
      return {
        level: 'Thông hiểu', kind: 'essay',
        prompt: `Biết phương trình $${eqTex}$ có hai nghiệm $x_1, x_2$. Không giải phương trình, tính giá trị của biểu thức:\n$$T = (x_1 ${pTex})^2 + (x_2 ${pTex})^2.$$`,
        checkHint: `Nhập giá trị $T$:`,
        expectedNumber: ans,
        expectedText: `$T = ${ans}$`,
        solution: `Theo định lí Viète: $x_1 + x_2 = ${S},\\; x_1 x_2 = ${P}$.\n` +
          `Khai triển: $T = x_1^2 + x_2^2 ${2 * p >= 0 ? `+ ${2 * p}` : `- ${-2 * p}`}(x_1 + x_2) + ${2 * p * p} = (x_1+x_2)^2 - 2x_1x_2 ${2 * p >= 0 ? `+ ${2 * p}` : `- ${-2 * p}`}(x_1+x_2) + ${2 * p * p}$\n` +
          `Thay số: $T = (${S})^2 - 2\\cdot(${P}) + (${2 * p})\\cdot(${S}) + ${2 * p * p} = ${ans}$.`
      };
    }
    if (sub === 2) {
      // T = x1^2/x2 + x2^2/x1 = (S^3 - 3SP)/P
      const num = S * S * S - 3 * S * P;
      const ans = Frac.make(num, P);
      return {
        level: 'Vận dụng', kind: 'essay',
        prompt: `Biết phương trình $${eqTex}$ có hai nghiệm $x_1, x_2$. Không giải phương trình, tính giá trị của biểu thức:\n$$T = \\dfrac{x_1^2}{x_2} + \\dfrac{x_2^2}{x_1}.$$`,
        checkHint: `Nhập giá trị $T$:`,
        expectedNumber: Frac.val(ans),
        expectedText: `$T = ${Frac.tex(ans)}$`,
        solution: `Theo định lí Viète: $x_1 + x_2 = ${S},\\; x_1 x_2 = ${P} \\neq 0$.\n` +
          `$$T = \\dfrac{x_1^3 + x_2^3}{x_1 x_2} = \\dfrac{(x_1+x_2)^3 - 3x_1 x_2(x_1+x_2)}{x_1 x_2} = \\dfrac{(${S})^3 - 3\\cdot(${P})\\cdot(${S})}{${P}} = ${Frac.tex(ans)}.$$`
      };
    }
    if (sub === 3) {
      // T = m*x1^2 + m*x2^2 + n*x1*x2
      const m = randInt(rng, 1, 3);
      const n = pick(rng, [-3, -2, -1, 1, 3, 5]);
      const ans = m * (S * S - 2 * P) + n * P;
      const nStr = n >= 0 ? `+ ${n === 1 ? '' : n}x_1x_2` : `- ${n === -1 ? '' : -n}x_1x_2`;
      const mStr = m === 1 ? '' : String(m);
      return {
        level: 'Thông hiểu', kind: 'essay',
        prompt: `Biết phương trình $${eqTex}$ có hai nghiệm $x_1, x_2$. Không giải phương trình, tính giá trị của biểu thức:\n$$T = ${mStr}(x_1^2 + x_2^2) ${nStr}.$$`,
        checkHint: `Nhập giá trị $T$:`,
        expectedNumber: ans,
        expectedText: `$T = ${ans}$`,
        solution: `Theo định lí Viète: $x_1 + x_2 = ${S},\\; x_1 x_2 = ${P}$.\n` +
          `Ta có $x_1^2 + x_2^2 = (x_1+x_2)^2 - 2x_1x_2 = (${S})^2 - 2\\cdot(${P}) = ${S * S - 2 * P}$.\n` +
          `Suy ra $T = ${m}\\cdot(${S * S - 2 * P}) + (${n})\\cdot(${P}) = ${ans}$.`
      };
    }
    // sub === 4: T = |x1 - x2|^2 + k/(x1*x2) hoặc (x1 - x2)^2 + m*(1/x1 + 1/x2)
    const m = randInt(rng, 2, 4);
    const sqDiff = S * S - 4 * P;
    const ans = Frac.add(Frac.make(sqDiff, 1), Frac.make(m * S, P));
    return {
      level: 'Vận dụng', kind: 'essay',
      prompt: `Biết phương trình $${eqTex}$ có hai nghiệm $x_1, x_2$. Không giải phương trình, tính giá trị của biểu thức:\n$$T = (x_1 - x_2)^2 + ${m}\\left(\\dfrac{1}{x_1} + \\dfrac{1}{x_2}\\right).$$`,
      checkHint: `Nhập giá trị $T$:`,
      expectedNumber: Frac.val(ans),
      expectedText: `$T = ${Frac.tex(ans)}$`,
      solution: `Theo định lí Viète: $x_1 + x_2 = ${S},\\; x_1 x_2 = ${P} \\neq 0$.\n` +
        `Ta có $(x_1 - x_2)^2 = (x_1+x_2)^2 - 4x_1 x_2 = (${S})^2 - 4\\cdot(${P}) = ${sqDiff}$.\n` +
        `Và $\\dfrac{1}{x_1} + \\dfrac{1}{x_2} = \\dfrac{x_1+x_2}{x_1x_2} = ${Frac.tex(Frac.make(S, P))}$.\n` +
        `Vậy $T = ${sqDiff} + ${m} \\cdot \\left(${Frac.tex(Frac.make(S, P))}\\right) = ${Frac.tex(ans)}$.`
    };
  }

  // ==================== DẠNG 9 (CÂU 11): HỆ PHƯƠNG TRÌNH ====================
  function genTopic9(rng, idx) {
    let x0 = randInt(rng, -4, 6);
    let y0 = randInt(rng, -4, 6);
    if (x0 === 0 && y0 === 0) x0 = 2;
    const sub = idx % 5;
    let a1, b1, a2, b2;
    if (sub === 0) {
      // Kiểu Hà Tĩnh 2025/2026: 1 hệ số = +-1, phương trình kia bội 2 hoặc 3
      const k = pick(rng, [2, 3]);
      const flip = idx % 2 === 0;
      a1 = flip ? k : 1; b1 = flip ? -1 : k;
      a2 = flip ? 1 : k; b2 = flip ? k : -1;
    } else if (sub === 1) {
      a1 = randInt(rng, 2, 5); b1 = pick(rng, [1, -1]);
      a2 = randInt(rng, 1, 4); b2 = -b1;
    } else if (sub === 2) {
      do {
        a1 = randInt(rng, 2, 5); b1 = pick(rng, [-3, -2, 2, 3]);
        a2 = randInt(rng, 2, 5); b2 = pick(rng, [-4, -3, 2, 3, 4]);
      } while (a1 * b2 - a2 * b1 === 0);
    } else if (sub === 3) {
      // Có dấu ngoặc: k(x - m) + b1*y = ...
      a1 = randInt(rng, 2, 4); b1 = pick(rng, [-3, -2, 2, 3]);
      a2 = randInt(rng, 1, 3); b2 = pick(rng, [-2, 2, 3]);
      if (a1 * b2 - a2 * b1 === 0) b2 = -b2;
    } else {
      a1 = randInt(rng, 2, 4); b1 = randInt(rng, 2, 5);
      a2 = randInt(rng, 1, 3); b2 = -randInt(rng, 2, 4);
    }
    const c1 = a1 * x0 + b1 * y0;
    const c2 = a2 * x0 + b2 * y0;
    let sysTex = fmtSystem(a1, b1, c1, a2, b2, c2);
    let extraStep = '';
    if (sub === 3) {
      const shift = randInt(rng, 1, 3);
      const rhs1 = c1 + a1 * shift;
      sysTex = `\\begin{cases} ${a1}(x + ${shift}) ${b1 >= 0 ? '+ ' + b1 : '- ' + (-b1)}y = ${rhs1} \\\\ ${fmtLinearPair(a2, b2, c2)} \\end{cases}`;
      extraStep = `Rút gọn phương trình đầu được $${fmtLinearPair(a1, b1, c1)}$.\n`;
    }
    return {
      level: sub < 2 ? 'Nhận biết' : 'Thông hiểu', kind: 'essay',
      prompt: `Giải hệ phương trình:\n$$${sysTex}$$`,
      checkHint: `Nhập nghiệm dạng (x; y), ví dụ (2; 1):`,
      expectedPair: [x0, y0],
      expectedText: `$(x; y) = (${x0}; ${y0})$`,
      solution: `${extraStep}Từ hệ phương trình $${fmtSystem(a1, b1, c1, a2, b2, c2)}$, khử ẩn bằng phương pháp cộng đại số (hoặc thế):\n` +
        `Nhân phương trình (1) với $${b2}$ và phương trình (2) với $${b1}$ rồi trừ vế theo vế (hoặc thế trực tiếp) ta được $(${a1 * b2 - a2 * b1})x = ${c1 * b2 - c2 * b1} \\Rightarrow x = ${x0}$.\n` +
        `Thay $x = ${x0}$ vào phương trình (1) suy ra $y = ${y0}$.\n` +
        `Vậy hệ phương trình có nghiệm duy nhất $(x; y) = (${x0}; ${y0})$.`
    };
  }

  // ==================== DẠNG 10 (CÂU 12a): XÁC SUẤT TỰ LUẬN ====================
  function genTopic10(rng, idx) {
    const sub = idx % 5;
    if (sub === 0) {
      // Kiểu Hà Tĩnh 2026: 2 hộp I và II, mỗi hộp 3 thẻ -> tổng/tích
      const start1 = randInt(rng, 1, 3);
      const start2 = start1 + 3;
      const box1 = [start1, start1 + 1, start1 + 2];
      const box2 = [start2, start2 + 1, start2 + 2];
      const pairs = [];
      for (const a of box1) for (const b of box2) pairs.push([a, b]);
      const condMode = idx % 3;
      const condLabel = condMode === 0
        ? 'Tổng hai số trên hai thẻ rút ra là một số lẻ'
        : (condMode === 1 ? 'Tích hai số trên hai thẻ rút ra là một số chẵn' : 'Tổng hai số trên hai thẻ rút ra chia hết cho $3$');
      const fav = pairs.filter(([a, b]) =>
        condMode === 0 ? (a + b) % 2 === 1 : (condMode === 1 ? (a * b) % 2 === 0 : (a + b) % 3 === 0)
      );
      const pF = Frac.make(fav.length, pairs.length);
      return {
        level: 'Thông hiểu', kind: 'essay',
        prompt: `Có hai hộp I và II mỗi hộp đựng $3$ tấm thẻ cùng loại, $3$ tấm thẻ trong hộp I được đánh số $${box1.join('; ')}$ và $3$ tấm thẻ trong hộp II được đánh số $${box2.join('; ')}$. Rút ngẫu nhiên từ mỗi hộp ra một tấm thẻ. Viết không gian mẫu của phép thử và tính xác suất của biến cố $A$: "${condLabel}".`,
        checkHint: `Nhập xác suất $P(A)$ (ví dụ 5/9):`,
        expectedNumber: Frac.val(pF),
        expectedText: `$P(A) = ${Frac.tex(pF)}$`,
        solution: `Không gian mẫu gồm $n(\\Omega) = 3 \\cdot 3 = 9$ kết quả đồng khả năng:\n` +
          `$\\Omega = \\{${pairs.map(([a, b]) => `(${a};${b})`).join(', ')}\\}$.\n` +
          `Các kết quả thuận lợi cho biến cố $A$: $\\{${fav.map(([a, b]) => `(${a};${b})`).join(', ')}\\}$ gồm $n(A) = ${fav.length}$ kết quả.\n` +
          `Vậy $P(A) = \\dfrac{n(A)}{n(\\Omega)} = \\dfrac{${fav.length}}{${pairs.length}} = ${Frac.tex(pF)}$.`
      };
    }
    if (sub === 1) {
      // Kiểu Hà Tĩnh 2025: 1 hộp 4 hoặc 5 viên bi, lấy lần lượt 2 viên KHÔNG hoàn lại
      const s0 = randInt(rng, 1, 5);
      const count = idx % 2 === 0 ? 4 : 5;
      const balls = Array.from({ length: count }, (_, i) => s0 + i);
      const pairs = [];
      for (const a of balls) for (const b of balls) if (a !== b) pairs.push([a, b]);
      const rem = (idx % 3);
      const condLabel = rem === 0
        ? 'Tổng hai số trên hai viên bi chia $3$ dư $1$'
        : (rem === 1 ? 'Tổng hai số trên hai viên bi là số nguyên tố' : 'Tổng hai số trên hai viên bi lớn hơn $' + (2 * s0 + count - 1) + '$');
      const isPrime = (n) => n > 1 && Array.from({ length: n - 2 }, (_, i) => i + 2).every((d) => n % d !== 0);
      const fav = pairs.filter(([a, b]) =>
        rem === 0 ? (a + b) % 3 === 1 : (rem === 1 ? isPrime(a + b) : (a + b) > (2 * s0 + count - 1))
      );
      const pF = Frac.make(fav.length, pairs.length);
      return {
        level: 'Vận dụng', kind: 'essay',
        prompt: `Một hộp đựng $${count}$ viên bi có cùng khối lượng và kích thước, được đánh số $${balls.join('; ')}$. Lấy ngẫu nhiên lần lượt hai viên bi từ hộp đó (viên bi lấy ra lần đầu không trả lại vào hộp). Viết không gian mẫu của phép thử và tính xác suất của biến cố $A$: "${condLabel}".`,
        checkHint: `Nhập xác suất $P(A)$ (dạng phân số tối giản):`,
        expectedNumber: Frac.val(pF),
        expectedText: `$P(A) = ${Frac.tex(pF)}$`,
        solution: `Lấy lần lượt không hoàn lại nên có thứ tự, số phần tử không gian mẫu là $n(\\Omega) = ${count} \\cdot ${count - 1} = ${pairs.length}$:\n` +
          `$\\Omega = \\{${pairs.map(([a, b]) => `(${a};${b})`).join(', ')}\\}$.\n` +
          `Kết quả thuận lợi cho $A$: $\\{${fav.map(([a, b]) => `(${a};${b})`).join(', ')}\\}$, có $n(A) = ${fav.length}$.\n` +
          `Vậy $P(A) = \\dfrac{${fav.length}}{${pairs.length}} = ${Frac.tex(pF)}$.`
      };
    }
    if (sub === 2) {
      const count = pick(rng, [4, 5, 6]);
      const s0 = randInt(rng, 1, 5);
      const balls = Array.from({ length: count }, (_, i) => s0 + i);
      const pairs = [];
      for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) pairs.push([balls[i], balls[j]]);
      const condKind = randInt(rng, 0, 3);
      const thresh = 2 * s0 + count - 1;
      const condLabel = condKind === 0
        ? 'Tích hai số là số lẻ'
        : (condKind === 1 ? 'Tổng hai số chia hết cho $3$' : (condKind === 2 ? 'Tổng hai số là số chẵn' : `Tổng hai số lớn hơn $${thresh}$`));
      const fav = pairs.filter(([a, b]) =>
        condKind === 0 ? (a * b) % 2 === 1 : (condKind === 1 ? (a + b) % 3 === 0 : (condKind === 2 ? (a + b) % 2 === 0 : (a + b) > thresh))
      );
      const pF = Frac.make(fav.length, pairs.length);
      return {
        level: 'Thông hiểu', kind: 'essay',
        prompt: `Một túi đựng $${count}$ quả bóng đánh số $${balls.join('; ')}$. Lấy ngẫu nhiên đồng thời $2$ quả bóng từ túi. Hãy liệt kê không gian mẫu và tính xác suất biến cố $A$: "${condLabel}".`,
        checkHint: `Nhập xác suất $P(A)$:`,
        expectedNumber: Frac.val(pF),
        expectedText: `$P(A) = ${Frac.tex(pF)}$`,
        solution: `Vì lấy đồng thời $2$ quả nên mỗi kết quả là một tập con $2$ phần tử ($n(\\Omega) = ${pairs.length}$):\n` +
          `$\\Omega = \\{${pairs.map(([a, b]) => `\\{${a};${b}\\}`).join(', ')}\\}$.\n` +
          `Thuận lợi cho $A$: $\\{${fav.map(([a, b]) => `\\{${a};${b}\\}`).join(', ')}\\}$ gồm $n(A) = ${fav.length}$.\n` +
          `Vậy $P(A) = \\dfrac{${fav.length}}{${pairs.length}} = ${Frac.tex(pF)}$.`
      };
    }
    if (sub === 3) {
      // Gieo xúc xắc 2 lần với 8 biến cố đa dạng
      const diceMode = randInt(rng, 0, 1);
      if (diceMode === 0) {
        const k = randInt(rng, 4, 10);
        let favCount = 0;
        const favList = [];
        for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (i + j === k) { favCount++; favList.push(`(${i};${j})`); }
        const pF = Frac.make(favCount, 36);
        return {
          level: 'Thông hiểu', kind: 'essay',
          prompt: `Gieo một con xúc xắc cân đối đồng chất $2$ lần liên tiếp. Tính xác suất của biến cố $A$: "Tổng số chấm xuất hiện trong hai lần gieo bằng $${k}$".`,
          checkHint: `Nhập xác suất $P(A)$:`,
          expectedNumber: Frac.val(pF),
          expectedText: `$P(A) = ${Frac.tex(pF)}$`,
          solution: `Số phần tử của không gian mẫu là $n(\\Omega) = 6 \\cdot 6 = 36$.\n` +
            `Các cặp có tổng bằng $${k}$ là: $${favList.join(', ')}$ ($n(A) = ${favCount}$).\n` +
            `Vậy $P(A) = \\dfrac{${favCount}}{36} = ${Frac.tex(pF)}$.`
        };
      }
      const rule = randInt(rng, 0, 2);
      const ruleLabel = rule === 0
        ? 'Số chấm lần thứ hai lớn hơn lần thứ nhất'
        : (rule === 1 ? 'Cả hai lần đều xuất hiện mặt có số chấm chẵn' : 'Tích số chấm hai lần chia hết cho $5$');
      let favCount = 0;
      for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) {
        if (rule === 0 && j > i) favCount++;
        else if (rule === 1 && i % 2 === 0 && j % 2 === 0) favCount++;
        else if (rule === 2 && (i * j) % 5 === 0) favCount++;
      }
      const pF = Frac.make(favCount, 36);
      return {
        level: 'Vận dụng', kind: 'essay',
        prompt: `Gieo một con xúc xắc cân đối đồng chất $2$ lần liên tiếp. Tính xác suất của biến cố $A$: "${ruleLabel}".`,
        checkHint: `Nhập xác suất $P(A)$:`,
        expectedNumber: Frac.val(pF),
        expectedText: `$P(A) = ${Frac.tex(pF)}$`,
        solution: `Không gian mẫu có $n(\\Omega) = 6 \\cdot 6 = 36$. Liệt kê các cặp thỏa mãn điều kiện thu được $n(A) = ${favCount}$.\n` +
          `Vậy $P(A) = \\dfrac{${favCount}}{36} = ${Frac.tex(pF)}$.`
      };
    }
    // sub === 4: Tạo số tự nhiên 2 chữ số khác nhau
    const digits = [1, 2, 3, 4];
    const start = randInt(rng, 1, 5);
    const dSet = digits.map((x) => x + start - 1);
    const nums = [];
    for (const a of dSet) for (const b of dSet) if (a !== b) nums.push(10 * a + b);
    const divBy = pick(rng, [2, 3]);
    const fav = nums.filter((n) => n % divBy === 0);
    const pF = Frac.make(fav.length, nums.length);
    return {
      level: 'Vận dụng', kind: 'essay',
      prompt: `Từ tập hợp các chữ số $\\{${dSet.join('; ')}\\}$, lập ngẫu nhiên một số tự nhiên có $2$ chữ số khác nhau. Viết không gian mẫu và tính xác suất để số lập được chia hết cho $${divBy}$.`,
      checkHint: `Nhập xác suất $P(A)$:`,
      expectedNumber: Frac.val(pF),
      expectedText: `$P(A) = ${Frac.tex(pF)}$`,
      solution: `Không gian mẫu có $4 \\cdot 3 = 12$ số: $\\Omega = \\{${nums.join(', ')}\\}$.\n` +
        `Các số chia hết cho $${divBy}$: $\\{${fav.join(', ')}\\}$ gồm $${fav.length}$ số.\n` +
        `Vậy $P(A) = \\dfrac{${fav.length}}{12} = ${Frac.tex(pF)}$.`
    };
  }

  // ==================== DẠNG 11 (CÂU 12b): GIẢI BÀI TOÁN LẬP PT / HỆ PT ====================
  function genTopic11(rng, idx) {
    const sub = idx % 5;
    if (sub === 0) {
      // Kiểu Hà Tĩnh 2026: Đi được t1 giờ, nghỉ m phút, tăng tốc d km/h
      const exactCases = [
        [48, 12, 20, 1, 128],
        [48, 12, 20, 1.5, 152],
        [40, 10, 30, 1, 140],
        [50, 10, 20, 1, 150],
        [60, 15, 24, 1, 180],
        [45, 15, 20, 1, 105],
        [36, 12, 20, 1, 84],
        [45, 9, 30, 1, 180],
        [48, 12, 30, 1, 168],
        [60, 20, 15, 1, 120]
      ];
      const [ev, edv, erest, et1, eS] = exactCases[(Math.floor(idx / 5) + randInt(rng, 0, exactCases.length - 1)) % exactCases.length];
      const restF = Frac.make(erest, 60);
      return {
        level: 'Vận dụng', kind: 'essay',
        prompt: `Một người lái ô tô đi từ địa điểm $A$ đến địa điểm $B$ cách nhau $${eS}\\text{ km}$ trong một thời gian dự định trước. Sau khi đi được $${et1}$ giờ, ô tô gặp sự cố nên phải dừng lại $${erest}$ phút, sau đó tiếp tục đi đến địa điểm $B$. Để đến địa điểm $B$ đúng thời gian đã định, người lái ô tô phải tăng vận tốc thêm $${edv}\\text{ km/h}$ so với vận tốc ban đầu trên quãng đường còn lại. Tính vận tốc ban đầu của ô tô đó.`,
        checkHint: `Nhập vận tốc ban đầu (km/h):`,
        expectedNumber: ev,
        expectedText: `$${ev}\\text{ km/h}$`,
        solution: `Gọi vận tốc ban đầu của ô tô là $x$ (km/h, $x > 0$).\n` +
          `Thời gian dự định: $\\dfrac{${eS}}{x}$ (giờ). Quãng đường còn lại sau $${et1}$ giờ là $${eS} - ${et1 === 1 ? '' : et1}x$ (km).\n` +
          `Đổi $${erest}$ phút $= ${Frac.tex(restF)}$ giờ. Ta có phương trình:\n` +
          `$$${et1} + ${Frac.tex(restF)} + \\dfrac{${eS} - ${et1 === 1 ? '' : et1}x}{x + ${edv}} = \\dfrac{${eS}}{x}$$\n` +
          `Quy đồng và rút gọn đưa về phương trình bậc hai có nghiệm dương duy nhất $x = ${ev}$ (thỏa mãn). Vậy vận tốc ban đầu là $${ev}\\text{ km/h}$.`
      };
    }
    if (sub === 1) {
      // Kiểu Hà Tĩnh 2025: Đội xe điều đi k xe, mỗi xe còn lại chở thêm delta tấn
      // Chọn n_plan (số xe dự định), k (xe điều đi), n_real = n_plan - k, mỗi xe thực chở w_real, dự định w_plan
      // M = n_plan * w_plan = (n_plan - k) * (w_plan + delta) => k * w_plan = delta * (n_plan - k)
      const xeCases = [
        { nPlan: 12, k: 1, delta: 0.5, total: 66 }, // w_plan=5.5, n_real=11, w_real=6
        { nPlan: 16, k: 1, delta: 0.5, total: 120 }, // 16*7.5 = 15*8 = 120
        { nPlan: 15, k: 3, delta: 1, total: 60 },   // 15*4 = 12*5 = 60
        { nPlan: 12, k: 2, delta: 1, total: 60 },   // 12*5 = 10*6 = 60
        { nPlan: 10, k: 2, delta: 1, total: 40 },   // 10*4 = 8*5 = 40
        { nPlan: 14, k: 2, delta: 1, total: 84 },   // 14*6 = 12*7 = 84
        { nPlan: 18, k: 3, delta: 1, total: 90 }    // 18*5 = 15*6 = 90
      ];
      const xc = xeCases[Math.floor(idx / 5) % xeCases.length];
      const nReal = xc.nPlan - xc.k;
      const askReal = idx % 2 === 0;
      const ans = askReal ? nReal : xc.nPlan;
      return {
        level: 'Thông hiểu', kind: 'essay',
        prompt: `Một đội xe dự định chở $${xc.total}$ tấn hàng. Khi sắp khởi hành thì $${xc.k}$ xe phải điều đi làm công việc khác nên mỗi xe còn lại phải chở nhiều hơn $${String(xc.delta).replace('.', ',')}$ tấn hàng so với dự định ban đầu. Hỏi ${askReal ? 'thực tế có bao nhiêu xe đã tham gia chở hàng' : 'ban đầu đội dự định dùng bao nhiêu xe'}? (Biết các xe chở khối lượng hàng bằng nhau).`,
        checkHint: `Nhập số xe:`,
        expectedNumber: ans,
        expectedText: `$${ans}$ xe`,
        solution: `Gọi số xe ${askReal ? 'thực tế tham gia chở hàng' : 'dự định ban đầu'} là $x$ (xe, $x \\in \\mathbb{N}^*$).\n` +
          `Theo bài ra ta có phương trình: $\\dfrac{${xc.total}}{${askReal ? 'x' : `x - ${xc.k}`}} - \\dfrac{${xc.total}}{${askReal ? `x + ${xc.k}` : 'x'}} = ${String(xc.delta).replace('.', ',')}$.\n` +
          `Giải phương trình được $x = ${ans}$ (nhận). Vậy kết quả là $${ans}$ xe.`
      };
    }
    if (sub === 2) {
      // Hai tổ sản xuất vượt mức (từ Đề cương Toán 9)
      const x0 = pick(rng, [300, 400, 500, 600]);
      const y0 = pick(rng, [400, 500, 600, 700]);
      const p1 = pick(rng, [10, 15, 20]);
      const p2 = p1 === 10 ? 15 : (p1 === 15 ? 10 : 12);
      const total1 = x0 + y0;
      const total2 = Math.round(x0 * (1 + p1 / 100) + y0 * (1 + p2 / 100));
      return {
        level: 'Thông hiểu', kind: 'essay',
        prompt: `Tháng thứ nhất hai tổ sản xuất được $${total1}$ chi tiết máy. Tháng thứ hai tổ I vượt mức $${p1}\\%$ và tổ II vượt mức $${p2}\\%$ so với tháng thứ nhất. Vì vậy tháng thứ hai cả hai tổ sản xuất được $${total2}$ chi tiết máy. Hỏi tháng thứ nhất tổ I sản xuất được bao nhiêu chi tiết máy?`,
        checkHint: `Nhập số chi tiết máy của tổ I trong tháng thứ nhất:`,
        expectedNumber: x0,
        expectedText: `$${x0}$ chi tiết máy`,
        solution: `Gọi số chi tiết máy tổ I và tổ II làm trong tháng thứ nhất lần lượt là $x, y$ ($x, y \\in \\mathbb{N}^*$).\n` +
          `Ta có hệ phương trình: $\\begin{cases} x + y = ${total1} \\\\ ${1 + p1 / 100}x + ${1 + p2 / 100}y = ${total2} \\end{cases}$\n` +
          `Giải hệ được $x = ${x0},\\; y = ${y0}$. Vậy tháng thứ nhất tổ I làm được $${x0}$ chi tiết máy.`
      };
    }
    if (sub === 3) {
      // Làm chung công việc: 1/x + 1/y = 1/T; a/x + b/y = fracDone
      const workCases = [
        { x: 24, y: 72, T: 18, a: 6, b: 18, pct: 50 },
        { x: 30, y: 60, T: 20, a: 6, b: 18, pct: 50 },
        { x: 24, y: 40, T: 15, a: 6, b: 10, pct: 50 }, // 1/24+1/40=8/120=1/15; 6/24+10/40=0.25+0.25=0.5
        { x: 20, y: 30, T: 12, a: 5, b: 15, pct: 75 }, // 1/20+1/30=1/12; 5/20+15/30=0.25+0.5=0.75
        { x: 18, y: 36, T: 12, a: 6, b: 6, pct: 50 },  // 1/18+1/36=1/12; 6/18+6/36=1/3+1/6=0.5
        { x: 15, y: 30, T: 10, a: 3, b: 9, pct: 50 },  // 3/15+9/30=0.2+0.3=0.5
        { x: 12, y: 24, T: 8, a: 3, b: 6, pct: 50 }    // 3/12+6/24=0.5
      ];
      const wc = workCases[Math.floor(idx / 5) % workCases.length];
      return {
        level: 'Vận dụng', kind: 'essay',
        prompt: `Hai công nhân cùng làm chung một công việc trong $${wc.T}$ giờ thì xong. Nếu người thứ nhất làm trong $${wc.a}$ giờ và người thứ hai làm trong $${wc.b}$ giờ thì chỉ hoàn thành được $${wc.pct}\\%$ công việc. Hỏi nếu làm một mình thì người thứ nhất hoàn thành công việc trong bao lâu?`,
        checkHint: `Nhập thời gian làm một mình của người thứ nhất (giờ):`,
        expectedNumber: wc.x,
        expectedText: `$${wc.x}$ giờ`,
        solution: `Gọi thời gian làm một mình xong công việc của người thứ nhất và thứ hai lần lượt là $x, y$ (giờ, $x, y > ${wc.T}$).\n` +
          `Ta có hệ: $\\begin{cases} \\dfrac{1}{x} + \\dfrac{1}{y} = \\dfrac{1}{${wc.T}} \\\\ \\dfrac{${wc.a}}{x} + \\dfrac{${wc.b}}{y} = \\dfrac{${wc.pct}}{100} \\end{cases}$\n` +
          `Đặt $u = \\dfrac{1}{x}, v = \\dfrac{1}{y}$, giải hệ được $u = \\dfrac{1}{${wc.x}}, v = \\dfrac{1}{${wc.y}} \\Rightarrow x = ${wc.x}$ giờ.`
      };
    }
    // sub === 4: Mở rộng khu vườn hình chữ nhật
    const w0 = pick(rng, [20, 22, 24, 25, 28]);
    const l0 = w0 + pick(rng, [6, 8, 10, 12]);
    const perim = 2 * (l0 + w0);
    const dl = pick(rng, [3, 4, 5]);
    const dw = pick(rng, [2, 3]);
    const dArea = l0 * dw + w0 * dl + dl * dw;
    return {
      level: 'Thông hiểu', kind: 'essay',
      prompt: `Một mảnh vườn hình chữ nhật có chu vi $${perim}\\text{ m}$. Nếu tăng chiều dài thêm $${dl}\\text{ m}$ và tăng chiều rộng thêm $${dw}\\text{ m}$ thì diện tích mảnh vườn tăng thêm $${dArea}\\text{ m}^2$. Tính chiều dài ban đầu của mảnh vườn.`,
      checkHint: `Nhập chiều dài ban đầu (m):`,
      expectedNumber: l0,
      expectedText: `$${l0}\\text{ m}$`,
      solution: `Gọi chiều dài và chiều rộng ban đầu lần lượt là $x, y$ (m, $x > y > 0$).\n` +
        `Hệ phương trình: $\\begin{cases} x + y = ${l0 + w0} \\\\ (x + ${dl})(y + ${dw}) - xy = ${dArea} \\end{cases} \\Leftrightarrow \\begin{cases} x + y = ${l0 + w0} \\\\ ${dw}x + ${dl}y = ${dArea - dl * dw} \\end{cases}$\n` +
        `Giải ra $x = ${l0}\\text{ m},\\; y = ${w0}\\text{ m}$.`
    };
  }

  // ==================== DẠNG 12 (CÂU 13): HÌNH HỌC ĐƯỜNG TRÒN ====================
  function genTopic12(rng, idx) {
    const sub = idx % 7;
    const v = Math.floor(idx / 7) % 5;
    const tangentLabelSets = [
      { O: 'O', A: 'A', M: 'M', N: 'N', P: 'P', Q: 'Q', H: 'H', I: 'I', J: 'J' },
      { O: 'O', A: 'S', M: 'A', N: 'B', P: 'C', Q: 'D', H: 'H', I: 'K', J: 'E' },
      { O: 'O', A: 'P', M: 'A', N: 'B', P: 'M', Q: 'N', H: 'K', I: 'I', J: 'E' },
      { O: 'O', A: 'K', M: 'E', N: 'F', P: 'C', Q: 'D', H: 'H', I: 'I', J: 'B' },
      { O: 'O', A: 'D', M: 'E', N: 'F', P: 'M', Q: 'N', H: 'H', I: 'K', J: 'G' }
    ];
    if (sub === 0) {
      const labels = tangentLabelSets[v];
      const { O, A, M, N, P, Q, H, I, J } = labels;
      const rad = pick(rng, [3, 4, 5, 6]);
      const extraClause = v % 2 === 1 ? ` và $${O}${A} \\perp ${M}${N}$ tại $${H}$` : '';
      return {
        level: 'Vận dụng', kind: 'essay',
        svg: svgTwoTangents(labels),
        prompt: `Cho đường tròn $(${O}; ${rad}\\text{ cm})$ và điểm $${A}$ nằm ngoài đường tròn $(${O})$, từ điểm $${A}$ kẻ các tiếp tuyến $${A}${M}, ${A}${N}$ với đường tròn $(${O})$ ($${M}, ${N}$ là các tiếp điểm). Đường thẳng $${A}${O}$ cắt đường tròn $(${O})$ tại hai điểm phân biệt $${P}$ và $${Q}$ ($${P}$ nằm giữa $${A}$ và $${Q}$).\n` +
          `a) Chứng minh bốn điểm $${A}, ${M}, ${O}, ${N}$ cùng thuộc một đường tròn${extraClause}.\n` +
          `b) Gọi $${H}$ là giao điểm của $${M}${N}$ với $${O}${A}$, $${I}$ là trung điểm của $${A}${H}$. Đường thẳng $${M}${I}$ cắt $(${O})$ tại điểm $${J}$ ($${J}$ khác $${M}$). Chứng minh $${A}${P}\\cdot ${A}${Q} = ${A}${M}^2$ và $${H}${J}$ vuông góc với $${M}${I}$.`,
        expectedText: `a) Cùng thuộc đường tròn đường kính $${A}${O}$; b) $\\triangle ${A}${P}${M} \\sim \\triangle ${A}${M}${Q}$ và $\\widehat{${H}${J}${M}} = 90^\\circ$`,
        solution: `a) Vì $${A}${M}, ${A}${N}$ là hai tiếp tuyến của $(${O})$ nên $\\widehat{${A}${M}${O}} = \\widehat{${A}${N}${O}} = 90^\\circ$.\n` +
          `Do đó $${M}, ${N}$ đều nhìn đoạn $${A}${O}$ dưới một góc vuông, suy ra bốn điểm $${A}, ${M}, ${O}, ${N}$ cùng thuộc đường tròn đường kính $${A}${O}$.${extraClause ? ` Hơn nữa $${A}${M}=${A}${N}$ và $${O}${M}=${O}${N}$ nên $${O}${A} \\perp ${M}${N}$ tại $${H}$.` : ''}\n` +
          `b) • Xét $\\triangle ${A}${P}${M}$ và $\\triangle ${A}${M}${Q}$ có $\\widehat{${M}${A}${Q}}$ chung và $\\widehat{${A}${M}${P}} = \\widehat{${A}${Q}${M}}$ (góc tạo bởi tiếp tuyến và dây cung với góc nội tiếp cùng chắn cung $${M}${P}$), suy ra $\\triangle ${A}${P}${M} \\sim \\triangle ${A}${M}${Q}$ (g.g) $\\Rightarrow ${A}${P}\\cdot ${A}${Q} = ${A}${M}^2$.\n` +
          `• Vì $${A}${M} = ${A}${N}$ và $${O}${M} = ${O}${N}$ nên $${A}${O} \\perp ${M}${N}$ tại $${H}$. Trong $\\triangle ${A}${M}${O}$ vuông tại $${M}$ có đường cao $${M}${H}$ nên $R^2 = ${O}${H}\\cdot ${O}${A}$.\n` +
          `Vì $${I}$ là trung điểm $${A}${H}$ nên $${O}${A} = ${O}${H} + 2${H}${I}$. Do đó:\n` +
          `$$${I}${P}\\cdot ${I}${Q} = ${I}${O}^2 - R^2 = (${O}${H} + ${H}${I})^2 - ${O}${H}(${O}${H} + 2${H}${I}) = ${H}${I}^2.$$\n` +
          `Mặt khác bốn điểm $${M}, ${P}, ${J}, ${Q}$ thuộc $(${O})$ nên $\\triangle ${I}${P}${J} \\sim \\triangle ${I}${M}${Q}$ (g.g) $\\Rightarrow ${I}${M}\\cdot ${I}${J} = ${I}${P}\\cdot ${I}${Q} = ${H}${I}^2 \\Rightarrow \\dfrac{${I}${H}}{${I}${M}} = \\dfrac{${I}${J}}{${I}${H}}$.\n` +
          `Suy ra $\\triangle ${I}${H}${J} \\sim \\triangle ${I}${M}${H}$ (c.g.c, góc $${I}$ chung), nên $\\widehat{${I}${J}${H}} = \\widehat{${I}${H}${M}} = 90^\\circ$, hay $${H}${J} \\perp ${M}${I}$.`
      };
    }
    if (sub === 1) {
      const labelSets = [
        { A: 'A', B: 'B', C: 'C', O: 'O', E: 'E', F: 'F', H: 'H', I: 'I', M: 'M', N: 'N', Q: 'Q' },
        { A: 'A', B: 'B', C: 'C', O: 'O', E: 'M', F: 'N', H: 'H', I: 'K', M: 'P', N: 'R', Q: 'Q' },
        { A: 'P', B: 'Q', C: 'R', O: 'O', E: 'E', F: 'F', H: 'H', I: 'I', M: 'M', N: 'N', Q: 'K' },
        { A: 'M', B: 'N', C: 'P', O: 'O', E: 'E', F: 'F', H: 'H', I: 'I', M: 'X', N: 'Y', Q: 'Z' },
        { A: 'A', B: 'B', C: 'C', O: 'O', E: 'K', F: 'L', H: 'H', I: 'J', M: 'P', N: 'Q', Q: 'T' }
      ];
      const labels = labelSets[v];
      const { A, B, C, O, E, F, H, I, M, N, Q } = labels;
      const askExtra = v % 2 === 1;
      const diam = A === 'A' ? 'AD' : (A === 'P' ? 'PT' : 'MT');
      const diamEnd = diam[1];
      return {
        level: 'Vận dụng', kind: 'essay',
        svg: svgAcuteInscribed(labels),
        prompt: `Cho tam giác $${A}${B}${C}$ có ba góc nhọn nội tiếp đường tròn $(${O})$, hai đường cao $${B}${E}$ và $${C}${F}$ cắt nhau tại $${H}$. Gọi $${I}$ là trung điểm của cạnh $${B}${C}$.\n` +
          `a) Chứng minh tứ giác $${B}${C}${E}${F}$ nội tiếp${askExtra ? ` và $${A}${E}\\cdot ${A}${C} = ${A}${F}\\cdot ${A}${B}$` : ''}.\n` +
          `b) Qua điểm $${I}$ vẽ đường thẳng vuông góc với $${I}${H}$ cắt các đường thẳng $${A}${B}, ${A}${C}$ và $${A}${H}$ lần lượt tại $${M}, ${N}$ và $${Q}$. Chứng minh $${A}${H} = 2${O}${I}$ và $${Q}$ là trung điểm của $${M}${N}$.`,
        expectedText: `a) $\\widehat{${B}${E}${C}} = \\widehat{${B}${F}${C}} = 90^\\circ$; b) Kẻ đường kính $${diam}$, $${B}${H}${C}${diamEnd}$ hình bình hành $\\Rightarrow ${A}${H} = 2${O}${I}$, đồng dạng $\\Rightarrow ${Q}${M} = ${Q}${N}$`,
        solution: `a) Do $${B}${E} \\perp ${A}${C}, ${C}${F} \\perp ${A}${B}$ nên $\\widehat{${B}${E}${C}} = \\widehat{${B}${F}${C}} = 90^\\circ$. Hai đỉnh $${E}, ${F}$ kề nhau cùng nhìn đoạn $${B}${C}$ dưới góc $90^\\circ$ nên tứ giác $${B}${C}${E}${F}$ nội tiếp đường tròn đường kính $${B}${C}$.${askExtra ? ` Từ $\\triangle ${A}${B}${E} \\sim \\triangle ${A}${C}${F}$ (g.g) suy ra $${A}${E}\\cdot ${A}${C} = ${A}${F}\\cdot ${A}${B}$.` : ''}\n` +
          `b) • Kẻ đường kính $${diam}$ của $(${O})$. Ta có $\\widehat{${A}${C}${diamEnd}} = \\widehat{${A}${B}${diamEnd}} = 90^\\circ \\Rightarrow ${diamEnd}${C} \\perp ${A}${C}$ và $${B}${diamEnd} \\perp ${A}${B}$, suy ra $${B}${H} \\parallel ${diamEnd}${C}$ và $${C}${H} \\parallel ${B}${diamEnd}$, nên $${B}${H}${C}${diamEnd}$ là hình bình hành.\n` +
          `Vì $${I}$ là trung điểm $${B}${C}$ nên $${I}$ cũng là trung điểm $${H}${diamEnd}$. Trong $\\triangle ${A}${diamEnd}${H}$, $${O}${I}$ là đường trung bình nên $${A}${H} = 2${O}${I}$.\n` +
          `• Vì $\\widehat{${H}${I}${N}} = \\widehat{${H}${E}${N}} = 90^\\circ$ nên bốn điểm $${E}, ${I}, ${H}, ${N}$ cùng thuộc đường tròn đường kính $${H}${N}$, và $\\widehat{${H}${I}${M}} = \\widehat{${H}${F}${M}} = 90^\\circ$ nên $${M}, ${F}, ${H}, ${I}$ cùng thuộc đường tròn đường kính $${H}${M}$. Từ các cặp góc nội tiếp cùng chắn cung, chứng minh được $\\triangle ${A}${M}${Q} \\sim \\triangle ${C}${H}${I}$ và $\\triangle ${A}${Q}${N} \\sim \\triangle ${B}${I}${H}$ (g.g), suy ra $\\dfrac{${M}${Q}}{${H}${I}} = \\dfrac{${A}${Q}}{${C}${I}}$ và $\\dfrac{${Q}${N}}{${H}${I}} = \\dfrac{${A}${Q}}{${B}${I}}$. Kết hợp $${I}${B} = ${I}${C}$ suy ra $${Q}${M} = ${Q}${N}$, tức $${Q}$ là trung điểm của $${M}${N}$.`
      };
    }
    if (sub === 2) {
      const semis = [
        { A: 'A', B: 'B', O: 'O', M: 'M', C: 'C', D: 'D', E: 'E', F: 'F', R: 4 },
        { A: 'A', B: 'B', O: 'O', M: 'N', C: 'E', D: 'F', E: 'H', F: 'K', R: 5 },
        { A: 'P', B: 'Q', O: 'O', M: 'M', C: 'C', D: 'D', E: 'I', F: 'J', R: 6 },
        { A: 'A', B: 'B', O: 'O', M: 'K', C: 'C', D: 'D', E: 'P', F: 'Q', R: 8 },
        { A: 'M', B: 'N', O: 'O', M: 'K', C: 'P', D: 'Q', E: 'E', F: 'F', R: 10 }
      ];
      const lbl = semis[v];
      const { A, B, O, M, C, D, E, F, R } = lbl;
      const askProd = v % 2 === 1;
      return {
        level: 'Thông hiểu', kind: 'essay',
        svg: svgSemicircleTangents(lbl),
        prompt: `Cho nửa đường tròn tâm $${O}$, đường kính $${A}${B} = ${2 * R}\\text{ cm}$. Từ $${A}$ và $${B}$ vẽ các tiếp tuyến $${A}x, ${B}y$ trên cùng một nửa mặt phẳng bờ $${A}${B}$ chứa nửa đường tròn. Từ điểm $${M}$ thuộc nửa đường tròn ($${M} \\neq ${A}, ${B}$), vẽ tiếp tuyến với nửa đường tròn cắt $${A}x$ tại $${C}$ và cắt $${B}y$ tại $${D}$.\n` +
          `a) Chứng minh bốn điểm $${A}, ${C}, ${M}, ${O}$ cùng nằm trên một đường tròn${askProd ? ` và $${A}${C}\\cdot ${B}${D} = ${R * R}\\text{ cm}^2$` : ''}.\n` +
          `b) Gọi $${E}$ là giao điểm của $${C}${O}$ với $${A}${M}$, $${F}$ là giao điểm của $${D}${O}$ với $${B}${M}$. Chứng minh $${O}${E}${M}${F}$ là hình chữ nhật và $${E}${F} \\perp ${A}${C}$.`,
        expectedText: `a) Đường tròn đường kính $${O}${C}$; b) $${O}${E}${M}${F}$ có 3 góc vuông, $${E}${F} \\parallel ${A}${B} \\perp ${A}${C}$`,
        solution: `a) Vì $${C}${A}, ${C}${M}$ là hai tiếp tuyến của $(${O})$ nên $\\widehat{${C}${A}${O}} = \\widehat{${C}${M}${O}} = 90^\\circ$. Vậy $${A}, ${C}, ${M}, ${O}$ cùng thuộc đường tròn đường kính $${O}${C}$.${askProd ? ` Vì $\\widehat{${C}${O}${D}} = 90^\\circ$ có đường cao $${O}${M} = ${R}$ nên $${A}${C}\\cdot ${B}${D} = ${M}${C}\\cdot ${M}${D} = ${O}${M}^2 = ${R * R}$.` : ''}\n` +
          `b) • $${O}${C}, ${O}${D}$ là phân giác hai góc kề bù $\\widehat{${A}${O}${M}}$ và $\\widehat{${B}${O}${M}}$ nên $\\widehat{${C}${O}${D}} = 90^\\circ$.\n` +
          `Lại có $${C}${O} \\perp ${A}${M}$ tại $${E}$ và $${D}${O} \\perp ${B}${M}$ tại $${F}$, nên tứ giác $${O}${E}${M}${F}$ có ba góc vuông $\\Rightarrow$ hình chữ nhật.\n` +
          `• $${E}, ${F}$ là trung điểm $${M}${A}, ${M}${B}$ nên $${E}${F}$ là đường trung bình $\\triangle ${M}${A}${B} \\Rightarrow ${E}${F} \\parallel ${A}${B} \\perp ${A}${C}$.`
      };
    }
    if (sub === 3) {
      const schemes = [
        { O: 'O', M: 'M', A: 'A', B: 'B', I: 'I', C: 'C', E: 'E', F: 'F', R: 3 },
        { O: 'O', M: 'P', A: 'A', B: 'B', I: 'H', C: 'D', E: 'E', F: 'K', R: 4 },
        { O: 'O', M: 'S', A: 'M', B: 'N', I: 'H', C: 'K', E: 'E', F: 'F', R: 5 },
        { O: 'O', M: 'A', A: 'B', B: 'C', I: 'H', C: 'D', E: 'E', F: 'F', R: 6 },
        { O: 'O', M: 'D', A: 'A', B: 'B', I: 'I', C: 'C', E: 'K', F: 'F', R: 8 }
      ];
      const sc = schemes[v];
      const { O, M, A, B, I, C, E, F, R } = sc;
      return {
        level: 'Vận dụng', kind: 'essay',
        svg: svgTwoTangents({ O, A: M, M: A, N: B, P: '', Q: C, H: I, I: '', J: '', showSecant: false }),
        prompt: `Cho đường tròn $(${O}; ${R}\\text{ cm})$ và điểm $${M}$ nằm ngoài đường tròn. Từ $${M}$ kẻ hai tiếp tuyến $${M}${A}, ${M}${B}$ với $(${O})$ ($${A}, ${B}$ là hai tiếp điểm).\n` +
          `a) Chứng minh bốn điểm $${M}, ${A}, ${O}, ${B}$ cùng thuộc một đường tròn.\n` +
          `b) Gọi $${I}$ là giao điểm của $${O}${M}$ và $${A}${B}$. Kẻ đường kính $${B}${C}$ của $(${O})$. Qua $${O}$ vẽ đường thẳng vuông góc với $${M}${C}$ tại $${E}$ và cắt đường thẳng $${B}${A}$ tại $${F}$. Chứng minh $${O}${A}^2 = ${O}${E} \\cdot ${O}${F}$ và $${F}${C}$ là tiếp tuyến của $(${O})$.`,
        expectedText: `a) Đường tròn đường kính $${O}${M}$; b) $${O}${A}^2 = ${O}${E} \\cdot ${O}${F}$ và $${F}${C} \\perp ${O}${C}$`,
        solution: `a) Vì $${M}${A}, ${M}${B}$ là tiếp tuyến nên $\\widehat{${M}${A}${O}} = \\widehat{${M}${B}${O}} = 90^\\circ$, suy ra $${M}, ${A}, ${O}, ${B}$ cùng thuộc đường tròn đường kính $${O}${M}$.\n` +
          `b) • $${O}${M}$ là trung trực của $${A}${B} \\Rightarrow ${O}${M} \\perp ${A}${B}$ tại $${I}$. Trong $\\triangle ${O}${A}${M}$ vuông tại $${A}$ có đường cao $${A}${I} \\Rightarrow ${O}${A}^2 = ${O}${I} \\cdot ${O}${M}$.\n` +
          `• Vì $\\widehat{${O}${I}${F}} = \\widehat{${O}${E}${M}} = 90^\\circ$ nên $\\triangle ${O}${I}${F} \\sim \\triangle ${O}${E}${M}$ (g.g) $\\Rightarrow ${O}${I} \\cdot ${O}${M} = ${O}${E} \\cdot ${O}${F} \\Rightarrow ${O}${A}^2 = ${O}${E} \\cdot ${O}${F}$.\n` +
          `• Do $${O}${C} = ${O}${A}$ nên $${O}${C}^2 = ${O}${E} \\cdot ${O}${F} \\Rightarrow \\triangle ${O}${E}${C} \\sim \\triangle ${O}${C}${F}$ (c.g.c) $\\Rightarrow \\widehat{${O}${C}${F}} = \\widehat{${O}${E}${C}} = 90^\\circ$, suy ra $${F}${C}$ là tiếp tuyến của $(${O})$.`
      };
    }
    if (sub === 4) {
      const schemes = [
        { A: 'A', B: 'B', C: 'C', K: 'K', D: 'D', H: 'H', I: 'I', E: 'E', R: 4 },
        { A: 'A', B: 'B', C: 'M', K: 'K', D: 'D', H: 'H', I: 'I', E: 'E', R: 5 },
        { A: 'M', B: 'N', C: 'P', K: 'K', D: 'D', H: 'H', I: 'I', E: 'E', R: 6 },
        { A: 'A', B: 'B', C: 'C', K: 'M', D: 'D', H: 'H', I: 'I', E: 'P', R: 7 },
        { A: 'P', B: 'Q', C: 'C', K: 'K', D: 'D', H: 'H', I: 'I', E: 'E', R: 8 }
      ];
      const sc = schemes[v];
      const { A, B, C, K, D, H, I, E, R } = sc;
      return {
        level: 'Vận dụng', kind: 'essay',
        svg: svgAcuteInscribed({ A: C, B: A, C: B, O: 'O', E: H, F: '', H: '', I: K }),
        prompt: `Cho đường tròn $(O; ${R}\\text{ cm})$ đường kính $${A}${B}$. Lấy điểm $${C}$ thuộc $(O)$ ($${C} \\neq ${A}, ${B}$). Gọi $${K}$ là trung điểm của dây cung $${B}${C}$. Qua $${B}$ dựng tiếp tuyến với $(O)$ cắt tia $O${K}$ tại $${D}$.\n` +
          `a) Chứng minh $${D}O \\perp ${B}${C}$ và $\\triangle ${A}${B}${C}$ vuông.\n` +
          `b) Chứng minh $${D}${C}$ là tiếp tuyến của $(O)$. Vẽ $${C}${H} \\perp ${A}${B}$ tại $${H}$, $${I}$ là trung điểm $${C}${H}$, tiếp tuyến tại $${A}$ cắt $${B}${I}$ tại $${E}$. Chứng minh $${E}, ${C}, ${D}$ thẳng hàng.`,
        expectedText: `a) $O${K}$ qua trung điểm dây $${B}${C}$; b) $\\triangle O${B}${D} = \\triangle O${C}${D}$ và định lí Ta-lét cho $${E}, ${C}, ${D}$ thẳng hàng`,
        solution: `a) Vì $O${B} = O${C}$ và $${K}${B} = ${K}${C}$ nên $O${K}$ là đường trung trực của $${B}${C} \\Rightarrow ${D}O \\perp ${B}${C}$. Điểm $${C} \\in (O)$ nhìn đường kính $${A}${B}$ nên $\\widehat{${A}${C}${B}} = 90^\\circ$.\n` +
          `b) • $\\triangle O${B}${D} = \\triangle O${C}${D}$ (c.g.c) $\\Rightarrow \\widehat{O${C}${D}} = \\widehat{O${B}${D}} = 90^\\circ \\Rightarrow ${D}${C}$ là tiếp tuyến của $(O)$.\n` +
          `• Do $${E}${A}, ${C}${H}, ${D}${B}$ cùng vuông góc $${A}${B}$ nên song song với nhau. Áp dụng hệ quả định lí Ta-lét từ giao điểm của $${D}${C}$ và $${E}${A}$ suy ra đường thẳng $${D}${C}$ đi qua trung điểm $${I}$ của $${C}${H}$ thẳng hàng với $${B}$, tức $${E}, ${C}, ${D}$ thẳng hàng.`
      };
    }
    if (sub === 5) {
      const schemes = [
        { M: 'M', A: 'A', B: 'B', R: 3 },
        { M: 'M', A: 'A', B: 'B', R: 4 },
        { M: 'P', A: 'E', B: 'F', R: 5 },
        { M: 'S', A: 'A', B: 'B', R: 6 },
        { M: 'K', A: 'C', B: 'D', R: 8 }
      ];
      const { M, A, B, R } = schemes[v];
      return {
        level: 'Thông hiểu', kind: 'essay',
        svg: svgTwoTangents({ O: 'O', A: M, M: A, N: B, P: '', Q: '', H: 'H', I: '', J: '', showSecant: false }),
        prompt: `Cho đường tròn $(O; ${R}\\text{ cm})$ và điểm $${M}$ nằm ngoài đường tròn sao cho $O${M} = ${2 * R}\\text{ cm}$. Từ $${M}$ kẻ hai tiếp tuyến $${M}${A}, ${M}${B}$ tới $(O)$ ($${A}, ${B}$ là các tiếp điểm).\n` +
          `a) Chứng minh tứ giác $${M}${A}O${B}$ nội tiếp và tính độ dài đoạn thẳng $${M}${A}$.\n` +
          `b) Tính số đo góc $\\widehat{${A}${M}${B}}$ và chứng minh tam giác $${M}${A}${B}$ là tam giác đều.`,
        expectedText: `$${M}${A} = ${R}\\sqrt{3}\\text{ cm}$, $\\widehat{${A}${M}${B}} = 60^\\circ$`,
        solution: `a) $\\widehat{${M}${A}O} = \\widehat{${M}${B}O} = 90^\\circ \\Rightarrow ${M}${A}O${B}$ nội tiếp đường tròn đường kính $O${M}$.\n` +
          `Theo định lí Pytago trong $\\triangle ${M}${A}O$ vuông tại $${A}$: $${M}${A} = \\sqrt{O${M}^2 - O${A}^2} = \\sqrt{(${2 * R})^2 - ${R}^2} = ${R}\\sqrt{3}\\text{ cm}$.\n` +
          `b) $\\sin\\widehat{${A}${M}O} = \\dfrac{O${A}}{O${M}} = \\dfrac{1}{2} \\Rightarrow \\widehat{${A}${M}O} = 30^\\circ \\Rightarrow \\widehat{${A}${M}${B}} = 60^\\circ$. Vì $${M}${A} = ${M}${B}$ nên $\\triangle ${M}${A}${B}$ đều.`
      };
    }
    // sub === 6: Hình chiếu trực tâm / đối xứng qua BC
    const rads = [4, 5, 6, 8, 10];
    const R = rads[v];
    return {
      level: 'Vận dụng cao', kind: 'essay',
      svg: svgAcuteInscribed({ A: 'A', B: 'B', C: 'C', O: 'O', E: 'E', F: 'F', H: 'H', I: 'D' }),
      prompt: `Cho tam giác nhọn $ABC$ ($AB < AC$) nội tiếp đường tròn $(O; ${R}\\text{ cm})$. Các đường cao $AD, BE, CF$ cắt nhau tại trực tâm $H$. Tia $AD$ cắt $(O)$ tại điểm thứ hai là $K$.\n` +
        `a) Chứng minh bốn điểm $A, E, H, F$ cùng thuộc một đường tròn và tứ giác $BFEC$ nội tiếp.\n` +
        `b) Chứng minh $BC$ là đường trung trực của đoạn thẳng $HK$ và $EH$ là tia phân giác của $\\widehat{DEF}$.`,
      expectedText: `a) Đường tròn đường kính $AH$ và $BC$; b) $\\widehat{CBK} = \\widehat{CAK} = \\widehat{CBE}$`,
      solution: `a) $\\widehat{AEH} + \\widehat{AFH} = 180^\\circ$ nên $A, E, H, F$ thuộc đường tròn đường kính $AH$. Tương tự $\\widehat{BFC} = \\widehat{BEC} = 90^\\circ \\Rightarrow BFEC$ nội tiếp đường tròn đường kính $BC$.\n` +
        `b) • $\\widehat{CBK} = \\widehat{CAK}$ (cùng chắn cung $CK$), mà $\\widehat{CAK} = \\widehat{CBE}$ (cùng phụ $\\widehat{ACB}$) $\\Rightarrow \\widehat{CBK} = \\widehat{CBE}$. Trong $\\triangle HBK$ có $BD$ vừa là đường cao vừa là phân giác nên cân tại $B$ và $D$ là trung điểm $HK$, hay $BC$ là trung trực $HK$.\n` +
        `• Từ các tứ giác nội tiếp $BFEC$ và $CDHE$ suy ra $\\widehat{DEH} = \\widehat{DCH} = \\widehat{BEF} \\Rightarrow \\widehat{DEH} = \\widehat{FEH}$, nên $EH$ là phân giác $\\widehat{DEF}$.`
    };
  }

  // ==================== DẠNG 13 (CÂU 14a): CỰC TRỊ HÌNH HỌC THỰC TẾ ====================
  function genTopic13(rng, idx) {
    const sub = idx % 5;
    if (sub === 0) {
      // Kiểu Hà Tĩnh 2026: Hình nón nội tiếp hình cầu bán kính R -> V_max
      const R = pick(rng, [3, 4, 5, 6, 8, 9, 10, 12, 15]);
      // V_max = (32 * pi * R^3) / 81
      const numF = Frac.make(32 * R * R * R, 81);
      const askHeight = idx >= 20;
      const hOpt = Frac.make(4 * R, 3);
      return {
        level: 'Vận dụng cao', kind: 'essay',
        svg: svgSolid({ kind: 'cone-in-sphere', hText: `R = ${R} dm` }),
        prompt: `Một hình nón nội tiếp một hình cầu bán kính $R = ${R}\\text{ dm}$, hình nón có đỉnh và đường tròn đáy nằm trên mặt cầu. ${askHeight ? 'Tính chiều cao $h$ của hình nón để thể tích của nó lớn nhất.' : 'Tính thể tích lớn nhất của hình nón đó.'}`,
        checkHint: askHeight ? `Nhập chiều cao $h$ (dm, dạng số hoặc phân số):` : `Nhập hệ số trước $\\pi$ của $V_{\\max}$ (ví dụ 256/3 nếu V = 256π/3):`,
        expectedNumber: askHeight ? Frac.val(hOpt) : Frac.val(numF),
        expectedText: askHeight ? `$h = ${Frac.tex(hOpt)}\\text{ dm}$` : `$V_{\\max} = ${Frac.tex(numF)}\\pi\\text{ dm}^3$`,
        solution: `Đặt chiều cao hình nón là $h$ ($0 < h < ${2 * R}$) và bán kính đáy là $r$. Tâm cầu $O$ cách đáy một đoạn $|h - R|$.\n` +
          `Theo định lí Pytago: $r^2 = R^2 - (h - R)^2 = 2Rh - h^2 = h(${2 * R} - h)$.\n` +
          `Thể tích hình nón: $V = \\dfrac{1}{3}\\pi r^2 h = \\dfrac{1}{3}\\pi h^2 (${2 * R} - h) = \\dfrac{\\pi}{6} \\cdot h \\cdot h \\cdot (${4 * R} - 2h)$.\n` +
          `Áp dụng BĐT AM-GM (Cô-si) cho 3 số dương $h, h, ${4 * R} - 2h$:\n` +
          `$$h \\cdot h \\cdot (${4 * R} - 2h) \\le \\left(\\dfrac{h + h + ${4 * R} - 2h}{3}\\right)^3 = \\dfrac{(${4 * R})^3}{27}$$\n` +
          `Suy ra $V_{\\max} = ${Frac.tex(numF)}\\pi\\text{ dm}^3$, đạt được khi $h = ${4 * R} - 2h \\Leftrightarrow h = ${Frac.tex(hOpt)}\\text{ dm}$.`
      };
    }
    if (sub === 1) {
      // Kiểu Hà Tĩnh 2025 & Đề cương Bài 6: Thùng không nắp đáy vuông thể tích V -> min S
      const V = pick(rng, [4, 16, 32, 54, 108, 120, 160, 250]);
      // 4V / a + a^2 = 2V/a + 2V/a + a^2 >= 3 * cbrt(4V^2). Dấu = khi a^3 = 2V => a = cbrt(2V), h = a/2
      const aVal = Math.cbrt(2 * V);
      const sMin = 3 * Math.cbrt(4 * V * V);
      return {
        level: 'Vận dụng', kind: 'essay',
        svg: svgOpenBox({ aLabel: 'a', hLabel: 'h' }),
        prompt: `Một công ty sản xuất thùng đựng hàng không nắp dạng hình hộp chữ nhật có đáy là hình vuông và thể tích $V = ${V}\\text{ dm}^3$. Để tiết kiệm vật liệu nhất, tổng diện tích xung quanh và diện tích mặt đáy phải nhỏ nhất. Tính độ dài cạnh đáy $a$ của thùng (làm tròn đến 1 chữ số thập phân).`,
        checkHint: `Nhập độ dài cạnh đáy $a$ (dm, làm tròn 1 chữ số thập phân):`,
        expectedNumber: Number(aVal.toFixed(1)),
        expectedText: `$a \\approx ${aVal.toFixed(1).replace('.', ',')}\\text{ dm}$, $h \\approx ${(aVal / 2).toFixed(1).replace('.', ',')}\\text{ dm}$`,
        solution: `Gọi cạnh đáy vuông là $a\\text{ (dm)}$ và chiều cao là $h\\text{ (dm)}$ ($a, h > 0$). Ta có $V = a^2 h = ${V} \\Rightarrow h = \\dfrac{${V}}{a^2}$.\n` +
          `Tổng diện tích cần làm là $S = a^2 + 4ah = a^2 + \\dfrac{${4 * V}}{a} = a^2 + \\dfrac{${2 * V}}{a} + \\dfrac{${2 * V}}{a}$.\n` +
          `Theo BĐT Cô-si cho 3 số dương: $S \\ge 3\\sqrt[3]{a^2 \\cdot \\dfrac{${2 * V}}{a} \\cdot \\dfrac{${2 * V}}{a}} = 3\\sqrt[3]{${4 * V * V}} \\approx ${sMin.toFixed(1).replace('.', ',')}\\text{ dm}^2$.\n` +
          `Dấu "=" xảy ra khi $a^2 = \\dfrac{${2 * V}}{a} \\Leftrightarrow a^3 = ${2 * V} \\Rightarrow a = \\sqrt[3]{${2 * V}} \\approx ${aVal.toFixed(1).replace('.', ',')}\\text{ dm}$ và $h = \\dfrac{a}{2} \\approx ${(aVal / 2).toFixed(1).replace('.', ',')}\\text{ dm}$.`
      };
    }
    if (sub === 2) {
      // Đề cương Bài 8: Ao cá HCN ADME trong tam giác vuông ABC
      const [ab, ac] = pick(rng, [[6, 8], [8, 12], [10, 12], [6, 10], [9, 12], [12, 16], [15, 20], [10, 24], [8, 10]]);
      const sMax = (ab * ac) / 4;
      return {
        level: 'Vận dụng', kind: 'essay',
        svg: svgRightTrianglePond({ ab: `${ab} m`, ac: `${ac} m` }),
        prompt: `Trên thửa ruộng dạng tam giác vuông $ABC$ vuông tại $A$ có $AB = ${ab}\\text{ m}, AC = ${ac}\\text{ m}$, người ta đào một ao cá hình chữ nhật $ADME$ với $D \\in AB, E \\in AC$ và $M \\in BC$. Tính diện tích lớn nhất của ao cá có thể đào được.`,
        checkHint: `Nhập diện tích lớn nhất ($\\text{m}^2$):`,
        expectedNumber: sMax,
        expectedText: `$S_{\\max} = ${sMax}\\text{ m}^2$`,
        solution: `Đặt $AD = x\\text{ (m)}, AE = y\\text{ (m)}$ ($0 < x < ${ab}, 0 < y < ${ac}$). Theo định lí Ta-lét ($MD \\parallel AC$):\n` +
          `$$\\dfrac{BD}{AB} = \\dfrac{MD}{AC} \\Rightarrow \\dfrac{${ab} - x}{${ab}} = \\dfrac{y}{${ac}} \\Rightarrow \\dfrac{x}{${ab}} + \\dfrac{y}{${ac}} = 1.$$\n` +
          `Áp dụng BĐT Cô-si: $1 = \\dfrac{x}{${ab}} + \\dfrac{y}{${ac}} \\ge 2\\sqrt{\\dfrac{xy}{${ab * ac}}} \\Rightarrow xy \\le \\dfrac{${ab * ac}}{4} = ${sMax}$.\n` +
          `Dấu "=" xảy ra khi $x = ${ab / 2}\\text{ m}, y = ${ac / 2}\\text{ m}$ ($M$ là trung điểm $BC$). Vậy $S_{\\max} = ${sMax}\\text{ m}^2$.`
      };
    }
    if (sub === 3) {
      // Đề cương Bài 7: Bể nước có nắp, đáy dài gấp 2 rộng, V m^3, giá p nghìn/m^2
      const vM3 = pick(rng, [3, 6, 9, 12]); // 3000 lít = 3 m^3... wait: nếu V=3 m^3 -> 2x^2*h=3 -> S_tp = 4x^2 + 6xh = 4x^2 + 9/x = 4x^2 + 9/(2x) + 9/(2x) -> dấu = tại 4x^2 = 9/(2x) => x^3 = 9/8 -> chọn V = 4/3? Không, để ra số cực đẹp: chọn V = 36 => 2x^2*h=36 -> x^2*h=18, S = 4x^2 + 6x*(18/x^2) = 4x^2 + 108/x = 4x^2 + 54/x + 54/x -> x^3 = 54/4 = 13.5; muốn x nguyên: chọn 4x^2 = 54/x -> x^3 = 27/2; nếu S = 4x^2 + 6xh và V = 2x^2*h -> tỷ lệ 4x^3 = 3V/2 -> chọn V = 16/3? Chọn V = 2 (2000 lít) hoặc đáy dài gấp đôi rộng với V = 36, hoặc đáy vuông có nắp V = 8 -> a=2, h=2! Để chính xác tuyệt đối, chọn V = 4*k^3 / 3? Không, dùng V = 36 m^3 hoặc V = 4,5 m^3: với V = 4,5 m^3: 2x^2 h = 4.5 => x^2 h = 2.25; S = 4x^2 + 6xh = 4x^2 + 13.5/x = 4x^2 + 6.75/x + 6.75/x; x^3 = 6.75/4 = 27/16 -> chưa nguyên. Để ra x nguyên rạp: chọn V sao cho 3V / (4) là lập phương! Vì 4x^2 = 3V / (2x) => x^3 = 3V/8 => chọn V = (8 * k^3) / 3! Hoặc chọn đơn giản: đáy dài gấp 3 rộng hay dùng k=3/2: V = 3000 lít = 3 m^3 -> S_min = 3 * cbrt(4 * (3/2)^2 * ...) -> ta tính chính xác bằng Math.cbrt!
      const k = pick(rng, [1, 1.5, 2]);
      const liters = pick(rng, [3000, 4000, 5000, 6000, 8000, 9000, 10000, 12000]);
      const vol = liters / 1000;
      const price = 500; // nghìn đồng/m^2
      // Đáy x và 2x -> V = 2x^2 * h => h = V/(2x^2). Có nắp: S = 4x^2 + 6xh = 4x^2 + 3V/x = 4x^2 + 1.5V/x + 1.5V/x >= 3*cbrt(9*V^2)
      const sMin = 3 * Math.cbrt(9 * vol * vol);
      const costMil = (sMin * price) / 1000; // triệu đồng
      return {
        level: 'Vận dụng cao', kind: 'essay',
        prompt: `Ông An muốn xây một bể nước dạng hình hộp chữ nhật có nắp với dung tích $${liters}$ lít ($${vol}\\text{ m}^3$). Đáy bể là hình chữ nhật có chiều dài gấp đôi chiều rộng. Giá thuê nhân công xây dựng là $500\\,000$ đồng mỗi mét vuông toàn bộ các mặt bể. Hỏi chi phí thấp nhất ông An cần bỏ ra là bao nhiêu triệu đồng (làm tròn đến 1 chữ số thập phân)?`,
        checkHint: `Nhập chi phí thấp nhất (triệu đồng, làm tròn 1 chữ số thập phân):`,
        expectedNumber: Number(costMil.toFixed(1)),
        expectedText: `$\\approx ${costMil.toFixed(1).replace('.', ',')}$ triệu đồng`,
        solution: `Gọi chiều rộng đáy là $x\\text{ (m)}$ ($x > 0$), chiều dài là $2x\\text{ (m)}$, chiều cao $h\\text{ (m)}$.\n` +
          `Thể tích: $2x^2 h = ${vol} \\Rightarrow h = \\dfrac{${vol}}{2x^2}$.\n` +
          `Diện tích toàn phần có nắp: $S = 2\\cdot(2x^2) + 2(x + 2x)h = 4x^2 + \\dfrac{${3 * vol}}{x} = 4x^2 + \\dfrac{${1.5 * vol}}{x} + \\dfrac{${1.5 * vol}}{x}$.\n` +
          `Theo BĐT Cô-si cho 3 số dương: $S \\ge 3\\sqrt[3]{4x^2 \\cdot \\dfrac{${1.5 * vol}}{x} \\cdot \\dfrac{${1.5 * vol}}{x}} = 3\\sqrt[3]{${9 * vol * vol}} \\approx ${sMin.toFixed(2).replace('.', ',')}\\text{ m}^2$.\n` +
          `Chi phí thấp nhất: $${sMin.toFixed(2).replace('.', ',')} \\cdot 0{,}5 \\approx ${costMil.toFixed(1).replace('.', ',')}$ triệu đồng.`
      };
    }
    // sub === 4: Tối ưu chu vi/diện tích hình chữ nhật rào sát tường
    const L = pick(rng, [20, 24, 28, 32, 36, 40, 44, 48, 52, 60]);
    const sMax = (L * L) / 8;
    return {
      level: 'Vận dụng', kind: 'essay',
      prompt: `Bác Bình có $${L}\\text{ m}$ lưới rào để quây thành một khu vườn hình chữ nhật, trong đó một cạnh tận dụng bức tường có sẵn (không cần rào cạnh tường đó). Tính diện tích lớn nhất của khu vườn có thể quây được.`,
      checkHint: `Nhập diện tích lớn nhất ($\\text{m}^2$):`,
      expectedNumber: sMax,
      expectedText: `$S_{\\max} = ${sMax}\\text{ m}^2$`,
      solution: `Gọi hai cạnh vuông góc với tường có độ dài $x\\text{ (m)}$ và cạnh song song với tường có độ dài $y\\text{ (m)}$ ($x, y > 0$).\n` +
        `Ta có $2x + y = ${L}$. Áp dụng BĐT Cô-si: $${L} = 2x + y \\ge 2\\sqrt{2xy} \\Rightarrow 2xy \\le \\dfrac{${L}^2}{4} \\Rightarrow xy \\le \\dfrac{${L}^2}{8} = ${sMax}$.\n` +
        `Dấu "=" xảy ra khi $2x = y = ${L / 2} \\Rightarrow x = ${L / 4}\\text{ m},\\; y = ${L / 2}\\text{ m}$. Vậy $S_{\\max} = ${sMax}\\text{ m}^2$.`
    };
  }

  // ==================== DẠNG 14 (CÂU 14b): BẤT ĐẲNG THỨC ĐẠI SỐ ====================
  function genTopic14(rng, idx) {
    const sub = idx % 5;
    if (sub === 0) {
      // Kiểu Hà Tĩnh 2026: a, b > 0 thỏa mãn a + b + ab = 3 (=> a = b = 1)
      // Biểu thức P = (m*a^2*b^2 + n)/(ab) - p/(a^2 + b^2) + q  (nhớ chọn p sao cho dấu - vẫn đạt Min tại a=b=1!)
      // Check: đặt t = ab (0 < t <= 1 vì 3 = a+b+ab >= 2*sqrt(ab)+ab => t <= 1).
      // a + b = 3 - t => a^2 + b^2 = (3-t)^2 - 2t = t^2 - 8t + 9.
      // P(t) = m*t + n/t - p/(t^2-8t+9) + q. Tại t=1: đạo hàm = m - n - p*(2-8)/4 = m - n + 1.5p!
      // Nếu đạo hàm tại t <= 1 luôn <= 0 (nghịch biến trên (0, 1]), tức là n >= m + 1.5p!
      // Thử Hà Tĩnh 2026: m=2, n=3, p=4, q=3 => n=3, m=2, 1.5p=6? Khoan: vì t^2-8t+9 giảm trên (0,1] nên -p/(t^2-8t+9) GIẢM khi t TĂNG! Nên -p/(a^2+b^2) đạt min tại t=1! Đợi chút:
      // Khi t tăng từ 0 -> 1: t^2 - 8t + 9 giảm từ 9 -> 2 => 4/(t^2-8t+9) TĂNG từ 4/9 -> 2 => -4/(t^2-8t+9) GIẢM từ -4/9 -> -2!!
      // Vậy chỉ cần m*t + n/t cũng giảm trên (0, 1], tức là n >= m!
      // Quá tuyệt! Với mọi n >= m > 0 và p > 0, cả hai thành phần đều giảm khi t tiến tới 1 => P >= P(1)!
      const m = pick(rng, [1, 2, 3]);
      const n = m + pick(rng, [1, 2, 3]); // n > m => mt + n/t = mt + m/t + (n-m)/t giảm trên (0,1]
      const p = pick(rng, [2, 4, 6]);
      const q = pick(rng, [0, 1, 2, 3]);
      const minVal = (m + n) - p / 2 + q;
      const minF = Frac.make(2 * (m + n + q) - p, 2);
      const qStr = q === 0 ? '' : ` + ${q}`;
      return {
        level: 'Vận dụng cao', kind: 'essay',
        prompt: `Cho các số thực dương $a, b$ thỏa mãn $a + b + ab = 3$. Tìm giá trị nhỏ nhất của biểu thức:\n$$P = \\dfrac{${m === 1 ? '' : m}a^2b^2 + ${n}}{ab} - \\dfrac{${p}}{a^2 + b^2}${qStr}.$$`,
        checkHint: `Nhập giá trị nhỏ nhất của $P$:`,
        expectedNumber: Frac.val(minF),
        expectedText: `$\\min P = ${Frac.tex(minF)}$ khi $a = b = 1$`,
        solution: `Đặt $t = ab > 0$. Áp dụng BĐT Cô-si: $3 = a + b + ab \\ge 2\\sqrt{ab} + ab = 2\\sqrt{t} + t \\Leftrightarrow (\\sqrt{t} - 1)(\\sqrt{t} + 3) \\le 0 \\Rightarrow 0 < t \\le 1$.\n` +
          `Ta có $a + b = 3 - t \\Rightarrow a^2 + b^2 = (3 - t)^2 - 2t = t^2 - 8t + 9$.\n` +
          `Vì $0 < t \\le 1$ nên $t^2 - 8t + 9 = (t - 1)(t - 7) + 2 \\ge 2 \\Rightarrow -\\dfrac{${p}}{a^2 + b^2} \\ge -\\dfrac{${p}}{2}$.\n` +
          `Lại có $\\dfrac{${m === 1 ? '' : m}t^2 + ${n}}{t} = ${m === 1 ? '' : m}t + \\dfrac{${m}}{t} + \\dfrac{${n - m}}{t} \\ge 2${m === 1 ? '' : '\\cdot ' + m} + ${n - m} = ${m + n}$ (do $t \\le 1$).\n` +
          `Cộng các đánh giá được $P \\ge ${Frac.tex(minF)}$. Dấu "=" xảy ra khi $a = b = 1$.`
      };
    }
    if (sub === 1) {
      // Kiểu Hà Tĩnh 2025: 4(ab + bc + ca) = 5c^2 => P = sqrt(2(a+b+c)) - a^2 - b^2 -> mở rộng với hệ số k
      // Với (a+b)^2 >= 4ab = 5c^2 - 4c(a+b) => a+b >= c
      // Ta cũng có phiên bản tổng quát: a, b, c > 0 thỏa mãn a + b + c = k hoặc 4(ab+bc+ca) = 5c^2 tìm max căn
      if (idx < 5) {
        return {
          level: 'Vận dụng cao', kind: 'essay',
          prompt: `Cho các số thực dương $a, b, c$ thỏa mãn $5c^2 = 4(ab + bc + ca)$. Tìm giá trị lớn nhất của biểu thức:\n$$S = \\sqrt{2(a + b + c)} - a^2 - b^2.$$`,
          checkHint: `Nhập giá trị lớn nhất (dạng số thập phân hoặc phân số):`,
          expectedNumber: 1.5,
          expectedText: `$\\max S = \\dfrac{3}{2}$ khi $a = b = \\dfrac{1}{2}, c = 1$`,
          solution: `Từ $4ab \\le (a+b)^2$ suy ra $(a+b)^2 \\ge 5c^2 - 4c(a+b) \\Leftrightarrow (a+b-c)(a+b+5c) \\ge 0 \\Rightarrow a+b \\ge c$.\n` +
            `Do đó $2(a+b+c) \\le 4(a+b) \\le (a+b+1)^2 \\Rightarrow \\sqrt{2(a+b+c)} \\le a+b+1$.\n` +
            `Mặt khác theo Cô-si: $a^2 + \\dfrac{1}{4} \\ge a$ và $b^2 + \\dfrac{1}{4} \\ge b \\Rightarrow a + b \\le a^2 + b^2 + \\dfrac{1}{2}$.\n` +
            `Vậy $S \\le a^2 + b^2 + \\dfrac{3}{2} - a^2 - b^2 = \\dfrac{3}{2}$. Dấu "=" xảy ra khi $a = b = \\dfrac{1}{2}, c = 1$.`
        };
      }
      const r = pick(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
      const mCoef = 4 * r * r * r;
      const ans = Frac.make(3 * r * r, 2);
      return {
        level: 'Vận dụng', kind: 'essay',
        prompt: `Cho các số thực dương $a, b$. Tìm giá trị lớn nhất của biểu thức:\n$$S = \\sqrt{${mCoef}(a + b)} - a^2 - b^2.$$`,
        checkHint: `Nhập giá trị lớn nhất của $S$:`,
        expectedNumber: Frac.val(ans),
        expectedText: `$\\max S = ${Frac.tex(ans)}$ khi $a = b = ${Frac.tex(Frac.make(r, 2))}$`,
        solution: `Đặt $u = a + b > 0$. Áp dụng BĐT Cô-si:\n` +
          `1) $\\sqrt{${mCoef}u} = 2\\cdot ${r}\\sqrt{${r}u} \\le ${r}u + ${r}^2$.\n` +
          `2) $a^2 + b^2 \\ge \\dfrac{(a+b)^2}{2} = \\dfrac{u^2}{2}$, và theo Cô-si: $\\dfrac{u^2}{2} + \\dfrac{${r}^2}{2} \\ge ${r}u \\Rightarrow -(a^2+b^2) \\le -${r}u + \\dfrac{${r}^2}{2}$.\n` +
          `Cộng hai bất đẳng thức trên: $S \\le (${r}u + ${r}^2) + (-${r}u + \\dfrac{${r}^2}{2}) = \\dfrac{3\\cdot ${r}^2}{2} = ${Frac.tex(ans)}$.\n` +
          `Dấu "=" xảy ra khi $u = ${r}$ và $a = b \\Leftrightarrow a = b = ${Frac.tex(Frac.make(r, 2))}$.`
      };
    }
    if (sub === 2) {
      // BĐT Nesbitt / Cauchy-Schwarz phân thức: a, b, c > 0, a+b+c = S -> min a^2/(b+c) + b^2/(c+a) + c^2/(a+b)
      const S = pick(rng, [3, 6, 9, 12, 15, 18, 21, 24]);
      const ans = Frac.make(S, 2);
      return {
        level: 'Vận dụng', kind: 'essay',
        prompt: `Cho ba số thực dương $a, b, c$ thỏa mãn $a + b + c = ${S}$. Tìm giá trị nhỏ nhất của biểu thức:\n$$P = \\dfrac{a^2}{b + c} + \\dfrac{b^2}{c + a} + \\dfrac{c^2}{a + b}.$$`,
        checkHint: `Nhập giá trị nhỏ nhất của $P$:`,
        expectedNumber: Frac.val(ans),
        expectedText: `$\\min P = ${Frac.tex(ans)}$ khi $a = b = c = ${S / 3}$`,
        solution: `Áp dụng BĐT Cô-si: $\\dfrac{a^2}{b+c} + \\dfrac{b+c}{4} \\ge 2\\sqrt{\\dfrac{a^2}{4}} = a$.\n` +
          `Tương tự cho hai phân thức còn lại rồi cộng vế theo vế:\n` +
          `$$P + \\dfrac{a+b+c}{2} \\ge a + b + c \\Rightarrow P \\ge \\dfrac{a+b+c}{2} = ${Frac.tex(ans)}.$$\n` +
          `Dấu "=" xảy ra khi $a = b = c = ${S / 3}$.`
      };
    }
    if (sub === 3) {
      // Điểm rơi a + b = S: P = m^2/a + n^2/b >= (m+n)^2 / S
      const m = pick(rng, [1, 2, 3]);
      const n = pick(rng, [2, 3, 4, 5]);
      const S = pick(rng, [m + n, 2 * (m + n), 3, 5]);
      const ans = Frac.make((m + n) * (m + n), S);
      const aEq = Frac.make(m * S, m + n);
      const bEq = Frac.make(n * S, m + n);
      return {
        level: 'Vận dụng', kind: 'essay',
        prompt: `Cho các số thực dương $a, b$ thỏa mãn $a + b = ${S}$. Tìm giá trị nhỏ nhất của biểu thức:\n$$P = \\dfrac{${m * m}}{a} + \\dfrac{${n * n}}{b}.$$`,
        checkHint: `Nhập giá trị nhỏ nhất của $P$:`,
        expectedNumber: Frac.val(ans),
        expectedText: `$\\min P = ${Frac.tex(ans)}$`,
        solution: `Áp dụng BĐT Schwarz (hay nhân $S = a+b$ vào $P$ và dùng Cô-si):\n` +
          `$$${S} P = (a + b)\\left(\\dfrac{${m * m}}{a} + \\dfrac{${n * n}}{b}\\right) = ${m * m + n * n} + \\dfrac{${n * n}a}{b} + \\dfrac{${m * m}b}{a} \\ge ${m * m + n * n} + 2\\cdot ${m * n} = ${(m + n) * (m + n)}.$$\n` +
          `Suy ra $P \\ge ${Frac.tex(ans)}$. Dấu "=" xảy ra khi $a = ${Frac.tex(aEq)},\\; b = ${Frac.tex(bEq)}$.`
      };
    }
    // sub === 4: a, b > 0, ab = k hoặc a+b >= ..., tách điểm rơi: x + m^2/(x - c) với x > c
    const c = pick(rng, [1, 2, 3, 4]);
    const m = pick(rng, [2, 3, 4, 5, 6, 7]);
    const minP = c + 2 * m;
    return {
      level: 'Thông hiểu', kind: 'essay',
      prompt: `Cho số thực $x > ${c}$. Tìm giá trị nhỏ nhất của biểu thức:\n$$P = x + \\dfrac{${m * m}}{x - ${c}}.$$`,
      checkHint: `Nhập giá trị nhỏ nhất của $P$:`,
      expectedNumber: minP,
      expectedText: `$\\min P = ${minP}$ khi $x = ${c + m}$`,
      solution: `Vì $x > ${c}$ nên $x - ${c} > 0$. Tách $P = (x - ${c}) + \\dfrac{${m * m}}{x - ${c}} + ${c}$.\n` +
        `Áp dụng BĐT Cô-si cho hai số dương $x - ${c}$ và $\\dfrac{${m * m}}{x - ${c}}$:\n` +
        `$$P \\ge 2\\sqrt{(x - ${c}) \\cdot \\dfrac{${m * m}}{x - ${c}}} + ${c} = 2\\cdot ${m} + ${c} = ${minP}.$$\n` +
        `Dấu "=" xảy ra khi $(x - ${c})^2 = ${m * m} \\Leftrightarrow x = ${c + m}$ (thỏa mãn $x > ${c}$).`
    };
  }

  const GENERATORS = {
    1: genTopic1, 2: genTopic2, 3: genTopic3, 4: genTopic4,
    5: genTopic5, 6: genTopic6, 7: genTopic7, 8: genTopic8,
    9: genTopic9, 10: genTopic10, 11: genTopic11, 12: genTopic12,
    13: genTopic13, 14: genTopic14
  };

  function buildTopicBank(topicId) {
    const meta = TOPICS_META.find((t) => t.id === topicId);
    const gen = GENERATORS[topicId];
    const seen = new Set();
    const list = [];
    let attempt = 0;
    while (list.length < meta.count && attempt < 1500) {
      const idx = list.length;
      const rng = createRng(`HT-MATH-T${topicId}-V${idx}-A${attempt}`);
      const q = gen(rng, idx);
      const key = `${q.prompt}__${q.htmlExtra || ''}`;
      if (!seen.has(key) || attempt > 1200) {
        seen.add(key);
        q.id = `T${topicId}-${idx + 1}`;
        q.number = idx + 1;
        list.push(q);
      }
      attempt++;
    }
    return list;
  }

  const CACHE = {};
  function getMathTopicQuestions(topicId) {
    if (!CACHE[topicId]) CACHE[topicId] = buildTopicBank(topicId);
    return CACHE[topicId];
  }

  function generateExtraTopicQuestion(topicId, seed) {
    const gen = GENERATORS[topicId];
    const rng = createRng(seed || Date.now());
    const idx = Math.floor(rng() * 35);
    const q = gen(rng, idx);
    q.id = `T${topicId}-EXTRA-${seed}`;
    return q;
  }

  global.MathTopicsMeta = TOPICS_META;
  global.MathTopicsGenerators = GENERATORS;
  global.getMathTopicQuestions = getMathTopicQuestions;
  global.generateExtraTopicQuestion = generateExtraTopicQuestion;
})(window);
