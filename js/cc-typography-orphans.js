/* Christian Culture — Global Typography Guard (No Hanging Single Letters / Sierotki)
 * Standard L0 (2026-12-04): Single-letter words (a, i, o, u, w, z / A, I, O, U, W, Z)
 * MUST NEVER remain at the end of a line — always bound to the next word with NBSP (\u00A0).
 */
(function () {
  'use strict';

  var SKIP_TAGS = {
    SCRIPT: 1,
    STYLE: 1,
    TEXTAREA: 1,
    INPUT: 1,
    SELECT: 1,
    OPTION: 1,
    CODE: 1,
    PRE: 1,
    KBD: 1,
    SAMP: 1,
    SVG: 1,
    NOSCRIPT: 1,
    TEMPLATE: 1
  };

  var PL_ORPHAN_RE = /(^|[\s(\[„«"'\u201E\u201C\u00AB\u00A0])([aAiIoOuUwWzZ])[ \t]+(?=\S)/g;
  var EN_ORPHAN_RE = /(^|[\s(\["'\u201C\u00A0])([aAI])[ \t]+(?=\S)/g;

  function fixOrphansText(text, lang) {
    if (typeof text !== 'string' || text.length < 3) return text;
    var isEn = typeof lang === 'string' && /^en\b/i.test(lang.trim());
    var re = isEn ? EN_ORPHAN_RE : PL_ORPHAN_RE;
    var out = text.replace(re, '$1$2\u00A0');
    // Second pass catches consecutive single-letter words like "i w" or "a u"
    out = out.replace(re, '$1$2\u00A0');
    return out;
  }

  function isSkippedNode(node) {
    var el = node && node.nodeType === 1 ? node : (node && node.parentElement);
    while (el) {
      if (SKIP_TAGS[el.tagName]) return true;
      if (el.isContentEditable || (el.getAttribute && el.getAttribute('data-no-orphan-fix') === 'true')) return true;
      el = el.parentElement;
    }
    return false;
  }

  function processTextNode(node, lang) {
    if (!node || node.nodeType !== 3) return;
    var val = node.nodeValue;
    if (!val || val.length < 3 || val.indexOf(' ') === -1) return;
    if (isSkippedNode(node)) return;
    var next = fixOrphansText(val, lang);
    if (next !== val) {
      node.nodeValue = next;
    }
  }

  function applyToTree(root) {
    if (typeof document === 'undefined') return;
    var target = root || document.body;
    if (!target || isSkippedNode(target)) return;
    var lang = (document.documentElement && document.documentElement.lang) || 'pl';
    if (target.nodeType === 3) {
      processTextNode(target, lang);
      return;
    }
    if (typeof document.createTreeWalker !== 'function') return;
    var walker = document.createTreeWalker(target, 4 /* NodeFilter.SHOW_TEXT */, null);
    var cur;
    while ((cur = walker.nextNode())) {
      processTextNode(cur, lang);
    }
  }

  if (typeof window !== 'undefined') {
    window.ccFixTypographyOrphans = fixOrphansText;
    window.ccApplyTypographyOrphans = applyToTree;

    var queued = new Set();
    var rafScheduled = false;
    var flushQueue = function () {
      rafScheduled = false;
      var items = Array.from(queued);
      queued.clear();
      for (var i = 0; i < items.length; i++) {
        applyToTree(items[i]);
      }
    };

    var schedule = function (node) {
      if (!node) return;
      queued.add(node);
      if (!rafScheduled) {
        rafScheduled = true;
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(flushQueue);
        else setTimeout(flushQueue, 16);
      }
    };

    var boot = function () {
      applyToTree(document.body);
      if (typeof MutationObserver === 'function' && document.body) {
        var obs = new MutationObserver(function (mutations) {
          for (var i = 0; i < mutations.length; i++) {
            var m = mutations[i];
            if (m.type === 'characterData') {
              schedule(m.target);
            } else if (m.addedNodes && m.addedNodes.length) {
              for (var j = 0; j < m.addedNodes.length; j++) {
                schedule(m.addedNodes[j]);
              }
            }
          }
        });
        obs.observe(document.body, { childList: true, subtree: true, characterData: true });
      }
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', boot, { once: true });
    } else {
      boot();
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { fixOrphansText: fixOrphansText };
  }
})();
