/* ==========================================================================
   Portfolio Intelligence . Waimakers
   Hero flow visual. React 18 UMD, no build step, no JSX: React.createElement
   through a short `h` alias. Every company, figure and event is fictional.
   ========================================================================== */
(function () {
  'use strict';

  var React = window.React;
  var ReactDOM = window.ReactDOM;
  var mount = document.getElementById('heroFlow');

  /* No React, no mount point: the static fallback in the HTML stays as it is. */
  if (!mount || !React || !ReactDOM || typeof ReactDOM.createRoot !== 'function') { return; }

  var h = React.createElement;
  var useState = React.useState;
  var useEffect = React.useEffect;
  var useRef = React.useRef;

  var REDUCE = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

  var TICK_MS = 2800;
  var TRAVEL_IN_MS = 900;
  var TRAVEL_OUT_MS = 850;
  var LAND_MS = 1750;
  var SETTLE_MS = 2500;
  var TWEEN_MS = 400;

  /* --- Sources. Example integrations, trademarks belong to their owners. --- */
  var SOURCES = [
    { mono: 'EO', name: 'Exact Online' },
    { mono: 'TW', name: 'Twinfield' },
    { mono: 'AF', name: 'AFAS' },
    { mono: 'SF', name: 'Salesforce' },
    { mono: 'HS', name: 'HubSpot' },
    { mono: 'PD', name: 'Pipedrive' },
    { mono: 'SG', name: 'Sage' },
    { mono: 'XE', name: 'Xero' }
  ];

  /* Index 8 is the caption line under the grid: board packs, bank feeds,
     transcripts. It gets its own connector path. */
  var CAPTION_SRC = 8;

  var BASE = { rev: 522.4, fc: 548.0 };

  /* Scripted loop. Absolute KPI values, so the sequence closes exactly on its
     own starting point and can run forever without drifting. */
  var EVENTS = [
    { text: '10 new prospects added', meta: 'Lumenpath · Salesforce', src: 3, rev: 522.4, fc: 548.6, sp: 0.6 },
    { text: 'June actuals landed', meta: 'Verdantia · Exact Online', src: 0, rev: 524.5, fc: 548.6, sp: 1.4 },
    { text: 'Deal lost, EUR 0.4m', meta: 'Fenwick · Pipedrive', src: 5, rev: 524.5, fc: 547.2, sp: -2.4 },
    { text: 'DSO alert, 52 days', meta: 'Tarnwood · Twinfield', src: 1, rev: 524.5, fc: 547.0, sp: -0.4 },
    { text: 'Payroll booked, July', meta: 'Halcyon · AFAS', src: 2, rev: 524.5, fc: 546.8, sp: -0.3 },
    { text: 'Board pack ingested', meta: 'Sablefield · board pack', src: CAPTION_SRC, rev: 525.6, fc: 547.5, sp: 1.6 },
    { text: 'Renewal signed, EUR 0.9m', meta: 'Lumenpath · HubSpot', src: 4, rev: 525.6, fc: 547.9, sp: 0.9 },
    { text: 'Hedge expiry flagged', meta: 'Sablefield · board minutes', src: CAPTION_SRC, rev: 525.6, fc: 548.0, sp: 0.2 },
    { text: 'Credit note restated', meta: 'Nordlys · Sage', src: 6, rev: 522.4, fc: 548.0, sp: -1.6 },
    { text: 'Bank feed reconciled', meta: 'Brakstad · Xero', src: 7, rev: 522.4, fc: 548.0, sp: 0 }
  ];

  var SPARK_SEED = [34, 36, 35, 38, 40, 39, 42, 41, 44, 43, 46, 45, 44, 47, 46, 48];

  /* --- Connector geometry ------------------------------------------------- */
  var VB_W = 100;
  var VB_H = 264;
  var CORE_Y = 132;

  /* Pre measurement fallback. Even spacing down the left edge: only correct
     while the real badge positions have not been measured yet. */
  function fallbackSrcY(i) {
    return i === CAPTION_SRC ? 252 : 12 + i * 30;
  }

  /* The badges sit in a two column grid, so a source index says nothing about
     its row. `anchors` holds the 9 measured Y positions (8 badges, then the
     caption line) in viewBox units. Both badges of one row share a Y. */
  function srcY(i, anchors) {
    var y = anchors ? anchors[i] : null;
    return typeof y === 'number' && isFinite(y) ? y : fallbackSrcY(i);
  }

  function inPath(i, anchors) {
    var y = srcY(i, anchors);
    return 'M0 ' + y + ' C 42 ' + y + ' 58 ' + CORE_Y + ' ' + VB_W + ' ' + CORE_Y;
  }

  /* Centre of `el` in viewBox units. The connector svg carries
     preserveAspectRatio="none", so its own box maps linearly onto 0..VB_H. */
  function toViewBoxY(el, box) {
    var r = el.getBoundingClientRect();
    var y = ((r.top + r.height / 2) - box.top) / box.height * VB_H;
    if (y < 1) { y = 1; }
    if (y > VB_H - 1) { y = VB_H - 1; }
    return Math.round(y * 100) / 100;
  }

  var OUT_PATHS = [
    'M0 ' + CORE_Y + ' C 40 ' + CORE_Y + ' 60 96 ' + VB_W + ' 96',
    'M0 ' + CORE_Y + ' C 40 ' + CORE_Y + ' 60 168 ' + VB_W + ' 168'
  ];

  /* --- Number tween, about 400ms, cubic ease out -------------------------- */
  function useTween(target) {
    var st = useState(target);
    var value = st[0];
    var setValue = st[1];
    var fromRef = useRef(target);

    useEffect(function () {
      if (REDUCE || fromRef.current === target) {
        fromRef.current = target;
        setValue(target);
        return;
      }
      var from = fromRef.current;
      var start = null;
      var raf = 0;
      var step = function (now) {
        if (start === null) { start = now; }
        var p = Math.min(1, (now - start) / TWEEN_MS);
        var eased = 1 - Math.pow(1 - p, 3);
        if (p >= 1) {
          fromRef.current = target;
          setValue(target);
          return;
        }
        setValue(from + (target - from) * eased);
        raf = window.requestAnimationFrame(step);
      };
      raf = window.requestAnimationFrame(step);
      return function () {
        window.cancelAnimationFrame(raf);
        fromRef.current = target;
      };
    }, [target]);

    return value;
  }

  /* --- Sparkline ---------------------------------------------------------- */
  function sparkPath(values) {
    var w = 200;
    var hgt = 40;
    var min = Math.min.apply(null, values);
    var max = Math.max.apply(null, values);
    var span = Math.max(1, max - min);
    var stepX = w / (values.length - 1);
    var d = '';
    for (var i = 0; i < values.length; i++) {
      var x = i * stepX;
      var y = 5 + (hgt - 11) * (1 - (values[i] - min) / span);
      d += (i === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1) + ' ';
    }
    return d.trim();
  }

  function sparkFill(line) {
    return line + ' L200 40 L0 40 Z';
  }

  /* --- Presentational pieces ---------------------------------------------- */

  function SourceChip(props) {
    return h('span', {
      className: 'hf-chip' + (props.firing ? ' is-firing' : '')
    },
      h('span', { className: 'hf-chip-mono' }, props.mono),
      h('span', { className: 'hf-chip-name' }, props.name)
    );
  }

  function CoreMark() {
    return h('svg', { className: 'hf-mark', viewBox: '0 0 32 32', focusable: 'false' },
      h('rect', { width: 32, height: 32, rx: 7, fill: '#0a1628' }),
      h('path', { d: 'M2.5 24.5 L10.5 11 L15 17.5 L20.5 7.5 L29.5 24.5 Z', fill: '#ff6635' }),
      h('path', {
        d: 'M2.5 27.5 H29.5',
        stroke: '#ffa67e',
        strokeWidth: 1.6,
        strokeLinecap: 'round'
      })
    );
  }

  function Connector(props) {
    var lines = props.paths.map(function (d, i) {
      return h('path', {
        key: 'l' + i,
        className: 'hf-line',
        d: d,
        vectorEffect: 'non-scaling-stroke'
      });
    });
    var packet = props.packet === null ? null : h('path', {
      key: 'pk' + props.beat,
      className: 'hf-packet hf-packet--' + props.dir,
      d: props.paths[props.packet],
      pathLength: 100,
      vectorEffect: 'non-scaling-stroke'
    });
    return h('div', { className: 'hf-link hf-link--' + props.dir, 'aria-hidden': 'true' },
      h('svg', {
        className: 'hf-link-svg',
        ref: props.svgRef,
        viewBox: '0 0 ' + VB_W + ' ' + VB_H,
        preserveAspectRatio: 'none',
        focusable: 'false'
      }, lines, packet)
    );
  }

  function FeedRow(props) {
    var ev = props.ev;
    return h('li', {
      className: 'hf-row' + (props.leaving ? ' hf-row--out' : '') + (props.fresh ? ' hf-row--in' : '')
    },
      h('span', { className: 'hf-row-text' }, ev.text),
      h('span', { className: 'hf-row-meta' }, ev.meta)
    );
  }

  /* --- The flow ----------------------------------------------------------- */

  function HeroFlow() {
    var rootRef = useRef(null);
    var inSvgRef = useRef(null);
    var anchorsRef = useRef(null);

    var anchorState = useState(null);
    var anchors = anchorState[0];
    var setAnchors = anchorState[1];

    var beatState = useState(-1);
    var beat = beatState[0];
    var setBeat = beatState[1];

    var phaseState = useState(0);
    var phase = phaseState[0];
    var setPhase = phaseState[1];

    var landedState = useState(-1);
    var landedBeat = landedState[0];
    var setLandedBeat = landedState[1];

    var feedState = useState(function () {
      return [
        { k: -1, ev: EVENTS[9] },
        { k: -2, ev: EVENTS[8] },
        { k: -3, ev: EVENTS[7] }
      ];
    });
    var feed = feedState[0];
    var setFeed = feedState[1];

    var sparkState = useState(SPARK_SEED);
    var spark = sparkState[0];
    var setSpark = sparkState[1];

    var onScreenState = useState(true);
    var onScreen = onScreenState[0];
    var setOnScreen = onScreenState[1];

    /* A tab opened in the background starts hidden, so read the real value. */
    var hiddenState = useState(function () { return !!document.hidden; });
    var docHidden = hiddenState[0];
    var setDocHidden = hiddenState[1];

    var running = !REDUCE && onScreen && !docHidden;

    /* Measure where the badges and the caption really sit, so every in path
       starts on the element that fires it. Runs on mount, on a debounced
       resize, and whenever the flow reflows (font swap, container change). */
    useEffect(function () {
      var raf = 0;
      var debounce = 0;

      var measure = function () {
        var root = rootRef.current;
        var svg = inSvgRef.current;
        if (!root || !svg) { return; }
        /* Under 900px the CSS sets .hf-link to display none and the zones
           stack, so there is no flow layout to measure against. */
        if (!svg.getClientRects().length) { return; }
        var box = svg.getBoundingClientRect();
        if (!(box.height > 0)) { return; }

        var chips = root.querySelectorAll('.hf-chip');
        var caption = root.querySelector('.hf-caption');
        if (chips.length !== SOURCES.length || !caption) { return; }

        var next = [];
        var i;
        for (i = 0; i < chips.length; i++) {
          next.push(toViewBoxY(chips[i], box));
        }
        next.push(toViewBoxY(caption, box));

        var prevAnchors = anchorsRef.current;
        var same = !!prevAnchors && prevAnchors.length === next.length;
        if (same) {
          for (i = 0; i < next.length; i++) {
            if (prevAnchors[i] !== next[i]) { same = false; break; }
          }
        }
        if (same) { return; }
        anchorsRef.current = next;
        setAnchors(next);
      };

      var schedule = function () {
        window.clearTimeout(debounce);
        debounce = window.setTimeout(measure, 120);
      };

      measure();
      /* One more pass after the next frame, for layout that settles late. */
      raf = window.requestAnimationFrame(measure);

      window.addEventListener('resize', schedule);
      var ro = null;
      if (typeof window.ResizeObserver === 'function' && rootRef.current) {
        ro = new window.ResizeObserver(schedule);
        ro.observe(rootRef.current);
      }

      return function () {
        window.cancelAnimationFrame(raf);
        window.clearTimeout(debounce);
        window.removeEventListener('resize', schedule);
        if (ro) { ro.disconnect(); }
      };
    }, []);

    /* Pause off screen and in a background tab. */
    useEffect(function () {
      if (REDUCE) { return; }
      var onVis = function () { setDocHidden(!!document.hidden); };
      document.addEventListener('visibilitychange', onVis);
      var io = null;
      if ('IntersectionObserver' in window && rootRef.current) {
        io = new IntersectionObserver(function (entries) {
          setOnScreen(entries[0].isIntersecting);
        }, { threshold: 0.12 });
        io.observe(rootRef.current);
      }
      return function () {
        document.removeEventListener('visibilitychange', onVis);
        if (io) { io.disconnect(); }
      };
    }, []);

    /* The metronome. */
    useEffect(function () {
      if (!running) { return; }
      var t = window.setInterval(function () {
        setBeat(function (b) { return b + 1; });
      }, TICK_MS);
      return function () { window.clearInterval(t); };
    }, [running]);

    /* One beat: packet travels in, core pulses, packet travels out, event lands.
       Paused means paused: the timeouts are dropped and the beat is reset, so
       nothing lands behind a hidden tab and nothing is left in flight. */
    useEffect(function () {
      if (REDUCE) { return; }
      if (!running) { setPhase(0); return; }
      if (beat < 0) { return; }
      setPhase(1);
      var t1 = window.setTimeout(function () { setPhase(2); }, TRAVEL_IN_MS);
      var t2 = window.setTimeout(function () {
        setPhase(3);
        setLandedBeat(beat);
      }, LAND_MS);
      var t3 = window.setTimeout(function () { setPhase(0); }, SETTLE_MS);
      return function () {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
        window.clearTimeout(t3);
      };
    }, [beat, running]);

    /* An event lands: feed row on top, sparkline reacts. */
    useEffect(function () {
      if (landedBeat < 0) { return; }
      var ev = EVENTS[landedBeat % EVENTS.length];
      setFeed(function (rows) {
        return [{ k: landedBeat, ev: ev }].concat(rows).slice(0, 4);
      });
      setSpark(function (values) {
        var next = values.slice(1);
        var last = values[values.length - 1];
        next.push(Math.max(18, Math.min(72, last + ev.sp * 2)));
        return next;
      });
    }, [landedBeat]);

    var kpi = landedBeat < 0 ? BASE : EVENTS[landedBeat % EVENTS.length];
    var prev = landedBeat < 1 ? BASE : EVENTS[(landedBeat - 1) % EVENTS.length];
    var fcDelta = Math.round((kpi.fc - prev.fc) * 10) / 10;

    var rev = useTween(kpi.rev);
    var fc = useTween(kpi.fc);

    var inFlight = !REDUCE && (phase === 1 || phase === 2);
    var firingSrc = inFlight ? EVENTS[beat % EVENTS.length].src : -1;
    var inPacket = phase === 1 && !REDUCE ? firingSrc : null;
    var outPacket = phase === 2 && !REDUCE ? beat % 2 : null;

    /* Sources zone */
    var chips = SOURCES.map(function (s, i) {
      return h(SourceChip, {
        key: s.name,
        mono: s.mono,
        name: s.name,
        firing: firingSrc === i
      });
    });

    var sourcesZone = h('div', { className: 'hf-zone hf-zone--src', 'aria-hidden': 'true' },
      h('span', { className: 'hf-zone-head' }, 'Sources'),
      h('div', { className: 'hf-chips' }, chips),
      h('p', {
        className: 'hf-caption' + (firingSrc === CAPTION_SRC ? ' is-firing' : '')
      }, 'Plus board packs, bank feeds and meeting transcripts.'),
      h('p', { className: 'hf-fine' }, 'Example integrations; all trademarks belong to their owners.')
    );

    /* Core zone */
    var coreZone = h('div', { className: 'hf-zone hf-zone--core', 'aria-hidden': 'true' },
      h('div', { className: 'hf-core' + (phase === 2 && !REDUCE ? ' is-pulse' : '') },
        h(CoreMark, null),
        h('span', { className: 'hf-core-name' }, 'Portfolio Intelligence')
      )
    );

    /* Cockpit zone */
    var feedRows = feed.map(function (row, i) {
      return h(FeedRow, {
        key: row.k,
        ev: row.ev,
        leaving: i === 3,
        fresh: i === 0 && row.k >= 0 && !REDUCE
      });
    });

    var dashZone = h('div', { className: 'hf-zone hf-zone--dash' },
      h('div', { className: 'hf-dash' },
        h('div', { className: 'hf-dash-bar', 'aria-hidden': 'true' },
          h('i', { className: 'hf-live' }),
          h('span', null, 'Alderhorn · the cockpit')
        ),
        h('div', { className: 'hf-kpis', 'aria-hidden': 'true' },
          h('div', { className: 'hf-kpi' },
            h('span', { className: 'hf-k-label' }, 'Portfolio revenue LTM'),
            h('span', { className: 'hf-k-value' }, 'EUR ' + rev.toFixed(1) + 'm')
          ),
          h('div', { className: 'hf-kpi' },
            h('span', { className: 'hf-k-label' }, 'FY forecast'),
            h('span', { className: 'hf-k-value' },
              'EUR ' + fc.toFixed(1) + 'm',
              fcDelta === 0 ? null : h('span', {
                className: 'hf-k-delta ' + (fcDelta > 0 ? 'up' : 'down')
              }, (fcDelta > 0 ? '+' : '') + fcDelta.toFixed(1))
            )
          )
        ),
        h('svg', {
          className: 'hf-spark',
          viewBox: '0 0 200 40',
          preserveAspectRatio: 'none',
          'aria-hidden': 'true',
          focusable: 'false'
        },
          h('path', { className: 'hf-spark-fill', d: sparkFill(sparkPath(spark)) }),
          h('path', {
            className: 'hf-spark-line',
            d: sparkPath(spark),
            vectorEffect: 'non-scaling-stroke'
          })
        ),
        h('ul', { className: 'hf-feed', 'aria-live': 'off' }, feedRows)
      )
    );

    /* Nine in paths: one per badge, then the caption line. */
    var inPaths = [];
    for (var pi = 0; pi < SOURCES.length; pi++) { inPaths.push(inPath(pi, anchors)); }
    inPaths.push(inPath(CAPTION_SRC, anchors));

    return h('div', { className: 'hf', ref: rootRef },
      sourcesZone,
      h(Connector, {
        dir: 'in',
        svgRef: inSvgRef,
        paths: inPaths,
        packet: inPacket,
        beat: beat
      }),
      coreZone,
      h(Connector, {
        dir: 'out',
        paths: OUT_PATHS,
        packet: outPacket,
        beat: beat
      }),
      dashZone
    );
  }

  ReactDOM.createRoot(mount).render(h(HeroFlow, null));
})();
