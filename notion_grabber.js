(async function() {
  var pageRoot = document.querySelector('.notion-page-content');
  if (!pageRoot) {
    alert('Open a Notion page first.');
    return;
  }

  var BT = String.fromCharCode(96);
  var FENCE = BT + BT + BT;

  var LANG_MAP = {
    'c++': 'cpp',
    'c#': 'csharp',
    'f#': 'fsharp',
    'objective-c': 'objectivec',
    'visual basic': 'vb',
    'shell': 'bash',
    'zsh': 'bash',
    'sh': 'bash',
    'powershell': 'powershell',
    'javascript': 'javascript',
    'js': 'javascript',
    'typescript': 'typescript',
    'ts': 'typescript',
    'python': 'python',
    'py': 'python',
    'html': 'html',
    'xml': 'xml',
    'css': 'css',
    'scss': 'scss',
    'sql': 'sql',
    'mysql': 'sql',
    'postgresql': 'sql',
    'json': 'json',
    'yaml': 'yaml',
    'yml': 'yaml',
    'markdown': 'markdown',
    'java': 'java',
    'kotlin': 'kotlin',
    'swift': 'swift',
    'go': 'go',
    'golang': 'go',
    'rust': 'rust',
    'ruby': 'ruby',
    'php': 'php',
    'r': 'r',
    'matlab': 'matlab',
    'dart': 'dart',
    'lua': 'lua',
    'perl': 'perl',
    'scala': 'scala',
    'haskell': 'haskell',
    'dockerfile': 'dockerfile',
    'docker': 'dockerfile',
    'graphql': 'graphql',
    'latex': 'latex'
  };

  function normalizeLang(raw) {
    if (!raw) return '';
    var clean = raw.toLowerCase().trim().replace(/^language-/, '');
    if (!clean || clean === 'plain text' || clean === 'plaintext' || clean === 'text' || clean === 'none' || clean === 'copy' || clean === 'copia' || clean === 'copied' || clean === 'wrap' || clean === 'caption') {
      return '';
    }
    if (LANG_MAP[clean]) return LANG_MAP[clean];
    if (/^[a-z0-9_+-]{1,20}$/.test(clean)) return clean.replace(/\s+/g, '');
    return '';
  }

  function guessLangFromCode(code) {
    var t = code.trim();
    if (!t) return '';

    if (/^\s*<!DOCTYPE\s+html/i.test(t) || (/<\/[a-z][\w-]*>/i.test(t) && /<[a-z][\w-]*[\s>]/i.test(t))) {
      return 'html';
    }
    if (/\b(SELECT\s+[\s\S]+?\s+FROM|INSERT\s+INTO|UPDATE\s+\w+\s+SET|DELETE\s+FROM|CREATE\s+TABLE|ALTER\s+TABLE)\b/i.test(t)) {
      return 'sql';
    }
    if (/^\s*#include\s*[<"]/m.test(t) || /\b(std::|cout\s*<<|cin\s*>>|printf\s*\(|scanf\s*\()\b/.test(t)) {
      return /\b(std::|cout|cin|namespace|template\s*<)\b/.test(t) ? 'cpp' : 'c';
    }
    if (/\b(public\s+class\s+|public\s+static\s+void\s+main|System\.out\.print)\b/.test(t)) {
      return 'java';
    }
    if (/\b(using\s+System|Console\.WriteLine|namespace\s+[\w.]+)\b/.test(t)) {
      return 'csharp';
    }
    if (/<\?php/.test(t) || (/\$\w+\s*=/.test(t) && /(->|\becho\b)/.test(t))) {
      return 'php';
    }
    if (/\b(fn\s+\w+\s*\(|let\s+mut\s+|println!\s*\(|impl\s+\w+)\b/.test(t)) {
      return 'rust';
    }
    if (/\b(package\s+main|func\s+\w+\s*\(|fmt\.Print)/.test(t)) {
      return 'go';
    }
    if (/\b(interface\s+\w+|type\s+\w+\s*=|:\s*(string|number|boolean|any|void)\b)/.test(t) && /\b(const|let|function|=>)\b/.test(t)) {
      return 'typescript';
    }
    if (/\b(const\s+\w+\s*=|let\s+\w+\s*=|var\s+\w+\s*=|function\s+\w*\s*\(|=>|console\.log\s*\(|document\.querySelector)\b/.test(t)) {
      return 'javascript';
    }
    if (/\b(def\s+\w+\s*\(|elif\s+|from\s+[\w.]+\s+import\b|import\s+\w+|print\s*\(|if\s+__name__\s*==|len\s*\(|range\s*\(|dict\s*\(|list\s*\(|tuple\s*\(|self\.)/.test(t) ||
        (/\b(True|False|None)\b/.test(t) && /=/.test(t)) ||
        (/^\s*#[^!].+$/m.test(t) && /=/.test(t))) {
      return 'python';
    }
    if (/[.#]?[\w-]+\s*\{[^}]*\b(color|background|margin|padding|display|font-size|border|flex|grid)\s*:/i.test(t)) {
      return 'css';
    }
    if (/^\s*[\{\[][\s\S]*[\}\]]\s*$/.test(t)) {
      try {
        JSON.parse(t);
        return 'json';
      } catch (e) {}
    }
    if (/^\s*(#!\/bin\/(ba)?sh|sudo\s+|apt(-get)?\s+|pip3?\s+install|npm\s+(install|run|i)\b|yarn\s+|git\s+(clone|commit|push|pull|status)\b|chmod\s+|export\s+\w+=)/m.test(t)) {
      return 'bash';
    }
    return '';
  }

  function detectCodeLang(el, codeNode, codeText) {
    try {
      el.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    } catch (e) {}

    var langClassEl = el.querySelector('[class*="language-"]');
    if (langClassEl) {
      var m = (langClassEl.className || '').match(/language-([a-z0-9_+-]+)/i);
      if (m) {
        var fromClass = normalizeLang(m[1]);
        if (fromClass) return fromClass;
      }
    }

    var candidates = el.querySelectorAll('[role="button"], div, span');
    for (var i = 0; i < candidates.length; i++) {
      var node = candidates[i];
      if (codeNode && (node === codeNode || node.contains(codeNode) || codeNode.contains(node))) continue;
      if (node.children.length > 1) continue;
      var txt = (node.innerText || '').trim().split('\n')[0].trim();
      if (txt && txt.length <= 22) {
        var normalized = normalizeLang(txt);
        if (normalized) return normalized;
      }
    }

    return guessLangFromCode(codeText);
  }

  function wrapMd(str, m) {
    var match = str.match(/^(\s*)([\s\S]*?)(\s*)$/);
    if (!match || !match[2]) return str;
    return match[1] + m + match[2] + m + match[3];
  }

  function inlineToMd(node) {
    if (!node) return '';
    if (node.nodeType === 3) {
      return node.nodeValue.replace(/\u200B/g, '');
    }
    if (node.nodeType !== 1) return '';
    var tag = node.tagName;
    if (tag === 'BR') return '\n';
    if (node.getAttribute('role') === 'button' || node.classList.contains('notion-presence-container')) return '';
    if (node.classList.contains('katex')) {
      var ann = node.querySelector('annotation');
      return ann ? '$' + ann.textContent.trim() + '$' : node.innerText.trim();
    }
    var inner = '';
    for (var i = 0; i < node.childNodes.length; i++) {
      inner += inlineToMd(node.childNodes[i]);
    }
    if (!inner) return '';
    if (tag === 'A') {
      var href = node.getAttribute('href');
      if (href) {
        if (href.indexOf('/') === 0) href = location.origin + href;
        return '[' + inner.trim() + '](' + href + ')';
      }
    }
    var st = node.getAttribute('style') || '';
    var isCode = tag === 'CODE' || /monospace|SFMono|Consolas|Menlo/i.test(st);
    if (isCode) {
      return wrapMd(inner.replace(new RegExp(BT, 'g'), ''), BT);
    }
    var isBold = tag === 'B' || tag === 'STRONG' || /font-weight:\s*(600|700|800|bold)/i.test(st);
    var isItalic = tag === 'I' || tag === 'EM' || /font-style:\s*italic/i.test(st);
    var isStrike = tag === 'S' || tag === 'DEL' || /line-through/i.test(st);
    var out = inner;
    if (isStrike) out = wrapMd(out, '~~');
    if (isItalic) out = wrapMd(out, '*');
    if (isBold) out = wrapMd(out, '**');
    return out;
  }

  function getDepth(el, root) {
    var d = 0;
    var p = el.parentElement;
    while (p && p !== root) {
      if (p.hasAttribute('data-block-id')) {
        var c = p.className || '';
        if (c.indexOf('column_list') === -1 && c.indexOf('column-block') === -1 && c.indexOf('page-block') === -1) {
          d++;
        }
      }
      p = p.parentElement;
    }
    return d;
  }

  function parseBlock(el) {
    var cls = el.className || '';
    if (cls.indexOf('column_list') !== -1 || cls.indexOf('column-block') !== -1) return null;
    if (el.closest('table, .notion-table-block') && cls.indexOf('notion-table-block') === -1) return null;

    if (cls.indexOf('notion-divider-block') !== -1) return '---';

    if (cls.indexOf('notion-code-block') !== -1) {
      var codeNode = el.querySelector('[contenteditable="true"], [data-content-editable-leaf="true"], code');
      var codeText = codeNode ? codeNode.innerText.replace(/\u200B/g, '').replace(/\n+$/, '') : '';
      if (!codeText) return null;
      var lang = detectCodeLang(el, codeNode, codeText);
      return FENCE + lang + '\n' + codeText + '\n' + FENCE;
    }

    if (cls.indexOf('notion-table-block') !== -1 || el.querySelector('table')) {
      var table = el.querySelector('table');
      if (!table) return null;
      var trs = Array.from(table.querySelectorAll('tr'));
      if (!trs.length) return null;
      var mdRows = trs.map(function(tr) {
        var cells = Array.from(tr.querySelectorAll('th, td')).map(function(c) {
          return inlineToMd(c).replace(/\n+/g, ' ').trim().replace(/\|/g, '\\|');
        });
        return '| ' + cells.join(' | ') + ' |';
      });
      var colCount = trs[0].querySelectorAll('th, td').length;
      if (colCount > 0) {
        mdRows.splice(1, 0, '| ' + Array(colCount).fill('---').join(' | ') + ' |');
      }
      return mdRows.join('\n');
    }

    if (cls.indexOf('notion-equation-block') !== -1) {
      var ann = el.querySelector('annotation');
      return ann ? ('$$\n' + ann.textContent.trim() + '\n$$') : null;
    }

    if (cls.indexOf('notion-image-block') !== -1) {
      var img = el.querySelector('img[src^="http"]');
      return img ? ('![image](' + img.src + ')') : null;
    }

    var clone = el.cloneNode(true);
    clone.querySelectorAll('[data-block-id]').forEach(function(ch) { ch.remove(); });
    var text = inlineToMd(clone).replace(/\n{3,}/g, '\n\n').trim();
    if (!text) return null;

    var depth = getDepth(el, pageRoot);
    var indent = '  '.repeat(Math.min(depth, 6));

    if (cls.indexOf('notion-header-block') !== -1) return '# ' + text;
    if (cls.indexOf('notion-sub_header-block') !== -1) return '## ' + text;
    if (cls.indexOf('notion-sub_sub_header-block') !== -1) return '### ' + text;
    if (cls.indexOf('notion-bulleted_list-block') !== -1) return indent + '- ' + text;
    if (cls.indexOf('notion-numbered_list-block') !== -1) return indent + '1. ' + text;
    if (cls.indexOf('notion-to_do-block') !== -1) {
      var cb = el.querySelector('input[type="checkbox"]');
      var checked = (cb && cb.checked) || !!el.querySelector('[aria-checked="true"]');
      return indent + (checked ? '- [x] ' : '- [ ] ') + text;
    }
    if (cls.indexOf('notion-toggle-block') !== -1) return indent + '- **' + text + '**';
    if (cls.indexOf('notion-quote-block') !== -1) return indent + '> ' + text.replace(/\n/g, '\n' + indent + '> ');
    if (cls.indexOf('notion-callout-block') !== -1) return indent + '> ' + text.replace(/\n/g, '\n' + indent + '> ');

    return indent + text;
  }

  var hud = document.createElement('div');
  hud.style.cssText = 'position:fixed;top:16px;right:16px;z-index:999999;background:#1e1e1e;color:#fff;padding:10px 16px;border-radius:8px;font-family:sans-serif;font-size:13px;box-shadow:0 4px 12px rgba(0,0,0,0.4);border:1px solid #444;';
  hud.textContent = 'Extraction in progress...';
  document.body.appendChild(hud);

  var scroller = pageRoot.closest('.notion-scroller') || document.querySelector('.notion-frame .notion-scroller') || window;
  if (scroller === window) window.scrollTo(0, 0);
  else scroller.scrollTop = 0;
  await new Promise(function(r) { setTimeout(r, 500); });

  var blocks = new Map();
  var lastScroll = -1;
  var stuckCount = 0;

  while (stuckCount < 3) {
    var closedToggles = pageRoot.querySelectorAll('[role="button"][aria-expanded="false"]');
    if (closedToggles.length > 0) {
      closedToggles.forEach(function(btn) { btn.click(); });
      await new Promise(function(r) { setTimeout(r, 300); });
    }

    pageRoot.querySelectorAll('[data-block-id]').forEach(function(b) {
      var id = b.getAttribute('data-block-id');
      if (!blocks.has(id)) {
        var md = parseBlock(b);
        if (md) blocks.set(id, md);
      }
    });

    hud.textContent = 'Markdown extraction... (' + blocks.size + ' blocks)';

    var current = scroller === window ? window.scrollY : scroller.scrollTop;
    if (Math.abs(current - lastScroll) < 2) {
      stuckCount++;
    } else {
      stuckCount = 0;
    }
    lastScroll = current;

    if (scroller === window) window.scrollBy(0, 350);
    else scroller.scrollTop += 350;
    await new Promise(function(r) { setTimeout(r, 300); });
  }

  hud.remove();

  var titleEl = document.querySelector('.notion-page-block h1, .notion-frame [data-block-id] [placeholder="Untitled"]');
  var rawTitle = (titleEl ? titleEl.innerText : document.title.replace(/\s*\|\s*Notion.*$/i, '')).replace(/\u200B/g, '').trim() || 'Notion_Page';
  var fileName = rawTitle.replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, '_') + '.md';

  var output = '# ' + rawTitle + '\n\n' + Array.from(blocks.values()).join('\n\n');
  var blob = new Blob([output], { type: 'text/markdown;charset=utf-8' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(function() { URL.revokeObjectURL(url); }, 1000);
})();