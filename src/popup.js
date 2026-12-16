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

  const summaryEl = document.createElement('div');
  summaryEl.className = 'summary';

  const failPill = document.createElement('span');
  failPill.className = 'pill fail';
  failPill.textContent = `${summary.fails} FAIL`;

  const warnPill = document.createElement('span');
  warnPill.className = 'pill warn';
  warnPill.textContent = `${summary.warns} WARN`;

  const passPill = document.createElement('span');
  passPill.className = 'pill pass';
  passPill.textContent = `${summary.passes} PASS`;

  const engineTag = document.createElement('span');
  engineTag.className = 'engine-tag';
  engineTag.textContent = engine || 'live-dom';

  summaryEl.append(failPill, warnPill, passPill, engineTag);

  const toolbarEl = document.createElement('div');
  toolbarEl.className = 'toolbar';

  const countSpan = document.createElement('span');
  countSpan.textContent = actionable.length === 0 ? 'All checks clean!' : `${actionable.length} finding(s)`;

  const copyBtn = document.createElement('button');
  copyBtn.id = 'copyJsonBtn';
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy JSON';

  toolbarEl.append(countSpan, copyBtn);

  const nodesToRender = [summaryEl, toolbarEl];

  if (actionable.length === 0) {
    const cleanCard = document.createElement('div');
    cleanCard.className = 'card';

    const cleanTag = document.createElement('span');
    cleanTag.className = 'tag-pass';
    cleanTag.textContent = '🟢 CLEAN';

    cleanCard.append(cleanTag, document.createTextNode(' No FAIL or WARN barriers detected on this tab.'));
    nodesToRender.push(cleanCard);
  } else {
    for (const item of actionable) {
      const card = document.createElement('div');
      card.className = 'card';

      const header = document.createElement('div');
      header.className = 'card-header';

      const checkerSpan = document.createElement('span');
      checkerSpan.textContent = item.checker ?? '';

      const wcagSpan = document.createElement('span');
      wcagSpan.textContent = item.wcag || '';

      header.append(checkerSpan, wcagSpan);

      const bodyDiv = document.createElement('div');
      const statusCode = String(item.status || '');
      const statusTag = document.createElement('span');
      statusTag.className = `tag-${statusCode.toLowerCase()}`;
      statusTag.textContent = `[${statusCode}]`;

      bodyDiv.append(statusTag, document.createTextNode(` ${item.message ?? ''}`));
      card.append(header, bodyDiv);

      if (item.fix) {
        const fixDiv = document.createElement('div');
        fixDiv.className = 'fix';
        fixDiv.textContent = `💡 ${item.fix}`;
        card.append(fixDiv);
      }

      nodesToRender.push(card);
    }
  }

  output.replaceChildren(...nodesToRender);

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
  const scanPh = document.createElement('div');
  scanPh.className = 'placeholder';
  scanPh.textContent = 'Scanning computed styles & Web Animations...';
  output.replaceChildren(scanPh);
  try {
    const { result } = await runBaseAudit();
    renderReport(result);
  } catch (err) {
    const ph = document.createElement('div');
    ph.className = 'placeholder';
    ph.textContent = err?.message ?? String(err);
    output.replaceChildren(ph);
  }
});

cdpBtn.addEventListener('click', async () => {
  const cdpPh = document.createElement('div');
  cdpPh.className = 'placeholder';
  cdpPh.textContent = 'Attaching DevTools Protocol (AXTree + Reduced-Motion Emulation)...';
  output.replaceChildren(cdpPh);
  try {
    const { tab, result } = await runBaseAudit();
    const deepReport = await runDevToolsAudit(tab.id, result);
    renderReport(deepReport);
  } catch (err) {
    const ph = document.createElement('div');
    ph.className = 'placeholder';

    const msgText = document.createTextNode(`DevTools Engine notice: ${err?.message ?? String(err)}`);
    const br1 = document.createElement('br');
    const br2 = document.createElement('br');
    const tipPrefix = document.createTextNode('Tip: Use ');
    const strongEl = document.createElement('strong');
    strongEl.textContent = 'Quick Scan Tab';
    const tipSuffix = document.createTextNode(' on Firefox or when debugger access is restricted.');

    ph.append(msgText, br1, br2, tipPrefix, strongEl, tipSuffix);
    output.replaceChildren(ph);
  }
});

deepBtn.addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const targetUrl = tab?.url && /^https?:\/\//i.test(tab.url)
    ? `https://neuro.saturumah.net/?url=${encodeURIComponent(tab.url)}`
    : 'https://neuro.saturumah.net/';
  chrome.tabs.create({ url: targetUrl });
});
