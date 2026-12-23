(() => {
  'use strict';

  // Footer copyright year
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Toast helper
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2200);
  };

  // Light / Dark theme toggle (dark by default)
  const themeBtn = document.getElementById('theme-toggle');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  const applyTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', theme === 'light' ? '#f6f8fb' : '#0a0d12');
    }
    if (themeBtn) {
      themeBtn.setAttribute(
        'aria-label',
        theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'
      );
      themeBtn.setAttribute(
        'title',
        theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'
      );
    }
  };

  const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
  applyTheme(currentTheme);

  // Track last simulation data & quoting redraw hook for theme switch / resize
  let lastSimState = null;
  let redrawQuotingChart = null;

  const toggleTheme = (announce) => {
    const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    applyTheme(next);
    try {
      localStorage.setItem('rt-theme', next);
    } catch (_) {
      // Ignore storage restrictions
    }
    if (lastSimState) drawConvergenceChart(lastSimState);
    if (redrawQuotingChart) redrawQuotingChart();
    if (announce) showToast(`Switched to ${next} mode`);
  };

  if (themeBtn) {
    themeBtn.addEventListener('click', () => toggleTheme(false));
  }

  // One-click Copy Email button
  const copyBtn = document.getElementById('copy-email-btn');
  const copyLabel = document.getElementById('copy-email-label');
  const emailAddress = 'rayan.takka@gmail.com';
  const copyEmail = async () => {
    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(emailAddress);
        copied = true;
      }
    } catch (_) {
      copied = false;
    }
    if (!copied) {
      const temp = document.createElement('textarea');
      temp.value = emailAddress;
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      try {
        copied = document.execCommand('copy');
      } catch (_) {
        copied = false;
      }
      document.body.removeChild(temp);
    }
    if (copyBtn) copyBtn.classList.add('is-copied');
    if (copyLabel) copyLabel.textContent = 'Copied';
    showToast('Copied rayan.takka@gmail.com');
    setTimeout(() => {
      if (copyBtn) copyBtn.classList.remove('is-copied');
      if (copyLabel) copyLabel.textContent = 'Copy';
    }, 2000);
  };

  if (copyBtn) {
    copyBtn.addEventListener('click', copyEmail);
  }

  // Scroll progress bar
  const progressBar = document.getElementById('scroll-progress-bar');
  const updateScrollProgress = () => {
    if (!progressBar) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    progressBar.style.width = `${pct}%`;
  };
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  // Scroll-triggered entrance animations
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // Active section highlight in top navigation
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === id);
            });
          }
        });
      },
      { rootMargin: '-25% 0px -60% 0px' }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }

  // Subtle pointer-follow spotlight sheen on surface cards
  const cards = document.querySelectorAll('.surface-card');
  cards.forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`);
      card.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`);
    });
  });

  // =========================================================================
  // Quant Brainteaser Deck + Live Monte Carlo Convergence Chart
  // =========================================================================
  const PUZZLES = [
    {
      topic: 'Probability · Markov Chain',
      symbol: 'H',
      solvedSymbol: '6',
      simSymbol: 'HH',
      question: 'What is the expected number of flips to get 2 heads in a row with a fair coin?',
      sub: 'Set up the two-state recursion, then reveal the derivation or run a live 10,000-trial simulation.',
      badge: 'E = 6 flips',
      title: 'Two-State Markov Recursion',
      theory: 6,
      formatVal: (v) => `${v.toFixed(2)} flips`,
      formatTheory: 'Theory: 6.00',
      steps: [
        'Let <span class="math-inline">E</span> be the expected flips from scratch, and <span class="math-inline">E₁</span> the expected additional flips given one Head.',
        'From scratch, flip once: Tails resets to <span class="math-inline">E</span>, Heads moves to <span class="math-inline">E₁</span> → <span class="math-inline">E = 1 + ½E + ½E₁</span>.',
        'From 1 Head, flip once: Heads finishes (0 left), Tails resets → <span class="math-inline">E₁ = 1 + ½(0) + ½E</span>.',
        'Substituting gives <span class="math-inline">E = 3/2 + ¾E</span>, so <span class="math-inline">¼E = 3/2</span> and <span class="math-inline">E = 6</span>.'
      ],
      note: 'Generalization: for <span class="math-inline">n</span> consecutive heads on a fair coin, <span class="math-inline">Eₙ = 2ⁿ⁺¹ − 2</span>.',
      runTrial: (record) => {
        let flips = 0;
        let streak = 0;
        const seq = [];
        while (streak < 2) {
          flips++;
          const head = Math.random() < 0.5;
          if (record) seq.push(head ? 'H' : 'T');
          streak = head ? streak + 1 : 0;
        }
        const sample = record
          ? `Sample: ${seq.length > 12 ? `…${seq.slice(-12).join('·')}` : seq.join('·')} (${flips} flips)`
          : '';
        return { value: flips, sample };
      }
    },
    {
      topic: 'Optimal Stopping · Fair Die',
      symbol: '🎲',
      solvedSymbol: '4.25',
      simSymbol: '4+',
      question: 'You roll a fair 6-sided die up to 2 times. You may keep the first roll or forfeit it and take the second. What is the fair value of the game?',
      sub: 'Compare the first roll against your continuation value, then verify with Monte Carlo.',
      badge: 'E = 4.25',
      title: 'Threshold Continuation Policy',
      theory: 4.25,
      formatVal: (v) => v.toFixed(2),
      formatTheory: 'Theory: 4.25',
      steps: [
        'If you forfeit the first roll, your expected payoff on the second roll is <span class="math-inline">E[X₂] = (1+2+3+4+5+6)/6 = 3.5</span>.',
        'Optimal rule: keep roll 1 whenever <span class="math-inline">X₁ ≥ 4</span>, and reroll whenever <span class="math-inline">X₁ ∈ {1, 2, 3}</span>.',
        'Taking expectation across all 6 equally likely first rolls: <span class="math-inline">E = ⅙(3.5 + 3.5 + 3.5 + 4 + 5 + 6) = 25.5 / 6 = 4.25</span>.'
      ],
      note: 'With 3 rolls allowed, keep <span class="math-inline">X₁ ≥ 5</span> (since <span class="math-inline">4.25</span> is the new continuation value) → <span class="math-inline">E₃ = 4.67</span>.',
      runTrial: (record) => {
        const r1 = 1 + Math.floor(Math.random() * 6);
        if (r1 >= 4) {
          return { value: r1, sample: record ? `Sample: Roll 1 = ${r1} → keep (${r1})` : '' };
        }
        const r2 = 1 + Math.floor(Math.random() * 6);
        return { value: r2, sample: record ? `Sample: Roll 1 = ${r1} → reroll → ${r2}` : '' };
      }
    },
    {
      topic: 'Expectation · Coupon Collector',
      symbol: 'Σ',
      solvedSymbol: '14.7',
      simSymbol: '6/6',
      question: 'What is the expected number of rolls of a fair 6-sided die needed to see all 6 faces at least once?',
      sub: 'Decompose into independent geometric waiting times, then check the convergence.',
      badge: 'E = 14.7 rolls',
      title: 'Linearity of Geometric Waiting Times',
      theory: 14.7,
      formatVal: (v) => `${v.toFixed(2)} rolls`,
      formatTheory: 'Theory: 14.70',
      steps: [
        'After seeing <span class="math-inline">k</span> distinct faces, each roll hits an unseen face with probability <span class="math-inline">(6 − k)/6</span>.',
        'The expected rolls for the next new face is <span class="math-inline">6 / (6 − k)</span> (mean of a Geometric random variable).',
        'Summing across <span class="math-inline">k = 0…5</span>: <span class="math-inline">E = 6/6 + 6/5 + 6/4 + 6/3 + 6/2 + 6/1 = 1 + 1.2 + 1.5 + 2 + 3 + 6 = 14.7</span>.'
      ],
      note: 'In general for <span class="math-inline">n</span> equally likely coupons, <span class="math-inline">E = n · Hₙ ≈ n ln(n) + γn</span>.',
      runTrial: (record) => {
        let mask = 0;
        let rolls = 0;
        while (mask !== 63) {
          rolls++;
          mask |= 1 << Math.floor(Math.random() * 6);
        }
        return { value: rolls, sample: record ? `Sample: saw all 6 faces in ${rolls} rolls` : '' };
      }
    },
    {
      topic: 'Martingale · Gambler’s Ruin',
      symbol: '±1',
      solvedSymbol: '25%',
      simSymbol: '1→4',
      question: 'Starting at +1 on the integers, you step +1 or −1 with equal probability ½. What is the probability you reach +4 before hitting 0?',
      sub: 'Apply the Optional Stopping Theorem to a symmetric random walk.',
      badge: 'P = 25% (1/4)',
      title: 'Optional Stopping on a Fair Martingale',
      theory: 0.25,
      formatVal: (v) => `${(v * 100).toFixed(2)}%`,
      formatTheory: 'Theory: 25.00%',
      steps: [
        'Let <span class="math-inline">Xₜ</span> be your position after <span class="math-inline">t</span> steps, and <span class="math-inline">τ</span> the first time <span class="math-inline">Xₜ ∈ {0, 4}</span>.',
        'Because each step has mean 0 and <span class="math-inline">Xₜ</span> is bounded on <span class="math-inline">[0, 4]</span>, Optional Stopping gives <span class="math-inline">E[X_τ] = X₀ = 1</span>.',
        'On the other hand, <span class="math-inline">E[X_τ] = 4·p + 0·(1 − p) = 4p</span> → <span class="math-inline">4p = 1</span> → <span class="math-inline">p = 1/4 = 25%</span>.'
      ],
      note: 'In general, starting at <span class="math-inline">a</span> between <span class="math-inline">0</span> and <span class="math-inline">N</span>, the hitting probability of <span class="math-inline">N</span> is simply <span class="math-inline">a / N</span>.',
      runTrial: (record) => {
        let pos = 1;
        let steps = 0;
        while (pos > 0 && pos < 4) {
          steps++;
          pos += Math.random() < 0.5 ? 1 : -1;
        }
        const won = pos === 4 ? 1 : 0;
        return {
          value: won,
          sample: record ? `Sample: reached ${pos} in ${steps} steps` : ''
        };
      }
    }
  ];

  let activePuzzleIndex = 0;

  const topicEl = document.getElementById('brainteaser-topic');
  const questionEl = document.getElementById('brainteaser-question');
  const subEl = document.getElementById('brainteaser-sub');
  const coinEl = document.getElementById('brainteaser-coin');
  const counterEl = document.getElementById('deck-counter');
  const prevBtn = document.getElementById('deck-prev');
  const nextBtn = document.getElementById('deck-next');

  const toggleBtn = document.getElementById('brainteaser-toggle');
  const toggleLabel = document.getElementById('brainteaser-toggle-label');
  const answerDrawer = document.getElementById('brainteaser-answer');
  const answerBadge = document.getElementById('answer-badge');
  const answerTitle = document.getElementById('answer-title');
  const answerSteps = document.getElementById('answer-steps');
  const answerNote = document.getElementById('answer-note');

  const simBtn = document.getElementById('brainteaser-simulate');
  const simPanel = document.getElementById('brainteaser-sim-panel');
  const simMetric = document.getElementById('brainteaser-sim-metric');
  const simSeq = document.getElementById('brainteaser-sim-seq');
  const simTheoryLabel = document.getElementById('sim-theory-label');
  const simCanvas = document.getElementById('sim-chart');

  const spinCoin = (faceText) => {
    if (!coinEl) return;
    coinEl.classList.remove('is-flipping');
    void coinEl.offsetWidth;
    coinEl.classList.add('is-flipping');
    if (faceText) {
      setTimeout(() => {
        coinEl.textContent = faceText;
      }, 260);
    }
  };

  const renderPuzzle = (index) => {
    const p = PUZZLES[index];
    if (!p) return;

    if (topicEl) topicEl.textContent = p.topic;
    if (questionEl) questionEl.textContent = p.question;
    if (subEl) subEl.textContent = p.sub;
    if (coinEl) coinEl.textContent = p.symbol;
    if (counterEl) counterEl.textContent = `${index + 1} / ${PUZZLES.length}`;

    if (answerBadge) answerBadge.textContent = p.badge;
    if (answerTitle) answerTitle.textContent = p.title;
    if (answerSteps) {
      answerSteps.innerHTML = p.steps.map((s) => `<p>${s}</p>`).join('');
    }
    if (answerNote) answerNote.innerHTML = p.note;

    // Reset open drawer & previous simulation when changing puzzle
    if (answerDrawer) answerDrawer.classList.remove('is-open');
    if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
    if (toggleLabel) toggleLabel.textContent = 'Reveal Answer';
    if (simPanel) simPanel.classList.remove('is-visible');
    lastSimState = null;
  };

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      activePuzzleIndex = (activePuzzleIndex - 1 + PUZZLES.length) % PUZZLES.length;
      renderPuzzle(activePuzzleIndex);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      activePuzzleIndex = (activePuzzleIndex + 1) % PUZZLES.length;
      renderPuzzle(activePuzzleIndex);
    });
  }

  if (toggleBtn && answerDrawer) {
    toggleBtn.addEventListener('click', () => {
      const p = PUZZLES[activePuzzleIndex];
      const isOpen = answerDrawer.classList.toggle('is-open');
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      if (toggleLabel) {
        toggleLabel.textContent = isOpen ? 'Hide Answer' : 'Reveal Answer';
      }
      spinCoin(isOpen ? p.solvedSymbol : p.symbol);
    });
  }

  // HiDPI Canvas Convergence Sparkline
  function drawConvergenceChart(state) {
    if (!simCanvas || !state) return;
    const ctx = simCanvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = simCanvas.clientWidth || 520;
    const height = simCanvas.clientHeight || 132;
    simCanvas.width = Math.round(width * dpr);
    simCanvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const styles = getComputedStyle(document.documentElement);
    const accent = styles.getPropertyValue('--accent').trim() || '#38bdf8';
    const emerald = styles.getPropertyValue('--emerald').trim() || '#34d399';
    const muted = styles.getPropertyValue('--text-muted').trim() || '#6b788b';
    const gridColor = styles.getPropertyValue('--border').trim() || 'rgba(255,255,255,0.08)';

    const { points, theory } = state;
    const padL = 44;
    const padR = 14;
    const padT = 16;
    const padB = 24;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    let minY = theory;
    let maxY = theory;
    points.forEach((pt) => {
      if (pt.mean < minY) minY = pt.mean;
      if (pt.mean > maxY) maxY = pt.mean;
    });
    const span = Math.max(maxY - minY, theory * 0.25, 0.08);
    const yLow = minY - span * 0.18;
    const yHigh = maxY + span * 0.18;

    const xFor = (i) => padL + (i / (points.length - 1)) * plotW;
    const yFor = (val) => padT + (1 - (val - yLow) / (yHigh - yLow)) * plotH;

    ctx.clearRect(0, 0, width, height);

    // Subtle horizontal grid lines
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    [0.25, 0.5, 0.75].forEach((f) => {
      const y = padT + plotH * f;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(width - padR, y);
      ctx.stroke();
    });

    // Theoretical value dashed reference line
    const yTheory = yFor(theory);
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = emerald;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(padL, yTheory);
    ctx.lineTo(width - padR, yTheory);
    ctx.stroke();
    ctx.restore();

    // Soft area fill under running mean curve
    ctx.beginPath();
    points.forEach((pt, i) => {
      const x = xFor(i);
      const y = yFor(pt.mean);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.lineTo(xFor(points.length - 1), padT + plotH);
    ctx.lineTo(xFor(0), padT + plotH);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
    grad.addColorStop(0, `${accent}33`);
    grad.addColorStop(1, `${accent}00`);
    ctx.fillStyle = grad;
    ctx.fill();

    // Running mean curve
    ctx.beginPath();
    points.forEach((pt, i) => {
      const x = xFor(i);
      const y = yFor(pt.mean);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // End dot
    const lastPt = points[points.length - 1];
    ctx.beginPath();
    ctx.arc(xFor(points.length - 1), yFor(lastPt.mean), 3.5, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();

    // Axis labels (skip top/bottom ticks if too close to theoretical label)
    ctx.font = '10px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const fmtTick = (v) => (theory < 1 ? `${(v * 100).toFixed(0)}%` : v.toFixed(1));
    const yTheoryClamped = Math.min(Math.max(yTheory, padT + 10), padT + plotH - 10);

    ctx.fillStyle = muted;
    if (Math.abs(yTheoryClamped - (padT + 4)) > 14) {
      ctx.fillText(fmtTick(yHigh), padL - 6, padT + 4);
    }
    if (Math.abs(yTheoryClamped - (padT + plotH - 2)) > 14) {
      ctx.fillText(fmtTick(yLow), padL - 6, padT + plotH - 2);
    }

    ctx.fillStyle = emerald;
    ctx.fillText(fmtTick(theory), padL - 6, yTheoryClamped);

    ctx.fillStyle = muted;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('N=10', padL, padT + plotH + 6);
    ctx.textAlign = 'center';
    ctx.fillText('N=300', padL + plotW * 0.5, padT + plotH + 6);
    ctx.textAlign = 'right';
    ctx.fillText('N=10,000', width - padR, padT + plotH + 6);
  }

  if (simBtn && simPanel && simMetric && simSeq) {
    simBtn.addEventListener('click', () => {
      const p = PUZZLES[activePuzzleIndex];
      const trials = 10000;
      const sampleCount = 72;
      const checkpoints = new Set();
      for (let i = 0; i < sampleCount; i++) {
        const n = Math.round(10 * Math.pow(trials / 10, i / (sampleCount - 1)));
        checkpoints.add(Math.min(trials, Math.max(10, n)));
      }
      checkpoints.add(trials);

      let sum = 0;
      let sampleText = '';
      const points = [];

      for (let t = 1; t <= trials; t++) {
        const res = p.runTrial(t === 1);
        sum += res.value;
        if (t === 1) sampleText = res.sample;
        if (checkpoints.has(t)) {
          points.push({ n: t, mean: sum / t });
        }
      }

      const finalMean = sum / trials;
      simMetric.textContent = `Mean: ${p.formatVal(finalMean)} (10,000 trials)`;
      simSeq.textContent = sampleText;
      if (simTheoryLabel) simTheoryLabel.textContent = p.formatTheory;

      simPanel.classList.add('is-visible');
      lastSimState = { points, theory: p.theory };
      requestAnimationFrame(() => drawConvergenceChart(lastSimState));
      spinCoin(p.simSymbol);
    });
  }

  // =========================================================================
  // Interactive RFQ Quoting Intuition (Textbook Logistic Hit-Rate vs Edge)
  // =========================================================================
  const quotingCanvas = document.getElementById('quoting-chart');
  const toxSlider = document.getElementById('slider-toxicity');
  const skewSlider = document.getElementById('slider-skew');
  const toxValEl = document.getElementById('val-toxicity');
  const skewValEl = document.getElementById('val-skew');
  const kpiSpreadEl = document.getElementById('kpi-opt-spread');
  const kpiHitEl = document.getElementById('kpi-hit-rate');
  const kpiEdgeEl = document.getElementById('kpi-exp-edge');
  const quotingResetBtn = document.getElementById('quoting-reset');

  const hitRate = (s) => 1 / (1 + Math.exp(0.55 * (s - 4.0)));

  const renderQuotingWidget = () => {
    if (!quotingCanvas || !toxSlider || !skewSlider) return;
    const ctx = quotingCanvas.getContext('2d');
    if (!ctx) return;

    const c = parseFloat(toxSlider.value);
    const skew = parseFloat(skewSlider.value);

    if (toxValEl) toxValEl.textContent = `${c.toFixed(2)} bps`;
    if (skewValEl) skewValEl.textContent = `${skew >= 0 ? '+' : ''}${skew.toFixed(2)} bps`;

    const sMin = -1;
    const sMax = 11;
    const steps = 240;
    const xs = [];
    const ps = [];
    const us = [];

    let bestIdx = 0;
    let bestU = -Infinity;
    let maxU = 0.5;

    for (let i = 0; i <= steps; i++) {
      const s = sMin + (i / steps) * (sMax - sMin);
      const p = hitRate(s);
      const u = (s - c + skew) * p;
      xs.push(s);
      ps.push(p);
      us.push(u);
      if (u > bestU) {
        bestU = u;
        bestIdx = i;
      }
      if (u > maxU) maxU = u;
    }

    const optS = xs[bestIdx];
    const optP = ps[bestIdx];

    if (kpiSpreadEl) kpiSpreadEl.textContent = `${optS >= 0 ? '+' : ''}${optS.toFixed(2)} bps`;
    if (kpiHitEl) kpiHitEl.textContent = `${(optP * 100).toFixed(1)}%`;
    if (kpiEdgeEl) kpiEdgeEl.textContent = `${bestU >= 0 ? '+' : ''}${bestU.toFixed(2)} bps`;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = quotingCanvas.clientWidth || 560;
    const height = quotingCanvas.clientHeight || 196;
    quotingCanvas.width = Math.round(width * dpr);
    quotingCanvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const styles = getComputedStyle(document.documentElement);
    const accent = styles.getPropertyValue('--accent').trim() || '#38bdf8';
    const emerald = styles.getPropertyValue('--emerald').trim() || '#34d399';
    const muted = styles.getPropertyValue('--text-muted').trim() || '#6b788b';
    const textPrimary = styles.getPropertyValue('--text-primary').trim() || '#f1f5f9';
    const bgSurface = styles.getPropertyValue('--bg-surface').trim() || '#11161f';
    const gridColor = styles.getPropertyValue('--border').trim() || 'rgba(255,255,255,0.08)';

    const padL = 44;
    const padR = 40;
    const padT = 22;
    const padB = 26;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const uCeiling = Math.max(3.6, Math.ceil(maxU * 1.25));
    const xForS = (s) => padL + ((s - sMin) / (sMax - sMin)) * plotW;
    const yForU = (u) => padT + (1 - Math.max(0, u) / uCeiling) * plotH;
    const yForP = (p) => padT + (1 - p) * plotH;

    ctx.clearRect(0, 0, width, height);

    // Subtle horizontal grid lines
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    [0, 0.25, 0.5, 0.75, 1].forEach((f) => {
      const y = padT + plotH * f;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(width - padR, y);
      ctx.stroke();
    });

    // Hit-rate dashed curve p(s)
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const x = xForS(xs[i]);
      const y = yForP(ps[i]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    // Expected edge area fill U(s) >= 0
    ctx.beginPath();
    let started = false;
    let firstX = padL;
    let lastX = padL;
    for (let i = 0; i <= steps; i++) {
      const x = xForS(xs[i]);
      const y = yForU(us[i]);
      if (us[i] >= 0) {
        if (!started) {
          ctx.moveTo(x, padT + plotH);
          ctx.lineTo(x, y);
          firstX = x;
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
        lastX = x;
      }
    }
    if (started) {
      ctx.lineTo(lastX, padT + plotH);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
      grad.addColorStop(0, `${emerald}36`);
      grad.addColorStop(1, `${emerald}00`);
      ctx.fillStyle = grad;
      ctx.fill();
    }

    // Expected edge curve U(s)
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const x = xForS(xs[i]);
      const y = yForU(us[i]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = emerald;
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Optimal quote vertical marker & dot
    const optX = xForS(optS);
    const optY = yForU(bestU);
    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = emerald;
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(optX, padT);
    ctx.lineTo(optX, padT + plotH);
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(optX, optY, 5, 0, Math.PI * 2);
    ctx.fillStyle = emerald;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = bgSurface;
    ctx.stroke();

    // Inline s* pill label
    const pillText = `s* = ${optS >= 0 ? '+' : ''}${optS.toFixed(1)} bps`;
    ctx.font = '500 10.5px "JetBrains Mono", ui-monospace, monospace';
    const textW = ctx.measureText(pillText).width;
    const pillW = textW + 14;
    const pillH = 20;
    const pillX = Math.min(Math.max(optX - pillW / 2, padL + 4), width - padR - pillW - 4);
    const pillY = Math.max(4, optY - 28);
    ctx.fillStyle = bgSurface;
    ctx.strokeStyle = emerald;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = textPrimary;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pillText, pillX + pillW / 2, pillY + pillH / 2 + 0.5);

    // Axis ticks (Left: Edge bps, Right: Hit Rate %, Bottom: Spread bps)
    ctx.font = '10px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillStyle = emerald;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${uCeiling.toFixed(1)}bp`, padL - 6, padT + 2);
    ctx.fillStyle = muted;
    ctx.fillText('0bp', padL - 6, padT + plotH);

    ctx.fillStyle = accent;
    ctx.textAlign = 'left';
    ctx.fillText('100%', width - padR + 6, padT + 2);
    ctx.fillStyle = muted;
    ctx.fillText('0%', width - padR + 6, padT + plotH);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    [0, 2, 4, 6, 8, 10].forEach((tick) => {
      ctx.fillText(`${tick}`, xForS(tick), padT + plotH + 7);
    });
  };

  if (quotingCanvas && toxSlider && skewSlider) {
    redrawQuotingChart = renderQuotingWidget;
    toxSlider.addEventListener('input', renderQuotingWidget);
    skewSlider.addEventListener('input', renderQuotingWidget);
    if (quotingResetBtn) {
      quotingResetBtn.addEventListener('click', () => {
        toxSlider.value = '1';
        skewSlider.value = '0';
        renderQuotingWidget();
      });
    }
    requestAnimationFrame(renderQuotingWidget);
  }

  // =========================================================================
  // Command Palette (⌘K / Ctrl+K) & Keyboard Shortcuts
  // =========================================================================
  const cmdBackdrop = document.getElementById('cmd-backdrop');
  const cmdInput = document.getElementById('cmd-input');
  const cmdList = document.getElementById('cmd-list');
  const cmdTrigger = document.getElementById('cmd-trigger');

  const COMMANDS = [
    {
      label: 'Download / View Latest CV (PDF)',
      hint: '/cv',
      keywords: 'cv resume pdf download',
      run: () => window.open('cv/', '_blank', 'noopener,noreferrer')
    },
    {
      label: 'Copy Email (rayan.takka@gmail.com)',
      hint: 'C',
      keywords: 'email contact copy mail',
      run: () => copyEmail()
    },
    {
      label: 'Toggle Dark / Light Mode',
      hint: 'T',
      keywords: 'theme dark light mode appearance',
      run: () => toggleTheme(true)
    },
    {
      label: 'Jump to Experience',
      hint: '#experience',
      keywords: 'work bank of america barclays bnp sg',
      run: () => document.getElementById('experience')?.scrollIntoView({ behavior: 'smooth' })
    },
    {
      label: 'Jump to Education',
      hint: '#education',
      keywords: 'school centralesupelec m2mo eth zurich',
      run: () => document.getElementById('education')?.scrollIntoView({ behavior: 'smooth' })
    },
    {
      label: 'Jump to Skills & Interests',
      hint: '#skills',
      keywords: 'python kdb sql languages sports',
      run: () => document.getElementById('skills')?.scrollIntoView({ behavior: 'smooth' })
    },
    {
      label: 'Jump to RFQ Quoting Intuition',
      hint: '#quoting',
      keywords: 'market making spread hit rate skew toy',
      run: () => document.getElementById('quoting')?.scrollIntoView({ behavior: 'smooth' })
    },
    {
      label: 'Jump to Quant Brainteaser',
      hint: '#brainteaser',
      keywords: 'puzzle coin flip probability monte carlo',
      run: () => document.getElementById('brainteaser')?.scrollIntoView({ behavior: 'smooth' })
    },
    {
      label: 'Open LinkedIn Profile',
      hint: '↗',
      keywords: 'linkedin social profile',
      run: () => window.open('https://www.linkedin.com/in/rayantakka', '_blank', 'noopener,noreferrer')
    },
    {
      label: 'Open GitHub Profile',
      hint: '↗',
      keywords: 'github code repositories',
      run: () => window.open('https://github.com/rayantakka', '_blank', 'noopener,noreferrer')
    }
  ];

  let cmdFiltered = COMMANDS.slice();
  let cmdSelected = 0;

  const isPaletteOpen = () => Boolean(cmdBackdrop && cmdBackdrop.classList.contains('is-open'));

  const closePalette = () => {
    if (!cmdBackdrop) return;
    cmdBackdrop.classList.remove('is-open');
    cmdBackdrop.setAttribute('aria-hidden', 'true');
  };

  const renderCmdList = () => {
    if (!cmdList) return;
    if (!cmdFiltered.length) {
      cmdList.innerHTML = '<div class="cmd-empty">No matching commands.</div>';
      return;
    }
    cmdList.innerHTML = cmdFiltered
      .map(
        (cmd, i) => `
          <button type="button" class="cmd-item${i === cmdSelected ? ' is-selected' : ''}" role="option" aria-selected="${i === cmdSelected}" data-idx="${i}">
            <span>${cmd.label}</span>
            <span class="cmd-item-hint">${cmd.hint}</span>
          </button>
        `
      )
      .join('');
  };

  const runSelectedCmd = (idx) => {
    const cmd = cmdFiltered[idx];
    if (!cmd) return;
    closePalette();
    cmd.run();
  };

  const openPalette = () => {
    if (!cmdBackdrop || !cmdInput) return;
    cmdInput.value = '';
    cmdFiltered = COMMANDS.slice();
    cmdSelected = 0;
    renderCmdList();
    cmdBackdrop.classList.add('is-open');
    cmdBackdrop.setAttribute('aria-hidden', 'false');
    void cmdBackdrop.offsetWidth;
    cmdInput.focus();
    setTimeout(() => cmdInput.focus(), 40);
  };

  if (cmdTrigger) {
    cmdTrigger.addEventListener('click', openPalette);
  }

  if (cmdBackdrop) {
    cmdBackdrop.addEventListener('click', (event) => {
      if (event.target === cmdBackdrop) closePalette();
    });
  }

  if (cmdInput) {
    cmdInput.addEventListener('input', () => {
      const q = cmdInput.value.trim().toLowerCase();
      cmdFiltered = q
        ? COMMANDS.filter((c) => `${c.label} ${c.keywords} ${c.hint}`.toLowerCase().includes(q))
        : COMMANDS.slice();
      cmdSelected = 0;
      renderCmdList();
    });
  }

  if (cmdList) {
    cmdList.addEventListener('click', (event) => {
      const item = event.target.closest('.cmd-item');
      if (!item) return;
      runSelectedCmd(Number(item.dataset.idx));
    });
  }

  document.addEventListener('keydown', (event) => {
    const key = event.key;
    const isModK = (event.metaKey || event.ctrlKey) && key.toLowerCase() === 'k';

    if (isModK) {
      event.preventDefault();
      if (isPaletteOpen()) closePalette();
      else openPalette();
      return;
    }

    if (isPaletteOpen()) {
      if (key === 'Escape') {
        event.preventDefault();
        closePalette();
      } else if (key === 'ArrowDown') {
        event.preventDefault();
        if (cmdFiltered.length) {
          cmdSelected = (cmdSelected + 1) % cmdFiltered.length;
          renderCmdList();
        }
      } else if (key === 'ArrowUp') {
        event.preventDefault();
        if (cmdFiltered.length) {
          cmdSelected = (cmdSelected - 1 + cmdFiltered.length) % cmdFiltered.length;
          renderCmdList();
        }
      } else if (key === 'Enter') {
        event.preventDefault();
        runSelectedCmd(cmdSelected);
      }
      return;
    }

    // Ignore single-key shortcuts when focused on inputs or modifiers pressed
    const tag = document.activeElement?.tagName;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (key.toLowerCase() === 't') {
      toggleTheme(true);
    } else if (key.toLowerCase() === 'c') {
      copyEmail();
    } else if (key === 'ArrowRight' && nextBtn) {
      nextBtn.click();
    } else if (key === 'ArrowLeft' && prevBtn) {
      prevBtn.click();
    }
  });

  window.addEventListener('resize', () => {
    if (lastSimState) drawConvergenceChart(lastSimState);
    if (redrawQuotingChart) redrawQuotingChart();
  });

  renderPuzzle(0);
})();
