/* FairGov AI Auditor - client-side demo logic */
(() => {
  const state = {
    records: 12480,
    audit: { di: 0.65, spd: -0.18, fpr: 0.24, ti: 0.12, parity: 0.82 },
    mitigated: null,
    charts: {}
  };

  const $ = id => document.getElementById(id);
  const setText = (id, value) => { if ($(id)) $(id).textContent = value; };

  window.navigate = function(target) {
    document.querySelectorAll('.app-section').forEach(section => section.classList.add('hidden'));
    const view = $('view-' + target);
    if (view) view.classList.remove('hidden');
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.toggle('font-semibold', link.dataset.target === target);
      link.classList.toggle('text-govteal-600', link.dataset.target === target);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (target === 'dashboard') renderDashboard();
  };

  function chartDefaults() {
    const dark = document.documentElement.classList.contains('dark');
    return { color: dark ? '#cbd5e1' : '#475569', grid: dark ? '#334155' : '#e2e8f0' };
  }

  function destroyChart(name) {
    if (state.charts[name]) { state.charts[name].destroy(); delete state.charts[name]; }
  }

  function createChart(id, config) {
    if (!window.Chart || !$(id)) return;
    const name = id;
    destroyChart(name);
    const { color, grid } = chartDefaults();
    config.options = config.options || {};
    config.options.plugins = config.options.plugins || {};
    config.options.plugins.legend = config.options.plugins.legend || {};
    config.options.plugins.legend.labels = { color, ...(config.options.plugins.legend.labels || {}) };
    config.options.scales = config.options.scales || {};
    ['x','y'].forEach(axis => {
      if (config.options.scales[axis]) {
        config.options.scales[axis].ticks = { color, ...(config.options.scales[axis].ticks || {}) };
        config.options.scales[axis].grid = { color: grid, ...(config.options.scales[axis].grid || {}) };
      }
    });
    state.charts[name] = new Chart($(id), config);
  }

  function renderDashboard() {
    setText('dash-parity', state.audit.parity.toFixed(2));
    setText('dash-di', state.audit.di.toFixed(2));
    setText('dash-records', state.records.toLocaleString());

    createChart('approvalChart', {
      type: 'bar',
      data: { labels: ['Majority', 'Minority'], datasets: [
        { label:'Pre-audit', data:[78, 51], borderWidth:1 },
        { label:'After mitigation', data:[76, 70], borderWidth:1 }
      ]},
      options: { responsive:true, maintainAspectRatio:false, scales:{ y:{ beginAtZero:true, max:100 } } }
    });

    createChart('eoChart', {
      type: 'line',
      data: { labels:['Baseline','Audit','Mitigated'], datasets:[
        { label:'Equal Opportunity Difference', data:[0.24, Math.abs(state.audit.fpr), state.mitigated?.eo ?? 0.05], tension:.35, fill:false }
      ]},
      options:{ responsive:true, maintainAspectRatio:false, scales:{ y:{ suggestedMin:0, suggestedMax:.3 } } }
    });
  }

  function renderAudit() {
    const a = state.audit;
    setText('val-di', a.di.toFixed(2));
    setText('val-spd', a.spd.toFixed(2));
    setText('val-fpr', a.fpr.toFixed(2));
    setText('val-ti', a.ti.toFixed(2));
    const diEl = $('val-di');
    if (diEl) diEl.className = `text-2xl font-bold mt-1 ${a.di >= .8 ? 'text-green-600' : 'text-red-500'}`;

    createChart('shapChart', {
      type:'bar',
      data:{ labels:['Income','Credit history','Race','Debt ratio','Age','Employment'], datasets:[
        { label:'Mean |SHAP value|', data:[.31,.27,.22,.17,.12,.09], borderWidth:1 }
      ]},
      options:{ indexAxis:'y', responsive:true, maintainAspectRatio:false, plugins:{ legend:{ display:false } }, scales:{ x:{ beginAtZero:true } } }
    });
  }

  function simulateAudit() {
    const bias = parseFloat($('bias-slider')?.value ?? 1);
    state.audit = {
      di: Math.max(.42, Math.min(.98, .91 - .26 * bias)),
      spd: Number((-0.03 - .15 * bias).toFixed(2)),
      fpr: Number((.06 + .18 * bias).toFixed(2)),
      ti: Number((.04 + .08 * bias).toFixed(2)),
      parity: Number((.97 - .15 * bias).toFixed(2))
    };
    renderAudit();
    renderDashboard();
  }

  function showAuditProgress() {
    const progress = $('audit-progress');
    const results = $('audit-results');
    if (!progress) return;
    progress.classList.remove('hidden');
    results?.classList.add('opacity-50');
    const bar = progress.querySelector('.progress-bar-animate');
    let pct = 0;
    const timer = setInterval(() => {
      pct += 20;
      if (bar) bar.style.width = pct + '%';
      if (pct >= 100) {
        clearInterval(timer);
        setTimeout(() => { progress.classList.add('hidden'); results?.classList.remove('opacity-50'); simulateAudit(); }, 250);
      }
    }, 180);
  }

  function updateBiasLabel() { setText('bias-val', Number($('bias-slider')?.value ?? 1).toFixed(1)); }

  function handleFile(file) {
    if (!file) return;
    const status = $('upload-status');
    if (!/\.(csv|json)$/i.test(file.name)) { status.textContent='Please select a CSV or JSON file.'; status.className='mt-4 text-sm font-medium text-red-600'; return; }
    if (file.size > 50 * 1024 * 1024) { status.textContent='File exceeds the 50 MB limit.'; status.className='mt-4 text-sm font-medium text-red-600'; return; }
    status.textContent = `Loaded ${file.name} (${(file.size/1024).toFixed(1)} KB). Ready for audit.`;
    status.className='mt-4 text-sm font-medium text-green-600';
    const reader = new FileReader();
    reader.onload = () => {
      try {
        if (/\.json$/i.test(file.name)) {
          const data = JSON.parse(reader.result);
          state.records = Array.isArray(data) ? data.length : (Array.isArray(data.data) ? data.data.length : state.records);
        } else {
          const lines = String(reader.result).trim().split(/\r?\n/);
          state.records = Math.max(0, lines.length - 1) || state.records;
        }
        renderDashboard();
      } catch { /* file remains loaded; audit uses demo metrics */ }
    };
    reader.readAsText(file);
  }

  function generateSample() {
    const rows = ['id,race,sex,income,approved'];
    for (let i=1;i<=250;i++) {
      const race = Math.random()>.45 ? 'majority' : 'minority';
      const income = Math.round(30000 + Math.random()*90000);
      const approved = (income > 65000 && (race === 'majority' || Math.random()>.25)) ? 1 : 0;
      rows.push(`${i},${race},${Math.random()>.5?'F':'M'},${income},${approved}`);
    }
    const blob = new Blob([rows.join('\n')], {type:'text/csv'});
    const a = document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='fairgov-synthetic-sample.csv'; a.click(); URL.revokeObjectURL(a.href);
  }

  function applyMitigation() {
    const strategy = document.querySelector('input[name="mitigate"]:checked')?.closest('label')?.innerText || 'Reweighing';
    const before = {...state.audit};
    state.mitigated = {
      acc: Math.max(.84, before.parity - .01),
      di: Math.min(.99, before.di + (1-before.di)*.72),
      eo: .05
    };
    setText('orig-acc', before.parity.toFixed(2));
    setText('orig-di', before.di.toFixed(2));
    setText('mit-acc', state.mitigated.acc.toFixed(2));
    setText('mit-di', state.mitigated.di.toFixed(2));
    setText('mit-acc-diff', `${((state.mitigated.acc-before.parity)*100).toFixed(1)}%`);
    setText('mit-di-diff', `+${((state.mitigated.di-before.di)).toFixed(2)}`);
    const title = document.querySelector('#view-mitigation h2');
    if (title) title.dataset.strategy = strategy.trim().split('\n')[0];
    $('mitigation-overlay')?.classList.add('opacity-0','pointer-events-none');
    createChart('compareChart', {
      type:'bar',
      data:{ labels:['Accuracy','Disparate Impact'], datasets:[
        { label:'Original', data:[before.parity,before.di], borderWidth:1 },
        { label:'Mitigated', data:[state.mitigated.acc,state.mitigated.di], borderWidth:1 }
      ]},
      options:{ responsive:true, maintainAspectRatio:false, scales:{ y:{ beginAtZero:true, max:1 } } }
    });
  }

  function exportReport() {
    const report = {
      project:'FairGov AI Auditor', generatedAt:new Date().toISOString(), records:state.records,
      fairnessMetrics:state.audit, mitigation:state.mitigated,
      disclaimer:'Demo only. Fairness metrics require contextual and human review.'
    };
    const blob = new Blob([JSON.stringify(report,null,2)], {type:'application/json'});
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='fairgov-audit-report.json'; a.click(); URL.revokeObjectURL(a.href);
  }

  function initTheme() {
    const saved = localStorage.getItem('fairgov-theme');
    if (saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches)) document.documentElement.classList.add('dark');
    $('theme-toggle')?.addEventListener('click', () => {
      document.documentElement.classList.toggle('dark');
      localStorage.setItem('fairgov-theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
      renderDashboard(); renderAudit(); if (state.mitigated) applyMitigation();
    });
  }

  function initUpload() {
    const input=$('fileElem'), area=$('drop-area');
    input?.addEventListener('change', e => handleFile(e.target.files[0]));
    ['dragenter','dragover'].forEach(evt => area?.addEventListener(evt, e => { e.preventDefault(); area.classList.add('drop-active'); }));
    ['dragleave','drop'].forEach(evt => area?.addEventListener(evt, e => { e.preventDefault(); area.classList.remove('drop-active'); }));
    area?.addEventListener('drop', e => handleFile(e.dataTransfer.files[0]));
    area?.addEventListener('click', e => { if (e.target.closest('button')) return; input?.click(); });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTheme(); initUpload();
    $('bias-slider')?.addEventListener('input', updateBiasLabel);
    $('run-audit-btn')?.addEventListener('click', showAuditProgress);
    $('apply-mitigation')?.addEventListener('click', applyMitigation);
    document.querySelectorAll('a.nav-link').forEach(link => link.addEventListener('click', e => { e.preventDefault(); navigate(link.dataset.target); }));
    document.querySelectorAll('button').forEach(btn => { if (btn.textContent.includes('Export Report')) btn.addEventListener('click', exportReport); });
    const sampleButtons=document.querySelectorAll('#view-upload button');
    sampleButtons.forEach(btn => { if (btn.textContent.includes('Generate')) btn.addEventListener('click', generateSample); });
    renderAudit(); renderDashboard(); navigate('hero');
  });
})();
