/**
 * ANC — Ayaz Nutrition Center | Syed Ayaz Shareef Portfolio Scripts
 * Zero-dependency interactive logic for GitHub Pages static hosting.
 */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Sticky Header & Active Section Navigation
     ------------------------------------------------------------------------ */
  const header = document.getElementById('siteHeader');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const observedSections = navLinks
    .map((link) => {
      const id = link.getAttribute('href');
      return id && id.startsWith('#') ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  }

  window.addEventListener('scroll', updateHeaderState, { passive: true });
  updateHeaderState();

  if ('IntersectionObserver' in window && observedSections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeHref = '#' + entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === activeHref);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    observedSections.forEach((sec) => navObserver.observe(sec));
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerClose = document.getElementById('drawerClose');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const drawerLinks = Array.from(document.querySelectorAll('.mobile-drawer__links a, .mobile-drawer__cta'));

  function setDrawerOpen(isOpen) {
    if (!mobileDrawer || !menuToggle) return;
    mobileDrawer.classList.toggle('is-open', isOpen);
    mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
    if (isOpen && drawerClose) {
      drawerClose.focus();
    } else if (!isOpen) {
      menuToggle.focus();
    }
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => setDrawerOpen(true));
    drawerClose?.addEventListener('click', () => setDrawerOpen(false));
    drawerBackdrop?.addEventListener('click', () => setDrawerOpen(false));
    drawerLinks.forEach((el) => {
      el.addEventListener('click', () => setDrawerOpen(false));
    });
  }

  /* ------------------------------------------------------------------------
     3. Program Filtering & Pre-Selection into Consultation Form
     ------------------------------------------------------------------------ */
  const filterTabs = Array.from(document.querySelectorAll('.filter-tab'));
  const programCards = Array.from(document.querySelectorAll('.program-card'));
  const programSelect = document.getElementById('consultProgram');
  const programFieldWrap = document.getElementById('consultProgramField');

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const category = tab.dataset.filter || 'all';
      filterTabs.forEach((btn) => {
        const active = btn === tab;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });

      programCards.forEach((card) => {
        const categories = (card.dataset.category || '').split(' ');
        const visible = category === 'all' || categories.includes(category);
        card.classList.toggle('is-hidden', !visible);
      });
    });
  });

  document.querySelectorAll('[data-select-program]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosen = btn.dataset.selectProgram;
      if (programSelect && chosen) {
        programSelect.value = chosen;
        if (programFieldWrap) {
          programFieldWrap.classList.add('is-highlighted');
          setTimeout(() => programFieldWrap.classList.remove('is-highlighted'), 1800);
        }
      }
      const contactSection = document.getElementById('contact');
      contactSection?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  /* ------------------------------------------------------------------------
     4. ANC Interactive Calorie & Macro Estimator (Mifflin-St Jeor)
     ------------------------------------------------------------------------ */
  const calcState = {
    sex: 'male',
    age: 32,
    height: 175,
    weight: 78,
    activity: 1.55,
    goal: 'fat-loss',
  };

  const sexButtons = Array.from(document.querySelectorAll('[data-calc-sex]'));
  const calcAge = document.getElementById('calcAge');
  const calcHeight = document.getElementById('calcHeight');
  const calcWeight = document.getElementById('calcWeight');
  const calcActivity = document.getElementById('calcActivity');
  const calcGoal = document.getElementById('calcGoal');

  const outTargetKcal = document.getElementById('outTargetKcal');
  const outBmr = document.getElementById('outBmr');
  const outTdee = document.getElementById('outTdee');
  const outProtein = document.getElementById('outProtein');
  const outCarbs = document.getElementById('outCarbs');
  const outFats = document.getElementById('outFats');
  const barProtein = document.getElementById('barProtein');
  const barCarbs = document.getElementById('barCarbs');
  const barFats = document.getElementById('barFats');
  const useEstimateBtn = document.getElementById('useEstimateBtn');
  const consultMessage = document.getElementById('consultMessage');

  let latestSummary = '';

  function clampNumber(val, min, max, fallback) {
    const num = Number(val);
    if (!Number.isFinite(num)) return fallback;
    return Math.min(Math.max(num, min), max);
  }

  function updateCalculator() {
    if (!outTargetKcal) return;

    const age = clampNumber(calcAge?.value, 16, 85, 32);
    const height = clampNumber(calcHeight?.value, 130, 225, 175);
    const weight = clampNumber(calcWeight?.value, 35, 200, 78);
    const activity = clampNumber(calcActivity?.value, 1.2, 1.9, 1.55);
    const goal = calcGoal?.value || 'fat-loss';

    const sexOffset = calcState.sex === 'male' ? 5 : -161;
    const bmr = Math.round(10 * weight + 6.25 * height - 5 * age + sexOffset);
    const tdee = Math.round(bmr * activity);

    let targetKcal = tdee;
    let proteinFactor = 1.6; // g per kg bodyweight
    let fatRatio = 0.28;

    if (goal === 'fat-loss') {
      targetKcal = Math.max(1250, Math.round(tdee * 0.82));
      proteinFactor = 1.85;
      fatRatio = 0.27;
    } else if (goal === 'muscle-gain') {
      targetKcal = Math.round(tdee * 1.1);
      proteinFactor = 1.95;
      fatRatio = 0.25;
    } else if (goal === 'metabolic') {
      targetKcal = Math.round(tdee * 0.92);
      proteinFactor = 1.65;
      fatRatio = 0.32;
    }

    const proteinGrams = Math.round(Math.min(weight * proteinFactor, (targetKcal * 0.4) / 4));
    const fatGrams = Math.round((targetKcal * fatRatio) / 9);
    const remainingKcal = Math.max(targetKcal - proteinGrams * 4 - fatGrams * 9, 160);
    const carbGrams = Math.round(remainingKcal / 4);

    const totalMacroKcal = proteinGrams * 4 + carbGrams * 4 + fatGrams * 9;
    const pPct = Math.round(((proteinGrams * 4) / totalMacroKcal) * 100);
    const fPct = Math.round(((fatGrams * 9) / totalMacroKcal) * 100);
    const cPct = Math.max(0, 100 - pPct - fPct);

    outTargetKcal.textContent = targetKcal.toLocaleString();
    outBmr.textContent = `${bmr.toLocaleString()} kcal`;
    outTdee.textContent = `${tdee.toLocaleString()} kcal`;
    outProtein.textContent = `${proteinGrams}g (${pPct}%)`;
    outCarbs.textContent = `${carbGrams}g (${cPct}%)`;
    outFats.textContent = `${fatGrams}g (${fPct}%)`;

    if (barProtein) barProtein.style.width = `${pPct}%`;
    if (barCarbs) barCarbs.style.width = `${cPct}%`;
    if (barFats) barFats.style.width = `${fPct}%`;

    const goalText = calcGoal?.options[calcGoal.selectedIndex]?.text || goal;
    latestSummary =
      `ANC Estimator Snapshot — Goal: ${goalText} | Target: ${targetKcal} kcal/day ` +
      `(P: ${proteinGrams}g, C: ${carbGrams}g, F: ${fatGrams}g) | Stats: ${age}y, ${height}cm, ${weight}kg.`;
  }

  sexButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      calcState.sex = btn.dataset.calcSex === 'female' ? 'female' : 'male';
      sexButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      updateCalculator();
    });
  });

  [calcAge, calcHeight, calcWeight, calcActivity, calcGoal].forEach((input) => {
    input?.addEventListener('input', updateCalculator);
    input?.addEventListener('change', updateCalculator);
  });

  useEstimateBtn?.addEventListener('click', () => {
    if (consultMessage && latestSummary) {
      consultMessage.value = `${latestSummary}\n\nI'd love to discuss a personalized nutrition plan with Coach Syed Ayaz Shareef at ANC.`;
    }
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => consultMessage?.focus(), 450);
  });

  updateCalculator();

  /* ------------------------------------------------------------------------
     5. Wellness Insights Modal (Sample Editorial Articles)
     ------------------------------------------------------------------------ */
  /* PLACEHOLDER ARTICLES — Replace or expand with Coach Syed Ayaz Shareef's real blog articles */
  const ARTICLES = {
    'blood-sugar': {
      tag: 'Metabolic Wellness • 4 min read',
      title: 'Why Blood Sugar Stability Beats Calorie Obsession',
      body: `
        <p>Many clients arrive at <strong>ANC — Ayaz Nutrition Center</strong> exhausted from years of strict calorie counting and afternoon energy crashes. While total energy balance always matters, <em>how</em> your meals influence post-meal glucose and insulin shapes hunger, cravings, and metabolic flexibility.</p>
        <h4>1. Anchor Every Meal with Quality Protein & Fiber</h4>
        <p>Starting meals with leafy greens or fibrous vegetables followed by 25–35g of whole-food protein blunts steep glucose spikes and keeps satiety hormones steady for hours.</p>
        <h4>2. Pair Carbohydrates Intentionally</h4>
        <p>You never need to eliminate cultural staples like rice, roti, or fruit. Pairing them with healthy fats, legumes, or lean protein turns quick energy into steady fuel.</p>
        <h4>3. A 10-Minute Post-Meal Walk</h4>
        <p>Gentle movement after dinner activates muscular glucose uptake without requiring extra willpower or intense workouts—one of the highest-ROI habits we coach at ANC.</p>
      `,
    },
    'gut-brain': {
      tag: 'Gut Health • 5 min read',
      title: 'The ANC Blueprint for Gut-Brain Energy & Focus',
      body: `
        <p>Bloating, brain fog, and erratic mood are rarely isolated issues. Over 70% of your immune system and a major share of neurotransmitter signaling live along the gut lining.</p>
        <h4>Diversity Over Restriction</h4>
        <p>Instead of permanently cutting dozens of foods, the ANC protocol focuses on identifying temporary triggers, calming digestive inflammation, and gradually rebuilding microbial diversity with 20+ plant foods each week.</p>
        <h4>Meal Timing & Nervous System State</h4>
        <p>Eating rushed meals at a desk keeps the body in sympathetic "fight-or-flight" mode, impairing stomach acid and enzyme release. Three slow breaths before eating can meaningfully improve digestion.</p>
      `,
    },
    'protein-habits': {
      tag: 'Everyday Nutrition • 4 min read',
      title: 'Building Sustainable Protein Habits Without Living on Shakes',
      body: `
        <p>Protein isn't just for athletes—it protects lean muscle during fat loss, preserves bone density, and regulates appetite. Yet most busy professionals under-eat protein at breakfast and overcompensate late at night.</p>
        <h4>Upgrade Breakfast First</h4>
        <p>Shifting from a refined carb-only morning to eggs, Greek yogurt, paneer, tofu, or lentil-based savory breakfasts sets up calmer appetite control for the entire day.</p>
        <h4>Batch Prep 2 Core Proteins</h4>
        <p>At ANC, we coach clients to prep just two versatile proteins twice a week rather than cooking five rigid Tupperware meals. Convenience drives consistency.</p>
      `,
    },
  };

  const articleModal = document.getElementById('articleModal');
  const modalTag = document.getElementById('modalTag');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const modalClose = document.getElementById('modalClose');
  const modalBackdrop = document.getElementById('modalBackdrop');
  const modalCta = document.getElementById('modalCta');
  let lastFocusedEl = null;

  function openArticleModal(articleId) {
    const data = ARTICLES[articleId];
    if (!data || !articleModal) return;
    lastFocusedEl = document.activeElement;
    if (modalTag) modalTag.textContent = data.tag;
    if (modalTitle) modalTitle.textContent = data.title;
    if (modalBody) modalBody.innerHTML = data.body;
    articleModal.classList.add('is-open');
    articleModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modalClose?.focus();
  }

  function closeArticleModal() {
    if (!articleModal) return;
    articleModal.classList.remove('is-open');
    articleModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  document.querySelectorAll('[data-article-id]').forEach((btn) => {
    btn.addEventListener('click', () => openArticleModal(btn.dataset.articleId));
  });

  modalClose?.addEventListener('click', closeArticleModal);
  modalBackdrop?.addEventListener('click', closeArticleModal);
  modalCta?.addEventListener('click', () => {
    closeArticleModal();
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (articleModal?.classList.contains('is-open')) closeArticleModal();
      if (mobileDrawer?.classList.contains('is-open')) setDrawerOpen(false);
    }
  });

  /* ------------------------------------------------------------------------
     6. FAQ Accordion
     ------------------------------------------------------------------------ */
  const faqItems = Array.from(document.querySelectorAll('.faq-item'));

  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    trigger?.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      faqItems.forEach((other) => {
        other.classList.remove('is-open');
        other.querySelector('.faq-trigger')?.setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ------------------------------------------------------------------------
     7. Consultation Inquiry Form (Static Demo Handler + Mailto Fallback)
     ------------------------------------------------------------------------ */
  const consultForm = document.getElementById('consultForm');
  const formAlert = document.getElementById('formAlert');
  const formSuccess = document.getElementById('formSuccess');
  const formSuccessSummary = document.getElementById('formSuccessSummary');
  const mailtoFallbackBtn = document.getElementById('mailtoFallbackBtn');
  const resetFormBtn = document.getElementById('resetFormBtn');

  // PLACEHOLDER CONTACT EMAIL — Update to Coach Syed Ayaz Shareef's real email address
  const COACH_EMAIL = 'hello@ayaznutritioncenter.example';

  consultForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (formAlert) {
      formAlert.classList.remove('is-visible');
      formAlert.textContent = '';
    }

    const name = document.getElementById('consultName')?.value.trim() || '';
    const email = document.getElementById('consultEmail')?.value.trim() || '';
    const phone = document.getElementById('consultPhone')?.value.trim() || 'Not provided';
    const program = programSelect?.value || 'General Discovery Call';
    const mode = document.getElementById('consultMode')?.value || 'Virtual Video Call';
    const message = consultMessage?.value.trim() || '';

    if (name.length < 2 || !email.includes('@')) {
      if (formAlert) {
        formAlert.textContent = 'Please enter your full name and a valid email address so ANC can reply.';
        formAlert.classList.add('is-visible');
      }
      return;
    }

    const subject = encodeURIComponent(`ANC Consultation Request — ${program} (${name})`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nPhone/WhatsApp: ${phone}\nProgram: ${program}\nPreferred Mode: ${mode}\n\nNotes:\n${message || 'Interested in starting a nutrition coaching plan.'}`
    );

    if (mailtoFallbackBtn) {
      mailtoFallbackBtn.setAttribute('href', `mailto:${COACH_EMAIL}?subject=${subject}&body=${body}`);
    }

    if (formSuccessSummary) {
      formSuccessSummary.textContent = `Thank you, ${name}. Your placeholder consultation request for "${program}" (${mode}) has been captured locally. Connect a backend like Formspree or send directly via email below.`;
    }

    consultForm.style.display = 'none';
    formSuccess?.classList.add('is-visible');
  });

  resetFormBtn?.addEventListener('click', () => {
    consultForm?.reset();
    if (consultForm) consultForm.style.display = '';
    formSuccess?.classList.remove('is-visible');
  });

  /* ------------------------------------------------------------------------
     8. Scroll Reveal Observer & Dynamic Copyright Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && revealEls.length) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }
})();
