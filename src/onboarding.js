/**
 * EcoTrace Onboarding — First-time 3-step setup wizard
 */
import * as Store from './store.js';

const STEPS = ['name', 'goal', 'source'];

let currentStep = 0;

export function initOnboarding(onComplete) {
  if (Store.isOnboarded()) {
    onComplete();
    return;
  }
  renderStep(0);
  document.getElementById('onboardingOverlay').classList.remove('hidden');

  document.getElementById('ob-next').addEventListener('click', () => handleNext(onComplete));
  document.getElementById('ob-skip').addEventListener('click', () => {
    skipOnboarding(onComplete);
  });
}

function skipOnboarding(onComplete) {
  Store.setProfile({ name: 'You', initial: 'Y', joinDate: Store.todayStr() });
  Store.setGoal(7);
  Store.seedDemoData('You');
  closeOnboarding(onComplete);
}

function handleNext(onComplete) {
  const valid = validateStep(currentStep);
  if (!valid) return;

  if (currentStep < STEPS.length - 1) {
    currentStep++;
    renderStep(currentStep);
  } else {
    // Finish onboarding
    const name = document.getElementById('ob-name').value.trim() || 'You';
    const goal = parseFloat(document.getElementById('ob-goal-val').dataset.value || 7);
    const source = document.querySelector('.ob-source-btn.selected')?.dataset.cat || 'Transport';

    Store.setProfile({
      name,
      initial: name.charAt(0).toUpperCase(),
      joinDate: Store.todayStr(),
      topCategory: source,
    });
    Store.setGoal(goal);
    Store.seedDemoData(name);

    closeOnboarding(onComplete);
  }
}

function validateStep(step) {
  if (step === 0) {
    const name = document.getElementById('ob-name').value.trim();
    if (!name) {
      document.getElementById('ob-name').style.borderColor = '#f87171';
      document.getElementById('ob-name').placeholder = 'Please enter your name';
      return false;
    }
  }
  return true;
}

function closeOnboarding(onComplete) {
  document.getElementById('onboardingOverlay').classList.add('hidden');
  onComplete();
}

function renderStep(step) {
  const title = document.getElementById('ob-title');
  const body  = document.getElementById('ob-body');
  const nextBtn = document.getElementById('ob-next');
  const dots = document.querySelectorAll('.ob-dot');

  dots.forEach((d, i) => d.classList.toggle('active', i === step));

  if (step === 0) {
    title.textContent = "Welcome to EcoTrace 🌿";
    body.innerHTML = `
      <p class="ob-desc">Let's set up your personal carbon tracker.<br>First — what's your name?</p>
      <div class="ob-field">
        <input id="ob-name" type="text" placeholder="Your first name" maxlength="30" autofocus
               style="background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.12);border-radius:10px;padding:12px 16px;width:100%;color:#f0f4f8;font-size:1rem;font-family:Inter,sans-serif;outline:none;transition:border-color .2s" />
      </div>
    `;
    nextBtn.textContent = 'Continue →';
    document.getElementById('ob-skip').style.display = 'block';
    setTimeout(() => document.getElementById('ob-name')?.focus(), 100);

  } else if (step === 1) {
    const savedGoal = Store.getGoal();
    title.textContent = "Set Your Daily Goal 🎯";
    body.innerHTML = `
      <p class="ob-desc">The global average is <strong>12.4 kg CO₂/day</strong>.<br>Where do you want to aim?</p>
      <div class="ob-goal-slider">
        <div class="ob-goal-display">
          <span class="ob-goal-number" id="ob-goal-val" data-value="${savedGoal}">${savedGoal}</span>
          <span class="ob-goal-unit">kg CO₂/day</span>
        </div>
        <input type="range" id="ob-goal-range" min="2" max="15" step="0.5" value="${savedGoal}"
               style="width:100%;margin:16px 0" />
        <div class="ob-goal-labels">
          <span>2 kg 🌱<br><small>Climate hero</small></span>
          <span style="text-align:center">7 kg 🌿<br><small>Good target</small></span>
          <span style="text-align:right">15 kg 🔴<br><small>Global avg+</small></span>
        </div>
      </div>
    `;
    nextBtn.textContent = 'Continue →';
    document.getElementById('ob-skip').style.display = 'none';
    setTimeout(() => {
      const range = document.getElementById('ob-goal-range');
      const display = document.getElementById('ob-goal-val');
      range?.addEventListener('input', () => {
        display.textContent = range.value;
        display.dataset.value = range.value;
      });
    }, 50);

  } else if (step === 2) {
    title.textContent = "Your Biggest Source? 🔍";
    body.innerHTML = `
      <p class="ob-desc">This helps us give you the most relevant insights.</p>
      <div class="ob-sources">
        ${[
          { cat: 'Transport', icon: '🚗', label: 'Transport' },
          { cat: 'Food',      icon: '🥩', label: 'Food & Diet' },
          { cat: 'Energy',    icon: '⚡', label: 'Home Energy' },
          { cat: 'Shopping',  icon: '🛍️', label: 'Shopping' },
          { cat: 'Other',     icon: '♻️', label: 'Mixed / Other' },
        ].map(s => `
          <button class="ob-source-btn" data-cat="${s.cat}">
            <span class="ob-src-icon">${s.icon}</span>
            <span>${s.label}</span>
          </button>
        `).join('')}
      </div>
    `;
    nextBtn.textContent = "Let's Start! 🚀";
    document.getElementById('ob-skip').style.display = 'none';
    setTimeout(() => {
      document.querySelectorAll('.ob-source-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.ob-source-btn').forEach(b => b.classList.remove('selected'));
          btn.classList.add('selected');
        });
      });
      // Auto-select first
      document.querySelector('.ob-source-btn')?.classList.add('selected');
    }, 50);
  }
}
