// DEMATEL → DANP → VIKOR → ABC → ZOGP
const Core = (() => {
  const sum = a => a.reduce((s, x) => s + x, 0);
  const mul = (A, B) => A.map(r => B[0].map((_, j) => sum(r.map((v, k) => v * B[k][j]))));
  function inverse(M) {
    const n = M.length, A = M.map((r, i) => [...r, ...r.map((_, j) => +(i === j))]);
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      [A[c], A[p]] = [A[p], A[c]];
      const d = A[c][c]; A[c] = A[c].map(v => v / d);
      for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c]; A[r] = A[r].map((v, j) => v - f * A[c][j]); }
    }
    return A.map(r => r.slice(n));
  }
  function dematel(D) {
    const s = Math.max(...D.map(sum), ...D[0].map((_, j) => sum(D.map(r => r[j]))));
    const X = D.map(r => r.map(v => v / s));
    const T = mul(X, inverse(X.map((r, i) => r.map((v, j) => +(i === j) - v))));
    const d = T.map(sum), r = T[0].map((_, j) => sum(T.map(row => row[j])));
    return { T, prominence: d.map((v, i) => v + r[i]), relation: d.map((v, i) => v - r[i]) };
  }
  // DANP：以列正規化的總影響矩陣轉置作超矩陣，冪次法求極限權重（非 Saaty 成對比較 ANP）
  function danp(T) {
    const N = T.map(r => r.map(v => v / sum(r)));
    let w = T.map(() => 1 / T.length);
    for (let k = 0; k < 200; k++) w = w.map((_, i) => sum(w.map((wj, j) => N[j][i] * wj)));
    return w;
  }
  function vikor(P, w, cost, v = 0.5) {
    const cols = w.map((_, j) => P.map(r => r[j]));
    const gap = P.map(r => r.map((x, j) => {
      const hi = Math.max(...cols[j]), lo = Math.min(...cols[j]);
      if (hi === lo) return 0;
      return w[j] * (cost.includes(j) ? x - lo : hi - x) / (hi - lo);
    }));
    const S = gap.map(sum), R = gap.map(g => Math.max(...g));
    const norm = (a, x) => Math.max(...a) === Math.min(...a) ? 0 : (x - Math.min(...a)) / (Math.max(...a) - Math.min(...a));
    return { S, R, Q: S.map((s, k) => v * norm(S, s) + (1 - v) * norm(R, R[k])) };
  }
  const abc = (drivers, rates) => drivers.map(d => sum(d.map((q, i) => q * rates[i])) / 10000); // 萬元
  // 窮舉所有 0-1 組合；硬限制：預算、耗能、治理、相依；目標依序：改善率、時數、效益
  function zogp(o, lim) {
    const n = o.cost.length; let best = null;
    for (let m = 0; m < 1 << n; m++) {
      const x = [...Array(n)].map((_, k) => (m >> k) & 1);
      const tot = a => sum(a.map((v, k) => v * x[k]));
      const t = { x, cost: tot(o.cost), hours: tot(o.hours), energy: tot(o.energy), improve: tot(o.improve), benefit: tot(o.Q.map(q => 1 - q)) };
      if (t.cost > lim.budget || t.energy > lim.energy) continue;
      if (x.some((v, k) => v && o.governance[k] < lim.gov)) continue;
      if (o.requires.some(([a, b]) => x[a] && !x[b])) continue;
      t.dev = [Math.max(0, lim.improve - t.improve), Math.max(0, t.hours - lim.hours), Math.max(0, lim.benefit - t.benefit)];
      const key = [...t.dev, t.cost];
      const i = best ? key.findIndex((v, j) => Math.abs(v - best.key[j]) > 1e-9) : 0;
      if (!best || (i >= 0 && key[i] < best.key[i])) best = { ...t, key };
    }
    return best;
  }
  function run(sim, lim, v = 0.5) {
    const dm = dematel(sim.direct), w = danp(dm.T);
    const vk = vikor(sim.performance, w, sim.costCriteria, v);
    const cost = abc(sim.abcDrivers, sim.abcRates);
    const plan = zogp({ cost, hours: sim.hours, energy: sim.energy, improve: sim.improvement, Q: vk.Q, governance: sim.governance, requires: sim.requires }, lim);
    return { dm, w, vk, cost, plan };
  }
  return { inverse, dematel, danp, vikor, abc, zogp, run };
})();
