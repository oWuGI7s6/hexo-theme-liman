(function () {
  'use strict';

  var progress = document.querySelector('.reading-progress');
  var menuButton = document.querySelector('.menu-toggle');
  var navigation = document.querySelector('.primary-nav');
  var search = document.querySelector('#post-search');
  var searchStatus = document.querySelector('.search-status');
  var searchResults = document.querySelector('#search-results');
  var runtime = document.querySelector('.site-runtime');
  var poem = document.querySelector('#home-poem');

  function updateProgress() {
    if (!progress) return;
    var scrollable = document.documentElement.scrollHeight - window.innerHeight;
    var amount = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progress.style.width = Math.min(100, Math.max(0, amount)) + '%';
  }

  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  if (poem) {
    var poemText = poem.querySelector('.home-poem-text');
    fetch(poem.getAttribute('data-url'), { cache: 'no-store' })
      .then(function (response) {
        if (!response.ok) throw new Error('Poem request failed: ' + response.status);
        return response.text();
      })
      .then(function (responseText) {
        var quote = responseText.replace(/^\uFEFF/, '').trim();
        if (!quote) throw new Error('Poem response was empty');
        poem.setAttribute('aria-label', quote);

        var characters = Array.from(quote);
        var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reducedMotion) {
          poemText.textContent = quote;
          return;
        }

        poem.classList.add('is-typing');
        var index = 0;
        function typeNext() {
          if (index >= characters.length) {
            poem.classList.remove('is-typing');
            return;
          }
          var character = characters[index++];
          poemText.textContent += character;
          window.setTimeout(typeNext, /[，。！？；：,.!?;:]/.test(character) ? 260 : 65);
        }
        typeNext();
      })
      .catch(function (error) {
        console.error('Failed to load homepage poem:', error);
      });
  }

  if (runtime) {
    var startTime = Date.parse(runtime.getAttribute('data-start'));
    var now = Date.now();
    if (!Number.isFinite(startTime)) {
      runtime.textContent = runtime.getAttribute('data-invalid-label') || '运行时间配置无效';
      console.error('Invalid footer_runtime.start value:', runtime.getAttribute('data-start'));
    } else if (startTime > now) {
      runtime.textContent = runtime.getAttribute('data-future-label') || '建站时间尚未到达';
      console.error('footer_runtime.start is in the future:', runtime.getAttribute('data-start'));
    } else {
      function updateRuntime() {
        var elapsed = Math.floor((Date.now() - startTime) / 1000);
        var days = Math.floor(elapsed / 86400);
        var hours = Math.floor((elapsed % 86400) / 3600);
        var minutes = Math.floor((elapsed % 3600) / 60);
        var seconds = elapsed % 60;
        runtime.textContent = runtime.getAttribute('data-label') + ' '
          + days + runtime.getAttribute('data-day-label') + ' '
          + hours + runtime.getAttribute('data-hour-label') + ' '
          + minutes + runtime.getAttribute('data-minute-label') + ' '
          + seconds + runtime.getAttribute('data-second-label');
      }

      updateRuntime();
      window.setInterval(updateRuntime, 1000);
    }
  }

  if (menuButton && navigation) {
    menuButton.addEventListener('click', function () {
      var expanded = menuButton.getAttribute('aria-expanded') === 'true';
      menuButton.setAttribute('aria-expanded', String(!expanded));
      navigation.classList.toggle('is-open', !expanded);
    });
  }

  document.addEventListener('click', function (event) {
    if (!(event.target instanceof Element)) return;
    var link = event.target.closest('a');
    if (!link || link.target || link.origin !== window.location.origin || link.hash) return;
    document.body.classList.add('is-navigating');
  });

  if (search) {
    var searchIndex;
    var searchTimer;
    var searchSequence = 0;
    var resultLimit = Number(search.getAttribute('data-results-limit')) || 8;

    function loadIndex() {
      if (!searchIndex) {
        searchIndex = fetch(search.getAttribute('data-index-url'), { credentials: 'same-origin' })
          .then(function (response) {
            if (!response.ok) throw new Error('Search index request failed: ' + response.status);
            return response.json();
          })
          .then(function (entries) {
            if (!Array.isArray(entries)) throw new Error('Search index must be an array');
            return entries;
          })
          .catch(function (error) {
            searchIndex = null;
            throw error;
          });
      }
      return searchIndex;
    }

    function renderResults(matches) {
      if (!searchResults) return;
      searchResults.replaceChildren();
      searchResults.hidden = false;
      if (!matches.length) return;

      var list = document.createElement('ul');
      list.className = 'search-result-list';
      matches.forEach(function (entry) {
        var item = document.createElement('li');
        var link = document.createElement('a');
        var title = document.createElement('strong');
        var summary = document.createElement('span');
        link.href = entry.url;
        title.textContent = entry.title;
        summary.textContent = entry.summary;
        link.appendChild(title);
        link.appendChild(summary);
        item.appendChild(link);
        list.appendChild(item);
      });
      searchResults.appendChild(list);
    }

    search.addEventListener('input', function () {
      window.clearTimeout(searchTimer);
      var currentSequence = ++searchSequence;
      var query = search.value.trim().toLocaleLowerCase();
      if (!query) {
        if (searchStatus) searchStatus.textContent = '';
        if (searchResults) {
          searchResults.replaceChildren();
          searchResults.hidden = true;
        }
        return;
      }

      if (searchStatus) searchStatus.textContent = search.getAttribute('data-loading-text');
      searchTimer = window.setTimeout(function () {
        loadIndex().then(function (entries) {
          if (currentSequence !== searchSequence) return;
          var terms = query.split(/\s+/).filter(Boolean);
          var allMatches = entries.map(function (entry) {
            var searchable = [entry.title, entry.content, (entry.categories || []).join(' '), (entry.tags || []).join(' ')]
              .join(' ')
              .toLocaleLowerCase();
            return {
              entry: entry,
              matches: terms.every(function (term) { return searchable.indexOf(term) !== -1; }),
              summary: entry.content.replace(/\s+/g, ' ').trim().slice(0, 150)
            };
          }).filter(function (result) {
            return result.matches;
          });
          var matches = allMatches.slice(0, resultLimit);

          renderResults(matches.map(function (result) {
            return {
              title: result.entry.title,
              url: result.entry.url,
              summary: result.summary
            };
          }));
          if (searchStatus) {
            searchStatus.textContent = matches.length
              ? search.getAttribute('data-found-text').replace('{count}', String(allMatches.length))
              : search.getAttribute('data-empty-text');
          }
        }).catch(function () {
          if (currentSequence !== searchSequence) return;
          if (searchStatus) searchStatus.textContent = search.getAttribute('data-error-text');
          if (searchResults) {
            searchResults.replaceChildren();
            searchResults.hidden = true;
          }
        });
      }, 160);
    });
  }

  function getCodeLanguage(pre, block) {
    var code = pre.querySelector('code');
    var language = pre.getAttribute('data-language')
      || (code && code.getAttribute('data-language'))
      || (pre.closest('[data-rel]') && pre.closest('[data-rel]').getAttribute('data-rel'));
    var elements = [pre, code, block];

    if (!language) {
      elements.some(function (element) {
        if (!element) return false;
        var languageClass = Array.prototype.find.call(element.classList, function (className) {
          return className.indexOf('language-') === 0;
        });
        if (!languageClass) return false;
        language = languageClass.slice('language-'.length);
        return true;
      });
    }

    if (!language && block.classList.contains('highlight')) {
      for (var index = block.classList.length - 1; index >= 0; index--) {
        var className = block.classList.item(index);
        if (className !== 'highlight' && className !== 'iseeu' && className !== 'hljs') {
          language = className;
          break;
        }
      }
    }

    if (!language) return '';
    var names = {
      'c++': 'C++',
      cpp: 'C++',
      cxx: 'C++',
      js: 'JavaScript',
      javascript: 'JavaScript',
      ts: 'TypeScript',
      typescript: 'TypeScript',
      py: 'Python',
      python: 'Python',
      sh: 'Shell',
      shell: 'Shell',
      bash: 'Bash',
      html: 'HTML',
      css: 'CSS',
      json: 'JSON',
      md: 'Markdown',
      markdown: 'Markdown',
      yaml: 'YAML',
      yml: 'YAML',
      plaintext: 'Text',
      text: 'Text',
      txt: 'Text'
    };
    var normalized = language.trim().toLowerCase();
    return names[normalized] || language.charAt(0).toUpperCase() + language.slice(1);
  }

  document.querySelectorAll('.article-body pre').forEach(function (pre) {
    var block = pre.closest('.highlight');
    if (!block) {
      block = document.createElement('div');
      block.className = 'code-block';
      pre.parentNode.insertBefore(block, pre);
      block.appendChild(pre);
    }
    var language = getCodeLanguage(pre, block);
    if (language && !block.querySelector('.code-language')) {
      var label = document.createElement('span');
      label.className = 'code-language';
      label.textContent = language;
      block.appendChild(label);
    }
    if (block.querySelector('.copy-code')) return;
    var button = document.createElement('button');
    button.className = 'copy-code';
    button.type = 'button';
    var labels = {
      copy: document.documentElement.getAttribute('data-copy-label') || '复制',
      copied: document.documentElement.getAttribute('data-copied-label') || '已复制',
      failed: document.documentElement.getAttribute('data-copy-failed') || '复制失败',
      unavailable: document.documentElement.getAttribute('data-copy-unavailable') || '无法复制'
    };
    var icons = {
      copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="13" rx="2"></rect><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3"></path></svg>',
      success: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"></path></svg>',
      error: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8v5m0 4h.01"></path><circle cx="12" cy="12" r="10"></circle></svg>'
    };
    function showCopyFeedback(icon, label, state) {
      button.innerHTML = icons[icon];
      button.setAttribute('aria-label', label);
      button.title = label;
      button.classList.toggle('is-success', state === 'success');
      button.classList.toggle('is-error', state === 'error');
    }
    showCopyFeedback('copy', labels.copy, '');
    button.addEventListener('click', function () {
      if (!navigator.clipboard || !navigator.clipboard.writeText) {
        showCopyFeedback('error', labels.unavailable, 'error');
        return;
      }
      navigator.clipboard.writeText(pre.innerText).then(function () {
        showCopyFeedback('success', labels.copied, 'success');
        window.setTimeout(function () { showCopyFeedback('copy', labels.copy, ''); }, 1600);
      }).catch(function () {
        showCopyFeedback('error', labels.failed, 'error');
      });
    });
    block.appendChild(button);
  });

  var comments = document.querySelector('#twikoo');
  if (comments) {
    var status = comments.querySelector('.comments-status');
    var envId = comments.getAttribute('data-env-id');
    var cdn = comments.getAttribute('data-cdn');
    if (!envId || !cdn) {
      if (status) status.textContent = document.documentElement.getAttribute('data-comments-missing') || '请在主题配置中填写 Twikoo envId 和 CDN 地址。';
      return;
    }
    var script = document.createElement('script');
    script.src = cdn;
    script.async = true;
    script.onload = function () {
      if (!window.twikoo) {
        if (status) status.textContent = document.documentElement.getAttribute('data-comments-unavailable') || 'Twikoo 脚本已加载，但初始化接口不可用。';
        return;
      }
      var initialization = window.twikoo.init({
        envId: envId,
        region: comments.getAttribute('data-region') || undefined,
        path: comments.getAttribute('data-path'),
        lang: comments.getAttribute('data-lang')
      });
      if (initialization && typeof initialization.catch === 'function') {
        initialization.catch(function () {
          if (status) status.textContent = document.documentElement.getAttribute('data-comments-failed') || '评论区加载失败，请检查 Twikoo CDN 配置或网络。';
        });
      }
    };
    script.onerror = function () {
      if (status) status.textContent = document.documentElement.getAttribute('data-comments-failed') || '评论区加载失败，请检查 Twikoo CDN 配置或网络。';
    };
    document.head.appendChild(script);
  }
}());
