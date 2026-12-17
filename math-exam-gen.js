(function (global) {
  'use strict';
  const H = global.MathHelpers;
  const G = global.MathTopicsGenerators;
  const { createRng, randInt, pick } = H;

  /**
   * Sinh một đề thi Toán tuyển sinh vào lớp 10 mới hoàn toàn theo cấu trúc
   * chuẩn của Sở GD&ĐT Hà Tĩnh (2025 - 2026): 90 phút, 14 câu, thang điểm 10.
   */
  function generateMathExam(seedInput) {
    const seed = seedInput || `HT-TOAN-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 900 + 100)}`;
    const rng = createRng(seed);

    // Phần I. Trắc nghiệm (8 câu x 0,25 = 2,0 điểm), khớp đúng 8 slot của đề Hà Tĩnh
    const mcq = [
      { ...G[1](rng, 0), examNo: 1, points: 0.25, topic: 'Rút gọn căn thức số' },
      { ...G[2](rng, pick(rng, [1, 2, 6, 7])), examNo: 2, points: 0.25, topic: 'Bất phương trình bậc nhất' },
      { ...G[2](rng, 0), examNo: 3, points: 0.25, topic: 'Phương trình bậc nhất' },
      { ...G[6](rng, 0), examNo: 4, points: 0.25, topic: 'Không gian mẫu' },
      { ...G[3](rng, 0), examNo: 5, points: 0.25, topic: 'Đồ thị hàm số y = ax²' },
      { ...G[4](rng, 0), examNo: 6, points: 0.25, topic: 'Tỉ số lượng giác tam giác vuông' },
      { ...G[5](rng, pick(rng, [0, 1, 2, 5, 6, 7])), examNo: 7, points: 0.25, topic: 'Hình trụ – Hình nón – Hình cầu' },
      { ...G[6](rng, pick(rng, [1, 2, 6, 7])), examNo: 8, points: 0.25, topic: 'Bảng tần số & Tần số tương đối' }
    ];

    // Phần II. Tự luận (6 câu = 8,0 điểm)
    const c9 = {
      ...G[7](rng, randInt(rng, 0, 34)),
      examNo: 9,
      points: 1.0,
      rubric: 'Quy đồng đúng mẫu chung: 0,5đ • Thu gọn và rút gọn chính xác: 0,5đ.'
    };
    const c10 = {
      ...G[8](rng, randInt(rng, 0, 34)),
      examNo: 10,
      points: 1.0,
      rubric: 'Chứng minh có 2 nghiệm & viết hệ thức Viète: 0,25đ • Biến đổi và tính đúng giá trị T: 0,75đ.'
    };
    const c11 = {
      ...G[9](rng, randInt(rng, 0, 34)),
      examNo: 11,
      points: 1.0,
      rubric: 'Khử ẩn đúng cách (cộng đại số / thế): 0,5đ • Tìm đúng x, y và kết luận: 0,5đ.'
    };
    const c12a = {
      ...G[10](rng, randInt(rng, 0, 34)),
      examNo: '12a',
      points: 1.0,
      rubric: 'Viết đầy đủ không gian mẫu Ω và n(Ω): 0,5đ • Xác định n(A) và tính đúng P(A): 0,5đ.'
    };
    const c12b = {
      ...G[11](rng, randInt(rng, 0, 34)),
      examNo: '12b',
      points: 1.0,
      rubric: 'Chọn ẩn, đặt ĐK và lập phương trình/hệ: 0,5đ • Giải đúng, đối chiếu ĐK và kết luận: 0,5đ.'
    };
    const c13 = {
      ...G[12](rng, randInt(rng, 0, 34)),
      examNo: 13,
      points: 2.0,
      rubric: 'Hình vẽ đúng: 0,25đ • Ý a chứng minh 4 điểm/tứ giác nội tiếp: 0,75đ • Ý b hai hệ thức/chứng minh hình học: 1,0đ.'
    };
    const c14a = {
      ...G[13](rng, randInt(rng, 0, 34)),
      examNo: '14a',
      points: 0.5,
      rubric: 'Thiết lập hàm mục tiêu đúng: 0,25đ • Đánh giá cực trị & chỉ ra dấu bằng: 0,25đ.'
    };
    const c14b = {
      ...G[14](rng, randInt(rng, 0, 34)),
      examNo: '14b',
      points: 0.5,
      rubric: 'Biến đổi & áp dụng BĐT hợp lí: 0,25đ • Kết luận GTLN/GTNN và đúng dấu bằng: 0,25đ.'
    };

    return {
      subject: 'toan',
      seed,
      title: 'ĐỀ LUYỆN THI TUYỂN SINH VÀO LỚP 10 THPT — MÔN TOÁN',
      subtitle: 'Cấu trúc chuẩn Sở GD&ĐT Hà Tĩnh (2025 – 2026)',
      durationMinutes: 90,
      totalPoints: 10,
      mcq,
      essays: [c9, c10, c11, c12a, c12b, c13, c14a, c14b]
    };
  }

  global.generateMathExam = generateMathExam;
})(window);
