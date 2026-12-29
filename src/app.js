const $ = id => document.getElementById(id);
const fields = ['budget', 'hours', 'energy', 'improve', 'gov', 'benefit'];
const log = []; let current;
const f = (x, d = 3) => x.toFixed(d);
const table = (head, rows, on = () => false) => '<table><tr>' + head.map(h => `<th>${h}</th>`).join('') + '</tr>' +
  rows.map((r, i) => `<tr class="${on(i) ? 'on' : ''}">` + r.map(c => `<td>${c}</td>`).join('') + '</tr>').join('') + '</table>';
function load() { const e = SIM.enterprises[$('ent').value]; fields.forEach(k => $(k).value = e[k]); render(); }
function render() {
  const lim = Object.fromEntries(fields.map(k => [k, Number($(k).value)]));
  const v = Math.min(1, Math.max(0, Number($('v').value)));
  const r = Core.run(SIM, lim, v), p = r.plan;
  const names = p ? SIM.alternatives.filter((_, k) => p.x[k]) : [];
  current = { enterprise: SIM.enterprises[$('ent').value].name, limits: lim, v, selected: names };
  const gaps = p ? [['流程改善率尚差', p.dev[0], '%'], ['導入時數超出', p.dev[1], ' 小時'], ['效益尚差', p.dev[2], '']].filter(g => g[1] > 1e-9) : [];
  $('plan').innerHTML = !p ? '<p class="bad">沒有符合硬限制的組合。</p>' :
    `<p><b>${names.join('、') || '不導入任何方案'}</b><br>成本 ${f(p.cost, 1)} 萬元｜時數 ${p.hours}｜耗能 ${p.energy} kWh｜改善率 ${p.improve}%｜效益 ${f(p.benefit, 2)}</p>` +
    (gaps.length ? `<p class="bad">未達目標：${gaps.map(g => g[0] + ' ' + +g[1].toFixed(2) + g[2]).join('；')}</p>` : '<p>各項目標均達成。</p>');
  $('alts').innerHTML = table(['方案', 'S', 'R', 'Q（愈小愈好）', 'ABC 成本(萬)', '時數', '耗能', '改善率%', '治理分數'],
    SIM.alternatives.map((a, k) => [a, f(r.vk.S[k]), f(r.vk.R[k]), f(r.vk.Q[k]), f(r.cost[k], 1), SIM.hours[k], SIM.energy[k], SIM.improvement[k], SIM.governance[k]]), k => p && p.x[k]);
  $('crit').innerHTML = table(['準則', '構面', 'DANP 權重', '突顯度 D+R', '關係度 D−R', '類型'],
    SIM.criteria.map((c, i) => [c, SIM.dimensions[Math.floor(i / 3)], f(r.w[i]), f(r.dm.prominence[i], 2), f(r.dm.relation[i], 2), r.dm.relation[i] > 0 ? '原因' : '結果']));
}
function review(decision) {
  log.push({ time: new Date().toLocaleString('zh-TW'), decision, ...current });
  $('log').innerHTML = log.map(l => `<li>${l.time}　${l.decision}　${l.enterprise}：${l.selected.join('、') || '（無）'}</li>`).join('');
}
$('ent').innerHTML = SIM.enterprises.map((e, i) => `<option value="${i}">${e.name}</option>`).join('');
$('ent').onchange = load;
[...fields, 'v'].forEach(k => $(k).oninput = render);
$('ok').onclick = () => review('核准'); $('no').onclick = () => review('退回');
$('exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(log, null, 2)], { type: 'application/json' })); a.download = 'review-log.json'; a.click(); };
load();
