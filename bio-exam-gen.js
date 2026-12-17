(function (global) {
  'use strict';
  const H = global.MathHelpers;
  const { createRng, randInt, pick, shuffle, makeMcqOptions, svgWrap, Frac } = H;

  // Bảng mã di truyền chuẩn (mRNA 5'->3')
  const CODON_TABLE = {
    AUG: 'Met', UUU: 'Phe', UUC: 'Phe', UUA: 'Leu', UUG: 'Leu',
    CUU: 'Leu', CUC: 'Leu', CUA: 'Leu', CUG: 'Leu',
    AUU: 'Ile', AUC: 'Ile', AUA: 'Ile', GUU: 'Val', GUC: 'Val', GUA: 'Val', GUG: 'Val',
    UCU: 'Ser', UCC: 'Ser', UCA: 'Ser', UCG: 'Ser', AGU: 'Ser', AGC: 'Ser',
    CCU: 'Pro', CCC: 'Pro', CCA: 'Pro', CCG: 'Pro',
    ACU: 'Thr', ACC: 'Thr', ACA: 'Thr', ACG: 'Thr',
    GCU: 'Ala', GCC: 'Ala', GCA: 'Ala', GCG: 'Ala',
    UAU: 'Tyr', UAC: 'Tyr', CAU: 'His', CAC: 'His', CAA: 'Gln', CAG: 'Gln',
    AAU: 'Asn', AAC: 'Asn', AAA: 'Lys', AAG: 'Lys',
    GAU: 'Asp', GAC: 'Asp', GAA: 'Glu', GAG: 'Glu',
    UGU: 'Cys', UGC: 'Cys', UGG: 'Trp',
    CGU: 'Arg', CGC: 'Arg', CGA: 'Arg', CGG: 'Arg', AGA: 'Arg', AGG: 'Arg',
    GGU: 'Gly', GGC: 'Gly', GGA: 'Gly', GGG: 'Gly',
    UAA: 'Stop', UAG: 'Stop', UGA: 'Stop'
  };

  function dnaComplementBase(b) { return { A: 'T', T: 'A', G: 'C', C: 'G' }[b]; }
  function templateToMrnaBase(b) { return { A: 'U', T: 'A', G: 'C', C: 'G' }[b]; }
  function mrnaToTemplateBase(b) { return { U: 'A', A: 'T', C: 'G', G: 'C' }[b]; }
  function transcribeTemplate(dna3to5) {
    return dna3to5.split('').map(templateToMrnaBase).join('');
  }
  function complementStrand(dna) {
    return dna.split('').map(dnaComplementBase).join('');
  }
  function translateMrna(mrna5to3) {
    const out = [];
    for (let i = 0; i + 2 < mrna5to3.length; i += 3) {
      const codon = mrna5to3.slice(i, i + 3);
      const aa = CODON_TABLE[codon] || '?';
      if (aa === 'Stop') break;
      out.push(aa);
    }
    return out;
  }

  // ==================== PHẦN 1: 8 CÂU TRẮC NGHIỆM KHTN (CHUẨN HÀ TĨNH) ====================
  function genBioMcq(rng) {
    // Câu 1: Vật lí — Quang học
    const q1Pool = [
      () => {
        const f = pick(rng, [5, 8, 10, 12]);
        const mcq = makeMcqOptions(rng, 'kính lúp', ['gương phẳng', 'thấu kính phân kì', 'lăng kính']);
        return {
          topic: 'Vật lí (Quang học)',
          prompt: `Một người thợ sửa đồng hồ dùng một thấu kính hội tụ có tiêu cự $f = ${f}\\text{ cm}$ đặt cách chi tiết máy một khoảng nhỏ hơn $${f}\\text{ cm}$ để quan sát ảnh ảo cùng chiều, lớn hơn vật. Dụng cụ quang học đang dùng là:`,
          ...mcq,
          solution: `Thấu kính hội tụ có tiêu cự ngắn đặt vật trong khoảng tiêu cự ($d < f$) cho ảnh ảo, cùng chiều, lớn hơn vật chính là kính lúp.`
        };
      },
      () => {
        const d = pick(rng, [15, 20, 25, 30]);
        const mcq = makeMcqOptions(rng, `$${d}\\text{ cm}$`, [`$${2 * d}\\text{ cm}$`, `$${d / 2}\\text{ cm}$`, `$${d + 10}\\text{ cm}$`]);
        return {
          topic: 'Vật lí (Quang học)',
          prompt: `Một vật sáng đặt trước một gương phẳng một khoảng $${d}\\text{ cm}$. Khoảng cách từ ảnh của vật đến gương phẳng bằng:`,
          ...mcq,
          solution: `Ảnh ảo tạo bởi gương phẳng có độ lớn bằng vật và đối xứng với vật qua mặt gương, nên khoảng cách từ ảnh đến gương bằng $${d}\\text{ cm}$.`
        };
      },
      () => {
        const mcq = makeMcqOptions(rng, 'thấu kính phân kì để nhìn rõ các vật ở xa', ['thấu kính hội tụ để nhìn rõ các vật ở xa', 'thấu kính phân kì để nhìn rõ các vật ở gần', 'gương cầu lồi để phóng đại ảnh']);
        return {
          topic: 'Vật lí (Quang học)',
          prompt: `Một học sinh bị tật cận thị chỉ nhìn rõ được các vật ở gần mà không nhìn rõ các vật ở xa. Để khắc phục tật cận thị, học sinh này cần đeo kính là:`,
          ...mcq,
          solution: `Mắt cận thị có điểm cực viễn ở gần hơn bình thường (ảnh hội tụ trước võng mạc) nên phải đeo thấu kính phân kì để nhìn rõ các vật ở xa.`
        };
      }
    ];

    // Câu 2: Vật lí — Cơ học / Điện học
    const q2 = (() => {
      if (rng() < 0.55) {
        const F = pick(rng, [300, 400, 500, 600]);
        const h = pick(rng, [3, 6, 9, 12]);
        const t = pick(rng, [20, 30, 60]);
        const P = (F * h) / t;
        const mcq = makeMcqOptions(rng, `$${P}\\text{ W}$`, [
          `$${F * h}\\text{ W}$`,
          `$${P * 10}\\text{ W}$`,
          `$${Math.round(P / 2) || P + 15}\\text{ W}$`
        ]);
        return {
          topic: 'Vật lí (Công & Công suất)',
          prompt: `Một công nhân kéo đều một vật có trọng lượng $${F}\\text{ N}$ lên cao $${h}\\text{ m}$ trong thời gian $${t}$ giây. Bỏ qua lực cản và khối lượng dây kéo. Công suất cần thiết mà người công nhân thực hiện là:`,
          ...mcq,
          solution: `Công thực hiện: $A = F\\cdot h = ${F}\\cdot ${h} = ${F * h}\\text{ J}$. Công suất: $\\mathcal{P} = \\dfrac{A}{t} = \\dfrac{${F * h}}{${t}} = ${P}\\text{ W}$.`
        };
      }
      const U = pick(rng, [6, 12, 18, 24]);
      const R = pick(rng, [3, 4, 6, 9, 12]);
      const I = Frac.make(U, R);
      const Pval = (U * U) / R;
      const mcq = makeMcqOptions(rng, `$${Pval}\\text{ W}$`, [
        `$${U * R}\\text{ W}$`, `$${Pval * 2}\\text{ W}$`, `$${Math.max(1, Pval - 4)}\\text{ W}$`
      ]);
      return {
        topic: 'Vật lí (Điện học)',
        prompt: `Đặt hiệu điện thế $U = ${U}\\text{ V}$ vào hai đầu một điện trở $R = ${R}\\;\\Omega$. Công suất tỏa nhiệt trên điện trở này là:`,
        ...mcq,
        solution: `Cường độ dòng điện $I = \\dfrac{U}{R} = ${Frac.tex(I)}\\text{ A}$. Công suất tỏa nhiệt $\\mathcal{P} = \\dfrac{U^2}{R} = \\dfrac{${U}^2}{${R}} = ${Pval}\\text{ W}$.`
      };
    })();

    // Câu 3: Hóa vô cơ — Dãy kim loại
    const q3Pool = [
      () => {
        const mcq = makeMcqOptions(rng, 'Mg, Fe, Zn', ['Cu, Mg, Fe', 'Fe, Ag, Zn', 'Cu, Ag, Mg']);
        return {
          topic: 'Hóa học (Kim loại)',
          prompt: `Dãy kim loại nào sau đây đều tác dụng được với dung dịch hydrochloric acid (HCl)?`,
          ...mcq,
          solution: `Theo dãy hoạt động hóa học, các kim loại đứng trước H như Mg, Fe, Zn đều tác dụng với dung dịch HCl giải phóng khí $\\text{H}_2$; còn Cu, Ag đứng sau H nên không phản ứng.`
        };
      },
      () => {
        const mcq = makeMcqOptions(rng, '$\\text{CaCO}_3$', ['$\\text{CaSiO}_3$', '$\\text{Na}_2\\text{CO}_3$', '$\\text{CaO}$']);
        return {
          topic: 'Hóa học (Vô cơ)',
          prompt: `Thành phần chính của đá vôi trong tự nhiên là hợp chất nào sau đây?`,
          ...mcq,
          solution: `Thành phần chính của đá vôi là calcium carbonate ($\\text{CaCO}_3$).`
        };
      },
      () => {
        const mcq = makeMcqOptions(rng, '$\\text{Fe}$ tác dụng với dung dịch $\\text{CuSO}_4$', ['$\\text{Cu}$ tác dụng với dung dịch $\\text{FeSO}_4$', '$\\text{Ag}$ tác dụng với dung dịch $\\text{HCl}$', '$\\text{Cu}$ tác dụng với dung dịch $\\text{ZnCl}_2$']);
        return {
          topic: 'Hóa học (Kim loại)',
          prompt: `Phản ứng hóa học nào sau đây xảy ra ở điều kiện thường?`,
          ...mcq,
          solution: `Fe hoạt động hóa học mạnh hơn Cu nên đẩy được Cu ra khỏi dung dịch muối $\\text{CuSO}_4$: $\\text{Fe} + \\text{CuSO}_4 \\to \\text{FeSO}_4 + \\text{Cu}$.`
        };
      }
    ];

    // Câu 4: Hóa hữu cơ
    const q4Pool = [
      () => {
        const mcq = makeMcqOptions(rng, '$\\text{CH}_4$', ['$\\text{C}_2\\text{H}_2$', '$\\text{C}_2\\text{H}_4$', '$\\text{CH}_3\\text{COOH}$']);
        return {
          topic: 'Hóa học (Hữu cơ)',
          prompt: `Hợp chất hữu cơ nào sau đây chỉ chứa liên kết đơn trong phân tử?`,
          ...mcq,
          solution: `Methane ($\\text{CH}_4$) chỉ có 4 liên kết đơn C–H; $\\text{C}_2\\text{H}_4$ có 1 liên kết đôi C=C; $\\text{C}_2\\text{H}_2$ có 1 liên kết ba; $\\text{CH}_3\\text{COOH}$ có nhóm C=O.`
        };
      },
      () => {
        const mcq = makeMcqOptions(rng, '$\\text{C}_2\\text{H}_4$', ['$\\text{CH}_4$', '$\\text{C}_2\\text{H}_6$', '$\\text{C}_6\\text{H}_6$ (không cộng $\\text{Br}_2$ thường)']);
        return {
          topic: 'Hóa học (Hữu cơ)',
          prompt: `Khí hydrocarbon nào sau đây làm mất màu dung dịch nước bromine ở điều kiện thường?`,
          ...mcq,
          solution: `Ethylene ($\\text{C}_2\\text{H}_4$) có liên kết đôi C=C kém bền nên tham gia phản ứng cộng làm mất màu dung dịch $\\text{Br}_2$.`
        };
      },
      () => {
        const mcq = makeMcqOptions(rng, '$\\text{CH}_3\\text{COOH}$', ['$\\text{C}_2\\text{H}_5\\text{OH}$', '$\\text{CH}_3\\text{COOC}_2\\text{H}_5$', '$\\text{C}_2\\text{H}_4$']);
        return {
          topic: 'Hóa học (Hữu cơ)',
          prompt: `Chất nào sau đây tác dụng được với $\\text{NaHCO}_3$ giải phóng khí $\\text{CO}_2$ và làm quỳ tím hóa đỏ?`,
          ...mcq,
          solution: `Acetic acid ($\\text{CH}_3\\text{COOH}$) có nhóm $-\\text{COOH}$ mang tính acid nên làm quỳ tím hóa đỏ và phản ứng với muối carbonate sinh $\\text{CO}_2$.`
        };
      }
    ];

    // Câu 5: Sinh học — Quy luật Mendel
    const q5 = (() => {
      const pairs = [
        ['hoa tím', 'hoa trắng', '3/4 cây hoa tím : 1/4 cây hoa trắng', '2/3 cây hoa tím : 1/3 cây hoa trắng', '3/4 cây hoa trắng : 1/4 cây hoa tím', '100% cây hoa tím'],
        ['thân cao', 'thân thấp', '3/4 thân cao : 1/4 thân thấp', '100% thân cao', '1/2 thân cao : 1/2 thân thấp', '3/4 thân thấp : 1/4 thân cao'],
        ['hạt vàng', 'hạt xanh', '1/2 hạt vàng : 1/2 hạt xanh', '3/4 hạt vàng : 1/4 hạt xanh', '100% hạt vàng', '3/4 hạt xanh : 1/4 hạt vàng']
      ];
      const idx = randInt(rng, 0, 2);
      const [dom, rec, ans, d1, d2, d3] = pairs[idx];
      if (idx === 2) {
        const mcq = makeMcqOptions(rng, ans, [d1, d2, d3]);
        return {
          topic: 'Sinh học (Di truyền Mendel)',
          prompt: `Ở đậu Hà Lan, allele A quy định ${dom} trội hoàn toàn so với allele a quy định ${rec}. Cho cây dị hợp (Aa) lai phân tích với cây (aa). Theo lí thuyết, tỉ lệ kiểu hình ở đời con là:`,
          ...mcq,
          solution: `Phép lai phân tích $Aa \\times aa$ cho $1Aa : 1aa$, tức tỉ lệ kiểu hình là $1/2$ ${dom} : $1/2$ ${rec}.`
        };
      }
      const mcq = makeMcqOptions(rng, ans, [d1, d2, d3]);
      return {
        topic: 'Sinh học (Di truyền Mendel)',
        prompt: `Ở đậu Hà Lan, allele A quy định ${dom} trội hoàn toàn so với allele a quy định ${rec}. Cho cây ${dom} thuần chủng lai với cây ${rec} thu được $F_1$. Cho $F_1$ tự thụ phấn, theo lí thuyết ở $F_2$ có tỉ lệ kiểu hình là:`,
        ...mcq,
        solution: `$P: AA \\times aa \\to F_1: 100\\% Aa$. Cho $F_1$ tự thụ phấn ($Aa \\times Aa$) thu được $F_2$ có tỉ lệ kiểu gene $1AA:2Aa:1aa$, kiểu hình $3/4$ ${dom} : $1/4$ ${rec}.`
      };
    })();

    // Câu 6: Sinh học — DNA & Liên kết hydrogen (chuẩn biểu đồ Hà Tĩnh 2025-2026!)
    const q6 = (() => {
      const gcList = shuffle(rng, [26, 40, 56, 72]);
      const names = ['DNA1', 'DNA2', 'DNA3', 'DNA4'];
      const askLowest = rng() < 0.5;
      const targetIdx = askLowest
        ? gcList.indexOf(Math.min(...gcList))
        : gcList.indexOf(Math.max(...gcList));
      const targetName = names[targetIdx];
      const bars = names.map((nm, i) => {
        const x = 34 + i * 62;
        const gc = gcList[i];
        const at = 100 - gc;
        const hAT = Number((at * 1.1).toFixed(1));
        const hGC = Number((gc * 1.1).toFixed(1));
        return `
          <rect x="${x}" y="${(130 - hAT).toFixed(1)}" width="18" height="${hAT}" fill="#3b82f6"/>
          <rect x="${x + 20}" y="${(130 - hGC).toFixed(1)}" width="18" height="${hGC}" fill="#f59e0b"/>
          <text x="${x + 19}" y="146" text-anchor="middle" font-size="11" font-weight="600">${nm}</text>
          <text x="${x + 9}" y="${(126 - hAT).toFixed(1)}" text-anchor="middle" font-size="9" fill="#1d4ed8">${at}%</text>
          <text x="${x + 29}" y="${(126 - hGC).toFixed(1)}" text-anchor="middle" font-size="9" fill="#b45309">${gc}%</text>
        `;
      }).join('');
      const svg = svgWrap(290, 175, `
        <line x1="22" y1="130" x2="278" y2="130" stroke="#334155" stroke-width="1.5"/>
        <line x1="22" y1="15" x2="22" y2="130" stroke="#334155" stroke-width="1.5"/>
        ${bars}
        <rect x="65" y="156" width="10" height="10" fill="#3b82f6"/><text x="79" y="165" font-size="10">% cặp A-T</text>
        <rect x="155" y="156" width="10" height="10" fill="#f59e0b"/><text x="169" y="165" font-size="10">% cặp G-C</text>
      `);
      const mcq = makeMcqOptions(rng, targetName, names.filter((_, i) => i !== targetIdx));
      return {
        topic: 'Sinh học (DNA & Liên kết H)',
        svg,
        prompt: `Biểu đồ trên biểu thị tỉ lệ % số cặp nucleotide loại $A-T$ và $G-C$ của bốn đoạn phân tử DNA có chiều dài bằng nhau ($\\text{DNA}_1, \\text{DNA}_2, \\text{DNA}_3, \\text{DNA}_4$). Phân tử DNA nào có số liên kết hydrogen ${askLowest ? 'thấp nhất' : 'cao nhất'}?`,
        ...mcq,
        solution: `Vì 4 đoạn DNA có chiều dài bằng nhau (tổng $N$ bằng nhau) và cặp $G-C$ có $3$ liên kết H còn cặp $A-T$ có $2$ liên kết H, nên phân tử nào có tỉ lệ % cặp $G-C$ ${askLowest ? 'nhỏ nhất' : 'lớn nhất'} (${gcList[targetIdx]}%) sẽ có số liên kết hydrogen ${askLowest ? 'thấp nhất' : 'cao nhất'} $\\Rightarrow$ ${targetName}.`
      };
    })();

    // Câu 7: Sinh học — Tế bào / Công nghệ gen / Đột biến NST
    const q7Pool = [
      () => {
        const mcq = makeMcqOptions(rng, 'Thể ba nhiễm cặp số 21 ($2n + 1 = 47$)', [
          'Thể một nhiễm cặp số 21 ($2n - 1 = 45$)',
          'Thể tam bội ($3n = 69$)',
          'Đột biến mất đoạn NST số 5'
        ]);
        return {
          topic: 'Sinh học (Đột biến NST)',
          prompt: `Ở người, hội chứng Down là dạng đột biến nhiễm sắc thể nào sau đây?`,
          ...mcq,
          solution: `Người mắc hội chứng Down có 3 chiếc NST số 21 (thể ba nhiễm, bộ NST $2n + 1 = 47$).`
        };
      },
      () => {
        const mcq = makeMcqOptions(rng, 'Enzyme cắt giới hạn (restrictase) và enzyme nối (DNA ligase)', [
          'Enzyme RNA polymerase và DNA polymerase',
          'Enzyme amylase và pepsin',
          'Enzyme helicase và primase'
        ]);
        return {
          topic: 'Sinh học (Công nghệ di truyền)',
          prompt: `Để tạo phân tử DNA tái tổ hợp gắn gene cần chuyển vào thể truyền plasmid, các nhà khoa học sử dụng hai loại enzyme chủ yếu nào?`,
          ...mcq,
          solution: `Trong kĩ thuật tạo DNA tái tổ hợp, dùng enzyme cắt giới hạn (restrictase) để cắt gene và thể truyền ở cùng vị trí nhận biết, rồi dùng enzyme nối DNA ligase để gắn tạo DNA tái tổ hợp.`
        };
      },
      () => {
        const n2 = pick(rng, [8, 14, 24, 46]);
        const mcq = makeMcqOptions(rng, `$${n2}$ NST đơn`, [`$${n2 * 2}$ NST đơn`, `$${n2 / 2}$ NST kép`, `$${n2}$ NST kép`]);
        return {
          topic: 'Sinh học (Phân bào)',
          prompt: `Một tế bào sinh dưỡng của loài có bộ nhiễm sắc thể lưỡng bội $2n = ${n2}$ đang ở kì sau của quá trình nguyên phân bình thường. Số lượng và trạng thái NST trong tế bào đó là:`,
          ...mcq,
          solution: `Ở kì sau nguyên phân, các NST kép tách nhau ở tâm động thành $2n = ${n2}$? Đợi chút! Ở kì sau nguyên phân, mỗi tế bào có $4n$ NST đơn! Kiểm tra lại ngay!`,
        };
      }
    ];
    // Fix q7Pool[2] carefully before returning: at kì giữa: 2n kép; kì sau: 4n đơn; kì cuối tế bào con: 2n đơn!
    q7Pool[2] = () => {
      const n2 = pick(rng, [8, 14, 18, 24]);
      const mcq = makeMcqOptions(rng, `$${2 * n2}$ NST đơn`, [`$${n2}$ NST đơn`, `$${n2}$ NST kép`, `$${n2 / 2}$ NST kép`]);
      return {
        topic: 'Sinh học (Phân bào)',
        prompt: `Một tế bào sinh dưỡng của loài có bộ nhiễm sắc thể lưỡng bội $2n = ${n2}$ đang ở kì sau của quá trình nguyên phân bình thường. Số lượng và trạng thái NST trong tế bào lúc này là:`,
        ...mcq,
        solution: `Ở kì sau nguyên phân, mỗi NST kép tách tâm động thành 2 NST đơn phân li về hai cực, nên trong tế bào đang có $4n = ${2 * n2}$ NST đơn.`
      };
    };

    // Câu 8: Sinh học — Sinh thái & Chu trình vật chất
    const q8Pool = [
      () => {
        const mcq = makeMcqOptions(rng, 'Quang hợp ở thực vật và tảo', [
          'Hô hấp hiếu khí ở động vật',
          'Phân giải chất hữu cơ của vi sinh vật',
          'Đốt cháy nhiên liệu hóa thạch'
        ]);
        return {
          topic: 'Sinh học (Chu trình Carbon)',
          prompt: `Trong chu trình carbon, khí $\\text{CO}_2$ từ khí quyển được hấp thụ để tổng hợp thành các chất hữu cơ diễn ra chủ yếu qua quá trình nào?`,
          ...mcq,
          solution: `Sinh vật tự dưỡng (thực vật, tảo, vi khuẩn lam) hấp thụ $\\text{CO}_2$ qua quá trình quang hợp để tổng hợp chất hữu cơ.`
        };
      },
      () => {
        const mcq = makeMcqOptions(rng, 'Cây xanh $\\to$ Sâu ăn lá $\\to$ Chim sâu $\\to$ Rắn', [
          'Sâu ăn lá $\\to$ Cây xanh $\\to$ Chim sâu $\\to$ Rắn',
          'Rắn $\\to$ Chim sâu $\\to$ Sâu ăn lá $\\to$ Cây xanh',
          'Vi khuẩn phân giải $\\to$ Sâu ăn lá $\\to$ Chim sâu $\\to$ Cây xanh'
        ]);
        return {
          topic: 'Sinh học (Chuỗi thức ăn)',
          prompt: `Chuỗi thức ăn nào sau đây viết đúng trình tự dòng năng lượng trong hệ sinh thái trên cạn?`,
          ...mcq,
          solution: `Chuỗi thức ăn mở đầu bằng sinh vật sản xuất (Cây xanh), tiếp theo là sinh vật tiêu thụ bậc 1 (Sâu ăn lá), bậc 2 (Chim sâu), bậc 3 (Rắn).`
        };
      },
      () => {
        const mcq = makeMcqOptions(rng, 'nốt sần cây họ Đậu có vi khuẩn cố định đạm (Rhizobium) cộng sinh', [
          'cây tầm gửi kí sinh trên thân cây gỗ lớn',
          'hai loài chim cùng ăn một loại hạt trong rừng',
          'cá ép bám vào thân cá lớn để di chuyển (hội sinh)'
        ]);
        return {
          topic: 'Sinh học (Quan hệ sinh thái)',
          prompt: `Ví dụ nào sau đây thể hiện mối quan hệ cộng sinh (cả hai loài cùng có lợi và gắn bó chặt chẽ)?`,
          ...mcq,
          solution: `Vi khuẩn *Rhizobium* cố định $\\text{N}_2$ cung cấp đạm cho cây họ Đậu, ngược lại cây cung cấp chất hữu cơ và nơi ở cho vi khuẩn $\\Rightarrow$ quan hệ cộng sinh.`
        };
      }
    ];

    return [
      { ...pick(rng, q1Pool)(), examNo: 1, points: 0.25 },
      { ...q2, examNo: 2, points: 0.25 },
      { ...pick(rng, q3Pool)(), examNo: 3, points: 0.25 },
      { ...pick(rng, q4Pool)(), examNo: 4, points: 0.25 },
      { ...q5, examNo: 5, points: 0.25 },
      { ...q6, examNo: 6, points: 0.25 },
      { ...pick(rng, q7Pool)(), examNo: 7, points: 0.25 },
      { ...pick(rng, q8Pool)(), examNo: 8, points: 0.25 }
    ];
  }

  // ==================== PHẦN 2: 5 CÂU TỰ LUẬN CHUYÊN SINH (8,0 ĐIỂM) ====================

  // CÂU 1 (1,0 điểm): SINH LÍ NGƯỜI & ĐỘNG VẬT
  function genEssay1Physiology(rng) {
    const mode = randInt(rng, 0, 3);
    if (mode === 0) {
      // Chuẩn Hà Tĩnh 2025-2026: Đồ thị vận tốc máu & tổng tiết diện mạch + huyết áp & nhịp thở khi chạy nhanh
      const swapLabels = rng() < 0.5;
      const areaLabel = swapLabels ? '(b)' : '(a)';
      const velLabel = swapLabels ? '(a)' : '(b)';
      // Path A (total cross-section): low at ĐM -> peaks high at Mao mạch -> low at TM
      // Path B (velocity): high at ĐM -> drops lowest at Mao mạch -> rises at TM
      const pathArea = 'M 32 128 L 95 112 C 135 100, 150 28, 175 28 C 200 28, 215 102, 255 116 L 305 124';
      const pathVel = 'M 32 32 L 95 56 C 135 76, 150 126, 175 126 C 200 126, 215 92, 255 78 L 305 68';
      const svg = svgWrap(335, 170, `
        <line x1="28" y1="135" x2="318" y2="135" stroke="#334155" stroke-width="1.5"/>
        <line x1="28" y1="16" x2="28" y2="135" stroke="#334155" stroke-width="1.5"/>
        <path d="${pathArea}" fill="none" stroke="#0284c7" stroke-width="2.4"/>
        <path d="${pathVel}" fill="none" stroke="#dc2626" stroke-width="2.4" stroke-dasharray="5 3"/>
        <text x="175" y="${swapLabels ? 44 : 22}" font-size="12" font-weight="700" fill="#0284c7">${areaLabel}</text>
        <text x="72" y="42" font-size="12" font-weight="700" fill="#dc2626">${velLabel}</text>
        <text x="48" y="152" font-size="10">Động mạch</text>
        <text x="150" y="152" font-size="10">Mao mạch</text>
        <text x="255" y="152" font-size="10">Tĩnh mạch</text>
      `, 'Hình 1. Sự biến thiên thông số hệ mạch ở động vật có vú');
      const activity = pick(rng, ['chạy nhanh', 'bơi lội cường độ cao', 'leo cầu thang nhanh']);
      return {
        examNo: 1, points: 1.0, topic: 'Sinh lí tuần hoàn & Hô hấp', svg,
        prompt: `a) Hình 1 biểu thị sự thay đổi hai thông số sinh lí (vận tốc máu và tổng tiết diện mạch) qua các đoạn của hệ mạch máu ở một loài động vật có vú. Mỗi đường cong $(a), (b)$ tương ứng với thông số nào? Giải thích ý nghĩa sinh lí tại mao mạch.\n` +
          `b) Nêu sự khác nhau về huyết áp và nhịp thở của một người trong hai trường hợp: ngồi nghỉ ngơi bình thường và đang ${activity}. Giải thích cơ chế.`,
        rubric: 'Ý a (0,5đ): Xác định đúng hai đường cong (0,25đ) & giải thích ý nghĩa trao đổi chất tại mao mạch (0,25đ). Ý b (0,5đ): Nêu đúng huyết áp & nhịp thở tăng (0,25đ) & giải thích nhu cầu O2/ATP và thải CO2 (0,25đ).',
        solution: `a) • Đường cong **${areaLabel}** biểu thị **tổng tiết diện mạch**; đường cong **${velLabel}** biểu thị **vận tốc máu**.\n` +
          `• Giải thích: Từ động mạch chủ đến mao mạch, mạch phân nhánh rất nhiều nên tổng tiết diện tăng cực đại ở mao mạch rồi giảm dần về tĩnh mạch chủ. Vận tốc máu tỉ lệ nghịch với tổng tiết diện mạch nên giảm thấp nhất ở mao mạch.\n` +
          `• Ý nghĩa: Máu chảy chậm qua mao mạch giúp kéo dài thời gian tiếp xúc, tạo điều kiện cho quá trình trao đổi khí ($\\text{O}_2, \\text{CO}_2$) và chất dinh dưỡng giữa máu với tế bào diễn ra triệt để.\n` +
          `b) • Khi đang **${activity}**, **huyết áp và nhịp thở đều tăng cao hơn** so với khi nghỉ ngơi bình thường.\n` +
          `• Giải thích: Cơ xương hoạt động mạnh tiêu tốn nhiều ATP nên cần tăng cường hô hấp tế bào $\\Rightarrow$ nhu cầu $\\text{O}_2$ và đào thải $\\text{CO}_2$ tăng cao. Nồng độ $\\text{CO}_2$ tăng kích thích trung khu hô hấp và trung khu tuần hoàn (giao cảm) làm tăng nhịp thở, nhịp tim và lực co bóp của tim $\\Rightarrow$ tăng huyết áp và lưu lượng máu cung cấp cho cơ.`
      };
    }
    if (mode === 1) {
      // Chu kì tim & lưu lượng máu (chuẩn Thái Nguyên 25-26)
      const strokeVol = pick(rng, [65, 70, 75, 80]); // ml/nhịp
      const hr = pick(rng, [70, 72, 75, 80]); // nhịp/phút
      const totalLitersPerDay = ((strokeVol * hr * 60 * 24) / 1000);
      const totalStr = Number.isInteger(totalLitersPerDay) ? totalLitersPerDay : totalLitersPerDay.toFixed(1).replace('.', ',');
      const cycleSec = 60 / hr; // 75 -> 0.8s, 80 -> 0.75s, 72 -> 5/6s
      const atriaRatio = '1/3';
      // dãn chung = 1/2 chu kì -> nhĩ + thất = 1/2 chu kì; nhĩ = 1/3 thất => thất = 3/8 chu kì, nhĩ = 1/8 chu kì
      const tCycle = Frac.make(60, hr);
      const tRelax = Frac.div(tCycle, Frac.make(2, 1));
      const tVent = Frac.mul(tCycle, Frac.make(3, 8));
      const tAtria = Frac.mul(tCycle, Frac.make(1, 8));
      return {
        examNo: 1, points: 1.0, topic: 'Sinh lí tuần hoàn (Chu kì tim)',
        prompt: `Trong một chu kì hoạt động của tim ở một người trưởng thành, mỗi lần tâm thất trái co bóp đẩy đi $${strokeVol}\\text{ ml}$ máu và trong một ngày đêm ($24$ giờ) đã đẩy đi được tổng cộng $${totalStr}$ lít máu. Biết thời gian pha dãn chung bằng $\\dfrac{1}{2}$ chu kì tim và thời gian pha co tâm nhĩ bằng $${atriaRatio}$ thời gian pha co tâm thất.\n` +
          `a) Tính nhịp tim (số chu kì tim trong $1$ phút) và thời gian của một chu kì tim ở người này.\n` +
          `b) Tính thời gian của mỗi pha (co tâm nhĩ, co tâm thất, dãn chung) trong một chu kì tim và giải thích vì sao tim hoạt động suốt đời mà không mệt mỏi.`,
        rubric: 'Ý a (0,5đ): Tính đúng nhịp tim (0,25đ) và chu kì tim (0,25đ). Ý b (0,5đ): Tính đúng 3 pha (0,25đ) và giải thích thời gian nghỉ > thời gian co (0,25đ).',
        solution: `a) Tổng lượng máu đẩy đi trong $1$ phút là: $\\dfrac{${totalStr} \\times 1000}{24 \\times 60} = ${strokeVol * hr}\\text{ ml/phút}$.\n` +
          `Nhịp tim của người này là: $\\dfrac{${strokeVol * hr}}{${strokeVol}} = ${hr}$ nhịp/phút.\n` +
          `Thời gian $1$ chu kì tim: $T = \\dfrac{60}{${hr}} = ${Frac.tex(tCycle)}\\text{ giây}$ ($\\approx ${Frac.val(tCycle).toFixed(2)}\\text{ s}$).\n` +
          `b) • Pha dãn chung chiếm $\\dfrac{1}{2}T = ${Frac.tex(tRelax)}\\text{ s}$.\n` +
          `• Tổng pha co tâm nhĩ và co tâm thất bằng $\\dfrac{1}{2}T$. Vì pha co nhĩ $= \\dfrac{1}{3}$ pha co thất nên pha co thất $= \\dfrac{3}{8}T = ${Frac.tex(tVent)}\\text{ s}$ và pha co nhĩ $= \\dfrac{1}{8}T = ${Frac.tex(tAtria)}\\text{ s}$.\n` +
          `• Tim không mệt mỏi vì tổng thời gian nghỉ của tâm nhĩ ($7/8\\;T$) và tâm thất ($5/8\\;T$) đều lớn hơn hẳn thời gian co làm việc, giúp cơ tim kịp phục hồi hoàn toàn.`
      };
    }
    if (mode === 2) {
      // Bảng huyết áp các vị trí trong hệ tuần hoàn (chuẩn Ninh Bình 25-26)
      const sysL = pick(rng, ['16,0', '15,8', '16,5']);
      const sysR = pick(rng, ['3,3', '3,2', '3,5']);
      const tbl = `<table class="mini-table">
        <tr><th>Vị trí đo</th><th>Huyết áp tối đa (kPa)</th><th>Huyết áp tối thiểu (kPa)</th></tr>
        <tr><td>Tâm thất trái</td><td>${sysL}</td><td>0</td></tr>
        <tr><td>Tâm thất phải</td><td>${sysR}</td><td>0</td></tr>
        <tr><td>Động mạch chủ</td><td>${sysL}</td><td>10,6</td></tr>
        <tr><td>Động mạch phổi</td><td>${sysR}</td><td>1,1</td></tr>
        <tr><td>Mao mạch cơ chân</td><td>2,0</td><td>2,0</td></tr>
        <tr><td>Tĩnh mạch dưới chân</td><td>0,66</td><td>0,66</td></tr>
      </table>`;
      return {
        examNo: 1, points: 1.0, topic: 'Sinh lí tuần hoàn (Huyết áp)', htmlExtra: tbl,
        prompt: `Bảng số liệu trên ghi nhận huyết áp tối đa và tối thiểu tại các vị trí khác nhau trong hệ tuần hoàn máu ở người.\n` +
          `a) Giải thích nguyên nhân sự khác nhau về trị số huyết áp tối đa giữa tâm thất trái (${sysL} kPa) và tâm thất phải (${sysR} kPa). Tại sao sự khác nhau này là cần thiết?\n` +
          `b) Tại sao huyết áp tối thiểu ở tâm thất bằng $0$ nhưng ở động mạch chủ vẫn đạt $10{,}6\\text{ kPa}$? Máu trong tĩnh mạch dưới chân có huyết áp rất thấp nhưng vẫn chảy được về tim nhờ những cơ chế nào?`,
        rubric: 'Ý a (0,5đ): Giải thích thành cơ thất trái dày hơn + lực co mạnh để bơm vòng tuần hoàn lớn, thất phải bơm lên phổi tránh vỡ mao mạch phổi. Ý b (0,5đ): Tính đàn hồi thành động mạch + van tổ chim; tĩnh mạch có van một chiều, co bóp cơ xương, sức hút lồng ngực.',
        solution: `a) • Thành cơ tâm thất trái dày hơn nhiều so với tâm thất phải nên tạo lực co bóp lớn hơn $\\Rightarrow$ huyết áp tối đa cao hơn.\n` +
          `• Ý nghĩa: Tâm thất trái phải đẩy máu đi khắp cơ thể (vòng tuần hoàn lớn, sức cản cao) nên cần áp lực lớn; tâm thất phải chỉ đẩy máu qua phổi (vòng tuần hoàn nhỏ, quãng đường ngắn), áp lực vừa phải giúp bảo vệ thành mao mạch phổi mỏng không bị tổn thương hay phù phổi.\n` +
          `b) • Khi tâm thất dãn, áp suất trong thất giảm xuống $0$, van tổ chim đóng lại ngăn máu trào ngược, đồng thời thành động mạch chủ giàu sợi đàn hồi dãn ra lúc tâm thu nay co lại, duy trì áp suất tối thiểu $10{,}6\\text{ kPa}$ giúp dòng máu chảy liên tục.\n` +
          `• Máu tĩnh mạch dưới chân về tim nhờ: hệ thống **van tĩnh mạch một chiều** ngăn chảy ngược, sự co bóp của **cơ xương** xung quanh ép vào tĩnh mạch khi vận động, **sức hút của tâm nhĩ** lúc dãn và **áp suất âm trong lồng ngực** khi hít vào.`
      };
    }
    // mode === 3: Thí nghiệm dạ dày hoặc Nội tiết sinh dục (FSH/LH - Estrogen/Progesterone)
    const swapPatients = rng() < 0.5;
    const p1Est = swapPatients ? '41' : '38';
    const p2Est = swapPatients ? '38' : '41';
    const p1After = swapPatients ? ['41', '0,12'] : ['158', '8,9'];
    const p2After = swapPatients ? ['158', '8,9'] : ['42', '0,14'];
    const tbl = `<table class="mini-table">
      <tr><th rowspan="2">Bệnh nhân</th><th colspan="2">Trước tiêm FSH, LH</th><th colspan="2">Sau tiêm FSH, LH</th></tr>
      <tr><th>Estrogen (pg/mL)</th><th>Progesterone (ng/mL)</th><th>Estrogen (pg/mL)</th><th>Progesterone (ng/mL)</th></tr>
      <tr><td>Bệnh nhân 1</td><td>${p1Est}</td><td>0,09</td><td>${p1After[0]}</td><td>${p1After[1]}</td></tr>
      <tr><td>Bệnh nhân 2</td><td>${p2Est}</td><td>0,12</td><td>${p2After[0]}</td><td>${p2After[1]}</td></tr>
    </table>`;
    const pitPatient = swapPatients ? 'Bệnh nhân 2' : 'Bệnh nhân 1';
    const ovPatient = swapPatients ? 'Bệnh nhân 1' : 'Bệnh nhân 2';
    return {
      examNo: 1, points: 1.0, topic: 'Sinh lí nội tiết (Điều hòa hormone)', htmlExtra: tbl,
      prompt: `Hai nữ bệnh nhân trưởng thành đều có nồng độ hormone sinh dục (Estrogen và Progesterone giai đoạn thể vàng) thấp hơn bình thường (mức bình thường: Estrogen $125\\text{–}500\\text{ pg/mL}$, Progesterone $1{,}7\\text{–}27\\text{ ng/mL}$). Bác sĩ đo lại nồng độ hai hormone này sau khi tiêm bổ sung FSH và LH (Bảng trên). Biết vùng dưới đồi của cả hai người bình thường, nhưng có bất thường ở tuyến yên hoặc buồng trứng.\n` +
        `a) Xác định vị trí tuyến bị rối loạn của mỗi bệnh nhân. Giải thích.\n` +
        `b) So sánh nồng độ FSH và LH nội sinh trong máu của hai bệnh nhân trước khi tiêm. Giải thích theo cơ chế điều hòa ngược.`,
      rubric: 'Ý a (0,5đ): Xác định đúng bệnh nhân hỏng tuyến yên & hỏng buồng trứng (0,25đ) + giải thích đáp ứng tiêm (0,25đ). Ý b (0,5đ): So sánh FSH/LH nội sinh và giải thích điều hòa ngược âm tính.',
      solution: `a) • **${pitPatient}** bị suy giảm chức năng **tuyến yên**: Khi tiêm FSH và LH ngoại sinh, nồng độ Estrogen và Progesterone tăng vọt lên mức bình thường $\\Rightarrow$ buồng trứng vẫn đáp ứng tốt, nguyên nhân do tuyến yên thiếu tiết FSH, LH.\n` +
        `• **${ovPatient}** bị suy giảm chức năng **buồng trứng**: Dù được tiêm bổ sung FSH, LH nhưng Estrogen và Progesterone hầu như không tăng $\\Rightarrow$ buồng trứng mất khả năng đáp ứng/tiết hormone.\n` +
        `b) Trước khi tiêm, nồng độ FSH và LH của **${ovPatient} cao hơn rất nhiều** so với **${pitPatient}**.\n` +
        `Giải thích: Ở ${ovPatient}, buồng trứng giảm tiết Estrogen và Progesterone làm giảm ức chế ngược âm tính lên vùng dưới đồi và tuyến yên $\\Rightarrow$ tuyến yên bình thường sẽ tăng mạnh tiết FSH, LH. Còn ở ${pitPatient}, bản thân tuyến yên bị rối loạn nên FSH, LH nội sinh tiết ra rất thấp.`
    };
  }

  // CÂU 2 (1,5 điểm): SINH THÁI HỌC & MÔI TRƯỜNG
  function genEssay2Ecology(rng) {
    const mode = randInt(rng, 0, 2);
    if (mode === 0) {
      // Chuẩn Hà Tĩnh 2025-2026: Giới hạn sinh thái nhiệt độ 4 giống + biểu đồ tháng + đa dạng theo vĩ độ
      // Sinh nhiệt độ 12 tháng của vùng Y (dao động 14..32 độ)
      const minBase = pick(rng, [12, 14, 16]);
      const maxPeak = pick(rng, [32, 34, 36]);
      const months = Array.from({ length: 12 }, (_, i) => i + 1);
      const tLow = months.map((m) => Math.round(minBase + (maxPeak - minBase - 8) * Math.sin(((m - 1) / 11) * Math.PI)));
      const tHigh = tLow.map((v, i) => v + 6 + (i % 3));
      // 4 giống vật nuôi: A phù hợp quanh năm, B chết rét hoặc chết nóng, C phù hợp hoặc không, D chịu hẹp chỉ nuôi từ tháng 2-8 hoặc 3-9
      const lowMinY = Math.min(...tLow);
      const highMaxY = Math.max(...tHigh);
      const breeds = [
        { name: 'Giống A', lo: lowMinY - 2, hi: highMaxY + 2, ok: true },
        { name: 'Giống B', lo: lowMinY + 7, hi: highMaxY - 4, ok: false },
        { name: 'Giống C', lo: lowMinY - 1, hi: highMaxY + 1, ok: true },
        { name: 'Giống D', lo: tLow[2], hi: highMaxY + 2, springFrom: 3 }
      ];
      // Vẽ SVG biểu đồ đường tHigh và tLow
      const ptsHi = tHigh.map((t, i) => `${36 + i * 24},${(135 - t * 2.8).toFixed(1)}`).join(' ');
      const ptsLo = tLow.map((t, i) => `${36 + i * 24},${(135 - t * 2.8).toFixed(1)}`).join(' ');
      const svg = svgWrap(330, 165, `
        <line x1="28" y1="135" x2="315" y2="135" stroke="#334155" stroke-width="1.3"/>
        <line x1="28" y1="15" x2="28" y2="135" stroke="#334155" stroke-width="1.3"/>
        <polyline points="${ptsHi}" fill="none" stroke="#dc2626" stroke-width="2"/>
        <polyline points="${ptsLo}" fill="none" stroke="#2563eb" stroke-width="2"/>
        ${months.map((m, i) => `<text x="${36 + i * 24}" y="150" text-anchor="middle" font-size="9">T${m}</text>`).join('')}
        <text x="5" y="42" font-size="9" fill="#dc2626">35°</text>
        <text x="5" y="82" font-size="9" fill="#475569">20°</text>
        <text x="5" y="110" font-size="9" fill="#2563eb">10°</text>
        <text x="210" y="24" font-size="9" fill="#dc2626">— Nhiệt độ cao nhất</text>
        <text x="210" y="36" font-size="9" fill="#2563eb">— Nhiệt độ thấp nhất</text>
      `, `Hình 2. Biến động nhiệt độ theo tháng tại vùng sinh thái Y (Thấp nhất T1=${tLow[0]}°C, T2=${tLow[1]}°C, T3=${tLow[2]}°C; Cao nhất=${highMaxY}°C)`);
      const tbl = `<table class="mini-table">
        <tr><th>Giống vật nuôi</th><th>Giới hạn dưới (°C)</th><th>Giới hạn trên (°C)</th><th>Khoảng cực thuận (°C)</th></tr>
        ${breeds.map((b) => `<tr><td>${b.name}</td><td>${b.lo}</td><td>${b.hi}</td><td>${b.lo + 4} – ${b.hi - 4}</td></tr>`).join('')}
      </table>`;
      const startMonthD = pick(rng, [1, 3]);
      const dOk = months.slice(startMonthD - 1, startMonthD + 5).every((m) => tLow[m - 1] >= breeds[3].lo && tHigh[m - 1] <= breeds[3].hi);
      return {
        examNo: 2, points: 1.5, topic: 'Sinh thái học (Giới hạn & Đa dạng sinh học)', svg, htmlExtra: tbl,
        prompt: `a) Hình 2 biểu thị sự biến động nhiệt độ cao nhất và thấp nhất theo tháng ở vùng sinh thái tự nhiên $Y$. Bảng trên cho biết giới hạn sinh thái về nhiệt độ của $4$ giống vật nuôi $A, B, C, D$. Biết thời gian từ khi bắt đầu nuôi đến khi xuất chuồng của mỗi giống tối thiểu là $160$ ngày (khoảng $6$ tháng) và các yếu tố khác không ảnh hưởng đến sức sống. Mỗi nhận định sau đúng hay sai? Giải thích:\n` +
          `  $a_1)$ Giống $A$ và $C$ phù hợp, còn giống $B$ không phù hợp để chăn nuôi lâu dài trong vùng $Y$.\n` +
          `  $a_2)$ Có thể bắt đầu nuôi giống $D$ ở vùng $Y$ từ tháng $${startMonthD}$ để đảm bảo sinh trưởng an toàn suốt $160$ ngày.\n` +
          `b) Từ vùng vĩ độ thấp (xích đạo) đến vùng vĩ độ cao (vùng cực), độ đa dạng của thực vật thay đổi như thế nào? Giải thích.\n` +
          `c) Nếu mức tăng nhiệt độ bề mặt Trái Đất bằng nhau ở rừng lá kim phương bắc (vĩ độ cao) và rừng mưa nhiệt đới (vĩ độ thấp) thì quần xã sinh vật ở đâu dễ bị tác động mạnh hơn? Giải thích.`,
        rubric: 'Ý a (0,75đ): Nhận định & chứng minh đúng a1 (0,4đ) và a2 dựa vào đối chiếu T_min, T_max từng tháng (0,35đ). Ý b (0,4đ): Đa dạng giảm dần về cực + giải thích ánh sáng, nhiệt độ, lượng mưa. Ý c (0,35đ): Phân tích biên độ chịu nhiệt & giới hạn sinh thái của sinh vật nhiệt đới vs ôn đới/hàn đới.',
        solution: `a) • **$a_1)$ Đúng.** Nhiệt độ vùng $Y$ dao động từ $${lowMinY}^\\circ\\text{C}$ đến $${highMaxY}^\\circ\\text{C}$, nằm hoàn toàn trong giới hạn chịu đựng của Giống $A$ ($${breeds[0].lo}\\text{–}${breeds[0].hi}^\\circ\\text{C}$) và Giống $C$ ($${breeds[2].lo}\\text{–}${breeds[2].hi}^\\circ\\text{C}$). Giống $B$ có giới hạn $[${breeds[1].lo}; ${breeds[1].hi}]^\\circ\\text{C}$ nên bị chết rét ở những tháng lạnh ($${lowMinY}^\\circ\\text{C}$) và chết nóng ở tháng cao điểm ($${highMaxY}^\\circ\\text{C}$).\n` +
          `• **$a_2)$ ${dOk ? 'Đúng' : 'Sai'}.** Nếu nuôi từ tháng $${startMonthD}$ (nhiệt độ thấp nhất tháng $${startMonthD}$ là $${tLow[startMonthD - 1]}^\\circ\\text{C}$) kéo dài 6 tháng (đến tháng $${startMonthD + 5}$), nhiệt độ ${dOk ? `các tháng này đều $\\ge ${breeds[3].lo}^\\circ\\text{C}$ và $\\le ${breeds[3].hi}^\\circ\\text{C}$, nằm trong giới hạn của giống $D$` : `thấp hơn giới hạn dưới ($${breeds[3].lo}^\\circ\\text{C}$) của giống $D$ nên vật nuôi không phát triển hoặc bị chết`}.\n` +
          `b) Độ đa dạng thực vật **giảm dần từ vĩ độ thấp đến vĩ độ cao** do lượng bức xạ mặt trời, nhiệt độ trung bình và lượng mưa giảm dần khi tiến về hai cực, thu hẹp số ổ sinh thái.\n` +
          `c) Quần xã **rừng mưa nhiệt đới (vĩ độ thấp)** thường bị tác động rất mạnh về mặt sinh lí vì sinh vật nhiệt đới sống trong môi trường ổn định nên có **giới hạn sinh thái về nhiệt độ hẹp**, nhiệt độ môi trường vốn đã tiệm cận giới hạn trên; tuy nhiên xét về tốc độ nóng lên và tan băng vĩnh cửu làm mất sinh cảnh thì hệ sinh thái vĩ độ cao cũng biến đổi cấu trúc sâu sắc (cả hai lập luận có căn cứ giới hạn sinh thái đều được chấm trọn điểm).`
      };
    }
    if (mode === 1) {
      // Tháp tuổi 3 ngư trường (chuẩn Gia Lai 25-26)
      const configs = shuffle(rng, [
        { type: 'Phát triển (trẻ)', pre: randInt(rng, 54, 64), rep: randInt(rng, 26, 32), advice: 'có tiềm năng tăng trưởng mạnh, có thể khai thác hợp lí kết hợp bảo vệ cá con kích thước nhỏ' },
        { type: 'Ổn định', pre: randInt(rng, 35, 40), rep: randInt(rng, 36, 40), advice: 'đang ở trạng thái cân bằng, duy trì cường độ đánh bắt vừa phải, giữ kích thước mắt lưới quy định' },
        { type: 'Suy thoái (già)', pre: randInt(rng, 12, 18), rep: randInt(rng, 28, 34), advice: 'đang bị khai thác quá mức hoặc suy giảm tái sinh, cần tạm ngừng/hạn chế đánh bắt để phục hồi quần thể' }
      ]).map((c, idx) => ({ ...c, name: `Ngư trường ${['A', 'B', 'C'][idx]}`, post: 100 - c.pre - c.rep }));
      const tbl = `<table class="mini-table">
        <tr><th>Nhóm tuổi</th>${configs.map((c) => `<th>${c.name}</th>`).join('')}</tr>
        <tr><td>Trước sinh sản</td>${configs.map((c) => `<td>${c.pre}%</td>`).join('')}</tr>
        <tr><td>Đang sinh sản</td>${configs.map((c) => `<td>${c.rep}%</td>`).join('')}</tr>
        <tr><td>Sau sinh sản</td>${configs.map((c) => `<td>${c.post}%</td>`).join('')}</tr>
      </table>`;
      return {
        examNo: 2, points: 1.5, topic: 'Sinh thái học (Tháp tuổi quần thể)', htmlExtra: tbl,
        prompt: `Khi khảo sát một loài cá kinh tế tại ba ngư trường $A, B, C$ trong cùng thời điểm, người ta thu được tỉ lệ các nhóm tuổi như bảng trên.\n` +
          `a) Dựa vào số liệu, hãy xác định dạng tháp tuổi của quần thể cá ở mỗi ngư trường $A, B, C$ và giải thích.\n` +
          `b) Đưa ra hướng khai thác hợp lí cho từng ngư trường nhằm đảm bảo phát triển bền vững nguồn lợi thủy sản.\n` +
          `c) Để tăng năng suất khi nuôi cá công nghiệp mật độ cao mà giảm áp lực cạnh tranh cùng loài, người nuôi cần thực hiện những biện pháp nào?`,
        rubric: 'Ý a (0,6đ): Xác định đúng 3 kiểu tháp tuổi + giải thích tỉ lệ 3 nhóm tuổi. Ý b (0,5đ): Đề xuất hướng đánh bắt phù hợp từng ngư trường. Ý c (0,4đ): Mật độ hợp lí, tách đàn theo kích cỡ, cung cấp đủ thức ăn & oxy.',
        solution: `a) & b) Kết quả phân tích ba ngư trường:\n` +
          configs.map((c) => `• **${c.name}**: Tháp tuổi **${c.type}** (nhóm trước sinh sản ${c.pre}%, đang sinh sản ${c.rep}%, sau sinh sản ${c.post}%) $\\Rightarrow$ ${c.advice}.`).join('\n') + '\n' +
          `c) Giảm cạnh tranh cùng loài trong ao nuôi công nghiệp: điều chỉnh mật độ nuôi vừa phải, phân loại tách đàn theo kích cỡ/lứa tuổi, cung cấp đầy đủ thức ăn và sục khí oxy hòa tan đều khắp ao.`
      };
    }
    // mode === 2: Lưới thức ăn & Nhân tố tiến hóa / Biến động số lượng
    const svg = svgWrap(310, 155, `
      <rect x="115" y="115" width="80" height="26" rx="6" fill="#dcfce7" stroke="#15803d"/><text x="155" y="132" text-anchor="middle" font-size="11" font-weight="600">Cỏ (SVSX)</text>
      <rect x="20" y="65" width="75" height="24" rx="6" fill="#fef9c3" stroke="#a16207"/><text x="57" y="81" text-anchor="middle" font-size="11">Thỏ</text>
      <rect x="118" y="65" width="75" height="24" rx="6" fill="#fef9c3" stroke="#a16207"/><text x="155" y="81" text-anchor="middle" font-size="11">Chuột đồng</text>
      <rect x="215" y="65" width="75" height="24" rx="6" fill="#fef9c3" stroke="#a16207"/><text x="252" y="81" text-anchor="middle" font-size="11">Châu chấu</text>
      <rect x="65" y="14" width="80" height="24" rx="6" fill="#fee2e2" stroke="#b91c1c"/><text x="105" y="30" text-anchor="middle" font-size="11">Cáo</text>
      <rect x="180" y="14" width="80" height="24" rx="6" fill="#fee2e2" stroke="#b91c1c"/><text x="220" y="30" text-anchor="middle" font-size="11">Rắn / Diều hâu</text>
      <line x1="130" y1="115" x2="70" y2="89" stroke="#334155" stroke-width="1.4"/>
      <line x1="155" y1="115" x2="155" y2="89" stroke="#334155" stroke-width="1.4"/>
      <line x1="180" y1="115" x2="245" y2="89" stroke="#334155" stroke-width="1.4"/>
      <line x1="65" y1="65" x2="95" y2="38" stroke="#334155" stroke-width="1.4"/>
      <line x1="145" y1="65" x2="115" y2="38" stroke="#334155" stroke-width="1.4"/>
      <line x1="165" y1="65" x2="205" y2="38" stroke="#334155" stroke-width="1.4"/>
      <line x1="250" y1="65" x2="228" y2="38" stroke="#334155" stroke-width="1.4"/>
    `, 'Hình 2. Lưới thức ăn giả định trong hệ sinh thái đồng cỏ');
    return {
      examNo: 2, points: 1.5, topic: 'Sinh thái học (Lưới thức ăn & Quần xã)', svg,
      prompt: `Cho lưới thức ăn đồng cỏ ở Hình 2.\n` +
        `a) Lưới thức ăn trên có bao nhiêu chuỗi thức ăn? Kể tên các sinh vật thuộc bậc dinh dưỡng cấp $2$ và cấp $3$.\n` +
        `b) Xác định mối quan hệ sinh thái giữa Thỏ và Chuột đồng; giữa Cáo và Chuột đồng.\n` +
        `c) Nếu quần thể Rắn / Diều hâu bị săn bắt suy giảm nghiêm trọng thì số lượng Châu chấu và Cỏ sẽ biến động như thế nào trong thời gian đầu? Giải thích.`,
      rubric: 'Ý a (0,5đ): Đếm đúng 4 chuỗi thức ăn và phân đúng bậc dinh dưỡng. Ý b (0,5đ): Cạnh tranh khác loài (cùng ăn cỏ & chung vật ăn thịt Cáo) & Vật ăn thịt – con mồi. Ý c (0,5đ): Châu chấu tăng mạnh -> Cỏ giảm mạnh.',
      solution: `a) Lưới thức ăn có **$4$ chuỗi thức ăn**: (1) Cỏ $\\to$ Thỏ $\\to$ Cáo; (2) Cỏ $\\to$ Chuột đồng $\\to$ Cáo; (3) Cỏ $\\to$ Chuột đồng $\\to$ Rắn/Diều hâu; (4) Cỏ $\\to$ Châu chấu $\\to$ Rắn/Diều hâu.\n` +
        `• Bậc dinh dưỡng cấp $2$ (SV tiêu thụ bậc 1): Thỏ, Chuột đồng, Châu chấu.\n` +
        `• Bậc dinh dưỡng cấp $3$ (SV tiêu thụ bậc 2): Cáo, Rắn/Diều hâu.\n` +
        `b) • Giữa Thỏ và Chuột đồng: **Cạnh tranh khác loài** (cùng sử dụng nguồn thức ăn là Cỏ).\n` +
        `• Giữa Cáo và Chuột đồng: **Sinh vật ăn thịt – con mồi**.\n` +
        `c) Khi Rắn/Diều hâu suy giảm, Châu chấu (và Chuột đồng) thoát khỏi áp lực kiểm soát của vật ăn thịt nên **số lượng Châu chấu tăng nhanh**; do bị ăn nhiều hơn nên **sinh khối Cỏ sẽ giảm mạnh**.`
    };
  }

  // CÂU 3 (1,5 điểm): DI TRUYỀN HỌC NGƯỜI & QUY LUẬT DI TRUYỀN
  function genEssay3Genetics(rng) {
    const mode = randInt(rng, 0, 2);
    if (mode === 0) {
      // Chuẩn Hà Tĩnh 2025-2026: Nhóm máu ABO (Anti-A, Anti-B) trong gia đình + Phả hệ bệnh GAL trên NST số 9
      const rows = shuffle(rng, [
        { role: 'p1', antiA: '+', antiB: '-', grp: 'A', geno: '$I^A I^O$' },
        { role: 'p2', antiA: '-', antiB: '+', grp: 'B', geno: '$I^B I^O$' },
        { role: 'c1', antiA: '+', antiB: '+', grp: 'AB', geno: '$I^A I^B$' },
        { role: 'c2', antiA: '-', antiB: '-', grp: 'O', geno: '$I^O I^O$' }
      ]);
      rows.forEach((r, idx) => { r.name = `Người ${idx + 1}`; });
      const pNames = rows.filter((r) => r.role.startsWith('p')).map((r) => `${r.name} (nhóm ${r.grp})`).join(' và ');
      const tbl = `<table class="mini-table">
        <tr><th>Mẫu máu</th>${rows.map((r) => `<th>${r.name}</th>`).join('')}</tr>
        <tr><td>Kháng thể Anti-A</td>${rows.map((r) => `<td>${r.antiA}</td>`).join('')}</tr>
        <tr><td>Kháng thể Anti-B</td>${rows.map((r) => `<td>${r.antiB}</td>`).join('')}</tr>
      </table><p class="small-note">(Kí hiệu “+” có phản ứng ngưng kết hồng cầu; “–” không có phản ứng ngưng kết)</p>`;

      // Phả hệ SVG đơn giản 2 thế hệ liên kết NST số 9 (GAL lặn g): I.1 (A, bình thường) x I.2 (B, bình thường) -> II.1 (O, bị bệnh), II.2 (AB, bình thường)
      const pedSvg = svgWrap(300, 145, `
        <rect x="65" y="18" width="24" height="24" fill="#fff" stroke="#0f172a" stroke-width="1.8"/><text x="77" y="34" text-anchor="middle" font-size="10">1 (A)</text>
        <circle cx="195" cy="30" r="13" fill="#fff" stroke="#0f172a" stroke-width="1.8"/><text x="195" y="34" text-anchor="middle" font-size="10">2 (B)</text>
        <line x1="89" y1="30" x2="182" y2="30" stroke="#0f172a" stroke-width="1.6"/>
        <line x1="136" y1="30" x2="136" y2="62" stroke="#0f172a" stroke-width="1.6"/>
        <line x1="85" y1="62" x2="195" y2="62" stroke="#0f172a" stroke-width="1.6"/>
        <line x1="85" y1="62" x2="85" y2="85" stroke="#0f172a" stroke-width="1.6"/>
        <line x1="195" y1="62" x2="195" y2="85" stroke="#0f172a" stroke-width="1.6"/>
        <rect x="73" y="85" width="24" height="24" fill="#0f172a" stroke="#0f172a"/><text x="85" y="124" text-anchor="middle" font-size="10">3 (O, bệnh)</text>
        <circle cx="195" cy="97" r="13" fill="#fff" stroke="#0f172a" stroke-width="1.8"/><text x="195" y="124" text-anchor="middle" font-size="10">4 (AB, b.thường)</text>
      `, 'Hình 3. Phả hệ bệnh GAL (ô tô đen là người bị bệnh; vuông: nam, tròn: nữ)');

      return {
        examNo: 3, points: 1.5, topic: 'Di truyền học người (Nhóm máu ABO & Liên kết gen)', htmlExtra: tbl, svg: pedSvg,
        prompt: `Ở người, hệ nhóm máu ABO do $3$ allele $I^A, I^B, I^O$ quy định ($I^A, I^B$ đồng trội và trội hoàn toàn so với $I^O$). Kết quả xét nghiệm nhóm máu của $4$ người trong một gia đình (gồm bố, mẹ, con trai và con gái) với kháng thể Anti-A và Anti-B được trình bày ở Bảng trên.\n` +
          `a) Xác định nhóm máu của cả $4$ người và cho biết hai người nào là bố và mẹ. Giải thích.\n` +
          `b) Viết kiểu gene về nhóm máu của mỗi người.\n` +
          `c) Biết bệnh rối loạn chuyển hóa galactose (GAL) do một gene gồm $2$ allele ($G, g$) quy định, cùng nằm trên NST số $9$ với gene quy định nhóm máu (liên kết hoàn toàn). Quan sát phả hệ Hình 3 của gia đình khác có bố (1) nhóm A bình thường, mẹ (2) nhóm B bình thường sinh con (3) nhóm O bị bệnh GAL và con (4) nhóm AB bình thường. Xác định quy luật trội/lặn của bệnh GAL và kiểu gene đầy đủ của cả $4$ người (1, 2, 3, 4).`,
        rubric: 'Ý a (0,5đ): Xác định đúng nhóm máu 4 người & giải thích cặp bố mẹ A và B duy nhất hợp lí. Ý b (0,5đ): Viết đúng 4 kiểu gene ABO. Ý c (0,5đ): Biện luận bệnh lặn g và viết đúng kiểu gene liên kết trên NST số 9.',
        solution: `a) Nguyên tắc: hồng cầu có kháng nguyên A bị ngưng kết bởi Anti-A; có kháng nguyên B bị ngưng kết bởi Anti-B.\n` +
          rows.map((r) => `• ${r.name}: ${r.antiA === '+' ? 'ngưng kết Anti-A' : 'không ngưng kết Anti-A'}, ${r.antiB === '+' ? 'ngưng kết Anti-B' : 'không ngưng kết Anti-B'} $\\Rightarrow$ **nhóm máu ${r.grp}**.`).join('\n') + '\n' +
          `• Bố mẹ bắt buộc là **${pNames}**: Vì cặp có người nhóm AB $\\times$ O chỉ sinh được con A hoặc B (không thể có con O hoặc AB); chỉ cặp $I^A I^O \\times I^B I^O$ mới sinh được đồng thời cả con AB và con O.\n` +
          `b) Kiểu gene: ${rows.map((r) => `${r.name}: ${r.geno}`).join('; ')}.\n` +
          `c) Bố mẹ (1) và (2) đều bình thường nhưng sinh con (3) bị bệnh $\\Rightarrow$ bệnh GAL do allele lặn $g$ quy định, bình thường là $G$.\n` +
          `Con (3) nhóm O bị bệnh có kiểu gene $\\dfrac{I^O g}{I^O g}$ $\\Rightarrow$ nhận giao tử $I^O g$ từ cả bố (1) và mẹ (2).\n` +
          `Do liên kết hoàn toàn trên NST số 9:\n` +
          `• Người (1) nhóm A bình thường: $\\dfrac{I^A G}{I^O g}$ ; • Người (2) nhóm B bình thường: $\\dfrac{I^B G}{I^O g}$ ;\n` +
          `• Người (3): $\\dfrac{I^O g}{I^O g}$ ; • Người (4) nhận $I^A G$ từ bố và $I^B G$ từ mẹ: $\\dfrac{I^A G}{I^B G}$.`
      };
    }
    if (mode === 1) {
      // Phả hệ + Bảng có mặt allele A1/A2 (chuẩn Ninh Bình 25-26)
      const isXLinked = rng() < 0.5;
      const pedSvg = svgWrap(310, 155, `
        <rect x="45" y="16" width="20" height="20" fill="#fff" stroke="#0f172a" stroke-width="1.8"/><text x="55" y="12" text-anchor="middle" font-size="9">I.1</text>
        <circle cx="115" cy="26" r="10" fill="#0f172a" stroke="#0f172a" stroke-width="1.8"/><text x="115" y="12" text-anchor="middle" font-size="9">I.2 (bệnh)</text>
        <line x1="65" y1="26" x2="105" y2="26" stroke="#0f172a" stroke-width="1.5"/>
        <line x1="85" y1="26" x2="85" y2="56" stroke="#0f172a" stroke-width="1.5"/>
        <line x1="55" y1="56" x2="185" y2="56" stroke="#0f172a" stroke-width="1.5"/>
        <line x1="55" y1="56" x2="55" y2="75" stroke="#0f172a" stroke-width="1.5"/>
        <line x1="185" y1="56" x2="185" y2="75" stroke="#0f172a" stroke-width="1.5"/>
        <circle cx="55" cy="85" r="10" fill="#fff" stroke="#0f172a" stroke-width="1.8"/><text x="34" y="88" font-size="9">II.1</text>
        <rect x="175" y="75" width="20" height="20" fill="#fff" stroke="#0f172a" stroke-width="1.8"/><text x="163" y="88" font-size="9">II.2</text>
        <circle cx="245" cy="85" r="10" fill="#fff" stroke="#0f172a" stroke-width="1.8"/><text x="266" y="88" font-size="9">II.3</text>
        <line x1="195" y1="85" x2="235" y2="85" stroke="#0f172a" stroke-width="1.5"/>
        <line x1="215" y1="85" x2="215" y2="112" stroke="#0f172a" stroke-width="1.5"/>
        <line x1="175" y1="112" x2="255" y2="112" stroke="#0f172a" stroke-width="1.5"/>
        <line x1="175" y1="112" x2="175" y2="124" stroke="#0f172a" stroke-width="1.5"/>
        <line x1="255" y1="112" x2="255" y2="124" stroke="#0f172a" stroke-width="1.5"/>
        <rect x="165" y="124" width="20" height="20" fill="#0f172a" stroke="#0f172a"/><text x="175" y="153" text-anchor="middle" font-size="9">III.1 (bệnh)</text>
        <circle cx="255" cy="134" r="10" fill="#fff" stroke="#0f172a" stroke-width="1.8"/><text x="255" y="153" text-anchor="middle" font-size="9">III.2</text>
      `, 'Hình 3. Phả hệ bệnh M (tô đen: bị bệnh; trắng: bình thường)');

      if (isXLinked) {
        const tbl = `<table class="mini-table">
          <tr><th>Thành viên</th><th>I.1</th><th>I.2</th><th>II.2</th><th>II.3</th><th>III.1</th></tr>
          <tr><td>Allele $A_1$</td><td>+</td><td>–</td><td>+</td><td>+</td><td>–</td></tr>
          <tr><td>Allele $A_2$</td><td>–</td><td>+</td><td>–</td><td>+</td><td>+</td></tr>
        </table>`;
        return {
          examNo: 3, points: 1.5, topic: 'Di truyền học người (Phả hệ & Điện di allele)', svg: pedSvg, htmlExtra: tbl,
          prompt: `Ở người, một bệnh di truyền $M$ do một gene có $2$ allele ($A_1, A_2$) quy định. Phả hệ Hình 3 mô tả sự di truyền bệnh $M$ trong một gia đình, và bảng trên cho biết sự có mặt (+) hay vắng mặt (–) của các allele $A_1, A_2$ trong tế bào sinh dưỡng của một số thành viên.\n` +
            `a) Allele nào quy định bệnh $M$? Gene nằm trên NST thường hay vùng không tương đồng của NST giới tính X? Giải thích.\n` +
            `b) Xác định kiểu gene của tất cả các thành viên trong phả hệ.\n` +
            `c) Nếu cặp vợ chồng II.2 – II.3 sinh thêm một người con nữa, tính xác suất để đứa con đó là con trai và không bị bệnh $M$.`,
          rubric: 'Ý a (0,5đ): Xác định A2 lặn gây bệnh, nằm trên X. Ý b (0,5đ): Ghi đúng kiểu gene cả 7 người. Ý c (0,5đ): Tính đúng xác suất 1/4.',
          solution: `a) • Cặp II.2 – II.3 đều bình thường sinh con trai III.1 bị bệnh $\\Rightarrow$ bệnh do allele lặn quy định. Xét người bị bệnh I.2 và III.1 chỉ có allele $A_2$, không có $A_1 \\Rightarrow$ **$A_2$ là allele lặn gây bệnh**, $A_1$ là allele trội bình thường.\n` +
            `• Người nam bình thường I.1 và II.2 chỉ có duy nhất 1 allele $A_1$, còn con trai III.1 bị bệnh chỉ có 1 allele $A_2$ (khác với nữ dị hợp II.3 có cả $A_1, A_2$) $\\Rightarrow$ gene nằm trên **vùng không tương đồng của NST giới tính X**.\n` +
            `b) Kiểu gene: I.1: $X^{A_1}Y$; I.2: $X^{A_2}X^{A_2}$; II.1: $X^{A_1}X^{A_2}$; II.2: $X^{A_1}Y$; II.3: $X^{A_1}X^{A_2}$; III.1: $X^{A_2}Y$; III.2: $X^{A_1}X^{A_1}$ hoặc $X^{A_1}X^{A_2}$.\n` +
            `c) Phép lai II.2 ($X^{A_1}Y$) $\\times$ II.3 ($X^{A_1}X^{A_2}$): xác suất sinh con trai ($Y$: $1/2$) nhận allele $X^{A_1}$ từ mẹ ($1/2$) là $\\dfrac{1}{2} \\cdot \\dfrac{1}{2} = \\dfrac{1}{4}$ (25%).`
        };
      }
      // Autosomal recessive
      const tbl = `<table class="mini-table">
        <tr><th>Thành viên</th><th>I.2</th><th>II.2</th><th>II.3</th><th>III.1</th><th>III.2</th></tr>
        <tr><td>Allele $A_1$</td><td>–</td><td>+</td><td>+</td><td>–</td><td>+</td></tr>
        <tr><td>Allele $A_2$</td><td>+</td><td>+</td><td>+</td><td>+</td><td>–</td></tr>
      </table>`;
      return {
        examNo: 3, points: 1.5, topic: 'Di truyền học người (Phả hệ NST thường)', svg: pedSvg, htmlExtra: tbl,
        prompt: `Ở người, bệnh di truyền $M$ do một gene có $2$ allele ($A_1, A_2$) chi phối. Phả hệ Hình 3 và bảng phân tích DNA của các thành viên được cho như trên.\n` +
          `a) Allele nào gây bệnh $M$? Gene nằm trên NST thường hay NST giới tính? Giải thích.\n` +
          `b) Xác định kiểu gene của từng người trong phả hệ.\n` +
          `c) Cặp vợ chồng II.2 – II.3 dự định sinh thêm một người con nữa. Tính xác suất đứa con này mang kiểu gene dị hợp bình thường.`,
        rubric: 'Ý a (0,5đ): Biện luận A2 lặn, NST thường (vì nam II.2 mang cả A1 và A2). Ý b (0,5đ): Ghi đúng kiểu gene. Ý c (0,5đ): Tính đúng xác suất 1/2.',
        solution: `a) • Bố mẹ II.2, II.3 bình thường sinh con III.1 bị bệnh $\\Rightarrow$ bệnh do allele lặn quy định. I.2 và III.1 bị bệnh chỉ mang $A_2 \\Rightarrow A_2$ gây bệnh, $A_1$ bình thường.\n` +
          `• Người nam II.2 mang cả $2$ allele $A_1$ và $A_2$ chứng tỏ cặp allele tồn tại thành cặp tương đồng ở giới nam $\\Rightarrow$ gene nằm trên **NST thường**.\n` +
          `b) I.1: $A_1 A_1$ hoặc $A_1 A_2$; I.2: $A_2 A_2$; II.1: $A_1 A_2$; II.2: $A_1 A_2$; II.3: $A_1 A_2$; III.1: $A_2 A_2$; III.2: $A_1 A_1$.\n` +
          `c) Phép lai II.2 ($A_1 A_2$) $\\times$ II.3 ($A_1 A_2$) cho đời con tỉ lệ $1 A_1 A_1 : 2 A_1 A_2 : 1 A_2 A_2$. Xác suất sinh con dị hợp $A_1 A_2$ là $\\dfrac{2}{4} = \\dfrac{1}{2}$ (50%).`
      };
    }
    // mode === 2: Lai 2 cặp tính trạng Mendel (chuẩn Gia Lai / Ninh Bình 25-26)
    const k = pick(rng, [120, 150, 180, 200, 240]);
    const totalF2 = 16 * k;
    const tallWhite = 3 * k;
    const shortRed = 3 * k;
    return {
      examNo: 3, points: 1.5, topic: 'Quy luật di truyền Mendel (2 cặp tính trạng)',
      prompt: `Ở một loài thực vật, mỗi tính trạng do một cặp gene quy định, nằm trên các NST thường. Cho lai hai dòng thuần chủng thân cao, hoa trắng với thân thấp, hoa đỏ thu được $F_1$ gồm $100\\%$ cây thân cao, hoa đỏ. Cho các cây $F_1$ tự thụ phấn thu được $F_2$ gồm $4$ kiểu hình với tổng số $${totalF2}$ cây, trong đó có $${k}$ cây thân thấp, hoa trắng.\n` +
        `a) Xác định quy luật di truyền chi phối hai tính trạng trên và viết kiểu gene của $P, F_1$.\n` +
        `b) Tính số lượng cây thân cao, hoa trắng và tỉ lệ cây thân cao, hoa đỏ thuần chủng ở $F_2$.\n` +
        `c) Đem các cây thân cao, hoa trắng ở $F_2$ giao phấn ngẫu nhiên với các cây thân thấp, hoa đỏ ở $F_2$ thì tỉ lệ phân li kiểu hình ở $F_3$ như thế nào?`,
      rubric: 'Ý a (0,5đ): Biện luận trội hoàn toàn & phân li độc lập (tỉ lệ lặn = 1/16). Ý b (0,5đ): Tính đúng số cây & tỉ lệ thuần chủng 1/16. Ý c (0,5đ): Tính giao tử mỗi nhóm (2/3 A : 1/3 a và 2/3 B : 1/3 b) -> tỉ lệ F3.',
      solution: `a) $F_1$ đồng loạt thân cao, hoa đỏ $\\Rightarrow$ thân cao ($A$) trội hoàn toàn so với thân thấp ($a$); hoa đỏ ($B$) trội hoàn toàn so với hoa trắng ($b$).\n` +
        `Tỉ lệ thân thấp, hoa trắng ($aabb$) ở $F_2$ là $\\dfrac{${k}}{${totalF2}} = \\dfrac{1}{16} = \\dfrac{1}{4} aa \\cdot \\dfrac{1}{4} bb$ $\\Rightarrow$ hai cặp gene **phân li độc lập**.\n` +
        `Kiểu gene: $P$: $AAbb$ (cao, trắng) $\\times$ $aaBB$ (thấp, đỏ) $\\to F_1$: $AaBb$.\n` +
        `b) Số cây thân cao, hoa trắng ($A-bb$) ở $F_2$: $\\dfrac{3}{16} \\times ${totalF2} = ${tallWhite}$ cây (tương tự thân thấp, hoa đỏ là $${shortRed}$ cây). Tỉ lệ cây thân cao, hoa đỏ thuần chủng ($AABB$) ở $F_2$ là $\\dfrac{1}{16}$.\n` +
        `c) Nhóm cao, trắng $F_2$ gồm $\\dfrac{1}{3}AAbb : \\dfrac{2}{3}Aabb$ tạo giao tử $\\left(\\dfrac{2}{3}Ab : \\dfrac{1}{3}ab\\right)$.\n` +
        `Nhóm thấp, đỏ $F_2$ gồm $\\dfrac{1}{3}aaBB : \\dfrac{2}{3}aaBb$ tạo giao tử $\\left(\\dfrac{2}{3}aB : \\dfrac{1}{3}ab\\right)$.\n` +
        `Tỉ lệ kiểu hình $F_3$: $\\dfrac{4}{9}$ cao, đỏ ($AaBb$) : $\\dfrac{2}{9}$ cao, trắng ($Aabb$) : $\\dfrac{2}{9}$ thấp, đỏ ($aaBb$) : $\\dfrac{1}{9}$ thấp, trắng ($aabb$).`
    };
  }

  // CÂU 4 (2,0 điểm): SINH HỌC PHÂN TỬ, ĐỘT BIẾN & TIẾN HÓA
  function genEssay4Molecular(rng) {
    const mode = randInt(rng, 0, 2);
    if (mode === 0) {
      // Chuẩn Hà Tĩnh 2025-2026: Đoạn gene + 3 đột biến điểm + Biểu đồ Northern/Western + Tần số allele
      // Chọn 6 codon sau AUG (tổng 7 bộ ba = 21 cặp nu), có các vị trí 6, 12, 15... kiểm chứng dịch mã THẬT!
      // Chọn 6 codon sau AUG (tổng 7 bộ ba = 21 cặp nu); chọn codon 5 & 6 sao cho thêm C (mRNA thêm G) sau pos 12 KHÔNG tạo mã kết thúc sớm -> ĐC=6, silent=6, nonsense=3, frame=7!
      const chosen = ['AUG', pick(rng, ['UAU', 'GAU', 'CAU']), pick(rng, ['AGU', 'CCU', 'ACA']), 'UAC', pick(rng, ['GUG', 'GGU', 'CAU']), pick(rng, ['AGC', 'ACU']), 'UAA'];
      const mrnaWt = chosen.join('');
      const dnaTemplate = mrnaWt.split('').map(mrnaToTemplateBase).join(''); // 3' -> 5'
      const dnaCoding = complementStrand(dnaTemplate); // 5' -> 3'

      // Tạo 3 đột biến tại vị trí xác định trên đoạn gene:
      // Dạng 1 (Đồng nghĩa - silent): đổi nu thứ 3 của bộ ba thứ 2 (vị trí 6) từ UAU -> UAC (Tyr -> Tyr), hoặc GAU -> GAC (Asp -> Asp), hoặc CAU -> CAC (His -> His)
      const silentTemplate = dnaTemplate.slice(0, 5) + (dnaTemplate[5] === 'A' ? 'G' : 'A') + dnaTemplate.slice(6);
      // Dạng 2 (Vô nghĩa - nonsense): đổi bộ ba thứ 4 UAC (pos 9..11, pos 12 là vị trí 11 trên index 0) -> UAA (Stop sớm!)
      // Pos 11 (1-based: 12) là C trên mRNA -> G trên mạch khuôn -> đổi G thành T để mRNA thành UAA!
      const nonsenseTemplate = dnaTemplate.slice(0, 11) + 'T' + dnaTemplate.slice(12);
      // Dạng 3 (Thêm 1 cặp nu - frameshift / kéo dài hoặc rút ngắn): thêm G vào sau vị trí 12
      const frameTemplate = dnaTemplate.slice(0, 12) + 'C' + dnaTemplate.slice(12);

      const silentAa = translateMrna(transcribeTemplate(silentTemplate));
      const nonsenseAa = translateMrna(transcribeTemplate(nonsenseTemplate));
      const frameAa = translateMrna(transcribeTemplate(frameTemplate));

      // Gán ngẫu nhiên M1, M2, M3 tương ứng 3 dạng trên để thí sinh suy luận từ Northern/Western!
      const assigned = shuffle(rng, [
        { kind: 'Dạng 1 (Đồng nghĩa)', lenMrna: 21, lenAa: silentAa.length, explain: `Thay thế cặp nucleotide ở vị trí thứ 6 dẫn đến codon mới cùng mã hóa amino acid ${CODON_TABLE[mrnaWt.slice(3, 6)]} $\\Rightarrow$ kích thước mRNA và chuỗi polypeptide bằng đối chứng.` },
        { kind: 'Dạng 2 (Vô nghĩa — xuất hiện mã kết thúc sớm)', lenMrna: 21, lenAa: nonsenseAa.length, explain: `Thay thế cặp nu ở vị trí thứ 12 làm codon UAC (Tyr) chuyển thành UAA (mã kết thúc) $\\Rightarrow$ kích thước mRNA không đổi nhưng chuỗi polypeptide ngắn hơn hẳn đối chứng.` },
        { kind: 'Dạng 3 (Thêm 1 cặp nu — đột biến dịch khung)', lenMrna: 22, lenAa: frameAa.length, explain: `Thêm 1 cặp nu vào sau vị trí 12 làm chiều dài mRNA tăng nhẹ ($22$ nu) và gây dịch khung đọc từ vị trí thêm trở đi $\\Rightarrow$ kích thước polypeptide thay đổi rõ rệt.` }
      ]);
      assigned.forEach((m, i) => { m.label = `M${i + 1}`; });

      const samples = [{ label: 'ĐC', lenMrna: 21, lenAa: translateMrna(mrnaWt).length }, ...assigned];
      const svg = svgWrap(320, 165, `
        <text x="16" y="20" font-size="10" font-weight="700">Northern (mRNA)</text>
        <text x="165" y="20" font-size="10" font-weight="700">Western (Polypeptide)</text>
        <rect x="16" y="28" width="128" height="115" fill="#f8fafc" stroke="#cbd5e1"/>
        <rect x="165" y="28" width="135" height="115" fill="#f8fafc" stroke="#cbd5e1"/>
        ${samples.map((s, i) => {
          const x1 = 26 + i * 28;
          const x2 = 176 + i * 30;
          const yMrna = s.lenMrna > 21 ? 56 : 74; // băng lớn hơn nằm cao hơn (di chuyển chậm hơn)
          const yProt = 115 - s.lenAa * 10;
          return `
            <rect x="${x1}" y="${yMrna}" width="18" height="5" fill="#0f172a"/>
            <text x="${x1 + 9}" y="138" text-anchor="middle" font-size="9" font-weight="600">${s.label}</text>
            <rect x="${x2}" y="${yProt}" width="20" height="5" fill="#b91c1c"/>
            <text x="${x2 + 10}" y="138" text-anchor="middle" font-size="9" font-weight="600">${s.label}</text>
          `;
        }).join('')}
        <text x="80" y="156" text-anchor="middle" font-size="9" fill="#64748b">(Băng trên = kích thước lớn hơn)</text>
        <text x="232" y="156" text-anchor="middle" font-size="9" fill="#64748b">(Băng cao = chuỗi dài hơn)</text>
      `, 'Hình 4. Kết quả phân tích mRNA (Northern) và polypeptide (Western)');

      const codonKeys = ['AUG', 'UAU', 'UAC', 'GAU', 'GAC', 'CAU', 'CAC', 'AGU', 'AGC', 'CCU', 'CCC', 'ACA', 'ACU', 'GUG', 'GGU', 'UAA'];
      const tbl = `<table class="mini-table">
        <tr><th>Codon</th>${codonKeys.slice(0, 8).map((c) => `<td>${c}</td>`).join('')}</tr>
        <tr><th>Amino acid</th>${codonKeys.slice(0, 8).map((c) => `<td>${CODON_TABLE[c]}</td>`).join('')}</tr>
        <tr><th>Codon</th>${codonKeys.slice(8).map((c) => `<td>${c}</td>`).join('')}</tr>
        <tr><th>Amino acid</th>${codonKeys.slice(8).map((c) => `<td>${CODON_TABLE[c]}</td>`).join('')}</tr>
      </table>`;

      return {
        examNo: 4, points: 2.0, topic: 'Di truyền phân tử, Đột biến & Tiến hóa', svg, htmlExtra: tbl,
        prompt: `Ở một loài vi khuẩn, xét một đoạn gene $M$ có trình tự nucleotide trên mạch làm khuôn là:\n` +
          `$$3'\\;\\text{${dnaTemplate.match(/.{1,3}/g).join(' - ')}}\\;5'$$\n` +
          `Gene $M$ bị đột biến tạo thành ba allele $M_1, M_2, M_3$, mỗi allele thuộc một trong ba dạng sau:\n` +
          `• Dạng 1: Thay thế cặp nu ở vị trí thứ $6$ ($${dnaTemplate[5]}-${dnaCoding[5]}$) thành $${dnaTemplate[5] === 'A' ? 'G-C' : 'A-T'}$.\n` +
          `• Dạng 2: Thay thế cặp nu ở vị trí thứ $12$ ($G-C$) thành $T-A$.\n` +
          `• Dạng 3: Thêm $1$ cặp $C-G$ vào ngay sau cặp nu ở vị trí thứ $12$.\n` +
          `Kết quả phân tích mRNA (Northern) và chuỗi polypeptide (Western) của thể đối chứng ($\\text{ĐC}$) và $3$ thể đột biến được thể hiện ở Hình 4.\n` +
          `a) Viết trình tự mRNA và chuỗi polypeptide do đoạn gene bình thường $M$ quy định (sử dụng bảng mã di truyền trên).\n` +
          `b) So sánh kích thước phân tử mRNA và chuỗi polypeptide của $M_1, M_2, M_3$ so với $\\text{ĐC}$, từ đó xác định mỗi thể đột biến $M_1, M_2, M_3$ thuộc dạng đột biến nào. Giải thích.\n` +
          `c) Quần thể ban đầu có $100\\%$ allele $M$; dưới tác động của nhân tố đột biến hình thành $M_1, M_2, M_3$. Tần số allele $M$ và thành phần kiểu gene của quần thể thay đổi như thế nào?`,
        rubric: 'Ý a (0,5đ): Phiên mã đúng mRNA (0,25đ) & dịch mã đúng chuỗi aa (0,25đ). Ý b (1,0đ): Đọc đúng băng Northern/Western & ghép chuẩn M1, M2, M3 kèm giải thích từng đột biến. Ý c (0,5đ): Giảm tần số M, tạo allele mới, làm thay đổi thành phần kiểu gene chậm.',
        solution: `a) Mạch mRNA tổng hợp từ mạch khuôn ($3'\\to 5'$): $5'\\;\\text{${mrnaWt.match(/.{1,3}/g).join(' - ')}}\\;3'$.\n` +
          `Chuỗi polypeptide do gene $M$ tổng hợp: **${translateMrna(mrnaWt).join(' – ')}** (đến bộ ba kết thúc UAA dừng lại).\n` +
          `b) Từ kết quả điện di Hình 4:\n` +
          assigned.map((m) => `• **${m.label}** thuộc **${m.kind}**: ${m.explain}`).join('\n') + '\n' +
          `c) Nhân tố đột biến làm **giảm nhẹ tần số allele $M$** (từ $100\\%$ xuống $< 100\\%$), làm xuất hiện các allele mới $M_1, M_2, M_3$, từ đó làm **thay đổi tần số allele và thành phần kiểu gene** của quần thể (tạo biến dị sơ cấp cho tiến hóa, tuy tốc độ rất chậm trên từng thế hệ).`
      };
    }
    if (mode === 1) {
      // Bài toán tính số nucleotide của DNA + liên kết H + nhân đôi
      const L_k = pick(rng, [3400, 4080, 5100, 6800]); // Angstrom -> N = 2*L/3.4
      const N = (2 * L_k) / 3.4;
      const pctA = pick(rng, [15, 20, 22, 24, 30]);
      const pctG = 50 - pctA;
      const A = (N * pctA) / 100;
      const G = (N * pctG) / 100;
      const H_bonds = 2 * A + 3 * G;
      const kRep = pick(rng, [3, 4, 5]);
      const mult = Math.pow(2, kRep) - 1;
      return {
        examNo: 4, points: 2.0, topic: 'Sinh học phân tử (Tính toán DNA & Nhân đôi)',
        prompt: `Một gene ở sinh vật nhân sơ có chiều dài $L = ${L_k}\\text{ \\AA}$ và tỉ lệ phần trăm số nucleotide loại Adenine ($A$) bằng $${pctA}\\%$ tổng số nucleotide của gene.\n` +
          `a) Tính tổng số nucleotide, số lượng từng loại nucleotide ($A, T, G, C$) và tổng số liên kết hydrogen của gene.\n` +
          `b) Khi gene này tái bản liên tiếp $${kRep}$ lần trong môi trường nội bào bình thường, hãy tính số nucleotide tự do từng loại môi trường cần cung cấp và tổng số liên kết hydrogen bị phá vỡ qua các lần tái bản.\n` +
          `c) Trên mạch $1$ của gene có $A_1 = ${Math.round(A * 0.4)},\\; G_1 = ${Math.round(G * 0.6)}$. Tính số nucleotide từng loại trên mạch $2$ và giải thích nguyên tắc bổ sung trong quá trình phiên mã.`,
        rubric: 'Ý a (0,75đ): Tính đúng N (0,25đ), A=T, G=C (0,25đ), số liên kết H (0,25đ). Ý b (0,75đ): Cung cấp môi trường (2^k - 1)*loại nu & H bị phá vỡ (2^k - 1)*H. Ý c (0,5đ): Tính mạch 2 & nêu NTBS A-U, T-A, G-C, C-G.',
        solution: `a) Tổng số nucleotide của gene: $N = \\dfrac{2L}{3{,}4} = \\dfrac{2 \\times ${L_k}}{3{,}4} = ${N}$ (nu).\n` +
          `Số nu từng loại: $A = T = ${pctA}\\% \\cdot ${N} = ${A}$ ; $G = C = ${pctG}\\% \\cdot ${N} = ${G}$.\n` +
          `Tổng số liên kết hydrogen: $H = 2A + 3G = 2(${A}) + 3(${G}) = ${H_bonds}$ liên kết.\n` +
          `b) Qua $${kRep}$ lần nhân đôi ($2^{${kRep}} - 1 = ${mult}$):\n` +
          `• Môi trường cung cấp: $A_{mt} = T_{mt} = ${A} \\times ${mult} = ${A * mult}$ ; $G_{mt} = C_{mt} = ${G} \\times ${mult} = ${G * mult}$.\n` +
          `• Tổng số liên kết H bị phá vỡ: $H_{pv} = H \\times (2^{${kRep}} - 1) = ${H_bonds} \\times ${mult} = ${H_bonds * mult}$.\n` +
          `c) Mạch $2$: $T_2 = A_1 = ${Math.round(A * 0.4)}$ ; $A_2 = T_1 = ${A - Math.round(A * 0.4)}$ ; $C_2 = G_1 = ${Math.round(G * 0.6)}$ ; $G_2 = C_1 = ${G - Math.round(G * 0.6)}$. Khi phiên mã tổng hợp mRNA theo NTBS: $A_{\\text{khuôn}} - U_{\\text{mRNA}}$, $T_{\\text{khuôn}} - A_{\\text{mRNA}}$, $G_{\\text{khuôn}} - C_{\\text{mRNA}}$, $C_{\\text{khuôn}} - G_{\\text{mRNA}}$.`
      };
    }
    // mode === 2: Thí nghiệm Meselson-Stahl + Biểu đồ nhân tố tiến hóa
    const kGen = pick(rng, [3, 4, 5]);
    const totalDna = Math.pow(2, kGen);
    const hybrid = 2;
    const light = totalDna - 2;
    const svg = svgWrap(300, 150, `
      <line x1="25" y1="120" x2="285" y2="120" stroke="#334155" stroke-width="1.4"/>
      <line x1="25" y1="15" x2="25" y2="120" stroke="#334155" stroke-width="1.4"/>
      <!-- Gốc: A1=0.5, A2=0.5 -->
      <rect x="35" y="70" width="16" height="50" fill="#2563eb"/><rect x="53" y="70" width="16" height="50" fill="#f59e0b"/>
      <text x="52" y="136" text-anchor="middle" font-size="9">QT gốc</text>
      <!-- QT 1: cố định A1=1.0 (Phiêu bạt / CLTN) -->
      <rect x="105" y="20" width="16" height="100" fill="#2563eb"/><rect x="123" y="120" width="16" height="0" fill="#f59e0b"/>
      <text x="122" y="136" text-anchor="middle" font-size="9">QT 1</text>
      <!-- QT 2: xuất hiện A3 (Đột biến / Di nhập gen) -->
      <rect x="175" y="75" width="14" height="45" fill="#2563eb"/><rect x="191" y="85" width="14" height="35" fill="#f59e0b"/><rect x="207" y="100" width="14" height="20" fill="#10b981"/>
      <text x="198" y="136" text-anchor="middle" font-size="9">QT 2</text>
      <!-- QT 3: cân bằng 0.5-0.5 -->
      <rect x="245" y="70" width="16" height="50" fill="#2563eb"/><rect x="263" y="70" width="16" height="50" fill="#f59e0b"/>
      <text x="262" y="136" text-anchor="middle" font-size="9">QT 3</text>
      <text x="155" y="15" text-anchor="middle" font-size="9">Tần số các allele A1 (xanh), A2 (vàng), A3 (lục)</text>
    `);
    return {
      examNo: 4, points: 2.0, topic: 'Sinh học phân tử (Bán bảo toàn) & Tiến hóa', svg,
      prompt: `a) Để chứng minh DNA tái bản theo nguyên tắc bán bảo toàn, Meselson và Stahl nuôi $1$ vi khuẩn *E. coli* chứa hoàn toàn DNA vùng nhân mang đồng vị nặng $^{15}\\text{N}$ rồi chuyển sang nuôi trong môi trường chỉ chứa đồng vị nhẹ $^{14}\\text{N}$. Sau $${kGen}$ thế hệ phân chia bình thường liên tiếp trong môi trường $^{14}\\text{N}$:\n` +
        `  - Tạo thành tổng cộng bao nhiêu phân tử DNA vùng nhân? Trong đó có bao nhiêu phân tử DNA lai ($^{15}\\text{N}/^{14}\\text{N}$) và bao nhiêu phân tử DNA nhẹ hoàn toàn ($^{14}\\text{N}/^{14}\\text{N}$)?\n` +
        `  - Giải thích kết quả trên dựa theo nguyên tắc tái bản bán bảo toàn.\n` +
        `b) Hình trên mô tả tần số allele của một gene sau nhiều thế hệ ở $3$ quần thể cùng loài tách ra từ quần thể gốc (QT 1 kích thước rất nhỏ $N=15$, bị loại bỏ hết $A_2$; QT 2 xuất hiện thêm allele $A_3$; QT 3 kích thước lớn $N=2000$ không đổi tần số). Hãy chỉ ra nhân tố tiến hóa tác động chủ yếu lên QT 1 và QT 2. Giải thích.`,
      rubric: 'Ý a (1,0đ): Tính đúng tổng số phân tử, 2 phân tử lai, số phân tử nhẹ & giải thích nguyên tắc bán bảo toàn. Ý b (1,0đ): QT1 chịu phiêu bạt di truyền (yếu tố ngẫu nhiên), QT2 chịu đột biến hoặc di-nhập gene.',
      solution: `a) • Sau $${kGen}$ thế hệ, tổng số phân tử DNA là $2^{${kGen}} = ${totalDna}$ phân tử.\n` +
        `• Vì DNA ban đầu có $2$ mạch đơn đều mang $^{15}\\text{N}$ và mỗi mạch này được giữ nguyên làm khuôn tổng hợp mạch mới $^{14}\\text{N}$ theo nguyên tắc bán bảo toàn, nên luôn có đúng **$2$ phân tử DNA lai ($^{15}\\text{N}/^{14}\\text{N}$)**.\n` +
        `• Số phân tử DNA nhẹ hoàn toàn ($^{14}\\text{N}/^{14}\\text{N}$): $${totalDna} - 2 = ${light}$ phân tử (chiếm $\\dfrac{${light}}{${totalDna}} = ${((light * 100) / totalDna).toFixed(2).replace('.', ',')}\\%$). \n` +
        `b) • **QT 1**: Chịu tác động của **phiêu bạt di truyền (các yếu tố ngẫu nhiên)** vì kích thước quần thể rất nhỏ nên dễ làm thay đổi đột ngột tần số allele và loại bỏ hoàn toàn allele $A_2$.\n` +
        `• **QT 2**: Chịu tác động của **di – nhập gene** (hoặc đột biến) vì đã làm xuất hiện allele hoàn toàn mới $A_3$ vốn chưa có trong quần thể gốc.`
    };
  }

  // CÂU 5 (2,0 điểm): NGUYÊN PHÂN, GIẢM PHÂN, BỘ NST & CÔNG NGHỆ GEN
  function genEssay5CellDiv(rng) {
    const mode = randInt(rng, 0, 2);
    if (mode === 0) {
      // Chuẩn Hà Tĩnh 2025-2026: Bộ NST ruồi giấm 2n = 8 (1 cái XX, 1 đực XY) + 4 giao tử (bình thường & rối loạn) + tế bào tối thiểu
      const swapSex = rng() < 0.5;
      const fly1Sex = swapSex ? 'Đực (XY)' : 'Cái (XX)';
      const fly2Sex = swapSex ? 'Cái (XX)' : 'Đực (XY)';
      // SVG bộ NST ruồi giấm 1 & 2 và 4 giao tử:
      // GT1: n=4 bình thường chứa X (que), GT2: n=4 bình thường chứa Y (móc), GT3: n+1=5 chứa XY (rối loạn GP I ở đực), GT4: n-1=3 thiếu NST giới tính (rối loạn GP ở đực/cái)
      const svg = svgWrap(335, 175, `
        <rect x="8" y="8" width="150" height="82" rx="8" fill="#f8fafc" stroke="#94a3b8"/>
        <text x="83" y="22" text-anchor="middle" font-size="10" font-weight="700">Cá thể 1 (2n = 8)</text>
        <!-- V chữ V x2, chấm x2, móc/que -->
        <path d="M25 40 L35 55 L45 40 M50 40 L60 55 L70 40" fill="none" stroke="#1e293b" stroke-width="1.8"/>
        <path d="M28 65 L38 78 L48 65 M55 65 L65 78 L75 65" fill="none" stroke="#1e293b" stroke-width="1.8"/>
        <circle cx="95" cy="52" r="3" fill="#1e293b"/><circle cx="106" cy="52" r="3" fill="#1e293b"/>
        <!-- Cặp giới tính -->
        <line x1="125" y1="40" x2="125" y2="75" stroke="#dc2626" stroke-width="2.3"/>
        ${swapSex ? '<path d="M138 45 L138 72 Q146 78 148 68" fill="none" stroke="#2563eb" stroke-width="2.3"/>' : '<line x1="138" y1="40" x2="138" y2="75" stroke="#dc2626" stroke-width="2.3"/>'}

        <rect x="175" y="8" width="150" height="82" rx="8" fill="#f8fafc" stroke="#94a3b8"/>
        <text x="250" y="22" text-anchor="middle" font-size="10" font-weight="700">Cá thể 2 (2n = 8)</text>
        <path d="M192 40 L202 55 L212 40 M217 40 L227 55 L237 40" fill="none" stroke="#1e293b" stroke-width="1.8"/>
        <path d="M195 65 L205 78 L215 65 M222 65 L232 78 L242 65" fill="none" stroke="#1e293b" stroke-width="1.8"/>
        <circle cx="262" cy="52" r="3" fill="#1e293b"/><circle cx="273" cy="52" r="3" fill="#1e293b"/>
        <line x1="292" y1="40" x2="292" y2="75" stroke="#dc2626" stroke-width="2.3"/>
        ${!swapSex ? '<path d="M305 45 L305 72 Q313 78 315 68" fill="none" stroke="#2563eb" stroke-width="2.3"/>' : '<line x1="305" y1="40" x2="305" y2="75" stroke="#dc2626" stroke-width="2.3"/>'}

        <!-- 4 giao tử -->
        <rect x="8" y="100" width="74" height="65" rx="6" fill="#eff6ff" stroke="#93c5fd"/><text x="45" y="114" text-anchor="middle" font-size="9" font-weight="700">Giao tử 1</text>
        <path d="M16 128 L23 138 L30 128 M33 142 L40 152 L47 142" fill="none" stroke="#1e293b" stroke-width="1.5"/>
        <circle cx="54" cy="135" r="2.5"/><line x1="65" y1="122" x2="65" y2="152" stroke="#dc2626" stroke-width="2"/>

        <rect x="89" y="100" width="74" height="65" rx="6" fill="#eff6ff" stroke="#93c5fd"/><text x="126" y="114" text-anchor="middle" font-size="9" font-weight="700">Giao tử 2</text>
        <path d="M97 128 L104 138 L111 128 M114 142 L121 152 L128 142" fill="none" stroke="#1e293b" stroke-width="1.5"/>
        <circle cx="135" cy="135" r="2.5"/><path d="M146 126 L146 148 Q153 153 155 144" fill="none" stroke="#2563eb" stroke-width="2"/>

        <rect x="170" y="100" width="74" height="65" rx="6" fill="#fef3c7" stroke="#fcd34d"/><text x="207" y="114" text-anchor="middle" font-size="9" font-weight="700">Giao tử 3</text>
        <path d="M177 128 L184 138 L191 128 M194 142 L201 152 L208 142" fill="none" stroke="#1e293b" stroke-width="1.5"/>
        <circle cx="214" cy="135" r="2.5"/><line x1="224" y1="122" x2="224" y2="152" stroke="#dc2626" stroke-width="2"/><path d="M232 126 L232 148 Q238 153 240 144" fill="none" stroke="#2563eb" stroke-width="2"/>

        <rect x="251" y="100" width="74" height="65" rx="6" fill="#fef3c7" stroke="#fcd34d"/><text x="288" y="114" text-anchor="middle" font-size="9" font-weight="700">Giao tử 4</text>
        <path d="M262 128 L269 138 L276 128 M282 142 L289 152 L296 142" fill="none" stroke="#1e293b" stroke-width="1.5"/>
        <circle cx="308" cy="135" r="2.5"/>
      `, 'Hình 5. Bộ NST sinh dưỡng hai cá thể ruồi giấm (que đỏ = NST X, móc xanh = NST Y) và 4 giao tử');

      const genoCase = pick(rng, [
        { g: 'AaBbDdEE', m: 3, sex: 'đực', types: 8, minCells: 4 },
        { g: 'AaBbDdEe', m: 4, sex: 'đực', types: 16, minCells: 8 },
        { g: 'AaBbddEe', m: 3, sex: 'cái', types: 8, minCells: 8 },
        { g: 'AABbDdEe', m: 3, sex: 'đực', types: 8, minCells: 4 }
      ]);

      return {
        examNo: 5, points: 2.0, topic: 'Nguyên phân, Giảm phân & Rối loạn NST', svg,
        prompt: `Hình 5 mô tả hình dạng đặc trưng của bộ nhiễm sắc thể có trong tế bào sinh dưỡng bình thường của hai cá thể ruồi giấm ($1, 2$) và $4$ loại giao tử tạo thành.\n` +
          `a) Xác định giới tính của mỗi cá thể ruồi giấm $1$ và $2$. Giải thích.\n` +
          `b) Trong $4$ giao tử trên, giao tử nào có thể là giao tử đực, giao tử nào có thể là giao tử cái?\n` +
          `c) Nêu cơ chế hình thành **Giao tử 1** và **Giao tử 3**.\n` +
          `d) Một cá thể ruồi giấm ${genoCase.sex} có kiểu gene $${genoCase.g}$ (các cặp gene nằm trên các cặp NST thường khác nhau). Theo lí thuyết, cá thể này cần tối thiểu bao nhiêu tế bào sinh giao tử để tạo được số loại giao tử tối đa (biết giảm phân bình thường, không đột biến)?`,
        rubric: 'Ý a (0,5đ): Xác định đúng giới tính XX và XY. Ý b (0,5đ): Phân loại đúng (chứa Y chỉ là đực, giao tử 1 & 4 có thể cả hai). Ý c (0,5đ): GP bình thường vs rối loạn phân li XY ở GP I. Ý d (0,5đ): Tính đúng số loại giao tử tối đa & số tế bào tối thiểu.',
        solution: `a) • Cá thể $1$ là **${fly1Sex}**; Cá thể $2$ là **${fly2Sex}**.\n` +
          `Giải thích: Ở ruồi giấm, con cái có cặp NST giới tính tương đồng $XX$ (2 chiếc hình que giống nhau), con đực có cặp NST giới tính $XY$ (1 chiếc hình que, 1 chiếc hình móc).\n` +
          `b) • Giao tử đực có thể là: **Giao tử 1, 2, 3, 4** (cá thể đực $XY$ tạo được cả $X, Y, XY$ hoặc thiếu NST giới tính $0$).\n` +
          `• Giao tử cái chỉ có thể là: **Giao tử 1** (chứa $X$) và **Giao tử 4** (thiếu NST giới tính $0$ do rối loạn phân li ở con cái); con cái không có NST $Y$ nên không thể tạo giao tử 2 và 3.\n` +
          `c) • **Giao tử 1** ($n = 4$ mang $X$): Hình thành từ quá trình giảm phân bình thường, mỗi cặp NST tương đồng phân li đều về các tế bào con.\n` +
          `• **Giao tử 3** ($n + 1 = 5$ mang cả $X$ và $Y$): Hình thành ở cá thể đực khi cặp NST giới tính $XY$ **không phân li trong giảm phân I**, giảm phân II diễn ra bình thường tạo giao tử chứa cả $X$ và $Y$.\n` +
          `d) Kiểu gene $${genoCase.g}$ có $${genoCase.m}$ cặp gene dị hợp $\\Rightarrow$ số loại giao tử tối đa là $2^{${genoCase.m}} = ${genoCase.types}$ loại.\n` +
          `Vì là cá thể **${genoCase.sex}** (${genoCase.sex === 'đực' ? '1 tế bào sinh tinh tạo tối đa 2 loại giao tử' : '1 tế bào sinh trứng chỉ tạo 1 loại giao tử'}) nên cần tối thiểu **$${genoCase.minCells}$ tế bào sinh giao tử**.`
      };
    }
    if (mode === 1) {
      // Bảng phân bào + đột biến NST (chuẩn Ninh Bình & Sơn La 25-26)
      const n2 = pick(rng, [18, 20, 24, 40]);
      const dnaPg = pick(rng, [4, 6, 8]);
      const tbl = `<table class="mini-table">
        <tr><th>Tế bào</th><th>Số lượng NST</th><th>Trạng thái NST</th><th>Mức xoắn</th></tr>
        <tr><td>Tế bào 1</td><td>${n2}</td><td>Kép</td><td>Co xoắn cực đại</td></tr>
        <tr><td>Tế bào 2</td><td>${2 * n2}</td><td>Đơn</td><td>Đang phân li về 2 cực</td></tr>
        <tr><td>Tế bào 3 (kì cuối NP)</td><td>${n2 + 1}</td><td>Đơn</td><td>Giãn xoắn</td></tr>
        <tr><td>Tế bào 4 (kì cuối NP)</td><td>${2 * n2}</td><td>Đơn</td><td>Giãn xoắn</td></tr>
      </table>`;
      return {
        examNo: 5, points: 2.0, topic: 'Phân bào & Đột biến số lượng NST', htmlExtra: tbl,
        prompt: `Một loài sinh vật có bộ NST lưỡng bội $2n = ${n2}$ và hàm lượng DNA trong nhân tế bào sinh dưỡng ở kì đầu trước khi nhân đôi là $${dnaPg}\\text{ pg}$. Quan sát $4$ tế bào sinh dưỡng đang trải qua quá trình nguyên phân (bảng trên):\n` +
          `a) Xác định kì phân bào của Tế bào 1 và Tế bào 2. Hàm lượng DNA trong nhân của Tế bào 1 lúc này là bao nhiêu pg?\n` +
          `b) Tế bào 3 và Tế bào 4 (đang ở kì cuối nguyên phân, chuẩn bị phân chia tế bào chất hoặc vừa thành tế bào con bị rối loạn) mang dạng đột biến số lượng NST nào? Giải thích cơ chế hình thành Tế bào 4.\n` +
          `c) Nếu một tế bào thuộc loài này phát sinh thể đột biến $3n$ thì có số lượng NST và hàm lượng DNA trong nhân (ở trạng thái chưa nhân đôi) bằng bao nhiêu?`,
        rubric: 'Ý a (0,75đ): Kì giữa NP (0,25đ), Kì sau NP (0,25đ), hàm lượng DNA = 2x = 2*dnaPg (0,25đ). Ý b (0,75đ): Thể ba nhiễm (2n+1) và thể tứ bội (4n) + giải thích thoi phân bào không hình thành. Ý c (0,5đ): Tính 3n và 1.5*dnaPg.',
        solution: `a) • **Tế bào 1**: NST kép co xoắn cực đại ($2n = ${n2}$ NST kép) $\\Rightarrow$ đang ở **kì giữa nguyên phân**. Vì mỗi NST đã nhân đôi thành 2 chromatid nên hàm lượng DNA trong nhân là $2 \\times ${dnaPg} = ${2 * dnaPg}\\text{ pg}$.\n` +
          `• **Tế bào 2**: Có $4n = ${2 * n2}$ NST đơn đang phân li về 2 cực $\\Rightarrow$ đang ở **kì sau nguyên phân**.\n` +
          `b) • **Tế bào 3** có $2n + 1 = ${n2 + 1}$ NST $\\Rightarrow$ **thể ba nhiễm (đột biến lệch bội)** do một cặp NST kép không phân li ở kì sau nguyên phân.\n` +
          `• **Tế bào 4** có $4n = ${2 * n2}$ NST $\\Rightarrow$ **thể tứ bội (đột biến đa bội)**, hình thành do toàn bộ các cặp NST đã nhân đôi nhưng thoi phân bào không hình thành (hoặc tế bào không phân chia) khiến bộ NST tăng gấp đôi.\n` +
          `c) Thể tam bội ($3n$) có số lượng NST là $\\dfrac{3}{2} \\cdot ${n2} = ${(3 * n2) / 2}$ NST và hàm lượng DNA trong nhân bằng $1{,}5 \\times ${dnaPg} = ${(1.5 * dnaPg).toFixed(1).replace('.', ',')}\\text{ pg}$.`
      };
    }
    // mode === 2: Công nghệ DNA tái tổ hợp + Phân bào giảm phân
    const product = pick(rng, [
      { drug: 'Insulin người', plant: 'tuyến tụy người' },
      { drug: 'hoạt chất Artemisinic trị sốt rét', plant: 'cây ngải hoa vàng' },
      { drug: 'hormone sinh trưởng GH', plant: 'tuyến yên người' }
    ]);
    return {
      examNo: 5, points: 2.0, topic: 'Công nghệ DNA tái tổ hợp & Giảm phân',
      prompt: `Nhằm sản xuất quy mô lớn **${product.drug}** (vốn tách chiết từ ${product.plant} với hiệu suất rất thấp), các nhà khoa học ứng dụng công nghệ DNA tái tổ hợp ở vi khuẩn *E. coli* theo 4 bước:\n` +
        `• Bước 1: Xử lí đoạn gene mã hóa (đã cải biến phù hợp) và thể truyền plasmid bằng cùng một loại enzyme cắt giới hạn.\n` +
        `• Bước 2: Trộn hai loại đoạn DNA thu được ở trên và bổ sung enzyme nối DNA ligase.\n` +
        `• Bước 3: Biến nạp hỗn hợp DNA sau bước 2 vào tế bào vi khuẩn *E. coli*.\n` +
        `• Bước 4: Sàng lọc dòng *E. coli* mang plasmid tái tổ hợp và nuôi cấy biểu hiện sản phẩm.\n` +
        `a) Nêu những ưu điểm khiến vi khuẩn *E. coli* thường được chọn làm tế bào nhận trong công nghệ DNA tái tổ hợp.\n` +
        `b) Hãy liệt kê đầy đủ các loại sản phẩm DNA có thể thu được sau Bước 2 và các loại dòng tế bào *E. coli* có thể thu được sau Bước 3.\n` +
        `c) Một tế bào sinh dục đực có kiểu gene $AaBbDd$ giảm phân bình thường tạo ra những loại tinh trùng nào trong trường hợp các gene phân li độc lập; nếu có $1$ tế bào chỉ giảm phân bình thường thì tạo tối đa mấy loại tinh trùng?`,
      rubric: 'Ý a (0,5đ): Sinh sản nhanh, dễ nuôi cấy, chứa plasmid dễ biến nạp. Ý b (0,75đ): Đủ 3 dạng DNA sau bước 2 & 3 loại tế bào sau bước 3. Ý c (0,75đ): 8 loại giao tử của cơ thể và tối đa 2 loại từ 1 tế bào.',
      solution: `a) *E. coli* có ưu điểm: tốc độ sinh sản rất nhanh (khoảng 20 phút/thế hệ), cấu tạo đơn giản dễ nuôi cấy ở quy mô công nghiệp với chi phí thấp, có chứa các plasmid nhỏ dạng vòng dễ tách chiết và tiếp nhận DNA tái tổ hợp.\n` +
        `b) • **Sau Bước 2** có thể tạo ra 3 loại cấu trúc DNA: (1) **Plasmid tái tổ hợp** (chứa gene cần chuyển); (2) Plasmid tự đóng vòng lại (không mang gene); (3) Đoạn gene tự nối hoặc không gắn vào plasmid.\n` +
        `• **Sau Bước 3** thu được 3 loại tế bào *E. coli*: (1) Tế bào mang **plasmid tái tổ hợp** (mục tiêu cần sàng lọc); (2) Tế bào mang plasmid không tái tổ hợp; (3) Tế bào không nhận được plasmid nào.\n` +
        `c) Cơ thể $AaBbDd$ phân li độc lập tạo tối đa $2^3 = 8$ loại tinh trùng ($ABD, ABd, AbD, Abd, aBD, aBd, abD, abd$). Tuy nhiên, **một tế bào** sinh tinh giảm phân bình thường chỉ tạo ra $4$ tinh trùng thuộc **tối đa $2$ loại** (ví dụ $2\\;ABD$ và $2\\;abd$, hoặc cặp tổ hợp tương ứng).`
    };
  }

  function generateBioExam(seedInput) {
    const seed = seedInput || `HT-SINH-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 900 + 100)}`;
    const rng = createRng(seed);
    const mcq = genBioMcq(rng);
    const essays = [
      genEssay1Physiology(rng),
      genEssay2Ecology(rng),
      genEssay3Genetics(rng),
      genEssay4Molecular(rng),
      genEssay5CellDiv(rng)
    ];

    return {
      subject: 'sinh',
      seed,
      title: 'ĐỀ LUYỆN THI VÀO LỚP 10 THPT CHUYÊN — MÔN KHTN (CHUYÊN SINH HỌC)',
      subtitle: 'Cấu trúc chuẩn Trường THPT Chuyên Hà Tĩnh (2025 – 2026)',
      durationMinutes: 150,
      totalPoints: 10,
      mcq,
      essays
    };
  }

  global.generateBioExam = generateBioExam;
})(window);
