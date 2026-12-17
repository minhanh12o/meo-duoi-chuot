/* Tu danh sach cua so (tren cung truoc) tinh ra cac "go" meo dung duoc: doan mep tren khong bi cua so khac che. */
module.exports = function ledges(list, area) {
  const out = [], bottom = area.y + area.height, right = area.x + area.width;
  list.forEach((w, i) => {
    if (w.y < area.y + 40 || w.y > bottom - 60 || w.w < 140 || w.h < 60) return;
    const front = list.slice(0, i);
    let runs = [[Math.max(w.x, area.x), Math.min(w.x + w.w, right)]];
    for (const f of front) {
      if (f.y > w.y + 2 || f.y + f.h < w.y + 2) continue;
      runs = runs.flatMap(([a, b]) => f.x >= b || f.x + f.w <= a ? [[a, b]] : [[a, f.x], [f.x + f.w, b]]).filter(([a, b]) => b - a > 1);
    }
    const best = runs.sort((p, q) => (q[1] - q[0]) - (p[1] - p[0]))[0];
    if (!best || best[1] - best[0] < 110) return;
    /* mep ben co thay duoc o tam meo dung cao khong */
    const seen = x => x > area.x + 4 && x < right - 4 && !front.some(f => x >= f.x && x <= f.x + f.w && f.y < bottom - 60 && f.y + f.h > bottom - 110);
    out.push({ id: w.id, x: best[0] - area.x, y: w.y - area.y, w: best[1] - best[0], h: w.h, ox: w.x - area.x,
      el: best[0] === w.x && seen(w.x), er: best[1] === w.x + w.w && seen(w.x + w.w) });
  });
  return out.slice(0, 12);
};
