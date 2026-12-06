/**
 * ANC — Ayaz Nutrition Center | Syed Ayaz Shareef Portfolio Scripts
 * Zero-dependency interactive logic for GitHub Pages static hosting.
 */

(function () {
  'use strict';

  const COACH_WHATSAPP = '918555844120';
  const COACH_EMAIL = 'syedayazshareef@gmail.com';

  function buildWhatsAppUrl(message) {
    return `https://api.whatsapp.com/send?phone=${COACH_WHATSAPP}&text=${encodeURIComponent(message)}`;
  }

  function clampNumber(val, min, max, fallback) {
    if (val === '' || val === null || val === undefined) return fallback;
    const num = Number(val);
    if (!Number.isFinite(num)) return fallback;
    return Math.min(Math.max(num, min), max);
  }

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
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  /* ------------------------------------------------------------------------
     4. ANC Interactive Nutrition Toolkit Tabs
     ------------------------------------------------------------------------ */
  const toolTabs = Array.from(document.querySelectorAll('[data-tool-tab]'));
  const toolPanels = Array.from(document.querySelectorAll('[data-tool-panel]'));

  toolTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetId = tab.dataset.toolTab;
      toolTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      toolPanels.forEach((panel) => {
        panel.classList.toggle('is-active', panel.dataset.toolPanel === targetId);
      });
    });
  });

  /* ------------------------------------------------------------------------
     4A. Tool 1: Calorie & Macro Estimator -> WhatsApp 8555844120
     ------------------------------------------------------------------------ */
  const calcState = { sex: 'male' };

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
    let proteinFactor = 1.6;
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

    const goalText = calcGoal?.selectedOptions?.[0]?.text || calcGoal?.options?.[calcGoal.selectedIndex]?.text || goal;
    const activityText = calcActivity?.selectedOptions?.[0]?.text || calcActivity?.options?.[calcActivity.selectedIndex]?.text || String(activity);
    const sexLabel = calcState.sex === 'male' ? 'Male' : 'Female';

    const waMessage =
      `Hello Coach Syed Ayaz Shareef (ANC),\n` +
      `Here are my Nutrition Estimator numbers from the ANC website:\n\n` +
      `• Profile: ${sexLabel}, ${age} yrs, ${height} cm, ${weight} kg\n` +
      `• Activity: ${activityText}\n` +
      `• Goal: ${goalText}\n` +
      `• Estimated Daily Target: ${targetKcal.toLocaleString()} kcal/day\n` +
      `• BMR: ${bmr.toLocaleString()} kcal | Maintenance (TDEE): ${tdee.toLocaleString()} kcal\n` +
      `• Macros: Protein ${proteinGrams}g (${pPct}%), Carbs ${carbGrams}g (${cPct}%), Fats ${fatGrams}g (${fPct}%)\n\n` +
      `I would like a personalized coaching plan based on these numbers.`;

    useEstimateBtn?.setAttribute('href', buildWhatsAppUrl(waMessage));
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
    input?.addEventListener('keyup', updateCalculator);
  });

  useEstimateBtn?.addEventListener('click', () => {
    updateCalculator();
  });

  updateCalculator();

  /* ------------------------------------------------------------------------
     4B. Tool 2: BMI (Asian & Global) + Waist-to-Height Checker -> WhatsApp
     ------------------------------------------------------------------------ */
  const bmiHeight = document.getElementById('bmiHeight');
  const bmiWeight = document.getElementById('bmiWeight');
  const bmiWaist = document.getElementById('bmiWaist');
  const outBmiScore = document.getElementById('outBmiScore');
  const outBmiStatus = document.getElementById('outBmiStatus');
  const outIdealWeight = document.getElementById('outIdealWeight');
  const outWhtr = document.getElementById('outWhtr');
  const sendBmiBtn = document.getElementById('sendBmiBtn');

  function updateBmiTool() {
    if (!outBmiScore) return;
    const h = clampNumber(bmiHeight?.value, 130, 225, 172);
    const w = clampNumber(bmiWeight?.value, 35, 220, 76);
    const waist = clampNumber(bmiWaist?.value, 50, 170, 88);

    const hMeters = h / 100;
    const bmi = w / (hMeters * hMeters);
    const bmiRounded = bmi.toFixed(1);

    // Asian-Indian clinical metabolic BMI cutoffs + WHO context
    let category = 'Optimal (Asian Cutoff)';
    let isWarn = false;
    if (bmi < 18.5) {
      category = 'Underweight (<18.5)';
      isWarn = true;
    } else if (bmi < 23.0) {
      category = 'Healthy Metabolic Range (18.5–22.9)';
    } else if (bmi < 25.0) {
      category = 'Overweight Risk (23.0–24.9)';
      isWarn = true;
    } else {
      category = 'Elevated Metabolic Risk (25.0+)';
      isWarn = true;
    }

    const minHealthy = Math.round(18.5 * hMeters * hMeters);
    const maxHealthy = Math.round(22.9 * hMeters * hMeters);
    const whtr = waist / h;
    const whtrLabel = whtr < 0.5 ? `${whtr.toFixed(2)} (Healthy < 0.50)` : `${whtr.toFixed(2)} (Central Focus >= 0.50)`;

    outBmiScore.textContent = bmiRounded;
    if (outBmiStatus) {
      outBmiStatus.textContent = category;
      outBmiStatus.classList.toggle('status-badge--warn', isWarn);
    }
    if (outIdealWeight) outIdealWeight.textContent = `${minHealthy}–${maxHealthy} kg`;
    if (outWhtr) outWhtr.textContent = whtrLabel;

    const msg =
      `Hello Coach Syed Ayaz Shareef (ANC),\n` +
      `Here is my BMI & Waist-to-Height snapshot:\n\n` +
      `• Height: ${h} cm | Weight: ${w} kg | Waist: ${waist} cm\n` +
      `• BMI: ${bmiRounded} (${category})\n` +
      `• Healthy Target Weight Range: ${minHealthy}–${maxHealthy} kg\n` +
      `• Waist-to-Height Ratio: ${whtr.toFixed(2)}\n\n` +
      `Please guide me on improving my body composition.`;

    sendBmiBtn?.setAttribute('href', buildWhatsAppUrl(msg));
  }

  [bmiHeight, bmiWeight, bmiWaist].forEach((input) => {
    input?.addEventListener('input', updateBmiTool);
    input?.addEventListener('change', updateBmiTool);
    input?.addEventListener('keyup', updateBmiTool);
  });

  sendBmiBtn?.addEventListener('click', () => {
    updateBmiTool();
  });

  updateBmiTool();

  /* ------------------------------------------------------------------------
     4C. Tool 3: Daily Hydration & Fiber Planner -> WhatsApp
     ------------------------------------------------------------------------ */
  const hydroWeight = document.getElementById('hydroWeight');
  const hydroExercise = document.getElementById('hydroExercise');
  const hydroClimate = document.getElementById('hydroClimate');
  const outWaterLiters = document.getElementById('outWaterLiters');
  const outWaterGlasses = document.getElementById('outWaterGlasses');
  const outFiberGrams = document.getElementById('outFiberGrams');
  const sendHydrationBtn = document.getElementById('sendHydrationBtn');

  function updateHydrationTool() {
    if (!outWaterLiters) return;
    const w = clampNumber(hydroWeight?.value, 35, 200, 74);
    const exerciseMins = clampNumber(hydroExercise?.value, 0, 180, 35);
    const climateBonus = clampNumber(hydroClimate?.value, 0, 0.7, 0.35);

    const baseLiters = w * 0.033;
    const workoutLiters = (exerciseMins / 30) * 0.35;
    const totalLiters = Number((baseLiters + workoutLiters + climateBonus).toFixed(1));
    const glasses = Math.round((totalLiters * 1000) / 250);
    const fiberGrams = Math.max(25, Math.min(42, Math.round(w * 0.42)));

    outWaterLiters.textContent = `${totalLiters.toFixed(1)} L`;
    if (outWaterGlasses) outWaterGlasses.textContent = `~${glasses} glasses (250 ml)`;
    if (outFiberGrams) outFiberGrams.textContent = `${fiberGrams} g / day`;

    const climateText = hydroClimate?.selectedOptions?.[0]?.text || hydroClimate?.options?.[hydroClimate.selectedIndex]?.text || 'Moderate';
    const msg =
      `Hello Coach Syed Ayaz Shareef (ANC),\n` +
      `Here is my Hydration & Fiber snapshot:\n\n` +
      `• Weight: ${w} kg | Daily Movement: ${exerciseMins} mins\n` +
      `• Climate: ${climateText}\n` +
      `• Daily Water Target: ${totalLiters.toFixed(1)} L (~${glasses} glasses)\n` +
      `• Daily Fiber Target: ${fiberGrams} g/day\n\n` +
      `I'd love help optimizing my daily hydration & gut routine.`;

    sendHydrationBtn?.setAttribute('href', buildWhatsAppUrl(msg));
  }

  [hydroWeight, hydroExercise, hydroClimate].forEach((input) => {
    input?.addEventListener('input', updateHydrationTool);
    input?.addEventListener('change', updateHydrationTool);
    input?.addEventListener('keyup', updateHydrationTool);
  });

  sendHydrationBtn?.addEventListener('click', () => {
    updateHydrationTool();
  });

  updateHydrationTool();

  /* ------------------------------------------------------------------------
     4D. Tool 4: ANC Balanced Plate Builder -> WhatsApp
     ------------------------------------------------------------------------ */
  const PLATE_PRESETS = {
    'fat-loss': {
      title: 'Sustainable Fat Loss Plate',
      veggies: 45,
      protein: 30,
      carbs: 15,
      fats: 10,
      foods: [
        ['Non-Starchy Veggies (45%)', 'Sorakaya (bottle gourd), beerakaya, dondakaya, palakura, dosakaya & cucumber-onion salad'],
        ['Lean Protein (30%)', 'Hyderabadi grilled chicken/fish, boiled eggs, palakura pappu, pesarattu or thick curd'],
        ['Smart Carbs (15%)', '1 jonna rotte (jowar roti), foxtail millet (korralu) or 1 small katori hand-pounded sona masoori rice'],
        ['Healthy Fats (10%)', 'Roasted palli (peanuts), nuvvula (sesame) podi, 1 tsp cold-pressed groundnut oil or ghee'],
      ],
    },
    'metabolic': {
      title: 'Blood Sugar & Metabolic Balance',
      veggies: 50,
      protein: 25,
      carbs: 15,
      fats: 10,
      foods: [
        ['High-Fiber Veggies (50%)', 'Start with kachumber salad, kakarakaya (bitter gourd), bendakaya (okra), thotakura or gongura'],
        ['Protein Anchor (25%)', 'Boiled/bhurji eggs, steamed fish/chicken, sprouted pesalu (green moong), khatti dal or paneer'],
        ['Low-GI Carbs (15%)', 'Jonna rotte (jowar bhakri), ragi sangati, sajja (bajra) roti or foxtail millet (korralu)'],
        ['Healthy Fats (10%)', 'Soaked almonds, karivepaku-flax podi, crushed peanuts or 1 tsp cold-pressed sesame oil'],
      ],
    },
    'muscle': {
      title: 'Lean Strength & Recovery Plate',
      veggies: 30,
      protein: 35,
      carbs: 25,
      fats: 10,
      foods: [
        ['Quality Protein (35%)', 'Natu kodi / chicken breast, fish pulusu/grill, whole eggs + egg whites, chana sundal & thick perugu'],
        ['Performance Carbs (25%)', 'Sona masoori / parboiled rice, jonna or wheat rotis, ragi malt, sweet potato & yelakki banana'],
        ['Micronutrient Veggies (30%)', 'Mulakkada (drumstick) sambar veggies, beans-carrot poriyal, palakura & tomato-pepper rasam'],
        ['Essential Fats (10%)', 'Whole egg yolks, roasted palli / peanut chutney, soaked almonds & 1 tsp cow ghee'],
      ],
    },
    'gut': {
      title: 'Gentle Gut & Digestion Plate',
      veggies: 35,
      protein: 25,
      carbs: 30,
      fats: 10,
      foods: [
        ['Well-Cooked Veggies (35%)', 'Steamed sorakaya (bottle gourd), beerakaya (ridge gourd), pumpkin & soft dosakaya'],
        ['Easy-Digest Protein (25%)', 'Pesara pappu (yellow moong dal), steamed fish, soft egg bhurji, homemade curd & majjiga (buttermilk)'],
        ['Soothing Carbs (30%)', 'Soft-cooked sona masoori rice, moong khichdi, steamed idli, light pongal or ripe banana'],
        ['Calming Fats (10%)', '1 tsp desi cow ghee, soaked sabja/fennel water, fresh grated coconut & jeera tempering'],
      ],
    },
  };

  const plateGoalBtns = Array.from(document.querySelectorAll('[data-plate-goal]'));
  const plateRing = document.getElementById('plateRing');
  const plateCenterLabel = document.getElementById('plateCenterLabel');
  const plateFoodsList = document.getElementById('plateFoodsList');
  const sendPlateBtn = document.getElementById('sendPlateBtn');

  let activePlateGoal = 'fat-loss';

  function updatePlateTool(goalKey) {
    activePlateGoal = goalKey || 'fat-loss';
    const preset = PLATE_PRESETS[activePlateGoal] || PLATE_PRESETS['fat-loss'];
    if (plateCenterLabel) {
      plateCenterLabel.textContent = preset.title.split(' ').slice(0, 2).join('\n');
    }
    if (plateRing) {
      const s1 = preset.veggies;
      const s2 = s1 + preset.protein;
      const s3 = s2 + preset.carbs;
      plateRing.style.background = `conic-gradient(
        #7ea189 0% ${s1}%,
        #183a2f ${s1}% ${s2}%,
        #c86d3b ${s2}% ${s3}%,
        #d8b36a ${s3}% 100%
      )`;
    }
    if (plateFoodsList) {
      plateFoodsList.innerHTML = preset.foods
        .map(
          ([head, items]) => `
            <div class="plate-food-row">
              <div class="plate-food-row__head"><span>${head}</span></div>
              <div class="plate-food-row__items">${items}</div>
            </div>
          `
        )
        .join('');
    }

    const msg =
      `Hello Coach Syed Ayaz Shareef (ANC),\n` +
      `I explored the ANC Balanced Plate Builder and want guidance for:\n\n` +
      `• Goal: ${preset.title}\n` +
      `• Plate Split: Veggies ${preset.veggies}%, Protein ${preset.protein}%, Smart Carbs ${preset.carbs}%, Fats ${preset.fats}%\n\n` +
      `Please share how I can customize this for my daily home meals.`;

    sendPlateBtn?.setAttribute('href', buildWhatsAppUrl(msg));
  }

  plateGoalBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.plateGoal || 'fat-loss';
      plateGoalBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      updatePlateTool(key);
    });
  });

  sendPlateBtn?.addEventListener('click', () => {
    updatePlateTool(activePlateGoal);
  });

  updatePlateTool('fat-loss');

  /* ------------------------------------------------------------------------
     5. Wellness Insights Modal (Editorial Articles)
     ------------------------------------------------------------------------ */
  const ARTICLES = {
    'blood-sugar': {
      tag: 'Metabolic Wellness • 4 min read',
      title: 'Why Blood Sugar Stability Beats Calorie Obsession',
      body: `
        <p>Many clients arrive at <strong>ANC — Ayaz Nutrition Center</strong> exhausted from years of strict calorie counting and afternoon energy crashes. While total energy balance always matters, <em>how</em> your meals influence post-meal glucose and insulin shapes hunger, cravings, and metabolic flexibility.</p>
        <h4>1. Anchor Every Meal with Quality Protein &amp; Fiber</h4>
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
        <h4>Meal Timing &amp; Nervous System State</h4>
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
     7. Consultation Inquiry Form -> Opens WhatsApp API (8555844120)
     ------------------------------------------------------------------------ */
  const consultForm = document.getElementById('consultForm');
  const formAlert = document.getElementById('formAlert');
  const formSuccess = document.getElementById('formSuccess');
  const formSuccessSummary = document.getElementById('formSuccessSummary');
  const whatsappFallbackBtn = document.getElementById('whatsappFallbackBtn');
  const mailtoFallbackBtn = document.getElementById('mailtoFallbackBtn');
  const resetFormBtn = document.getElementById('resetFormBtn');

  consultForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (formAlert) {
      formAlert.classList.remove('is-visible');
      formAlert.textContent = '';
    }

    const name = document.getElementById('consultName')?.value.trim() || '';
    const email = document.getElementById('consultEmail')?.value.trim() || '';
    const phone = document.getElementById('consultPhone')?.value.trim() || 'Not provided';
    const program = programSelect?.value || 'Free 15-Min Discovery Call';
    const mode = document.getElementById('consultMode')?.value || 'Virtual Video Call';
    const message = document.getElementById('consultMessage')?.value.trim() || '';

    if (name.length < 2 || !email.includes('@')) {
      if (formAlert) {
        formAlert.textContent = 'Please enter your full name and a valid email address before submitting.';
        formAlert.classList.add('is-visible');
      }
      return;
    }

    const whatsappText =
      `Hello Coach Syed Ayaz Shareef (ANC - Ayaz Nutrition Center),\n` +
      `I would like to submit a consultation request:\n\n` +
      `• Name: ${name}\n` +
      `• Email: ${email}\n` +
      `• Phone / WhatsApp: ${phone}\n` +
      `• Preferred Mode: ${mode}\n` +
      `• Program: ${program}\n` +
      `• Primary Health Goals: ${message || 'Interested in starting a personalized nutrition coaching plan.'}`;

    const whatsappUrl = buildWhatsAppUrl(whatsappText);

    const subject = encodeURIComponent(`ANC Consultation Request — ${program} (${name})`);
    const body = encodeURIComponent(whatsappText);

    whatsappFallbackBtn?.setAttribute('href', whatsappUrl);
    mailtoFallbackBtn?.setAttribute('href', `mailto:${COACH_EMAIL}?subject=${subject}&body=${body}`);

    if (formSuccessSummary) {
      formSuccessSummary.textContent = `Thank you, ${name}. WhatsApp is opening with your consultation details for "${program}" (${mode}) addressed to Coach Syed Ayaz Shareef.`;
    }

    consultForm.style.display = 'none';
    formSuccess?.classList.add('is-visible');

    // Open WhatsApp API directly on submission
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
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
