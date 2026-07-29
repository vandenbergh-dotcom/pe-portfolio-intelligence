/* ==========================================================================
   Portfolio Intelligence . Waimakers
   Vanilla JS: header state, mobile nav, scroll reveal, and the interactive
   product mockup (fictional data only).
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- Escape routing -----------------------------------------------------
     One press closes one layer, the topmost one that is actually open. Every
     dismissable layer registers here with a priority instead of listening for
     Escape itself, which is what used to make a single press close two of them
     at once. Handlers return true when they were open and have handled it. */
  var escapeLayers = [];

  function registerEscapeLayer(priority, handler) {
    escapeLayers.push({ priority: priority, handle: handler });
    escapeLayers.sort(function (a, b) { return b.priority - a.priority; });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') { return; }
    for (var i = 0; i < escapeLayers.length; i++) {
      if (escapeLayers[i].handle() === true) { return; }
    }
  });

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
    /* Lowest layer: only reached once nothing above it was open. */
    registerEscapeLayer(10, function () {
      if (!siteNav.classList.contains('is-open')) { return false; }
      var wasInside = siteNav.contains(document.activeElement);
      setNav(false);
      if (wasInside) { navToggle.focus(); }
      return true;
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

  /* Ask the knowledge base: four canned questions with cited, fictional answers.
     Row shape: [key, value, kind, doc] where kind is 'doc', 'live' or omitted,
     and doc is a key into KB_DOCS that makes the row open the source itself. */
  var ASKS = [
    {
      chip: 'Which companies are behind on working capital?',
      ask: 'Ask across the portfolio: which companies are behind on working capital?',
      answer: 'Three companies are absorbing more cash than the plan assumed: Tarnwood Logistics, ' +
              'Fenwick Coatings and Sablefield Energy. Fenwick is the sharpest move, with DSO at 61 days ' +
              'against a 48 day plan and two customers at 24% of revenue now past terms. Together the ' +
              'three hold €4.6m more working capital than the June budget carried.',
      rows: [
        ['Live ledger', 'Exact Online receivables, 3 companies, synced 5 minutes ago', 'live'],
        ['Document', 'Fenwick Coatings, Monthly Report June 2026, page 4', 'doc', 'fenwick-june'],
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
        ['Document', 'Verdantia Foods, Monthly Report June 2026, page 4', 'doc', 'verdantia-june'],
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
        ['Live ledgers', 'Exact Online and AFAS purchase ledgers, synced 5 minutes ago', 'live'],
        ['Supplier overlap', 'Kestrel Metals BV, top 10 creditor at both companies'],
        ['Document', 'Nordlys Packaging, board pack April 2026, page 6', 'doc', 'nordlys-april']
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
        ['Live ledger', 'Twinfield revenue postings, synced 5 minutes ago', 'live'],
        ['Document', 'Tarnwood Logistics, Monthly Report June 2026, page 4', 'doc', 'tarnwood-june']
      ]
    }
  ];

  /* ----------------------------------------------------------------------
     Knowledge base: the documents and the live system view behind the
     citations. Three templates, every word of them invented.
     ---------------------------------------------------------------------- */
  var KB_DOCS = {
    'verdantia-june': {
      doc: 'Verdantia Foods, Monthly Report June 2026',
      page: 'page 4',
      html:
        '<div class="kb-sheet">' +
        '<div class="kb-doc-meta"><span>Verdantia Foods B.V.</span><span>Monthly Report, June 2026</span><span>Page 4 of 31</span></div>' +
        '<h4 class="kb-h">4. Trading summary</h4>' +
        '<p>Revenue for June closed at &euro;7.62m against a budget of &euro;7.94m, 4.0% behind. The shortfall ' +
        'sits in the retail channel, where volumes held but average selling price came in 3.8% below plan. ' +
        'Foodservice was in line and the export book was marginally ahead.</p>' +
        '<p><mark class="kb-hit">The price increases committed to the board in April, worth roughly 90 basis ' +
        'points of margin in the second half, were not implemented in June. After customer consultation they ' +
        'are now scheduled to land in August. No revised margin bridge is attached to this report.</mark></p>' +
        '<p>Working capital absorbed a further &euro;0.6m in the month. Debtor days rose to 52 from 45 at the ' +
        'end of April, with two national accounts extending their payment runs.</p>' +
        '<table class="kb-figs">' +
        '<caption>Trading summary, EUR m</caption>' +
        '<thead><tr><th scope="col">EUR m</th><th scope="col">June</th><th scope="col">Budget</th><th scope="col">Variance</th></tr></thead>' +
        '<tbody>' +
        '<tr><td>Revenue</td><td>7.62</td><td>7.94</td><td>(0.32)</td></tr>' +
        '<tr><td>Gross profit</td><td>2.29</td><td>2.46</td><td>(0.17)</td></tr>' +
        '<tr><td>EBITDA</td><td>0.87</td><td>0.95</td><td>(0.08)</td></tr>' +
        '<tr><td>Net debt</td><td>18.40</td><td>17.90</td><td>(0.50)</td></tr>' +
        '</tbody></table>' +
        '<p class="kb-note">Prepared by the finance team, 4 July 2026. Figures unaudited.</p>' +
        '</div>'
    },
    'fenwick-june': {
      doc: 'Fenwick Coatings, Monthly Report June 2026',
      page: 'page 4',
      html:
        '<div class="kb-sheet">' +
        '<div class="kb-doc-meta"><span>Fenwick Coatings B.V.</span><span>Monthly Report, June 2026</span><span>Page 4 of 27</span></div>' +
        '<h4 class="kb-h">4. Trading summary and working capital</h4>' +
        '<p>Revenue for June closed at &euro;4.41m against a budget of &euro;4.38m. Volume was ahead in ' +
        'industrial and behind in marine, and the aluminium pigment pass-through agreed in March landed in ' +
        'full for the first time.</p>' +
        '<p><mark class="kb-hit">Debtor days ended the month at 61 against a plan of 48. Two national ' +
        'accounts, together 24% of revenue, are now beyond agreed terms, one of them for a second ' +
        'consecutive month. No provision has been raised and no payment plan is in place.</mark></p>' +
        '<p>Aluminium pigment is bought from Kestrel Metals BV on a rolling quarterly price. Cover runs to ' +
        'December and nothing has been placed beyond it.</p>' +
        '<table class="kb-figs">' +
        '<caption>Trading summary, EUR m</caption>' +
        '<thead><tr><th scope="col">EUR m</th><th scope="col">June</th><th scope="col">Budget</th><th scope="col">Variance</th></tr></thead>' +
        '<tbody>' +
        '<tr><td>Revenue</td><td>4.41</td><td>4.38</td><td>0.03</td></tr>' +
        '<tr><td>Gross profit</td><td>1.38</td><td>1.41</td><td>(0.03)</td></tr>' +
        '<tr><td>EBITDA</td><td>0.52</td><td>0.56</td><td>(0.04)</td></tr>' +
        '<tr><td>Debtor days</td><td>61</td><td>48</td><td>(13)</td></tr>' +
        '</tbody></table>' +
        '<p class="kb-note">Prepared by the finance team, 3 July 2026. Figures unaudited.</p>' +
        '</div>'
    },
    'tarnwood-june': {
      doc: 'Tarnwood Logistics, Monthly Report June 2026',
      page: 'page 4',
      html:
        '<div class="kb-sheet">' +
        '<div class="kb-doc-meta"><span>Tarnwood Logistics B.V.</span><span>Monthly Report, June 2026</span><span>Page 4 of 22</span></div>' +
        '<h4 class="kb-h">4. Trading summary</h4>' +
        '<p>Revenue for June closed at &euro;9.86m against a budget of &euro;10.84m, 9.0% behind. Warehousing ' +
        'held its plan. The shortfall is entirely in the transport book, where two contract customers moved ' +
        'volume to their own fleets during the month.</p>' +
        '<p><mark class="kb-hit">June normally gains around 2% on May as the summer schedule starts. This ' +
        'year it fell 9%, the first time the June step has been negative in the eighteen months held on ' +
        'file. Management reads it as contract loss rather than seasonality.</mark></p>' +
        '<p>Fuel surcharge recovery fell to 61% of the cost increase, a third consecutive monthly decline, ' +
        'and margin is now below the covenant headroom assumed in the April plan.</p>' +
        '<table class="kb-figs">' +
        '<caption>Trading summary, EUR m</caption>' +
        '<thead><tr><th scope="col">EUR m</th><th scope="col">June</th><th scope="col">Budget</th><th scope="col">Variance</th></tr></thead>' +
        '<tbody>' +
        '<tr><td>Revenue</td><td>9.86</td><td>10.84</td><td>(0.98)</td></tr>' +
        '<tr><td>Gross profit</td><td>1.97</td><td>2.38</td><td>(0.41)</td></tr>' +
        '<tr><td>EBITDA</td><td>0.61</td><td>0.89</td><td>(0.28)</td></tr>' +
        '<tr><td>Surcharge recovery</td><td>61%</td><td>85%</td><td>(24pts)</td></tr>' +
        '</tbody></table>' +
        '<p class="kb-note">Prepared by the finance team, 4 July 2026. Figures unaudited.</p>' +
        '</div>'
    },
    'portfolio-roll': {
      doc: 'Portfolio revenue roll-up, eight companies',
      page: 'LTM to June 2026',
      html:
        '<div class="kb-sheet">' +
        '<div class="kb-doc-meta"><span>Alderhorn Capital Partners, Fund III</span><span>Revenue roll-up, LTM to June 2026</span><span>Budget FX</span></div>' +
        '<h4 class="kb-h">Portfolio revenue, last twelve months</h4>' +
        '<p>Built from eight company monthly reports and reconciled against eight trial balances at ' +
        'budget FX. Each company line traces back to its own monthly report.</p>' +
        '<table class="kb-figs">' +
        '<caption>Revenue LTM to June 2026, EUR m</caption>' +
        '<thead><tr><th scope="col">Company</th><th scope="col">Revenue LTM</th><th scope="col">Reconciled</th></tr></thead>' +
        '<tbody>' +
        '<tr><td>Tarnwood Logistics</td><td>124.7</td><td>Yes</td></tr>' +
        '<tr><td>Verdantia Foods</td><td>91.3</td><td>Yes</td></tr>' +
        '<tr><td>Nordlys Packaging</td><td>63.8</td><td>Yes</td></tr>' +
        '<tr><td>Sablefield Energy</td><td>61.4</td><td>Yes</td></tr>' +
        '<tr><td>Fenwick Coatings</td><td>52.9</td><td>Yes</td></tr>' +
        '<tr><td>Brakstad Marine</td><td>48.2</td><td>Yes</td></tr>' +
        '<tr class="kb-hit-row"><td>Halcyon Dental Group</td><td>44.6</td><td>Yes, reported 2 days late</td></tr>' +
        '<tr><td>Lumenpath Software</td><td>35.5</td><td>Yes</td></tr>' +
        '</tbody></table>' +
        '<p><mark class="kb-hit">Total &euro;522.4m at budget FX. One company reported two days after the ' +
        'cut-off; its figures are included and flagged rather than estimated.</mark></p>' +
        '<p class="kb-note">Rebuilt on every sync. Live ledgers synced 5 minutes ago. Fictional roll-up, ' +
        'generated for this demo.</p>' +
        '</div>'
    },
    'nordlys-april': {
      doc: 'Nordlys Packaging, board pack April 2026',
      page: 'page 6',
      html:
        '<div class="kb-sheet">' +
        '<div class="kb-doc-meta"><span>Nordlys Packaging AS</span><span>Board pack, April 2026</span><span>Page 6 of 24</span></div>' +
        '<h4 class="kb-h">6. Volume outlook and the beverage line</h4>' +
        '<p>The new 33cl line reached 71% of design speed in April and is expected to hold design speed from ' +
        'September. Waste fell to 3.2% from 4.1%, which carries most of the 140 basis point margin improvement ' +
        'reported in section 3.</p>' +
        '<p><mark class="kb-hit">The full year plan assumes beverage volumes flat against 2025 and list prices ' +
        'held through the November customer negotiation. Management does not currently see a competitor able ' +
        'to serve the 33cl format at comparable weight before 2027.</mark></p>' +
        '<p>Energy remains around a fifth of the cost base and is contracted to the end of this winter. Recycled ' +
        'content requirements tighten from January, and the capital needed is under review.</p>' +
        '<table class="kb-figs">' +
        '<caption>Beverage segment, volume and price</caption>' +
        '<thead><tr><th scope="col">Metric</th><th scope="col">April</th><th scope="col">Plan</th><th scope="col">Prior year</th></tr></thead>' +
        '<tbody>' +
        '<tr><td>Volume, m units</td><td>41.2</td><td>41.0</td><td>41.4</td></tr>' +
        '<tr><td>Price index</td><td>104.1</td><td>104.0</td><td>100.0</td></tr>' +
        '<tr><td>Waste rate</td><td>3.2%</td><td>3.6%</td><td>4.1%</td></tr>' +
        '<tr><td>Line speed, % design</td><td>71%</td><td>68%</td><td>n/a</td></tr>' +
        '</tbody></table>' +
        '<p class="kb-note">Circulated to the board on 21 April 2026. Volume assumption unchanged since January.</p>' +
        '</div>'
    },
    'exact-ledger': {
      doc: 'Exact Online, general ledger extract',
      page: 'live view',
      html:
        '<div class="kb-sys">' +
        '<div class="kb-sys-bar">' +
        '<span class="kb-sys-app">Exact Online</span>' +
        '<span class="kb-sys-path">Verdantia Foods B.V. &middot; 8000 Revenue, retail &middot; June 2026</span>' +
        '<span class="kb-sys-live"><i aria-hidden="true"></i> Live, read only</span>' +
        '</div>' +
        '<div class="kb-scroll">' +
        '<table class="kb-ledger">' +
        '<caption>General ledger lines, account 8000</caption>' +
        '<thead><tr><th scope="col">Date</th><th scope="col">Entry</th><th scope="col">Description</th><th scope="col">EUR</th></tr></thead>' +
        '<tbody>' +
        '<tr><td>2026-06-08</td><td>VK-26-1141</td><td>Retail invoicing, week 23</td><td>1,842,110</td></tr>' +
        '<tr><td>2026-06-15</td><td>VK-26-1168</td><td>Retail invoicing, week 24</td><td>1,776,940</td></tr>' +
        '<tr class="kb-hit-row"><td>2026-06-22</td><td>VK-26-1193</td><td>Retail invoicing, week 25, price list unchanged</td><td>1,701,455</td></tr>' +
        '<tr><td>2026-06-29</td><td>VK-26-1216</td><td>Retail invoicing, week 26</td><td>1,908,320</td></tr>' +
        '<tr><td>2026-06-30</td><td>MB-26-0304</td><td>Rebate accrual, national accounts</td><td>(511,700)</td></tr>' +
        '<tr><td>2026-06-30</td><td>MB-26-0305</td><td>Cut-off, goods despatched not invoiced</td><td>904,215</td></tr>' +
        '</tbody></table>' +
        '</div>' +
        '<p class="kb-note">Read-only connection. 412 lines posted in June, 6 shown. Synced 5 minutes ago. ' +
        'The highlighted line is the week the June price list should have moved.</p>' +
        '</div>'
    }
  };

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
  var forecastCache = {};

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

  /* The FY latest estimate, spread evenly over twelve months. This is what the
     forecast line walks towards, so the chart and the metric agree. */
  function fyRunRate(id) {
    var metrics = COMPANIES[id].metrics;
    for (var i = 0; i < metrics.length; i++) {
      if (metrics[i].label === 'FY latest estimate') {
        var n = parseFloat(metrics[i].value.replace(/[^0-9.]/g, ''));
        if (!isNaN(n) && n > 0) { return n / 12; }
      }
    }
    return null;
  }

  /* Three forecast months past the last actual, walking from the last actual
     towards the run-rate implied by the latest estimate. Deterministic. */
  function buildForecast(id) {
    if (forecastCache[id]) { return forecastCache[id]; }
    var cfg = COMPANIES[id].chart;
    var actuals = buildSeries(id);
    var last = actuals[actuals.length - 1];
    var target = fyRunRate(id);
    if (target === null) { target = last.rev; }
    /* Keep the walk credible: never more than a 12% move off the last actual. */
    target = Math.max(last.rev * 0.88, Math.min(last.rev * 1.12, target));
    var lastSeason = 1 + cfg.season * Math.sin(((17 + cfg.phase) / 12) * Math.PI * 2);
    var rand = rng(cfg.seed + 101);
    var out = [];
    for (var k = 1; k <= 3; k++) {
      var idx = 17 + k;
      var season = 1 + cfg.season * Math.sin(((idx + cfg.phase) / 12) * Math.PI * 2);
      var walk = last.rev + (target - last.rev) * (k / 3);
      var v = walk * (season / lastSeason) * (1 + 0.012 * (rand() * 2 - 1));
      out.push({
        i: idx,
        fc: true,
        month: MONTH_NAMES[idx % 12],
        year: 2025 + Math.floor(idx / 12),
        rev: Math.round(v * 100) / 100,
        bud: null
      });
    }
    forecastCache[id] = out;
    return out;
  }

  /* --- Chart ------------------------------------------------------------- */
  function renderChart() {
    var actuals = buildSeries(current).slice(18 - range);
    var forecast = buildForecast(current);
    var pts = actuals.concat(forecast);
    var W = 680, H = 214, padL = 36, padR = 12, padT = 18, padB = 26;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;
    /* A line chart reads better on a fitted scale than on a zero baseline, so
       the axis is banded around the data and every gridline is labelled. */
    var hi = 0;
    var lo = Infinity;
    pts.forEach(function (d) {
      hi = Math.max(hi, d.rev, d.bud === null ? 0 : d.bud);
      lo = Math.min(lo, d.rev, d.bud === null ? Infinity : d.bud);
    });
    var top = hi * 1.05;
    var floor = Math.max(0, lo - (top - lo) * 0.45);
    var span = top - floor || 1;
    var slot = plotW / pts.length;
    var cx = function (k) { return padL + slot * k + slot / 2; };
    var y = function (v) { return padT + plotH - ((v - floor) / span) * plotH; };
    var split = padL + slot * actuals.length;

    var svg = ['<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" role="group" aria-labelledby="chartCaption">'];

    for (var g = 0; g <= 4; g++) {
      var gv = floor + (span / 4) * g;
      var gy = y(gv);
      svg.push('<line class="gridline" x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + gy.toFixed(1) + '"/>');
      svg.push('<text class="axis" x="' + (padL - 7) + '" y="' + (gy + 3).toFixed(1) + '" text-anchor="end">' + gv.toFixed(1) + '</text>');
    }

    /* The forecast band, marked off from the reported months. */
    svg.push('<rect class="fc-band" x="' + split.toFixed(1) + '" y="' + padT + '" width="' +
             (W - padR - split).toFixed(1) + '" height="' + plotH + '"/>');
    svg.push('<line class="fc-split" x1="' + split.toFixed(1) + '" y1="' + padT + '" x2="' +
             split.toFixed(1) + '" y2="' + (padT + plotH) + '"/>');
    svg.push('<text class="fc-label" x="' + ((split + W - padR) / 2).toFixed(1) + '" y="12" text-anchor="middle">forecast</text>');

    /* Budget, a thin reference line under the reported months only. */
    var budPath = actuals.map(function (d, k) {
      return (k === 0 ? 'M' : 'L') + cx(k).toFixed(1) + ' ' + y(d.bud).toFixed(1);
    }).join(' ');
    svg.push('<path class="bud-line" d="' + budPath + '"/>');

    /* Revenue actuals, solid. */
    var revPath = actuals.map(function (d, k) {
      return (k === 0 ? 'M' : 'L') + cx(k).toFixed(1) + ' ' + y(d.rev).toFixed(1);
    }).join(' ');
    svg.push('<path class="rev-line" d="' + revPath + '"/>');

    /* Forecast, dashed, hung off the last reported month. */
    var fcPath = 'M' + cx(actuals.length - 1).toFixed(1) + ' ' + y(actuals[actuals.length - 1].rev).toFixed(1);
    forecast.forEach(function (d, k) {
      fcPath += ' L' + cx(actuals.length + k).toFixed(1) + ' ' + y(d.rev).toFixed(1);
    });
    svg.push('<path class="fc-line" d="' + fcPath + '"/>');

    pts.forEach(function (d, k) {
      var px = cx(k);
      var py = y(d.rev);
      var miss = !d.fc && d.rev < d.bud;
      var cls = 'pt' + (d.fc ? ' pt--fc' : (miss ? ' pt--miss' : ''));
      var label = d.fc
        ? d.month + ' ' + String(d.year).slice(2) + ', forecast revenue ' + euro(d.rev) +
          ', no budget phased yet. Activate for the source of this number.'
        : d.month + ' ' + String(d.year).slice(2) + ', revenue ' + euro(d.rev) +
          ', budget ' + euro(d.bud) + '. Activate for the source of this number.';
      svg.push(
        '<g class="' + cls + '" data-i="' + d.i + '" data-fc="' + (d.fc ? '1' : '0') + '" ' +
        'tabindex="0" role="button" aria-label="' + label + '">' +
        '<circle class="pt-hit" cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="11"/>' +
        '<circle class="pt-dot" cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="4"/>' +
        '</g>'
      );
      var showLabel = range === 6 ? true : (d.fc ? k === pts.length - 1 : k % 3 === 0);
      if (showLabel) {
        svg.push('<text class="axis" x="' + px.toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle">' +
                 d.month + (range === 18 ? " '" + String(d.year).slice(2) : '') + '</text>');
      }
    });

    svg.push('</svg>');
    chartHost.innerHTML = svg.join('');
    if (rangeLabel) {
      rangeLabel.textContent = 'Last ' + range + ' months plus 3 forecast, €m';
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

    renderBriefing();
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
  var popClosing = false;

  function popMarkup(c) {
    var rows = c.rows.map(function (r) {
      return '<div class="cp-row"><span class="k">' + r[0] + '</span>' +
             '<span class="v' + (r[2] ? ' cp-doc' : '') + '">' + r[1] + '</span></div>';
    }).join('');
    var action = c.doc && KB_DOCS[c.doc]
      ? '<button type="button" class="cp-open" data-doc="' + c.doc + '">' +
        'Open in knowledge base<span class="cp-open-arrow" aria-hidden="true">&rarr;</span></button>'
      : '';
    return '<div class="cp-head"><span aria-hidden="true">&#9679;</span> Where this number comes from' +
           '<button type="button" class="cp-close" aria-label="Close">&times;</button></div>' +
           '<div class="cp-value">' + c.value + '</div>' +
           '<div class="cp-desc">' + c.desc + '</div>' +
           '<div class="cp-rows">' + rows + '</div>' +
           action +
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

  /* Like the dialog, the popover stays in the DOM for the length of its fade.
     popClosing marks that window so a second Escape is not swallowed by a
     layer that is already on its way out. */
  function closePop() {
    if (citePop.hidden || popClosing) { return; }
    popClosing = true;
    citePop.classList.remove('is-open');
    if (citePop.contains(document.activeElement) && activeTrigger && activeTrigger.focus) {
      activeTrigger.focus();
    }
    if (activeTrigger && activeTrigger.setAttribute) {
      activeTrigger.setAttribute('aria-expanded', 'false');
    }
    activeTrigger = null;
    window.clearTimeout(closeTimer);
    var finish = function () {
      closeTimer = null;
      popClosing = false;
      citePop.hidden = true;
    };
    if (reduceMotion) {
      finish();
    } else {
      closeTimer = window.setTimeout(finish, 200);
    }
  }

  function openPop(anchor, content) {
    window.clearTimeout(closeTimer);
    popClosing = false;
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
        ['Refreshed', 'Live ledgers, synced 5 minutes ago'],
        ['Exceptions', '1 company reported 2 days late']
      ],
      foot: 'Fictional roll-up, generated for this demo.',
      doc: 'portfolio-roll'
    };
  }

  /* The company's own monthly report, or nothing. A citation must never open
     another company's document, so a company without a template here simply
     gets no "open in knowledge base" action. */
  var COMPANY_MONTHLY = {
    verdantia: 'verdantia-june',
    fenwick: 'fenwick-june',
    tarnwood: 'tarnwood-june'
  };
  /* Those three templates are all the June 2026 report, so a citation about
     any other month must not open one either. */
  var MONTHLY_DOC_MONTH = 'Jun';
  var MONTHLY_DOC_YEAR = 2026;

  function monthlyDocForCurrent() {
    return COMPANY_MONTHLY[current] || null;
  }

  function monthlyDocFor(d) {
    if (d.month !== MONTHLY_DOC_MONTH || d.year !== MONTHLY_DOC_YEAR) { return null; }
    return monthlyDocForCurrent();
  }

  function companyRevenueCite() {
    var co = COMPANIES[current];
    var metric = co.metrics[0];
    return {
      value: metric.value,
      desc: 'Revenue year to date, ' + co.name + ', six months to June 2026.',
      rows: [
        ['Source', co.name + ', Monthly Report June 2026', true],
        ['Location', 'Page 4, trading summary'],
        ['Cross-check', 'Trial balance June 2026, accounts 8000 to 8090'],
        ['Ingested', '6 July 2026, 07:12 CET'],
        ['Edits', 'None']
      ],
      foot: 'Fictional document, generated for this demo.',
      doc: monthlyDocForCurrent()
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
        ['Location', 'Page 4, trading summary'],
        ['Cross-check', 'Trial balance ' + month + ' ' + d.year],
        ['Ingested', '6 ' + nextMonth + ' ' + nextYear + ', 07:12 CET'],
        ['Edits', 'None']
      ],
      foot: 'Fictional document, generated for this demo.',
      doc: monthlyDocFor(d)
    };
  }

  function forecastCite(index) {
    var co = COMPANIES[current];
    var forecast = buildForecast(current);
    var d = null;
    for (var i = 0; i < forecast.length; i++) {
      if (forecast[i].i === index) { d = forecast[i]; }
    }
    if (!d) { return companyRevenueCite(); }
    var fy = co.metrics[co.metrics.length - 1];
    return {
      value: euro(d.rev),
      desc: 'Forecast revenue, ' + FULL_MONTHS[d.month] + ' ' + d.year +
            '. Not reported yet, and no budget phased against it.',
      rows: [
        ['Model', 'FY forecast, rebuilt nightly from pipeline and run-rate', true],
        ['Live inputs', 'Salesforce pipeline and Exact Online run-rate, synced 5 minutes ago'],
        ['Basis', '18 months of actuals, seasonality and committed price actions'],
        ['Anchored to', fy.label + ' ' + fy.value + ', ' + fy.note.toLowerCase()],
        ['Rebuilt', 'Last night, 02:10 CET']
      ],
      foot: 'Fictional forecast, generated for this demo.',
      /* The ledger extract is Verdantia's own Exact Online account. */
      doc: current === 'verdantia' ? 'exact-ledger' : null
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

  function pointCite(pt) {
    var idx = parseInt(pt.getAttribute('data-i'), 10);
    return pt.getAttribute('data-fc') === '1' ? forecastCite(idx) : monthCite(idx);
  }

  app.addEventListener('click', function (e) {
    var kbBtn = e.target.closest ? e.target.closest('.cp-open, .cp-doclink') : null;
    if (kbBtn) { openKb(kbBtn.getAttribute('data-doc'), kbBtn); return; }
    var cite = e.target.closest ? e.target.closest('.cited') : null;
    if (cite) { handleCite(cite); return; }
    if (e.target.closest && e.target.closest('.cp-close')) { closePop(); return; }
    var pt = e.target.closest ? e.target.closest('.pt') : null;
    if (pt) {
      if (activeTrigger === pt && citePop.classList.contains('is-open')) { closePop(); }
      else { openPop(pt, pointCite(pt)); }
      return;
    }
    if (!e.target.closest || !e.target.closest('.cite-pop')) { closePop(); }
  });

  app.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') { return; }
    var pt = e.target.closest ? e.target.closest('.pt') : null;
    if (!pt) { return; }
    e.preventDefault();
    openPop(pt, pointCite(pt));
  });

  registerEscapeLayer(40, function () {
    /* Already fading out: this press belongs to the layer underneath. */
    if (!kbOverlay || kbOverlay.hidden || kbClosing) { return false; }
    closeKb();
    return true;
  });

  registerEscapeLayer(30, function () {
    if (citePop.hidden || popClosing) { return false; }
    var back = activeTrigger;
    closePop();
    if (back && back.focus) { back.focus(); }
    return true;
  });

  document.addEventListener('click', function (e) {
    /* A click that started inside the dialog belongs to the dialog, including
       the close button, whose own handler may already have hidden the overlay
       by the time this runs under reduced motion. */
    if (kbOverlay && kbOverlay.contains(e.target)) { return; }
    if (kbOverlay && !kbOverlay.hidden) { return; }
    if (!citePop.hidden && !app.contains(e.target)) { closePop(); }
  });

  window.addEventListener('resize', function () {
    if (!citePop.hidden && activeTrigger) { positionPop(activeTrigger); }
  }, { passive: true });

  /* --- Knowledge base viewer: the document itself, in a modal ------------- */

  var kbOverlay = document.getElementById('kbOverlay');
  var kbModal = document.getElementById('kbModal');
  var kbDocEl = document.getElementById('kbDoc');
  var kbPageEl = document.getElementById('kbPage');
  var kbBody = document.getElementById('kbBody');
  var kbClose = document.getElementById('kbClose');
  var kbOpener = null;
  var kbHideTimer = null;
  var kbClosing = false;

  function openKb(id, opener) {
    var d = id ? KB_DOCS[id] : null;
    if (!kbOverlay || !d) { return; }
    window.clearTimeout(kbHideTimer);
    kbClosing = false;
    kbOpener = opener || null;
    kbDocEl.textContent = d.doc;
    kbPageEl.textContent = d.page;
    kbBody.innerHTML = d.html;
    kbBody.scrollTop = 0;
    kbOverlay.hidden = false;
    document.body.classList.add('kb-open');
    window.requestAnimationFrame(function () {
      kbOverlay.classList.add('is-open');
      if (kbClose) { kbClose.focus(); }
    });
  }

  /* The dialog is only really gone once it is hidden. Unlocking scroll or
     handing focus back while it is still on screen with aria-modal set leaves
     the page briefly claiming two competing contexts, so both wait for the
     hide, whether that is immediate or after the fade. */
  function closeKb() {
    if (!kbOverlay || kbOverlay.hidden || kbClosing) { return; }
    kbClosing = true;
    kbOverlay.classList.remove('is-open');
    var back = kbOpener;
    kbOpener = null;
    var finish = function () {
      kbHideTimer = null;
      kbClosing = false;
      kbOverlay.hidden = true;
      document.body.classList.remove('kb-open');
      if (back && back.focus && document.contains(back)) { back.focus(); }
    };
    if (reduceMotion) {
      finish();
    } else {
      kbHideTimer = window.setTimeout(finish, 180);
    }
  }

  if (kbOverlay && kbModal) {
    kbOverlay.addEventListener('click', function (e) {
      if (e.target === kbOverlay) { closeKb(); }
    });
    if (kbClose) {
      kbClose.addEventListener('click', closeKb);
    }
    /* Focus stays inside the dialog until it closes. */
    kbModal.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') { return; }
      var f = kbModal.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])');
      if (!f.length) { return; }
      var first = f[0];
      var last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  /* --- Sixty second board briefing, for the two companies that have one --- */

  var BRIEFINGS = {
    verdantia: { src: 'assets/audio/verdantia-briefing.m4a', name: 'Verdantia Foods' },
    nordlys: { src: 'assets/audio/nordlys-briefing.m4a', name: 'Nordlys Packaging' }
  };

  var briefing = document.getElementById('briefing');
  var brAudio = document.getElementById('brAudio');
  var brPlay = document.getElementById('brPlay');
  var brBar = document.getElementById('brBar');
  var brFill = document.getElementById('brFill');
  var brTime = document.getElementById('brTime');

  function brClock(s) {
    if (!isFinite(s) || s < 0) { s = 0; }
    var m = Math.floor(s / 60);
    var sec = Math.floor(s % 60);
    return m + ':' + (sec < 10 ? '0' : '') + sec;
  }

  function brLabel(playing) {
    if (!brPlay) { return; }
    var b = BRIEFINGS[current];
    var who = b ? b.name : 'this company';
    brPlay.setAttribute('aria-label',
      (playing ? 'Pause' : 'Play') + ' the 60 second board briefing for ' + who);
  }

  function brTick() {
    if (!brAudio || !brTime) { return; }
    var dur = brAudio.duration;
    if (!isFinite(dur) || dur <= 0) {
      brTime.textContent = '1:00';
      return;
    }
    var pct = (brAudio.currentTime / dur) * 100;
    if (brFill) { brFill.style.width = pct.toFixed(1) + '%'; }
    if (brBar) { brBar.setAttribute('aria-valuenow', String(Math.round(pct))); }
    brTime.textContent = brClock(dur - brAudio.currentTime);
  }

  function brStop() {
    if (!brAudio) { return; }
    brAudio.pause();
    try { brAudio.currentTime = 0; } catch (err) { /* no source loaded yet */ }
    if (briefing) { briefing.classList.remove('is-playing'); }
    if (brFill) { brFill.style.width = '0%'; }
    if (brBar) { brBar.setAttribute('aria-valuenow', '0'); }
    brLabel(false);
    brTick();
  }

  function renderBriefing() {
    if (!briefing || !brAudio) { return; }
    var b = BRIEFINGS[current];
    brStop();
    if (!b) {
      briefing.hidden = true;
      return;
    }
    briefing.hidden = false;
    brAudio.setAttribute('src', b.src);
    brAudio.load();
    brLabel(false);
  }

  if (briefing && brAudio && brPlay) {
    brPlay.addEventListener('click', function () {
      if (brAudio.paused) {
        var p = brAudio.play();
        if (p && p.catch) { p.catch(function () { /* autoplay policy or missing file */ }); }
      } else {
        brAudio.pause();
      }
    });
    brAudio.addEventListener('play', function () {
      briefing.classList.add('is-playing');
      brLabel(true);
    });
    brAudio.addEventListener('pause', function () {
      briefing.classList.remove('is-playing');
      brLabel(false);
    });
    brAudio.addEventListener('ended', brStop);
    brAudio.addEventListener('timeupdate', brTick);
    brAudio.addEventListener('loadedmetadata', brTick);
  }

  /* --- Ask the knowledge base: chip driven chat mock ---------------------- */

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
        var value = r[3] && KB_DOCS[r[3]]
          ? '<button type="button" class="' + cls + ' cp-doclink" data-doc="' + r[3] + '">' +
            r[1] + '</button>'
          : '<span class="' + cls + '">' + r[1] + '</span>';
        return '<div class="cp-row"><span class="k">' + r[0] + '</span>' + value + '</div>';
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

    /* Below the dialog and the citation popover: an Escape pressed inside the
       answer while either of those is open belongs to them, not to this. */
    registerEscapeLayer(20, function () {
      if (askAnswer.hidden) { return false; }
      var wasInside = askAnswer.contains(document.activeElement);
      hideAnswer();
      if (wasInside && activeChip && activeChip.focus) { activeChip.focus(); }
      return true;
    });
  }

  /* --- Init --------------------------------------------------------------- */
  renderCompany();
})();
