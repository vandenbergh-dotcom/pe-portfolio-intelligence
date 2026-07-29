/* ==========================================================================
   Portfolio Intelligence . Waimakers
   Vanilla JS: header state, mobile nav, scroll reveal, and the interactive
   product mockup (fictional data only).
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- Header shadow on scroll ------------------------------------------ */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-stuck', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* --- Mobile navigation ------------------------------------------------- */
  var navToggle = document.getElementById('navToggle');
  var siteNav = document.getElementById('siteNav');
  if (navToggle && siteNav) {
    var setNav = function (open) {
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      siteNav.classList.toggle('is-open', open);
    };
    navToggle.addEventListener('click', function () {
      setNav(navToggle.getAttribute('aria-expanded') !== 'true');
    });
    siteNav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { setNav(false); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') { return; }
      var wasInside = siteNav.classList.contains('is-open') && siteNav.contains(document.activeElement);
      setNav(false);
      if (wasInside) { navToggle.focus(); }
    });
  }

  /* --- Scroll reveal ----------------------------------------------------- */
  var revealables = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(revealables, function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    Array.prototype.forEach.call(revealables, function (el) { io.observe(el); });
  }

  /* --- Count up the Waimakers stat band once, when it scrolls into view --- */
  var statBand = document.getElementById('stats');
  if (statBand && !reduceMotion && 'IntersectionObserver' in window) {
    var counters = statBand.querySelectorAll('.n[data-count]');

    var groupInt = function (n) {
      var s = String(n);
      var out = '';
      var c = 0;
      for (var i = s.length - 1; i >= 0; i--) {
        out = s.charAt(i) + out;
        c++;
        if (c % 3 === 0 && i > 0) { out = ',' + out; }
      }
      return out;
    };

    var runCount = function (el) {
      var target = parseFloat(el.getAttribute('data-count'));
      var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
      var suffix = el.getAttribute('data-suffix') || '';
      var group = el.getAttribute('data-group') === '1';
      var final = el.textContent;
      var start = 0;
      var duration = 900;
      var settled = false;

      /* The band must always come to rest on the exact original string, even if
         requestAnimationFrame is throttled or the tab is hidden part way. */
      var settle = function () {
        if (settled) { return; }
        settled = true;
        el.textContent = final;
      };

      var step = function (now) {
        if (settled) { return; }
        if (!start) { start = now; }
        var p = Math.min(1, (now - start) / duration);
        if (p >= 1) { settle(); return; }
        var eased = 1 - Math.pow(1 - p, 3);
        var v = target * eased;
        var shown = decimals > 0 ? v.toFixed(decimals) : String(Math.round(v));
        if (group && decimals === 0) { shown = groupInt(shown); }
        el.textContent = shown + suffix;
        window.requestAnimationFrame(step);
      };

      el.textContent = (decimals > 0 ? (0).toFixed(decimals) : '0') + suffix;
      window.requestAnimationFrame(step);
      window.setTimeout(settle, duration + 200);
    };

    var statIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        statIo.disconnect();
        Array.prototype.forEach.call(counters, runCount);
      });
    }, { threshold: 0.35 });
    statIo.observe(statBand);
  }

  /* --- Ask the data: rotating example question --------------------------- */
  var askText = document.getElementById('askText');
  var askRotateTimer = null;
  var askSwapTimer = null;

  function stopAskRotation() {
    window.clearInterval(askRotateTimer);
    window.clearTimeout(askSwapTimer);
    askRotateTimer = null;
    askSwapTimer = null;
    if (askText) { askText.classList.remove('is-swapping'); }
  }

  if (askText && !reduceMotion) {
    var questions = [
      'Ask across the portfolio: which companies are behind on working capital?',
      'Ask across the portfolio: where did margin fall while revenue grew?',
      'Ask Verdantia Foods: what did management promise about pricing in March?',
      'Ask across the portfolio: which commitments from the last board are still open?'
    ];
    var qi = 0;
    askRotateTimer = window.setInterval(function () {
      askText.classList.add('is-swapping');
      askSwapTimer = window.setTimeout(function () {
        qi = (qi + 1) % questions.length;
        askText.textContent = questions[qi];
        askText.classList.remove('is-swapping');
      }, 350);
    }, 5200);
  }

  /* ======================================================================
     Product mockup. Every company, figure and document below is invented.
     ====================================================================== */

  var COMPANIES = {
    verdantia: {
      name: 'Verdantia Foods', sector: 'Food processing', rag: 'a',
      chart: { base: 7.43, growth: 0.004, budGrowth: 0.006, season: 0.07, phase: 2, noise: 0.05, seed: 8213 },
      metrics: [
        { label: 'Revenue YTD', value: '€48.6m', note: '+6.2% versus last year', cite: true },
        { label: 'EBITDA margin', value: '11.4%', note: '80bps below budget' },
        { label: 'DSO', value: '52 days', note: '7 days above plan' },
        { label: 'FY latest estimate', value: '€101.5m', note: 'Budget €104.0m' }
      ],
      challenger: [
        'Price increases were committed for June and now land in August. What changed, and what does the delay cost in full year margin?',
        'DSO moved from 45 to 52 days in two months. Which customers, and what is the collection plan?',
        'The latest estimate holds full year EBITDA flat while the first half is 0.9m behind. Where does the recovery come from?',
        'Energy is contracted only to March. What is the exposure at current forward prices?',
        'Two production lines ran below 70% in June. Is that demand or downtime?'
      ]
    },
    lumenpath: {
      name: 'Lumenpath Software', sector: 'B2B software', rag: 'g',
      chart: { base: 2.73, growth: 0.017, budGrowth: 0.015, season: 0.03, phase: 0, noise: 0.035, seed: 4471 },
      metrics: [
        { label: 'Revenue YTD', value: '€21.4m', note: '+24.1% versus last year', cite: true },
        { label: 'Gross margin', value: '78.4%', note: '120bps above budget' },
        { label: 'Net revenue retention', value: '108%', note: 'Steady for three quarters' },
        { label: 'FY latest estimate', value: '€44.8m', note: 'Budget €43.2m' }
      ],
      challenger: [
        'Net retention is flat at 108% while new logo growth accelerates. Which cohort is holding expansion back?',
        'Sales headcount grew 30% against a 24% revenue increase. When does the productivity per rep recover?',
        'Two of the top ten contracts renew in Q4. What is the renewal risk and the price uplift assumed?',
        'Hosting cost per customer rose 9% this half. Is that usage growth or an architecture problem?',
        'The plan assumes a price increase in January. What is the churn assumption behind it?'
      ]
    },
    tarnwood: {
      name: 'Tarnwood Logistics', sector: 'Transport and warehousing', rag: 'r',
      chart: { base: 10.09, growth: 0.001, budGrowth: 0.008, season: 0.08, phase: 4, noise: 0.06, seed: 9021 },
      metrics: [
        { label: 'Revenue YTD', value: '€61.2m', note: '+3.1% versus last year', cite: true },
        { label: 'EBITDA margin', value: '6.2%', note: '210bps below budget' },
        { label: 'Net debt / EBITDA', value: '4.1x', note: 'Covenant at 4.5x' },
        { label: 'FY latest estimate', value: '€122.0m', note: 'Budget €131.0m' }
      ],
      challenger: [
        'Fuel surcharge recovery has fallen for three months to 61%. Which contracts have no pass-through clause?',
        'Leverage sits at 4.1x against a 4.5x covenant. What is the headroom at the December test on the current estimate?',
        'The cost programme announced in March shows 0.4m of the promised 1.2m. What is late, and why?',
        'Two depots carry 38% of the fixed cost base at 61% utilisation. What is the consolidation case?',
        'Driver turnover ran at 24% this half. What does that add to cost per kilometre in the second half?'
      ]
    },
    halcyon: {
      name: 'Halcyon Dental Group', sector: 'Healthcare services', rag: 'g',
      chart: { base: 2.37, growth: 0.021, budGrowth: 0.018, season: 0.05, phase: 6, noise: 0.04, seed: 3316 },
      metrics: [
        { label: 'Revenue YTD', value: '€18.9m', note: '+31.4%, includes two clinics', cite: true },
        { label: 'EBITDA margin', value: '19.6%', note: '40bps above budget' },
        { label: 'Chair utilisation', value: '88.4%', note: 'Five of six clinics near capacity' },
        { label: 'FY latest estimate', value: '€39.4m', note: 'Budget €38.1m' }
      ],
      challenger: [
        'Utilisation above 88% caps organic growth. What is the plan for chairs and clinical hours in the next twelve months?',
        'The two acquired clinics are integrated ahead of schedule. What synergy is now in the estimate, and what is still to come?',
        'Associate recruitment is the stated constraint. How many vacancies are open, and how long do they stay open?',
        'Private mix rose 3 points this half. Is that pricing, case mix, or a change in patient base?',
        'The pipeline shows four bolt-ons. What multiple is assumed, and what does the debt package allow?'
      ]
    },
    fenwick: {
      name: 'Fenwick Coatings', sector: 'Industrial coatings', rag: 'a',
      chart: { base: 4.02, growth: 0.005, budGrowth: 0.005, season: 0.09, phase: 1, noise: 0.055, seed: 6688 },
      metrics: [
        { label: 'Revenue YTD', value: '€27.3m', note: '+2.4% versus last year', cite: true },
        { label: 'EBITDA margin', value: '14.1%', note: 'In line with budget' },
        { label: 'DSO', value: '61 days', note: '13 days above plan' },
        { label: 'FY latest estimate', value: '€55.2m', note: 'Budget €55.0m' }
      ],
      challenger: [
        'Two customers at 24% of revenue are now 60 days past terms. What security is in place, and what is the exposure?',
        'The order book is solid and revenue is flat. Where is the conversion delay sitting?',
        'Resin prices fell 7% this half and margin did not move. Who is capturing that, us or the customer?',
        'The new curing line was due in May. What is the revised date and the effect on second half capacity?',
        'One site carries the whole export volume. What happens to the estimate if it stops for a fortnight?'
      ]
    },
    nordlys: {
      name: 'Nordlys Packaging', sector: 'Packaging', rag: 'g',
      chart: { base: 5.11, growth: 0.006, budGrowth: 0.005, season: 0.04, phase: 3, noise: 0.04, seed: 1177 },
      metrics: [
        { label: 'Revenue YTD', value: '€33.8m', note: 'Volume flat, price up 4.1%', cite: true },
        { label: 'EBITDA margin', value: '16.8%', note: '140bps above last year' },
        { label: 'Waste rate', value: '3.2%', note: 'Down from 4.1%' },
        { label: 'FY latest estimate', value: '€68.0m', note: 'Budget €67.4m' }
      ],
      challenger: [
        'Margin is up entirely on price and waste. What happens when the annual customer negotiation lands in November?',
        'Volume has been flat for four quarters. Which end market is shrinking, and is that structural?',
        'The new line reaches design speed in September on the current plan. What is the risk to the fourth quarter?',
        'Recycled content requirements tighten next year. What capital is needed, and is it in the plan?',
        'Energy is a fifth of cost. What is contracted beyond this winter?'
      ]
    },
    brakstad: {
      name: 'Brakstad Marine', sector: 'Marine services', rag: 'g',
      chart: { base: 3.81, growth: 0.009, budGrowth: 0.006, season: 0.11, phase: 5, noise: 0.05, seed: 5540 },
      metrics: [
        { label: 'Revenue YTD', value: '€24.6m', note: '+11.5% versus last year', cite: true },
        { label: 'EBITDA margin', value: '22.3%', note: '180bps above budget' },
        { label: 'Dock utilisation', value: '94%', note: 'Sold out into Q1' },
        { label: 'FY latest estimate', value: '€51.5m', note: 'Budget €49.0m' }
      ],
      challenger: [
        'Docks are sold out into the first quarter. Are day rates being repriced, or are we locking in old rates?',
        'Margin is 180bps ahead. How much of that is mix rather than pricing discipline?',
        'The lifting crane refit is deferred again. What is the downtime risk in the peak season?',
        'Two of the largest customers are in the same segment. What is the plan if their capital cycle turns?',
        'Overtime is 14% of labour cost. Is this a headcount decision that we keep postponing?'
      ]
    },
    sablefield: {
      name: 'Sablefield Energy', sector: 'Energy services', rag: 'a',
      chart: { base: 4.92, growth: 0.007, budGrowth: 0.008, season: 0.1, phase: 7, noise: 0.06, seed: 7734 },
      metrics: [
        { label: 'Revenue YTD', value: '€30.1m', note: '+7.8% versus last year', cite: true },
        { label: 'EBITDA margin', value: '12.9%', note: '60bps below budget' },
        { label: 'Energy cover', value: 'To Mar 2027', note: 'Two of three contracts expire' },
        { label: 'FY latest estimate', value: '€61.0m', note: 'Budget €62.5m' }
      ],
      challenger: [
        'Two of three supply contracts expire before March and hedging has not been discussed since April. What is the plan?',
        'The estimate is 1.5m below budget on flat volume. Which cost line moved, and is it permanent?',
        'Working capital absorbed 2.2m this half. What returns in the second half, and on what evidence?',
        'The service backlog grew 18% while revenue grew 8%. Is that a capacity constraint or a scheduling one?',
        'Two contracts renew at the same time as the debt test. What is the sequencing plan?'
      ]
    }
  };

  var MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  /* Ask the portfolio: four canned questions with cited, fictional answers.
     Row shape: [key, value, kind] where kind is 'doc', 'live' or omitted. */
  var ASKS = [
    {
      chip: 'Which companies are behind on working capital?',
      ask: 'Ask across the portfolio: which companies are behind on working capital?',
      answer: 'Three companies are absorbing more cash than the plan assumed: Tarnwood Logistics, ' +
              'Fenwick Coatings and Sablefield Energy. Fenwick is the sharpest move, with DSO at 61 days ' +
              'against a 48 day plan and two customers at 24% of revenue now past terms. Together the ' +
              'three hold €4.6m more working capital than the June budget carried.',
      rows: [
        ['Live ledger', 'Exact Online receivables, 3 companies, synced this morning 06:40', 'live'],
        ['Document', 'Fenwick Coatings, Monthly Report June 2026, page 4', 'doc'],
        ['Cross-check', 'Trial balances June 2026, accounts 1300 to 1390']
      ]
    },
    {
      chip: "What did management promise about Verdantia's margin?",
      ask: 'Ask Verdantia Foods: what did management promise about margin?',
      answer: 'At the April board, management committed to price increases from June, worth 90bps of ' +
              'margin in the second half. The June pack moves them to August and attaches no revised ' +
              'bridge, which costs about €0.4m of full year EBITDA on the same volume. The commitment ' +
              'is still open in the tracker, two cycles on.',
      rows: [
        ['Document', 'Verdantia Foods, board minutes 14 April 2026, page 3', 'doc'],
        ['Live transcript', 'Meeting transcription feed, management call 9 July 2026, 14:22', 'live'],
        ['Commitment', 'Open since 14 April, promised versus delivered: not delivered']
      ]
    },
    {
      chip: 'Who is exposed to aluminium price moves?',
      ask: 'Ask across the portfolio: who is exposed to aluminium price moves?',
      answer: 'Two companies, through the same supplier. Nordlys Packaging buys rolled aluminium for ' +
              'can stock, about 18% of cost of goods, and Fenwick Coatings takes aluminium pigment from ' +
              'Kestrel Metals BV, which is a creditor in both ledgers. A 10% move in the aluminium price ' +
              'is worth roughly €1.1m across the two, and neither is covered beyond December.',
      rows: [
        ['Live ledgers', 'Exact Online and AFAS purchase ledgers, synced this morning 06:40', 'live'],
        ['Supplier overlap', 'Kestrel Metals BV, top 10 creditor at both companies'],
        ['Document', 'Nordlys Packaging, board pack April 2026, page 6', 'doc']
      ]
    },
    {
      chip: 'Which dips broke their usual seasonal cycle?',
      ask: 'Ask across the portfolio: which dips broke their usual seasonal cycle?',
      answer: 'One of the four June dips broke the pattern. Tarnwood Logistics fell 9% against a cycle ' +
              'that normally gains 2% into June, the first break in eighteen months. Verdantia, Fenwick ' +
              'and Sablefield all dipped inside their normal summer range, so they are noted rather than ' +
              'flagged.',
      rows: [
        ['Pattern model', '18 months of monthly actuals, 8 companies'],
        ['Live ledger', 'Twinfield revenue postings, synced this morning 06:40', 'live'],
        ['Document', 'Tarnwood Logistics, Monthly Report June 2026, page 2', 'doc']
      ]
    }
  ];

  var app = document.getElementById('app');
  if (!app) { return; }

  var chartHost = document.getElementById('chartHost');
  var tiles = document.getElementById('tiles');
  var citePop = document.getElementById('citePop');
  var ddName = document.getElementById('ddName');
  var ddTag = document.getElementById('ddTag');
  var ddRag = document.getElementById('ddRag');
  var ddMetrics = document.getElementById('ddMetrics');
  var challengerList = document.getElementById('challengerList');
  var rangeLabel = document.getElementById('chartRangeLabel');
  var rangeButtons = app.querySelectorAll('.range-toggle button');

  var current = 'verdantia';
  var range = 6;
  var seriesCache = {};

  /* --- Deterministic fictional series ------------------------------------ */
  function rng(seed) {
    var t = seed >>> 0;
    return function () {
      t += 0x6D2B79F5;
      var r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  function buildSeries(id) {
    if (seriesCache[id]) { return seriesCache[id]; }
    var cfg = COMPANIES[id].chart;
    var rand = rng(cfg.seed);
    var out = [];
    for (var i = 0; i < 18; i++) {
      var season = 1 + cfg.season * Math.sin(((i + cfg.phase) / 12) * Math.PI * 2);
      var rev = cfg.base * Math.pow(1 + cfg.growth, i) * season * (1 + cfg.noise * (rand() * 2 - 1));
      var bud = cfg.base * Math.pow(1 + cfg.budGrowth, i) * season;
      out.push({
        i: i,
        month: MONTH_NAMES[i % 12],
        year: 2025 + Math.floor(i / 12),
        rev: Math.round(rev * 100) / 100,
        bud: Math.round(bud * 100) / 100
      });
    }
    seriesCache[id] = out;
    return out;
  }

  function euro(n) { return '€' + n.toFixed(2) + 'm'; }

  /* --- Chart ------------------------------------------------------------- */
  function renderChart() {
    var data = buildSeries(current).slice(18 - range);
    var W = 680, H = 210, padL = 36, padR = 6, padT = 10, padB = 26;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;
    var max = 0;
    data.forEach(function (d) { max = Math.max(max, d.rev, d.bud); });
    max = max * 1.14;
    var slot = plotW / data.length;
    var bw = Math.min(slot * 0.6, 46);
    var y = function (v) { return padT + plotH - (v / max) * plotH; };

    var svg = ['<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" role="group" aria-labelledby="chartCaption">'];

    for (var g = 0; g <= 4; g++) {
      var gv = (max / 4) * g;
      var gy = y(gv);
      svg.push('<line class="gridline" x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + gy.toFixed(1) + '"/>');
      svg.push('<text class="axis" x="' + (padL - 7) + '" y="' + (gy + 3).toFixed(1) + '" text-anchor="end">' + gv.toFixed(0) + '</text>');
    }

    data.forEach(function (d, k) {
      var cx = padL + slot * k + slot / 2;
      var x = cx - bw / 2;
      var top = y(d.rev);
      var miss = d.rev < d.bud;
      var label = d.month + ' ' + String(d.year).slice(2) + ', revenue ' + euro(d.rev) +
                  ', budget ' + euro(d.bud) + '. Activate for the source of this number.';
      svg.push(
        '<rect class="bar" data-i="' + d.i + '" tabindex="0" role="button" aria-label="' + label + '" ' +
        'x="' + x.toFixed(1) + '" y="' + top.toFixed(1) + '" width="' + bw.toFixed(1) + '" ' +
        'height="' + Math.max(1, padT + plotH - top).toFixed(1) + '" rx="2.5" ' +
        'fill="' + (miss ? '#bc3126' : '#2c3d55') + '"/>'
      );
      svg.push('<line class="budget-tick" x1="' + (x - 3).toFixed(1) + '" y1="' + y(d.bud).toFixed(1) +
               '" x2="' + (x + bw + 3).toFixed(1) + '" y2="' + y(d.bud).toFixed(1) + '"/>');
      var showLabel = range === 6 || k % 3 === 0;
      if (showLabel) {
        svg.push('<text class="axis" x="' + cx.toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle">' +
                 d.month + (range === 18 ? " '" + String(d.year).slice(2) : '') + '</text>');
      }
    });

    svg.push('</svg>');
    chartHost.innerHTML = svg.join('');
    if (rangeLabel) {
      rangeLabel.textContent = 'Last ' + range + ' months, €m';
    }
  }

  /* --- Company selection -------------------------------------------------- */
  function renderCompany() {
    var co = COMPANIES[current];
    ddName.textContent = co.name;
    ddTag.textContent = co.sector;
    ddRag.className = 'rag ' + co.rag;

    ddMetrics.innerHTML = co.metrics.map(function (m) {
      var value = m.cite
        ? '<button type="button" class="cited" data-cite="company-revenue" aria-expanded="false" aria-haspopup="dialog">' + m.value + '</button>'
        : m.value;
      return '<div class="dd-metric"><span class="m-label">' + m.label + '</span>' +
             '<span class="m-value">' + value + '</span>' +
             '<span class="m-note">' + m.note + '</span></div>';
    }).join('');

    challengerList.innerHTML = co.challenger.map(function (q) {
      return '<li>' + q + '</li>';
    }).join('');

    renderChart();
  }

  if (tiles) {
    tiles.addEventListener('click', function (e) {
      var tile = e.target.closest('.tile');
      if (!tile) { return; }
      var id = tile.getAttribute('data-co');
      if (!COMPANIES[id] || id === current) { return; }
      closePop();
      current = id;
      Array.prototype.forEach.call(tiles.querySelectorAll('.tile'), function (t) {
        t.setAttribute('aria-pressed', t === tile ? 'true' : 'false');
      });
      renderCompany();
    });
  }

  Array.prototype.forEach.call(rangeButtons, function (btn) {
    btn.addEventListener('click', function () {
      range = parseInt(btn.getAttribute('data-range'), 10);
      Array.prototype.forEach.call(rangeButtons, function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      closePop();
      renderChart();
    });
  });

  /* --- "Where this number comes from" popover ---------------------------- */

  var FULL_MONTHS = {
    Jan: 'January', Feb: 'February', Mar: 'March', Apr: 'April', May: 'May', Jun: 'June',
    Jul: 'July', Aug: 'August', Sep: 'September', Oct: 'October', Nov: 'November', Dec: 'December'
  };
  var activeTrigger = null;
  var closeTimer = null;

  function popMarkup(c) {
    var rows = c.rows.map(function (r) {
      return '<div class="cp-row"><span class="k">' + r[0] + '</span>' +
             '<span class="v' + (r[2] ? ' cp-doc' : '') + '">' + r[1] + '</span></div>';
    }).join('');
    return '<div class="cp-head"><span aria-hidden="true">&#9679;</span> Where this number comes from' +
           '<button type="button" class="cp-close" aria-label="Close">&times;</button></div>' +
           '<div class="cp-value">' + c.value + '</div>' +
           '<div class="cp-desc">' + c.desc + '</div>' +
           '<div class="cp-rows">' + rows + '</div>' +
           '<div class="cp-foot">' + c.foot + '</div>';
  }

  function positionPop(anchor) {
    var appRect = app.getBoundingClientRect();
    var aRect = anchor.getBoundingClientRect();
    var popW = citePop.offsetWidth;
    var popH = citePop.offsetHeight;
    var left = (aRect.left - appRect.left) + (aRect.width / 2) - (popW / 2);
    left = Math.max(10, Math.min(left, appRect.width - popW - 10));
    var top = (aRect.bottom - appRect.top) + 10;
    if (top + popH > app.offsetHeight - 8) {
      var above = (aRect.top - appRect.top) - popH - 10;
      top = above > 8 ? above : Math.max(8, app.offsetHeight - popH - 10);
    }
    citePop.style.left = Math.round(left) + 'px';
    citePop.style.top = Math.round(top) + 'px';
  }

  function closePop() {
    if (citePop.hidden) { return; }
    citePop.classList.remove('is-open');
    if (citePop.contains(document.activeElement) && activeTrigger && activeTrigger.focus) {
      activeTrigger.focus();
    }
    if (activeTrigger && activeTrigger.setAttribute) {
      activeTrigger.setAttribute('aria-expanded', 'false');
    }
    activeTrigger = null;
    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(function () { citePop.hidden = true; }, 200);
  }

  function openPop(anchor, content) {
    window.clearTimeout(closeTimer);
    citePop.innerHTML = popMarkup(content);
    citePop.hidden = false;
    positionPop(anchor);
    if (activeTrigger && activeTrigger !== anchor && activeTrigger.setAttribute) {
      activeTrigger.setAttribute('aria-expanded', 'false');
    }
    activeTrigger = anchor;
    if (anchor.setAttribute) { anchor.setAttribute('aria-expanded', 'true'); }
    window.requestAnimationFrame(function () {
      citePop.classList.add('is-open');
      positionPop(anchor);
      var closeBtn = citePop.querySelector('.cp-close');
      if (closeBtn) { closeBtn.focus(); }
    });
  }

  function portfolioCite() {
    return {
      value: '€522.4m',
      desc: 'Portfolio revenue, last twelve months to June 2026, eight companies at budget FX.',
      rows: [
        ['Built from', '8 company monthly reports', true],
        ['Reconciled', 'Against 8 trial balances'],
        ['FX', 'Budget rate, fixed for the year'],
        ['Refreshed', '9 July 2026, 06:40 CET'],
        ['Exceptions', '1 company reported 2 days late']
      ],
      foot: 'Fictional roll-up, generated for this demo.'
    };
  }

  function companyRevenueCite() {
    var co = COMPANIES[current];
    var metric = co.metrics[0];
    return {
      value: metric.value,
      desc: 'Revenue year to date, ' + co.name + ', six months to June 2026.',
      rows: [
        ['Source', co.name + ', Monthly Report June 2026', true],
        ['Location', 'Page 2, revenue by segment'],
        ['Cross-check', 'Trial balance June 2026, accounts 8000 to 8090'],
        ['Ingested', '6 July 2026, 07:12 CET'],
        ['Edits', 'None']
      ],
      foot: 'Fictional document, generated for this demo.'
    };
  }

  function monthCite(index) {
    var co = COMPANIES[current];
    var d = buildSeries(current)[index];
    var month = FULL_MONTHS[d.month];
    var variance = ((d.rev - d.bud) / d.bud) * 100;
    var nextIdx = (d.i + 1) % 12;
    var nextMonth = FULL_MONTHS[MONTH_NAMES[nextIdx]];
    var nextYear = d.year + (nextIdx === 0 ? 1 : 0);
    return {
      value: euro(d.rev),
      desc: 'Revenue, ' + month + ' ' + d.year + '. Budget ' + euro(d.bud) + ', variance ' +
            (variance >= 0 ? '+' : '') + variance.toFixed(1) + '%.',
      rows: [
        ['Source', co.name + ', Monthly Report ' + month + ' ' + d.year, true],
        ['Location', 'Page 2, revenue by segment'],
        ['Cross-check', 'Trial balance ' + month + ' ' + d.year],
        ['Ingested', '6 ' + nextMonth + ' ' + nextYear + ', 07:12 CET'],
        ['Edits', 'None']
      ],
      foot: 'Fictional document, generated for this demo.'
    };
  }

  function handleCite(el) {
    var kind = el.getAttribute('data-cite');
    if (activeTrigger === el && !citePop.hidden && citePop.classList.contains('is-open')) {
      closePop();
      return;
    }
    openPop(el, kind === 'portfolio-revenue' ? portfolioCite() : companyRevenueCite());
  }

  app.addEventListener('click', function (e) {
    var cite = e.target.closest ? e.target.closest('.cited') : null;
    if (cite) { handleCite(cite); return; }
    if (e.target.closest && e.target.closest('.cp-close')) { closePop(); return; }
    var bar = e.target.classList && e.target.classList.contains('bar') ? e.target : null;
    if (bar) {
      var idx = parseInt(bar.getAttribute('data-i'), 10);
      if (activeTrigger === bar && citePop.classList.contains('is-open')) { closePop(); }
      else { openPop(bar, monthCite(idx)); }
      return;
    }
    if (!e.target.closest || !e.target.closest('.cite-pop')) { closePop(); }
  });

  app.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') { return; }
    var bar = e.target.classList && e.target.classList.contains('bar') ? e.target : null;
    if (!bar) { return; }
    e.preventDefault();
    openPop(bar, monthCite(parseInt(bar.getAttribute('data-i'), 10)));
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !citePop.hidden) {
      var back = activeTrigger;
      closePop();
      if (back && back.focus) { back.focus(); }
    }
  });

  document.addEventListener('click', function (e) {
    if (!citePop.hidden && !app.contains(e.target)) { closePop(); }
  });

  window.addEventListener('resize', function () {
    if (!citePop.hidden && activeTrigger) { positionPop(activeTrigger); }
  }, { passive: true });

  /* --- Ask the portfolio: chip driven chat mock --------------------------- */

  var askChips = document.getElementById('askChips');
  var askAnswer = document.getElementById('askAnswer');

  if (askChips && askAnswer && askText) {
    var typeTimer = null;
    var revealTimer = null;
    var activeChip = null;

    var setChipState = function (chip) {
      Array.prototype.forEach.call(askChips.querySelectorAll('.ask-chip'), function (c) {
        c.setAttribute('aria-pressed', c === chip ? 'true' : 'false');
      });
    };

    var answerMarkup = function (item) {
      var rows = item.rows.map(function (r) {
        var cls = 'v';
        if (r[2] === 'doc') { cls += ' cp-doc'; }
        if (r[2] === 'live') { cls += ' cp-live'; }
        return '<div class="cp-row"><span class="k">' + r[0] + '</span>' +
               '<span class="' + cls + '">' + r[1] + '</span></div>';
      }).join('');
      return '<div class="aa-head"><span aria-hidden="true">&#9679;</span> Answer, with sources' +
             '<button type="button" class="cp-close" aria-label="Dismiss this answer">&times;</button></div>' +
             '<div class="aa-q">' + item.chip + '</div>' +
             '<div class="aa-text">' + item.answer + '</div>' +
             '<div class="cp-rows">' + rows + '</div>' +
             '<div class="cp-foot">Fictional demo answer, generated for this page.</div>';
    };

    var showAnswer = function (item) {
      askAnswer.hidden = false;
      askAnswer.innerHTML = answerMarkup(item);
      if (reduceMotion) {
        askAnswer.classList.add('is-in');
        return;
      }
      askAnswer.classList.remove('is-in');
      window.requestAnimationFrame(function () {
        askAnswer.classList.add('is-in');
      });
    };

    var hideAnswer = function () {
      window.clearTimeout(revealTimer);
      revealTimer = null;
      askAnswer.classList.remove('is-in');
      askAnswer.hidden = true;
      askAnswer.innerHTML = '';
      setChipState(null);
    };

    var typeInto = function (text, done) {
      window.clearInterval(typeTimer);
      typeTimer = null;
      if (reduceMotion) {
        askText.textContent = text;
        done();
        return;
      }
      askText.textContent = '';
      var i = 0;
      typeTimer = window.setInterval(function () {
        i++;
        askText.textContent = text.slice(0, i);
        if (i >= text.length) {
          window.clearInterval(typeTimer);
          typeTimer = null;
          done();
        }
      }, 18);
    };

    var runAsk = function (chip) {
      var idx = parseInt(chip.getAttribute('data-ask'), 10);
      var item = ASKS[idx];
      if (!item) { return; }

      stopAskRotation();
      window.clearTimeout(revealTimer);
      activeChip = chip;
      setChipState(chip);

      typeInto(item.ask, function () {
        if (reduceMotion) {
          showAnswer(item);
          return;
        }
        revealTimer = window.setTimeout(function () {
          showAnswer(item);
        }, 400);
      });
    };

    askChips.addEventListener('click', function (e) {
      var chip = e.target.closest ? e.target.closest('.ask-chip') : null;
      if (!chip) { return; }
      runAsk(chip);
    });

    askAnswer.addEventListener('click', function (e) {
      if (!e.target.closest || !e.target.closest('.cp-close')) { return; }
      hideAnswer();
      if (activeChip && activeChip.focus) { activeChip.focus(); }
    });

    var askBlock = document.getElementById('askBlock');
    if (askBlock) {
      askBlock.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape' || askAnswer.hidden) { return; }
        var wasInside = askAnswer.contains(document.activeElement);
        hideAnswer();
        if (wasInside && activeChip && activeChip.focus) { activeChip.focus(); }
      });
    }
  }

  /* --- Init --------------------------------------------------------------- */
  renderCompany();
})();
