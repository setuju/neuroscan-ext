import { runDevToolsAudit } from './devtools-audit.js';

const output = document.getElementById('output');
const scanBtn = document.getElementById('scanBtn');
const cdpBtn = document.getElementById('cdpBtn');
const deepBtn = document.getElementById('deepBtn');

let lastReport = null;

const escapeHtml = (str) =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const renderReport = (report) => {
  lastReport = report;
  const { summary, results, engine } = report;
  const actionable = [];

  for (const [checker, items] of Object.entries(results)) {
    for (const item of items) {
      if (item.status === 'FAIL' || item.status === 'WARN') {
        actionable.push({ checker, ...item });
      }
    }
  }

  output.innerHTML = `
    <div class="summary">
      <span class="pill fail">${summary.fails} FAIL</span>
      <span class="pill warn">${summary.warns} WARN</span>
      <span class="pill pass">${summary.passes} PASS</span>
      <span class="engine-tag">${escapeHtml(engine || 'live-dom')}</span>
    </div>
    <div class="toolbar">
      <span>${actionable.length === 0 ? 'All checks clean!' : `${actionable.length} finding(s)`}</span>
      <button id="copyJsonBtn" type="button">Copy JSON</button>
    </div>
    ${actionable.length === 0
      ? '<div class="card"><span class="tag-pass">🟢 CLEAN</span> No FAIL or WARN barriers detected on this tab.</div>'
      : actionable.map(i => `
        <div class="card">
          <div class="card-header">
            <span>${escapeHtml(i.checker)}</span>
            <span>${escapeHtml(i.wcag || '')}</span>
          </div>
          <div>
            <span class="tag-${i.status.toLowerCase()}">[${escapeHtml(i.status)}]</span>
            ${escapeHtml(i.message)}
          </div>
          ${i.fix ? `<div class="fix">💡 ${escapeHtml(i.fix)}</div>` : ''}
        </div>
      `).join('')}
  `;

  document.getElementById('copyJsonBtn')?.addEventListener('click', async (e) => {
    await navigator.clipboard.writeText(JSON.stringify(lastReport, null, 2));
    e.target.textContent = 'Copied!';
    setTimeout(() => { e.target.textContent = 'Copy JSON'; }, 1500);
  });
};

const runBaseAudit = async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || !tab.url || !/^https?:\/\//i.test(tab.url)) {
    throw new Error('Cannot audit internal browser pages (chrome://, about:, edge://).');
  }
  const [{ result }] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ['src/content.js']
  });
  return { tab, result };
};

scanBtn.addEventListener('click', async () => {
  output.innerHTML = '<div class="placeholder">Scanning computed styles &amp; Web Animations...</div>';
  try {
    const { result } = await runBaseAudit();
    renderReport(result);
  } catch (err) {
    output.innerHTML = `<div class="placeholder">${escapeHtml(err.message)}</div>`;
  }
});

cdpBtn.addEventListener('click', async () => {
  output.innerHTML = '<div class="placeholder">Attaching DevTools Protocol (AXTree + Reduced-Motion Emulation)...</div>';
  try {
    const { tab, result } = await runBaseAudit();
    const deepReport = await runDevToolsAudit(tab.id, result);
    renderReport(deepReport);
  } catch (err) {
    output.innerHTML = `<div class="placeholder">DevTools Engine notice: ${escapeHtml(err.message)}<br><br>Tip: Use <strong>Quick Scan Tab</strong> on Firefox or when debugger access is restricted.</div>`;
  }
});

deepBtn.addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const targetUrl = tab?.url && /^https?:\/\//i.test(tab.url)
    ? `https://neuro.saturumah.net/?url=${encodeURIComponent(tab.url)}`
    : 'https://neuro.saturumah.net/';
  chrome.tabs.create({ url: targetUrl });
});
