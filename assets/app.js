/* Google tag (gtag.js) — GA4 property for getgummygains.com */
(function () {
  // Load gtag.js after the page is idle so it does not hold up the main
  // thread on phones. Events queue in dataLayer until it arrives; a first
  // tap or key press loads it at once so early outbound clicks still send.
  var loaded = false;
  function loadTag() {
    if (loaded) return;
    loaded = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=G-C0MW3RSC76';
    document.head.appendChild(s);
  }
  function whenIdle() {
    if (window.requestIdleCallback) window.requestIdleCallback(loadTag, { timeout: 3000 });
    else setTimeout(loadTag, 1500);
  }
  if (document.readyState === 'complete') whenIdle();
  else window.addEventListener('load', whenIdle);
  ['pointerdown', 'keydown'].forEach(function (t) {
    window.addEventListener(t, loadTag, { once: true, passive: true });
  });
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', 'G-C0MW3RSC76');
})();

/* GummyGains — mobile nav, sticky CTA, dose/cost calculator */
(function () {
  'use strict';

  /* ---- mobile nav ---- */
  var burger = document.querySelector('.burger');
  var mnav = document.querySelector('.mnav');
  if (burger && mnav) {
    burger.addEventListener('click', function () {
      var open = mnav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* ---- sticky CTA: appears after the hero leaves the viewport ---- */
  var sticky = document.querySelector('.sticky');
  if (sticky) {
    document.body.classList.add('has-sticky');
    var anchor = document.querySelector('[data-sticky-trigger]') || document.querySelector('.hero');
    var show = function (v) { sticky.classList.toggle('show', v); };
    if (anchor && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { show(!e[0].isIntersecting); },
        { rootMargin: '-40px 0px 0px 0px' }).observe(anchor);
    } else {
      window.addEventListener('scroll', function () { show(window.scrollY > 420); }, { passive: true });
    }
  }

  /* ---- cost-per-dose calculator ---- */
  var calc = document.getElementById('calc');
  if (calc) {
    var $ = function (id) { return document.getElementById(id); };
    var fields = ['c-price', 'c-count', 'c-per', 'c-target'];
    var shareKeys = ['price', 'count', 'grams', 'serving'];
    var shareBox = $('c-share');
    var shareLink = $('c-share-link');
    function readSharedValues() {
      var incoming = new URLSearchParams(location.hash.slice(1));
      var shared = shareKeys.map(function (key) { return Number(incoming.get(key)); });
      if (window.gummyLabelCost.apply(null, shared)) {
        fields.forEach(function (id, index) { $(id).value = shared[index]; });
      }
    }
    var fmt = function (n) {
      return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    var run = function () {
      var result = window.gummyLabelCost(
        Number($('c-price').value), Number($('c-count').value),
        Number($('c-per').value), Number($('c-target').value));
      var out = $('c-out'), grams = $('c-gummies'), servings = $('c-days');
      var normalized = $('c-normalized'), verdict = $('c-verdict');
      if (shareBox && shareLink) {
        shareBox.hidden = !result;
        shareLink.value = '';
        if (result) {
          var url = new URL(location.pathname, location.origin);
          var params = new URLSearchParams();
          fields.forEach(function (id, index) { params.set(shareKeys[index], $(id).value); });
          url.hash = params.toString();
          shareLink.value = url.href;
        }
      }
      if (!result) {
        out.textContent = grams.textContent = servings.textContent = normalized.textContent = '—';
        verdict.textContent = 'Enter positive values. Unit counts must be whole numbers, with at least one complete labeled serving in the container.';
        verdict.setAttribute('data-level', 'warn'); return;
      }
      out.textContent = fmt(result.servingCost);
      grams.textContent = Number(result.servingGrams.toFixed(3)) + ' g';
      servings.textContent = result.completeServings;
      normalized.textContent = fmt(result.normalizedCost);
      verdict.textContent = 'Based on the label, not a laboratory measurement. The 5 g equivalent is for comparing prices and does not tell you how much to take.' +
        (result.leftoverUnits ? ' After complete servings, ' + result.leftoverUnits + ' unit(s) remain.' : '');
      verdict.setAttribute('data-level', 'pass');
    };

    fields.forEach(function (id) {
      var el = $(id);
      if (el) { el.addEventListener('input', run); }
    });

    document.querySelectorAll('[data-preset]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.getAttribute('data-preset').split(',');
        $('c-price').value = p[0]; $('c-count').value = p[1]; $('c-per').value = p[2]; $('c-target').value = p[3];
        run();
      });
    });

    if (shareBox && shareLink) {
      readSharedValues();
      window.addEventListener('hashchange', function () {
        readSharedValues();
        run();
      });
    }
    run();
  }

  /* ---- current year ---- */
  document.querySelectorAll('[data-year]').forEach(function (e) {
    e.textContent = new Date().getFullYear();
  });

  /* ---- 60-second routine quiz: routes to a tailored recommendation ---- */
  var quiz = document.getElementById('quiz');
  if (quiz) {
    var quizAnswers = {};
    var quizResult = document.getElementById('quiz-result');

    quiz.querySelectorAll('.quiz-opt').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var q = btn.getAttribute('data-q');
        quiz.querySelectorAll('.quiz-opt[data-q="' + q + '"]').forEach(function (b) {
          b.classList.remove('sel');
        });
        btn.classList.add('sel');
        quiz.querySelectorAll('.quiz-opt[data-q="' + q + '"]').forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
        quizAnswers[q] = btn.getAttribute('data-v');
        if (Object.keys(quizAnswers).length >= 4) { renderQuizResult(); }
      });
    });

    function renderQuizResult() {
      var onTheGo = quizAnswers['1'] === 'onthego';
      var skipsOften = quizAnswers['2'] === 'often';
      var wantsSugarFree = quizAnswers['3'] === 'yes';
      var hasElectrolyte = quizAnswers['4'] === 'yes';
      var title, body, code, secHref, secText;

      if (wantsSugarFree) {
        title = 'Start with your no-added-sugar preference';
        body = 'Check added sugar on the exact label first. Plain powder is an option; if you prefer gummies, compare their ingredients before choosing a brand. Travel and missed doses do not override your sugar preference.';
        code = 'quiz-sugarfree'; secHref = '/sugar-free-creatine-gummies'; secText = 'Compare options for avoiding sugar';
      } else if (onTheGo) {
        title = 'Compare formats that are easy to carry';
        body = hasElectrolyte ? 'You already use an electrolyte product. Compare a separate creatine format before adding another combination product.' : 'Compare gummies and single-serve powder for portability. Being on the go does not by itself mean you need added electrolytes.';
        code = 'quiz-travel'; secHref = '/creatine-gummies-vs-stick-packs#travel'; secText = 'Compare travel-friendly formats';
      } else if (skipsOften) {
        title = 'Build a routine you can maintain';
        body = 'A reminder and a convenient format may help. Compare the cost and ingredients of gummies with a powder routine before choosing.';
        code = 'quiz-adherence'; secHref = '/best-time-to-take-creatine-gummies#routine-example'; secText = 'Build a practical daily routine';
      } else {
        title = 'Compare plain powder before paying for gummies';
        body = 'You take creatine at home and rarely miss it. Compare the price per gram and labeled serving of powder with gummies; convenience may not justify a higher price for your routine.';
        code = 'quiz-verified-pick'; secHref = '/creatine-gummies-vs-powder'; secText = 'Compare powder and gummies';
      }

      quizResult.innerHTML =
        '<h3>' + title + '</h3><p>' + body + '</p>' +
        '<a class="btn btn-full" data-link-id="' + code + '" data-cta-position="quiz_result" href="' + secHref + '">' + secText + ' &rarr;</a>' +
        '<p class="btn-note" style="color:#98A2B8">Format guidance, not a medical assessment. Read the exact product label before buying.</p>';
      quizResult.classList.add('show');
      quizResult.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (typeof gtag === 'function') {
        gtag('event', 'quiz_complete', { quiz_result: code, page_path: location.pathname });
      }
    }
  }

  /* ---- behavior analytics: source attribution, money-page views, scroll depth + affiliate outbound clicks ---- */
  if (typeof gtag === 'function') {
    var params = new URLSearchParams(location.search);
    var referrerHost = '';
    try { referrerHost = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
    var internalReferrer = /(^|\.)getgummygains\.com$/.test(referrerHost);
    var incomingSource = (params.get('utm_source') || '').toLowerCase();
    var sourceAliases = {ig: 'instagram', yt: 'youtube', tt: 'tiktok'};
    incomingSource = sourceAliases[incomingSource] || incomingSource;
    var aiSources = {
      chatgpt: 'chatgpt', 'chatgpt.com': 'chatgpt', 'chat.openai.com': 'chatgpt',
      perplexity: 'perplexity', 'perplexity.ai': 'perplexity',
      claude: 'claude', 'claude.ai': 'claude',
      copilot: 'copilot', 'copilot.microsoft.com': 'copilot', 'copilot.com': 'copilot',
      gemini: 'gemini', 'gemini.google.com': 'gemini',
      deepseek: 'deepseek', 'chat.deepseek.com': 'deepseek',
      grok: 'grok', 'grok.com': 'grok'
    };
    var aiHostRules = [
      ['chatgpt', /(^|\.)(chatgpt\.com|chat\.openai\.com)$/],
      ['perplexity', /(^|\.)perplexity\.ai$/],
      ['claude', /(^|\.)claude\.ai$/],
      ['copilot', /(^|\.)(copilot\.microsoft\.com|copilot\.com)$/],
      ['gemini', /(^|\.)gemini\.google\.com$/],
      ['deepseek', /(^|\.)chat\.deepseek\.com$/],
      ['grok', /(^|\.)grok\.com$/]
    ];
    var aiPlatform = Object.prototype.hasOwnProperty.call(aiSources, incomingSource) ? aiSources[incomingSource] : '';
    if (!aiPlatform) {
      aiHostRules.some(function (rule) {
        if (!rule[1].test(referrerHost)) { return false; }
        aiPlatform = rule[0]; return true;
      });
    }
    // A referral measures a visit, not an AI mention or a crawler request.
    // Google/Bing search referrals cannot identify an AI answer reliably.
    var isChatGPT = aiPlatform === 'chatgpt';
    var trafficSource = isChatGPT ? 'chatgpt' : (incomingSource || (!internalReferrer && referrerHost) || 'direct');
    var sourceContext = {
      traffic_source: trafficSource,
      ai_platform: aiPlatform || 'none',
      is_ai_referral: aiPlatform ? 'yes' : 'no',
      is_chatgpt_referral: isChatGPT ? 'yes' : 'no',
      utm_source: params.get('utm_source') || '',
      utm_medium: params.get('utm_medium') || '',
      utm_campaign: params.get('utm_campaign') || '',
      utm_content: params.get('utm_content') || '',
      landing_page: location.pathname
    };
    // Keep the original context across internal navigation, with a 30-minute inactivity limit.
    // Storage may be blocked; click tracking must still work in that case.
    try {
      var saved = JSON.parse(sessionStorage.getItem('gg_attribution_v2') || 'null');
      var now = Date.now();
      if (!incomingSource && (internalReferrer || !referrerHost) && saved &&
          saved.context && now - saved.updatedAt < 30 * 60 * 1000) {
        sourceContext = saved.context;
      }
      sessionStorage.setItem('gg_attribution_v2', JSON.stringify({ context: sourceContext, updatedAt: now }));
    } catch (e) {}

    var moneyPages = ['/best-creatine-gummies-2026', '/create-creatine-gummies-review', '/creatine-gummies-lab-tested', '/creatine-gummies-vs-powder', '/creatine-dose-calculator', '/nsf-certified-creatine-gummies', '/cheapest-way-to-buy-create-creatine', '/maya'];
    if (moneyPages.indexOf(location.pathname.replace(/\/$/, '')) !== -1) {
      gtag('event', 'view_money_page', Object.assign({
        page_path: location.pathname,
        page_title: document.title
      }, sourceContext));
    }
    if (aiPlatform) {
      gtag('event', 'ai_referral_landing', Object.assign({}, sourceContext, {
        page_path: location.pathname,
        page_title: document.title,
        ai_platform: aiPlatform
      }));
    }
    if (isChatGPT) {
      gtag('event', 'chatgpt_referral_landing', Object.assign({
        page_path: location.pathname,
        page_title: document.title
      }, sourceContext));
    }

    if ('IntersectionObserver' in window) {
      var decisionObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) { return; }
          gtag('event', 'decision_module_view', Object.assign({ page_path: location.pathname,
            decision_module: entry.target.getAttribute('data-ccwc-module') }, sourceContext));
          decisionObserver.unobserve(entry.target);
        });
      }, { threshold: 0.25 });
      document.querySelectorAll('[data-ccwc-module]').forEach(function (module) { decisionObserver.observe(module); });
    }
    var seenDepth = {};
    var markDepth = function (pct) {
      if (seenDepth[pct]) { return; }
      seenDepth[pct] = true;
      gtag('event', 'scroll_depth', { percent_scrolled: pct, page_path: location.pathname });
    };
    var depthThresholds = [25, 50, 75, 90];
    var onScrollDepth = function () {
      var doc = document.documentElement;
      var scrolled = window.scrollY || doc.scrollTop || 0;
      var height = (doc.scrollHeight - doc.clientHeight) || 1;
      var pct = Math.round((scrolled / height) * 100);
      depthThresholds.forEach(function (t) { if (pct >= t) { markDepth(t); } });
    };
    window.addEventListener('scroll', onScrollDepth, { passive: true });
    onScrollDepth();

    // Delegation also covers links created after the quiz is completed.
    document.addEventListener('click', function (event) {
      var target = event.target;
      var a = target && target.closest ? target.closest('a[href]') : null;
      if (!a) { return; }
      var destination;
      try { destination = new URL(a.href, location.href); } catch (e) { return; }
      var buyerIntent = a.getAttribute('data-buyer-intent');
      if (buyerIntent) {
        gtag('event', 'buyer_intent_click', Object.assign({ buyer_intent: buyerIntent,
          page_path: location.pathname, destination_path: destination.pathname,
          cta_position: a.getAttribute('data-cta-position') || 'decision_route' }, sourceContext));
      }
      var hubTopic = a.getAttribute('data-hub-topic');
      if (hubTopic && destination.origin === location.origin) {
        gtag('event', 'social_hub_click', Object.assign({ hub_topic: hubTopic,
          page_path: location.pathname, destination_path: destination.pathname }, sourceContext));
      }
      var createAffiliate = /^(www\.)?trycreate\.co$/.test(destination.hostname) && destination.pathname === '/15-9KD';
      var bulkAffiliate = /(^|\.)bulksupplements\.com$/.test(destination.hostname) &&
        /(^|\s)sponsored(\s|$)/.test(a.getAttribute('rel') || '');
      if (!createAffiliate && !bulkAffiliate) { return; }
      var position = 'inline';
      if (a.closest('.sticky')) { position = 'sticky'; }
      else if (a.closest('.pick')) { position = 'product_card'; }
      else if (a.closest('.quiz-result')) { position = 'quiz_result'; }
      else if (a.closest('.value-eq') || (a.previousElementSibling && a.previousElementSibling.classList && a.previousElementSibling.classList.contains('value-eq'))) { position = 'value_equation'; }
      position = a.getAttribute('data-cta-position') || position;
      gtag('event', 'affiliate_outbound_click', Object.assign({
        page_path: location.pathname,
        link_id: a.getAttribute('data-link-id') || location.pathname + ':' + position,
        link_url: destination.origin + destination.pathname,
        q: destination.searchParams.get('q') || '',
        cta_position: position,
        placement: a.getAttribute('data-placement') || '',
        link_text: (a.textContent || '').trim().slice(0, 60),
        transport_type: 'beacon'
      }, sourceContext));
    });
  }
})();

/* Copy-to-clipboard for promo codes (button.copy-code[data-copy]) */
(function () {
  'use strict';
  window.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('.copy-code');
    if (!btn || !btn.getAttribute || btn.getAttribute('data-copy') == null) return;
    var code = btn.getAttribute('data-copy');
    function done() {
      var old = btn.textContent;
      btn.textContent = 'Copied';
      setTimeout(function () { btn.textContent = old; }, 1600);
      if (window.gtag) window.gtag('event', 'copy_promo_code', { code: code, page_path: location.pathname });
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(done, function () {});
    } else {
      var t = document.createElement('textarea');
      t.value = code; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); done(); } catch (err) {}
      document.body.removeChild(t);
    }
  });
})();
// Brand clips: load and play only while on screen (keeps first paint light).
(function () {
  var vids = document.querySelectorAll('video[data-autoplay]');
  if (!vids.length || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    vids.forEach(function (v) { v.setAttribute('controls', ''); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () { v.setAttribute('controls', ''); }); }
      else v.pause();
    });
  }, { threshold: 0.25 });
  vids.forEach(function (v) { io.observe(v); });
})();
