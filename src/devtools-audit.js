export async function runDevToolsAudit(tabId, baseReport) {
  const dbg = typeof chrome !== 'undefined' ? chrome.debugger : undefined;
  if (
    !dbg ||
    typeof dbg.attach !== 'function' ||
    typeof dbg.sendCommand !== 'function' ||
    typeof dbg.detach !== 'function'
  ) {
    throw new Error('DevTools Protocol (chrome.debugger) is only supported on Chromium browsers.');
  }

  const target = { tabId };
  const send = (method, params = {}) => dbg.sendCommand(target, method, params);

  await dbg.attach(target, '1.3');
  try {
    await send('Accessibility.enable');

    // 1. Inspect Native Chromium Accessibility Tree (exact screen-reader tree)
    const { nodes = [] } = await send('Accessibility.getFullAXTree');
    const unnamedInteractiveAX = nodes.filter(n => {
      if (n.ignored) return false;
      const role = n.role?.value || '';
      const name = (n.name?.value || '').trim();
      return ['button', 'link', 'textbox', 'combobox', 'checkbox', 'radio'].includes(role) && name === '';
    });

    const axCategory = 'DevTools Accessibility Engine (CDP)';
    baseReport.results[axCategory] = [];

    if (unnamedInteractiveAX.length > 0) {
      baseReport.results[axCategory].push({
        status: 'FAIL',
        message: `Chromium AXTree found ${unnamedInteractiveAX.length} exposed interactive control(s) with empty accessible name`,
        wcag: 'WCAG 4.1.2',
        fix: 'Inspect exposed AX nodes in DevTools Accessibility pane and add aria-label or label text.'
      });
    } else {
      baseReport.results[axCategory].push({
        status: 'PASS',
        message: `Chromium AXTree verified (${nodes.length} AX nodes): all exposed interactive controls have accessible names.`,
        wcag: 'WCAG 4.1.2',
        fix: ''
      });
    }

    // 2. Emulate prefers-reduced-motion: reduce and verify animations actually stop
    await send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-motion', value: 'reduce' }]
    });

    if (typeof chrome === 'undefined' || !chrome.scripting || typeof chrome.scripting.executeScript !== 'function') {
      throw new Error('Scripting API is unavailable for animation verification.');
    }
    const [{ result: postEmulation }] = await chrome.scripting.executeScript({
      target: { tabId },
      func: () => {
        if (typeof document.getAnimations !== 'function') return { stillRunning: 0 };
        const running = document.getAnimations().filter(a => {
          if (a.playState !== 'running') return false;
          const timing = a.effect?.getComputedTiming?.();
          return timing && timing.iterations === Infinity;
        });
        return { stillRunning: running.length };
      }
    });

    if (postEmulation.stillRunning > 0) {
      baseReport.results[axCategory].push({
        status: 'WARN',
        message: `${postEmulation.stillRunning} infinite animation(s) kept running even when prefers-reduced-motion: reduce was emulated`,
        wcag: 'WCAG 2.3.3',
        fix: 'Add @media (prefers-reduced-motion: reduce) { animation: none !important; } to respect user vestibular settings.'
      });
    } else {
      baseReport.results[axCategory].push({
        status: 'PASS',
        message: 'Verified via CDP Emulation: page respects prefers-reduced-motion: reduce.',
        wcag: 'WCAG 2.3.3',
        fix: ''
      });
    }

    // Reset emulation
    await send('Emulation.setEmulatedMedia', { features: [] });
  } finally {
    await Promise.resolve(dbg.detach(target)).catch(() => {});
  }

  // Recalculate summary counts
  const flat = Object.values(baseReport.results).flat();
  baseReport.engine = 'chrome-devtools-cdp-1.3';
  baseReport.summary.fails = flat.filter(x => x.status === 'FAIL').length;
  baseReport.summary.warns = flat.filter(x => x.status === 'WARN').length;
  baseReport.summary.passes = flat.filter(x => x.status === 'PASS').length;
  baseReport.summary.status = baseReport.summary.fails > 0 ? 'FAIL' : (baseReport.summary.warns > 0 ? 'WARN' : 'CLEAN');

  return baseReport;
}
