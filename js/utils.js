(function () {
  'use strict';

  window.GCT = window.GCT || {};

  let toastTimer = null;

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatInlineCode(str) {
    return escapeHtml(str).replace(/`([^`]+)`/g, '<code>$1</code>');
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('show');
    }, 2100);
  }

  function fallbackCopy(text, onDone) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      if (typeof document.execCommand === 'function') {
        document.execCommand('copy');
      }
      document.body.removeChild(ta);
    } catch (err) {
      // Non-fatal fallback
    }
    onDone();
  }

  function copyText(text, btn) {
    const markCopied = function () {
      if (btn) {
        const orig = btn.getAttribute('data-orig-label') || btn.textContent || 'Copy';
        btn.setAttribute('data-orig-label', orig);
        btn.classList.add('copied');
        btn.textContent = 'Copied!';
        setTimeout(function () {
          btn.classList.remove('copied');
          btn.textContent = orig;
        }, 1400);
      }
      showToast('Copied to clipboard');
    };

    if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
      window.navigator.clipboard.writeText(text).then(markCopied).catch(function () {
        fallbackCopy(text, markCopied);
      });
    } else {
      fallbackCopy(text, markCopied);
    }
  }

  function renderCodeBlock(code, copyLabel) {
    const safeCode = escapeHtml(code);
    const label = escapeHtml(copyLabel || 'Copy');
    return (
      '<div class="cmd-code-wrap">' +
        '<pre><code>' + safeCode + '</code></pre>' +
        '<button class="btn btn-sm copy-btn" data-copy-text="' + safeCode + '" type="button">' + label + '</button>' +
      '</div>'
    );
  }

  window.GCT.utils = {
    escapeHtml: escapeHtml,
    formatInlineCode: formatInlineCode,
    showToast: showToast,
    copyText: copyText,
    renderCodeBlock: renderCodeBlock
  };
})();
