(() => {
  const results = {
    'WCAG 2.2 AA Basics': [],
    'Cognitive Load (ADHD)': [],
    'Reading Level (Dyslexia-friendly)': [],
    'Motion Safety (Autism/Sensory)': [],
    'Typography & Text Layout': [],
    'Color & Sensory Balance': [],
    'Predictability & Navigation': []
  };

  const add = (category, status, message, wcag = '', fix = '') => {
    results[category].push({ status, message, wcag, fix });
  };

  const isVisible = (el) => {
    if (!el || el.nodeType !== 1) return false;
    if (el.hasAttribute('hidden') || el.getAttribute('aria-hidden') === 'true') return false;
    const cs = window.getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };

  // ─── 1. WCAG 2.2 AA Basics ───
  const htmlLang = (document.documentElement.getAttribute('lang') || '').trim();
  if (htmlLang) {
    add('WCAG 2.2 AA Basics', 'PASS', `<html> has lang attribute (${htmlLang})`, 'WCAG 3.1.1');
  } else {
    add('WCAG 2.2 AA Basics', 'FAIL', '<html> missing lang attribute', 'WCAG 3.1.1', 'Add lang="en" (or page language) to <html>.');
  }

  if (document.title && document.title.trim()) {
    add('WCAG 2.2 AA Basics', 'PASS', `Title present: "${document.title.trim().slice(0, 60)}"`, 'WCAG 2.4.2');
  } else {
    add('WCAG 2.2 AA Basics', 'FAIL', 'Missing <title> element', 'WCAG 2.4.2', 'Add a descriptive page <title>.');
  }

  const viewport = document.querySelector('meta[name="viewport"]');
  const vpContent = (viewport?.getAttribute('content') || '').toLowerCase();
  if (/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?\b/.test(vpContent)) {
    add('WCAG 2.2 AA Basics', 'FAIL', 'Viewport disables zoom (user-scalable=no or maximum-scale=1)', 'WCAG 1.4.4', 'Allow pinch-to-zoom by removing user-scalable=no.');
  } else {
    add('WCAG 2.2 AA Basics', 'PASS', 'Viewport allows user zoom.', 'WCAG 1.4.4');
  }

  const missingAlt = [...document.querySelectorAll('img')].filter(img => isVisible(img) && !img.hasAttribute('alt'));
  if (missingAlt.length > 0) {
    add('WCAG 2.2 AA Basics', 'FAIL', `${missingAlt.length} visible <img> without alt attribute`, 'WCAG 1.1.1', 'Add descriptive alt text or alt="" for decorative images.');
  } else {
    add('WCAG 2.2 AA Basics', 'PASS', 'All visible images have alt attributes.', 'WCAG 1.1.1');
  }

  const h1Count = [...document.querySelectorAll('h1')].filter(isVisible).length;
  if (h1Count === 0) {
    add('WCAG 2.2 AA Basics', 'WARN', 'No visible <h1> heading found', 'WCAG 1.3.1', 'Add exactly one clear <h1> heading.');
  } else if (h1Count > 1) {
    add('WCAG 2.2 AA Basics', 'WARN', `Multiple (${h1Count}) <h1> headings found`, 'WCAG 1.3.1', 'Use a single primary <h1> heading.');
  } else {
    add('WCAG 2.2 AA Basics', 'PASS', 'Single primary <h1> heading present.', 'WCAG 1.3.1');
  }

  const unnamedButtons = [...document.querySelectorAll('button')].filter(btn => {
    if (!isVisible(btn)) return false;
    const text = (btn.innerText || btn.textContent || '').trim();
    const aria = (btn.getAttribute('aria-label') || '').trim();
    const labelledBy = (btn.getAttribute('aria-labelledby') || '').trim();
    const title = (btn.getAttribute('title') || '').trim();
    const svgTitle = (btn.querySelector('svg title')?.textContent || '').trim();
    const imgAlt = (btn.querySelector('img[alt]')?.getAttribute('alt') || '').trim();
    return !text && !aria && !labelledBy && !title && !svgTitle && !imgAlt;
  });
  if (unnamedButtons.length > 0) {
    add('WCAG 2.2 AA Basics', 'FAIL', `${unnamedButtons.length} button(s) with no accessible name`, 'WCAG 4.1.2', 'Add visible text or aria-label to icon-only buttons.');
  } else {
    add('WCAG 2.2 AA Basics', 'PASS', 'All visible buttons have accessible names.', 'WCAG 4.1.2');
  }

  const firstLinks = [...document.querySelectorAll('a[href]')].slice(0, 8);
  const hasSkipLink = firstLinks.some(a => {
    const href = (a.getAttribute('href') || '').trim();
    const label = `${a.textContent} ${a.getAttribute('aria-label') || ''}`.toLowerCase();
    return href.startsWith('#') && /(skip|main|content|navigation)/.test(label);
  });
  if (hasSkipLink) {
    add('WCAG 2.2 AA Basics', 'PASS', 'Skip-to-content link detected.', 'WCAG 2.4.1');
  } else {
    add('WCAG 2.2 AA Basics', 'WARN', 'No obvious skip-to-content link', 'WCAG 2.4.1', 'Add <a href="#main">Skip to main content</a> at the top of the page.');
  }

  // ─── 2. Cognitive Load (ADHD) ───
  const mainRoot = document.querySelector('main, article, [role="main"]') || document.body;
  const mainLinks = [...mainRoot.querySelectorAll('a[href]')].filter(isVisible);
  const isWiki = document.body.classList.contains('mediawiki') || !!document.querySelector('.mw-parser-output');

  if (mainLinks.length > 150 && !isWiki) {
    add('Cognitive Load (ADHD)', 'FAIL', `${mainLinks.length} links in main area (>150 — high cognitive load)`, 'W3C COGA', 'Use progressive disclosure, tabs, or collapsible sections.');
  } else if (mainLinks.length > 50) {
    add('Cognitive Load (ADHD)', 'WARN', `${mainLinks.length} content links in main area (>50 — moderate cognitive load)`, 'W3C COGA', 'Consider progressive disclosure or grouping links.');
  } else {
    add('Cognitive Load (ADHD)', 'PASS', `Manageable link density (${mainLinks.length} main links).`, 'W3C COGA');
  }

  const longBlocks = [...mainRoot.querySelectorAll('p, li')].filter(el => {
    if (!isVisible(el)) return false;
    const words = (el.innerText || '').trim().split(/\s+/).filter(Boolean).length;
    return words > 320;
  });
  if (longBlocks.length > 0) {
    add('Cognitive Load (ADHD)', 'WARN', `${longBlocks.length} dense text block(s) exceed 320 words`, 'W3C COGA', 'Break long walls of text into shorter paragraphs or bullet points.');
  } else {
    add('Cognitive Load (ADHD)', 'PASS', 'No overly dense text blocks detected.', 'W3C COGA');
  }

  // ─── 3. Reading Level (Dyslexia-friendly) ───
  const textBlocks = [...mainRoot.querySelectorAll('p, li, blockquote, article h2, article h3')]
    .filter(el => isVisible(el) && !el.closest('nav, header, footer, aside'))
    .map(el => {
      let t = (el.innerText || '').replace(/\s+/g, ' ').trim();
      if (t && !/[.!?]$/.test(t)) t += '.';
      return t;
    })
    .filter(t => t.split(/\s+/).length >= 4);

  const sampleText = textBlocks.join(' ').trim();
  const wordTokens = sampleText ? (sampleText.match(/[A-Za-zÀ-ÿ0-9'-]+/g) || []) : [];
  const sentences = Math.max(1, (sampleText.match(/[.!?]+(?:\s|$)/g) || []).length);

  const countSyllables = (w) => {
    const clean = w.toLowerCase().replace(/[^a-z]/g, '');
    if (!clean) return 0;
    if (clean.length <= 3) return 1;
    const trimmed = clean.replace(/e$/, '');
    return Math.max(1, (trimmed.match(/[aeiouy]+/g) || []).length);
  };

  if (wordTokens.length >= 25) {
    const totalSyllables = wordTokens.reduce((sum, w) => sum + countSyllables(w), 0);
    const avgWords = +(wordTokens.length / sentences).toFixed(1);
    const flesch = +(206.835 - 1.015 * (wordTokens.length / sentences) - 84.6 * (totalSyllables / wordTokens.length)).toFixed(1);
    const isIndo = /^(id|ms)/i.test(htmlLang);
    const passThreshold = isIndo ? 15 : 50;

    if (flesch >= passThreshold) {
      add('Reading Level (Dyslexia-friendly)', 'PASS', `Readability OK: Flesch = ${flesch}`, 'W3C COGA');
    } else if (flesch >= (isIndo ? -25 : 30) || avgWords <= 15 || isIndo) {
      add('Reading Level (Dyslexia-friendly)', 'WARN', `Readability moderately difficult: Flesch = ${flesch} (Contains technical/complex terms)`, 'W3C COGA', 'Consider simplifying complex terms where possible.');
    } else {
      add('Reading Level (Dyslexia-friendly)', 'FAIL', `Readability too difficult: Flesch = ${flesch}`, 'W3C COGA', 'Use simpler vocabulary and shorter sentences.');
    }

    if (avgWords > 25) {
      add('Reading Level (Dyslexia-friendly)', 'FAIL', `Average sentence length: ${avgWords} words (target: 15-20)`, 'W3C COGA', 'Split complex sentences into shorter statements.');
    } else if (avgWords > 20) {
      add('Reading Level (Dyslexia-friendly)', 'WARN', `Average sentence length: ${avgWords} words`, 'W3C COGA', 'Consider shortening sentences.');
    } else {
      add('Reading Level (Dyslexia-friendly)', 'PASS', `Average sentence length: ${avgWords} words (good)`, 'W3C COGA');
    }
  } else {
    add('Reading Level (Dyslexia-friendly)', 'SKIP', 'Insufficient text content to compute reading level.');
  }

  // ─── 4. Motion Safety (Autism/Sensory — Web Animations API + Video) ───
  const unmutedVideos = [...document.querySelectorAll('video[autoplay]')].filter(v => isVisible(v) && !v.muted);
  const mutedVideos = [...document.querySelectorAll('video[autoplay]')].filter(v => isVisible(v) && v.muted);
  const runningAnimations = typeof document.getAnimations === 'function'
    ? document.getAnimations().filter(anim => anim.playState === 'running' && anim.effect?.target && isVisible(anim.effect.target))
    : [];
  const infiniteAnimations = runningAnimations.filter(anim => {
    const timing = anim.effect?.getComputedTiming?.();
    return timing && timing.iterations === Infinity;
  });

  if (unmutedVideos.length > 0) {
    add('Motion Safety (Autism/Sensory)', 'FAIL', `${unmutedVideos.length} auto-playing unmuted <video> element(s)`, 'WCAG 1.4.2', 'Mute auto-playing videos or disable autoplay.');
  } else if (mutedVideos.length > 0) {
    add('Motion Safety (Autism/Sensory)', 'WARN', `${mutedVideos.length} muted auto-playing <video> element(s)`, 'WCAG 2.2.2', 'Ensure visible pause/stop control is available.');
  }

  if (document.querySelector('marquee, blink')) {
    add('Motion Safety (Autism/Sensory)', 'FAIL', 'Obsolete <marquee> or <blink> element detected', 'WCAG 2.2.2', 'Remove <marquee> and <blink> tags.');
  }

  if (infiniteAnimations.length > 0) {
    add('Motion Safety (Autism/Sensory)', 'WARN', `${infiniteAnimations.length} infinite-loop running animation(s) detected via Web Animations API`, 'WCAG 2.2.2', 'Pause looping animations after 5s or honor prefers-reduced-motion.');
  } else if (runningAnimations.length > 0) {
    add('Motion Safety (Autism/Sensory)', 'WARN', `${runningAnimations.length} active animation(s) running on page`, 'WCAG 2.3.3', 'Ensure animations respect @media (prefers-reduced-motion: reduce).');
  } else if (unmutedVideos.length === 0 && mutedVideos.length === 0) {
    add('Motion Safety (Autism/Sensory)', 'PASS', 'No active running animations or autoplay video detected.', 'WCAG 2.3.3');
  }

  // ─── 5. Typography & Text Layout (Computed Style!) ───
  const visibleParagraphs = [...mainRoot.querySelectorAll('p')].filter(isVisible);
  const sampleP = visibleParagraphs[0] || document.querySelector('p') || document.body;
  if (sampleP) {
    const cs = window.getComputedStyle(sampleP);
    const fontSize = parseFloat(cs.fontSize) || 16;
    const lineHeightPx = parseFloat(cs.lineHeight);
    const lhRatio = isNaN(lineHeightPx) ? 1.5 : +(lineHeightPx / fontSize).toFixed(2);
    const fontFamily = cs.fontFamily || '';
    const primaryFont = fontFamily.split(',')[0].replace(/["']/g, '').trim();

    if (lhRatio >= 1.5) {
      add('Typography & Text Layout', 'PASS', `Computed line-height is ${lhRatio} (meets >= 1.5)`, 'WCAG 1.4.12');
    } else if (lhRatio >= 1.35 || wordTokens.length < 150) {
      add('Typography & Text Layout', 'WARN', `Computed line-height is ${lhRatio}; increasing to >= 1.5 improves readability`, 'WCAG 1.4.12', 'Increase line-height to 1.5 for long-form reading.');
    } else {
      add('Typography & Text Layout', 'FAIL', `Computed line-height is ${lhRatio} (too tight for long text)`, 'WCAG 1.4.12', 'Increase line-height to at least 1.5.');
    }

    const strippedFont = fontFamily.replace(/sans-serif/gi, '');
    if (/\b(cursive|fantasy|comic sans|papyrus|brush script)\b/i.test(strippedFont)) {
      add('Typography & Text Layout', 'FAIL', `Decorative/script font detected (${primaryFont})`, 'WCAG 1.4.8', 'Use clean sans-serif fonts for body text.');
    } else if (/\b(serif|times|georgia|garamond|palatino|cambria)\b/i.test(strippedFont)) {
      add('Typography & Text Layout', 'WARN', `Serif font detected (${primaryFont}); sans-serif preferred for dyslexia`, 'WCAG 1.4.8', 'Consider sans-serif fonts for long articles.');
    } else {
      add('Typography & Text Layout', 'PASS', `Font family appears dyslexia-friendly (${primaryFont || 'sans-serif'}).`, 'WCAG 1.4.8');
    }

    const hasJustify = visibleParagraphs.some(el => window.getComputedStyle(el).textAlign === 'justify');
    if (hasJustify) {
      add('Typography & Text Layout', 'FAIL', 'Justified text detected (creates "rivers of white")', 'WCAG 1.4.8', 'Use left-aligned text instead of text-align: justify.');
    } else {
      add('Typography & Text Layout', 'PASS', 'No justified text detected.', 'WCAG 1.4.8');
    }
  }

  // ─── 6. Color & Sensory Balance (Computed RGB!) ───
  const bodyCs = window.getComputedStyle(document.body);
  if (bodyCs.backgroundColor === 'rgb(255, 255, 255)' && bodyCs.color === 'rgb(0, 0, 0)') {
    add('Color & Sensory Balance', 'WARN', 'Pure black text (#000) on pure white (#FFF) background detected', 'WCAG 1.4.6', 'Soften contrast slightly (e.g., #1A1A1A on #FAF9F6) to reduce visual glare.');
  } else {
    add('Color & Sensory Balance', 'PASS', 'No extreme black/white contrast detected.', 'WCAG 1.4.6');
  }

  // ─── 7. Predictability & Navigation ───
  const allVisibleLinks = [...document.querySelectorAll('a[href]')].filter(isVisible);
  const unwarnedBlank = allVisibleLinks.filter(a => {
    if (a.getAttribute('target') !== '_blank') return false;
    const label = `${a.innerText} ${a.getAttribute('aria-label') || ''} ${a.getAttribute('title') || ''}`.toLowerCase();
    return !/(new tab|new window|opens in)/.test(label);
  });
  if (unwarnedBlank.length > 0) {
    add('Predictability & Navigation', 'WARN', `${unwarnedBlank.length} link(s) open in new tab without warning`, 'WCAG 3.2.5', 'Indicate "(opens in new tab)" in visible text or aria-label.');
  } else {
    add('Predictability & Navigation', 'PASS', 'New-tab link behavior is predictable.', 'WCAG 3.2.5');
  }

  const iconOnlyButtons = [...document.querySelectorAll('button')].filter(btn => {
    if (!isVisible(btn)) return false;
    const text = (btn.innerText || '').trim();
    const hasGraphic = !!btn.querySelector('svg, img');
    return hasGraphic && text === '';
  });
  if (iconOnlyButtons.length > 0) {
    add('Predictability & Navigation', 'WARN', `${iconOnlyButtons.length} icon-only button(s) lack visible text label`, 'WCAG 4.1.2', 'Add visible text alongside icons.');
  }

  const iconOnlyLinks = allVisibleLinks.filter(a => {
    const text = (a.innerText || '').trim();
    const aria = (a.getAttribute('aria-label') || '').trim();
    const title = (a.getAttribute('title') || '').trim();
    const imgAlt = (a.querySelector('img[alt]')?.getAttribute('alt') || '').trim();
    const hasGraphic = !!a.querySelector('svg, img');
    if (!hasGraphic || text !== '' || aria.length >= 3 || title.length >= 3 || imgAlt.length >= 3) return false;
    const href = (a.getAttribute('href') || '').trim();
    if (a.closest('header, nav') && (href === '/' || href.startsWith('#'))) return false;
    return true;
  });
  if (iconOnlyLinks.length > 0) {
    add('Predictability & Navigation', 'WARN', `${iconOnlyLinks.length} icon-only link(s) lack visible text or accessible label`, 'WCAG 2.4.4', 'Add visible text labels or descriptive aria-label alongside icons.');
  }

  if (results['Predictability & Navigation'].length === 0) {
    add('Predictability & Navigation', 'PASS', 'Navigation and predictability checks passed.', 'WCAG 3.2.5');
  }

  const flat = Object.values(results).flat();
  const fails = flat.filter(x => x.status === 'FAIL').length;
  const warns = flat.filter(x => x.status === 'WARN').length;
  const passes = flat.filter(x => x.status === 'PASS').length;

  return {
    engine: 'live-dom-computed',
    url: window.location.href,
    title: document.title || window.location.hostname,
    timestamp: new Date().toISOString(),
    prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    summary: {
      fails,
      warns,
      passes,
      status: fails > 0 ? 'FAIL' : (warns > 0 ? 'WARN' : 'CLEAN')
    },
    results
  };
})();
