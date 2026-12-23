(() => {
  'use strict';

  // Footer copyright year
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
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

  // Subtle pointer-follow spotlight sheen on dark surface cards
  const cards = document.querySelectorAll('.surface-card');
  cards.forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`);
      card.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`);
    });
  });

  // Brainteaser answer toggle
  const toggleBtn = document.getElementById('brainteaser-toggle');
  const toggleLabel = document.getElementById('brainteaser-toggle-label');
  const answerDrawer = document.getElementById('brainteaser-answer');
  const coinEl = document.getElementById('brainteaser-coin');

  const spinCoin = (faceText) => {
    if (!coinEl) return;
    coinEl.classList.remove('is-flipping');
    void coinEl.offsetWidth;
    coinEl.classList.add('is-flipping');
    if (faceText) {
      setTimeout(() => {
        coinEl.textContent = faceText;
      }, 280);
    }
  };

  if (toggleBtn && answerDrawer) {
    toggleBtn.addEventListener('click', () => {
      const isOpen = answerDrawer.classList.toggle('is-open');
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      if (toggleLabel) {
        toggleLabel.textContent = isOpen ? 'Hide Answer' : 'Reveal Answer';
      }
      spinCoin(isOpen ? '6' : 'H');
    });
  }

  // Live Monte Carlo coin-flip simulator (10,000 trials)
  const simBtn = document.getElementById('brainteaser-simulate');
  const simOutput = document.getElementById('brainteaser-sim-output');
  const simMetric = document.getElementById('brainteaser-sim-metric');
  const simSeq = document.getElementById('brainteaser-sim-seq');

  if (simBtn && simOutput && simMetric && simSeq) {
    simBtn.addEventListener('click', () => {
      const trials = 10000;
      let totalFlips = 0;
      let sampleSequence = [];

      for (let t = 0; t < trials; t++) {
        let flips = 0;
        let streak = 0;
        const recordSample = t === 0;
        while (streak < 2) {
          flips++;
          const isHead = Math.random() < 0.5;
          if (recordSample) sampleSequence.push(isHead ? 'H' : 'T');
          streak = isHead ? streak + 1 : 0;
        }
        totalFlips += flips;
      }

      const avg = (totalFlips / trials).toFixed(2);
      const preview =
        sampleSequence.length > 14
          ? `… ${sampleSequence.slice(-14).join('·')} (${sampleSequence.length} flips)`
          : `${sampleSequence.join('·')} (${sampleSequence.length} flips)`;

      simMetric.textContent = `Mean: ${avg} flips (10,000 trials)`;
      simSeq.textContent = `Sample run: ${preview}`;
      simOutput.classList.add('is-visible');
      spinCoin('HH');
    });
  }
})();
