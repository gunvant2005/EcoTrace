/**
 * EcoTrace – Fully Functional App
 * All data backed by localStorage via store.js
 * Enhanced with performance optimizations, accessibility, and analytics
 */
import './styles.css';
import * as Store from './store.js';
import { initOnboarding } from './onboarding.js';
import * as Utils from './utils.js';

// ── Register Service Worker ───────────────────────────────────
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

// ── Activity Definitions ─────────────────────────────────────
const ACTIVITIES = {
  transport: [
    { activity: 'car-petrol',    icon: '🚗',  name: 'Petrol Car',          factor: 0.21,  unit: 'km',     category: 'Transport' },
    { activity: 'car-diesel',    icon: '🚙',  name: 'Diesel Car',          factor: 0.17,  unit: 'km',     category: 'Transport' },
    { activity: 'ev',            icon: '⚡🚗', name: 'Electric Car',        factor: 0.05,  unit: 'km',     category: 'Transport' },
    { activity: 'bus',           icon: '🚌',  name: 'Bus',                  factor: 0.089, unit: 'km',     category: 'Transport' },
    { activity: 'train',         icon: '🚆',  name: 'Train',                factor: 0.041, unit: 'km',     category: 'Transport' },
    { activity: 'flight-short',  icon: '✈️',  name: 'Short Flight',        factor: 0.255, unit: 'km',     category: 'Transport' },
    { activity: 'bike',          icon: '🚲',  name: 'Cycling',              factor: 0,     unit: 'km',     category: 'Transport' },
    { activity: 'walk',          icon: '🚶',  name: 'Walking',              factor: 0,     unit: 'km',     category: 'Transport' },
  ],
  food: [
    { activity: 'beef',          icon: '🥩',  name: 'Beef',                 factor: 27,    unit: 'kg',     category: 'Food' },
    { activity: 'pork',          icon: '🥓',  name: 'Pork',                 factor: 12,    unit: 'kg',     category: 'Food' },
    { activity: 'chicken',       icon: '🍗',  name: 'Chicken',              factor: 6.9,   unit: 'kg',     category: 'Food' },
    { activity: 'fish',          icon: '🐟',  name: 'Fish',                 factor: 3.0,   unit: 'kg',     category: 'Food' },
    { activity: 'dairy',         icon: '🧀',  name: 'Dairy',                factor: 3.2,   unit: 'kg',     category: 'Food' },
    { activity: 'vegetables',    icon: '🥦',  name: 'Vegetables',           factor: 2.0,   unit: 'kg',     category: 'Food' },
    { activity: 'plant-protein', icon: '🫘',  name: 'Plant Protein',        factor: 0.9,   unit: 'kg',     category: 'Food' },
    { activity: 'food-waste',    icon: '🗑️', name: 'Food Waste',           factor: 2.5,   unit: 'kg',     category: 'Food' },
  ],
  energy: [
    { activity: 'electricity',   icon: '💡',  name: 'Electricity',          factor: 0.233, unit: 'kWh',    category: 'Energy' },
    { activity: 'natural-gas',   icon: '🔥',  name: 'Natural Gas',          factor: 0.203, unit: 'kWh',    category: 'Energy' },
    { activity: 'heating-oil',   icon: '🛢️', name: 'Heating Oil',          factor: 0.247, unit: 'litre',  category: 'Energy' },
    { activity: 'solar',         icon: '☀️',  name: 'Solar Power',          factor: 0,     unit: 'kWh',    category: 'Energy' },
    { activity: 'ac',            icon: '❄️',  name: 'Air Conditioning',     factor: 0.5,   unit: 'hr',     category: 'Energy' },
    { activity: 'hot-shower',    icon: '🚿',  name: 'Hot Shower (10min)',   factor: 0.6,   unit: 'session',category: 'Energy' },
  ],
  shopping: [
    { activity: 'new-clothes',    icon: '👕', name: 'New Clothing',         factor: 33,    unit: 'item',   category: 'Shopping' },
    { activity: 'electronics',    icon: '📱', name: 'Electronics',          factor: 70,    unit: 'item',   category: 'Shopping' },
    { activity: 'secondhand',     icon: '♻️', name: 'Second-hand',          factor: 2,     unit: 'item',   category: 'Shopping' },
    { activity: 'online-delivery',icon: '📦', name: 'Online Delivery',      factor: 0.5,   unit: 'package',category: 'Shopping' },
  ],
  other: [
    { activity: 'recycling',     icon: '♻️',  name: 'Recycling',            factor: -0.5,  unit: 'kg',     category: 'Other' },
    { activity: 'composting',    icon: '🌱',  name: 'Composting',           factor: -0.3,  unit: 'kg',     category: 'Other' },
    { activity: 'tree-plant',    icon: '🌳',  name: 'Plant a Tree',         factor: -21,   unit: 'tree',   category: 'Other' },
    { activity: 'streaming',     icon: '📺',  name: 'Video Streaming',      factor: 0.036, unit: 'hr',     category: 'Other' },
  ],
};

// ── Insights Data ─────────────────────────────────────────────
const INSIGHTS = [
  { id: 'i1', icon: '🚲', title: 'Bike for Short Trips', desc: 'Replace car trips under 5 km with cycling. One of the highest-impact changes you can make daily.', saving: 'Saves ~0.8 kg CO₂/day', impact: 'high', category: 'Transport' },
  { id: 'i2', icon: '🥦', title: 'Go Plant-Based 3×/Week', desc: 'Substituting just 3 meat meals with plant-based options dramatically cuts your food emissions.', saving: 'Saves ~1.2 kg CO₂/day', impact: 'high', category: 'Food' },
  { id: 'i3', icon: '🌡️', title: 'Lower Thermostat by 2°C', desc: 'Reducing heating or cooling by 2°C cuts home energy use by up to 10%.', saving: 'Saves ~0.3 kg CO₂/day', impact: 'medium', category: 'Energy' },
  { id: 'i4', icon: '🔌', title: 'Unplug Idle Electronics', desc: 'Standby power accounts for 5–10% of home energy use. Unplug chargers and devices when idle.', saving: 'Saves ~0.1 kg CO₂/day', impact: 'low', category: 'Energy' },
  { id: 'i5', icon: '🚆', title: 'Take the Train', desc: 'Rail travel emits 6× less CO₂ than flying. For trips under 600 km, always choose the train.', saving: 'Saves ~15 kg CO₂/trip', impact: 'high', category: 'Transport' },
  { id: 'i6', icon: '♻️', title: 'Recycle Consistently', desc: 'Recycling paper, glass, and plastic prevents landfill methane and saves energy in production.', saving: 'Saves ~0.5 kg CO₂/day', impact: 'medium', category: 'Other' },
  { id: 'i7', icon: '🛍️', title: 'Buy Second-Hand', desc: 'One second-hand clothing item saves up to 30 kg CO₂ compared to buying new fast fashion.', saving: 'Saves ~30 kg CO₂/item', impact: 'medium', category: 'Shopping' },
  { id: 'i8', icon: '💧', title: 'Shorter Showers', desc: 'Cutting your shower from 10 to 5 minutes saves both water heating energy and water itself.', saving: 'Saves ~0.3 kg CO₂/day', impact: 'low', category: 'Energy' },
  { id: 'i9', icon: '🍱', title: 'Reduce Food Waste', desc: 'About one-third of all food produced is wasted. Meal planning and composting scraps makes a big difference.', saving: 'Saves ~0.8 kg CO₂/day', impact: 'medium', category: 'Food' },
];

// ── Challenges Data ───────────────────────────────────────────
const CHALLENGES_DEF = [
  { id: 'c0', icon: '🥦', title: 'Plant-Based Week', desc: 'Replace all meat meals with plant-based alternatives for 7 days.', reward: '🏅 Plant Pioneer badge', saving: 'Save ~8.4 kg CO₂', duration: 7, defaultStatus: 'active' },
  { id: 'c1', icon: '🚶', title: 'Walk & Cycle Week', desc: 'Use only non-motorized transport for all trips under 3 km for 7 days.', reward: '🌿 Green Commuter badge', saving: 'Save ~5.6 kg CO₂', duration: 7, defaultStatus: 'available' },
  { id: 'c2', icon: '🌱', title: 'Zero Waste Weekend', desc: 'Produce zero single-use plastic waste for 2 days.', reward: '♻️ Waste Warrior badge', saving: 'Save ~1.2 kg CO₂', duration: 2, defaultStatus: 'available' },
  { id: 'c3', icon: '⚡', title: 'Energy Audit', desc: 'Reduce home electricity use by 20% compared to your daily average for 3 days.', reward: '💡 Energy Saver badge', saving: 'Save ~2.3 kg CO₂', duration: 3, defaultStatus: 'available' },
  { id: 'c4', icon: '🛒', title: 'Shop Local', desc: 'Buy all groceries from local farmers markets or local stores for one week.', reward: '🌾 Local Hero badge', saving: 'Save ~3.0 kg CO₂', duration: 7, defaultStatus: 'available' },
  { id: 'c5', icon: '🌳', title: 'Tree Planting', desc: 'Plant one tree and log it in EcoTrace.', reward: '🌳 Tree Hugger badge', saving: 'Save 21 kg CO₂/year', duration: 1, defaultStatus: 'available' },
  { id: 'c6', icon: '✈️', title: 'Flight-Free Month', desc: 'Avoid all air travel for 30 days and choose train or remote alternatives.', reward: '🌍 Earth Ambassador badge', saving: 'Save ~800 kg CO₂', duration: 30, defaultStatus: 'locked' },
];

// ── Badge Definitions ─────────────────────────────────────────
const BADGES_DEF = {
  'first-step':    { icon: '📝', label: 'First Step',     desc: 'Logged your first activity' },
  'green-day':     { icon: '🌿', label: 'Green Day',      desc: 'Kept daily total under 5 kg CO₂' },
  'hot-streak':    { icon: '🔥', label: 'Hot Streak',     desc: 'Logged for 7 consecutive days' },
  'streak-30':     { icon: '🏆', label: '30 Days',        desc: 'Logged for 30 consecutive days' },
  'tree-hugger':   { icon: '🌳', label: 'Tree Hugger',    desc: 'Planted a tree' },
  'plant-pioneer': { icon: '🥗', label: 'Plant Pioneer',  desc: 'Completed the Plant-Based Week challenge' },
  'low-month':     { icon: '🌍', label: 'Low Month',      desc: 'Averaged under 4 kg CO₂/day for a month' },
};

// ── Leaderboard (community — simulated) ──────────────────────
const LEADERBOARD_COMMUNITY = [
  { rank: 1, name: 'Priya S.',  score: 3.2,  avatar: '#22d3ee', initials: 'P' },
  { rank: 2, name: 'Marco D.', score: 4.7,  avatar: '#4ade80', initials: 'M' },
  { rank: 3, name: 'Lena K.',  score: 5.1,  avatar: '#818cf8', initials: 'L' },
  { rank: 5, name: 'James T.', score: 7.4,  avatar: '#f59e0b', initials: 'J' },
  { rank: 6, name: 'Amira B.', score: 8.9,  avatar: '#f87171', initials: 'A' },
];

// ── In-memory state ───────────────────────────────────────────
const state = {
  currentPage: 'dashboard',
  progressPeriod: 'week',
  selectedActivity: null,
};

// ─────────────────────────────────────────────────────────────
//  NAVIGATION
// ─────────────────────────────────────────────────────────────
function navigateTo(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById(`page-${page}`)?.classList.add('active');
  document.getElementById(`nav-${page}`)?.classList.add('active');
  state.currentPage = page;

  if (page === 'dashboard') refreshDashboard();
  if (page === 'progress')  setTimeout(renderProgressCharts, 80);
  if (page === 'log')       renderLogEntries();
  if (page === 'challenges') { renderChallenges(); renderLeaderboard(); }
  if (page === 'insights')  renderInsights();

  document.getElementById('sidebar').classList.remove('open');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
// Expose to window for inline HTML onclick handlers (needed with ES modules)
window.navigateTo = navigateTo;

// ─────────────────────────────────────────────────────────────
//  DASHBOARD
// ─────────────────────────────────────────────────────────────
function refreshDashboard() {
  const profile = Store.getProfile();
  const todayTotal = Store.getTodayTotal();
  const streak = Store.getStreak();
  const goal = Store.getGoal();
  const weeklyTotals = Store.getDailyTotals(7);
  const breakdown = Store.getCategoryBreakdown();
  const monthlyTotal = Store.getMonthlyTotal();

  // Greeting with real name
  if (profile) {
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    document.querySelector('.page-title') &&
      (document.querySelector('#page-dashboard .page-title').textContent = `${greeting}, ${profile.name} 👋`);
    document.getElementById('sidebarProfileName').textContent = profile.name;
    document.getElementById('sidebarProfileAvatar').textContent = profile.initial || profile.name.charAt(0).toUpperCase();
  }

  // Date
  document.getElementById('currentDate').textContent =
    new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  // Score ring
  document.getElementById('dashScore').textContent = todayTotal.toFixed(1);
  animateRing(todayTotal, goal);

  // Streak
  document.getElementById('streakCount').textContent = streak;

  // Category stats (real data)
  const totalPos = Object.values(breakdown).reduce((s, v) => s + Math.max(0, v.value), 0) || 1;
  ['Transport', 'Food', 'Energy', 'Shopping'].forEach(cat => {
    const pct = Math.round((Math.max(0, breakdown[cat]?.value || 0) / totalPos) * 100);
    const valEl  = document.getElementById(`stat-val-${cat.toLowerCase()}`);
    const barEl  = document.getElementById(`stat-bar-${cat.toLowerCase()}`);
    if (valEl) valEl.innerHTML = `${(breakdown[cat]?.value || 0).toFixed(2)} <span>kg CO₂</span>`;
    if (barEl) setTimeout(() => { barEl.style.width = pct + '%'; }, 400);
  });

  // Trees equivalent
  const treesCount = Math.max(0, Math.round(monthlyTotal / 21));
  document.getElementById('treesCount').textContent = treesCount || '< 1';
  document.getElementById('treesVisual').textContent = '🌳'.repeat(Math.min(treesCount, 5) || 1);

  // Trend badge
  const reduction = Store.getWeeklyReduction();
  const trendBadge = document.getElementById('weeklyTrendBadge');
  if (trendBadge) {
    if (reduction > 0) {
      trendBadge.textContent = `↓ ${reduction}% this week`;
      trendBadge.className = 'trend-badge down';
    } else if (reduction < 0) {
      trendBadge.textContent = `↑ ${Math.abs(reduction)}% this week`;
      trendBadge.className = 'trend-badge up';
    } else {
      trendBadge.textContent = '→ Same as last week';
      trendBadge.className = 'trend-badge';
    }
  }

  // Render charts with real data
  renderWeeklyChart(weeklyTotals);

  // Badges
  renderDashboardBadges();

  // Check for newly unlocked badges
  const newBadges = Store.checkBadges();
  newBadges.forEach(id => {
    const b = BADGES_DEF[id];
    if (b) showToast(`🏅 New badge: ${b.label}!`);
  });
}

function animateRing(value, goal) {
  const maxKg = Math.max(goal * 1.5, 20);
  const circumference = 515;
  const pct = Math.min(value / maxKg, 1);
  const offset = circumference - pct * circumference;
  const ring = document.getElementById('scoreRingProgress');
  if (ring) setTimeout(() => { ring.style.strokeDashoffset = offset; }, 300);

  const ratingEl = document.getElementById('scoreRating');
  if (ratingEl) {
    const goalPct = goal > 0 ? (value / goal) : 1;
    if (goalPct <= 0.7) { ratingEl.textContent = 'Great 🌿'; ratingEl.className = 'score-rating good'; }
    else if (goalPct <= 1.1) { ratingEl.textContent = 'On Track'; ratingEl.className = 'score-rating average'; }
    else { ratingEl.textContent = 'Over Goal 🔴'; ratingEl.className = 'score-rating high'; }
  }

  // Update goal subtitle
  const compareEl = document.querySelector('.score-compare span');
  if (compareEl) {
    compareEl.innerHTML = `Goal: <strong>${goal} kg</strong> · Global avg 12.4 kg`;
  }
}

function renderDashboardBadges() {
  const earned = Store.getEarnedBadges();
  const badgeEl = document.getElementById('dashBadgeList');
  if (!badgeEl) return;

  const allBadges = Object.entries(BADGES_DEF);
  badgeEl.innerHTML = allBadges.map(([id, b]) => {
    const isEarned = earned.has(id);
    return `<div class="eco-badge ${isEarned ? 'earned' : 'locked'}" title="${b.desc}">
      ${b.icon}<span>${b.label}</span>
    </div>`;
  }).join('');
}

// ─────────────────────────────────────────────────────────────
//  WEEKLY MINI CHART
// ─────────────────────────────────────────────────────────────
function renderWeeklyChart(dailyTotals) {
  const canvas = document.getElementById('weeklyChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.offsetWidth || 560;
  const H = 140;
  canvas.width = W; canvas.height = H;
  ctx.clearRect(0, 0, W, H);

  const goal = Store.getGoal();
  const data   = dailyTotals.map(d => d.total);
  const labels = dailyTotals.map(d => {
    const date = new Date(d.date + 'T00:00:00');
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  });
  const maxVal = Math.max(goal * 1.5, ...data, 10);
  const pad = { top: 14, bottom: 28, left: 20, right: 20 };
  const chartW = W - pad.left - pad.right;
  const chartH = H - pad.top - pad.bottom;
  const n = data.length;
  const stepX = chartW / Math.max(n - 1, 1);

  // Goal line
  const goalY = pad.top + chartH - (goal / maxVal) * chartH;
  ctx.save();
  ctx.strokeStyle = 'rgba(245,158,11,0.4)';
  ctx.setLineDash([4, 3]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad.left, goalY);
  ctx.lineTo(pad.left + chartW, goalY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  ctx.fillStyle = 'rgba(245,158,11,0.6)';
  ctx.font = '9px Inter';
  ctx.textAlign = 'right';
  ctx.fillText('Goal', pad.left + chartW, goalY - 3);

  // Global avg line
  const avgY = pad.top + chartH - (12.4 / maxVal) * chartH;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.setLineDash([5, 4]);
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(pad.left, avgY); ctx.lineTo(pad.left + chartW, avgY);
  ctx.stroke(); ctx.setLineDash([]); ctx.restore();

  const pts = data.map((v, i) => ({
    x: pad.left + i * stepX,
    y: pad.top + chartH - (Math.min(v, maxVal) / maxVal) * chartH,
  }));

  // Area fill
  const grad = ctx.createLinearGradient(0, pad.top, 0, H);
  grad.addColorStop(0, 'rgba(34,211,238,0.22)');
  grad.addColorStop(1, 'rgba(34,211,238,0)');
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    const cpx = (pts[i-1].x + pts[i].x) / 2;
    ctx.bezierCurveTo(cpx, pts[i-1].y, cpx, pts[i].y, pts[i].x, pts[i].y);
  }
  ctx.lineTo(pts[n-1].x, H - pad.bottom);
  ctx.lineTo(pts[0].x, H - pad.bottom);
  ctx.closePath();
  ctx.fillStyle = grad; ctx.fill();

  // Line
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    const cpx = (pts[i-1].x + pts[i].x) / 2;
    ctx.bezierCurveTo(cpx, pts[i-1].y, cpx, pts[i].y, pts[i].x, pts[i].y);
  }
  ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 2.5; ctx.stroke();

  // Dots + labels
  ctx.font = '10px Inter'; ctx.textAlign = 'center';
  pts.forEach((p, i) => {
    const isToday = i === n - 1;
    const isOverGoal = data[i] > goal && data[i] > 0;
    ctx.beginPath();
    ctx.arc(p.x, p.y, isToday ? 5 : 3, 0, Math.PI * 2);
    ctx.fillStyle = data[i] === 0 ? 'rgba(255,255,255,0.2)' : isOverGoal ? '#f87171' : (isToday ? '#4ade80' : '#22d3ee');
    ctx.fill();
    if (isToday) {
      ctx.strokeStyle = 'rgba(74,222,128,0.4)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(p.x, p.y, 9, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = isToday ? '#4ade80' : 'rgba(240,244,248,0.4)';
    ctx.fillText(labels[i], p.x, H - 4);
  });
}

// ─────────────────────────────────────────────────────────────
//  LOG ACTIVITY
// ─────────────────────────────────────────────────────────────
function initLogActivity() {
  // Category tab switcher
  document.querySelectorAll('.cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.log-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`panel-${btn.dataset.cat}`)?.classList.add('active');
    });
  });

  // Activity cards → open log form
  document.querySelectorAll('.activity-card').forEach(card => {
    card.addEventListener('click', () => openLogForm(card.dataset.activity));
  });

  // Modal close
  document.getElementById('closeLogForm').addEventListener('click', closeLogForm);
  document.getElementById('logFormOverlay').addEventListener('click', e => {
    if (e.target === document.getElementById('logFormOverlay')) closeLogForm();
  });

  // Live preview
  document.getElementById('logAmount').addEventListener('input', updateEmissionsPreview);

  // Submit
  document.getElementById('submitLogEntry').addEventListener('click', submitLogEntry);

  // Clear today button
  document.getElementById('clearTodayBtn')?.addEventListener('click', () => {
    if (confirm('Clear all of today\'s entries?')) {
      Store.clearTodayLogs();
      renderLogEntries();
      refreshDashboard();
      showToast('🗑️ Today\'s log cleared.');
    }
  });

  renderLogEntries();
}

function openLogForm(activityId) {
  const allActs = Object.values(ACTIVITIES).flat();
  const def = allActs.find(a => a.activity === activityId);
  if (!def) return;

  state.selectedActivity = def;
  document.getElementById('logFormIcon').textContent = def.icon;
  document.getElementById('logFormTitle').textContent = def.name;
  document.getElementById('logFormFactor').textContent =
    def.factor === 0 ? '0 kg CO₂ (zero emissions 🌿)' : `${def.factor} kg CO₂ per ${def.unit}`;
  document.getElementById('logUnitLabel').textContent = def.unit;
  document.getElementById('logAmount').value = '';
  document.getElementById('logNote').value = '';
  document.getElementById('emissionsPreview').textContent = '0.000 kg CO₂';
  document.getElementById('emissionsPreview').style.color = '';
  document.getElementById('logFormOverlay').classList.remove('hidden');
  setTimeout(() => document.getElementById('logAmount').focus(), 100);
}

function closeLogForm() {
  document.getElementById('logFormOverlay').classList.add('hidden');
  state.selectedActivity = null;
}

function updateEmissionsPreview() {
  if (!state.selectedActivity) return;
  const amt = parseFloat(document.getElementById('logAmount').value) || 0;
  const co2 = amt * state.selectedActivity.factor;
  const el = document.getElementById('emissionsPreview');
  el.textContent = `${co2.toFixed(3)} kg CO₂`;
  el.style.color = co2 < 0 ? '#4ade80' : co2 === 0 ? '#22d3ee' : co2 > 2 ? '#f87171' : '#22d3ee';
}

function submitLogEntry() {
  if (!state.selectedActivity) return;
  const amt = parseFloat(document.getElementById('logAmount').value);
  if (!amt || amt <= 0) {
    document.getElementById('logAmount').style.borderColor = '#f87171';
    showToast('⚠️ Please enter a valid amount.');
    return;
  }
  document.getElementById('logAmount').style.borderColor = '';
  const note = document.getElementById('logNote').value.trim();
  const co2 = parseFloat((amt * state.selectedActivity.factor).toFixed(4));

  const entry = {
    id: crypto.randomUUID(),
    date: Store.todayStr(),
    category: state.selectedActivity.category,
    activity: state.selectedActivity.activity,
    icon: state.selectedActivity.icon,
    name: `${state.selectedActivity.name}${note ? ' – ' + note : ''}`,
    amount: amt,
    unit: state.selectedActivity.unit,
    co2,
    note,
    ts: Date.now(),
  };

  Store.addLog(entry);
  renderLogEntries();
  refreshDashboard();
  closeLogForm();
  showToast(`✅ Logged: ${co2 >= 0 ? '+' : ''}${co2.toFixed(3)} kg CO₂`);

  // Award badges if new ones unlocked
  const newBadges = Store.checkBadges();
  if (newBadges.length) {
    setTimeout(() => {
      newBadges.forEach(id => {
        const b = BADGES_DEF[id];
        if (b) showToast(`🏅 Badge unlocked: ${b.label}!`);
      });
    }, 1500);
  }
}

function renderLogEntries() {
  const container = document.getElementById('logEntries');
  const entries = Store.getTodayLogs();
  const total = Store.getTodayTotal();

  if (!entries.length) {
    container.innerHTML = `
      <div class="log-empty">
        <div class="log-empty-icon">📋</div>
        <div class="log-empty-text">No entries yet today.<br>Click an activity above to log your first one!</div>
      </div>`;
  } else {
    container.innerHTML = entries.map(e => {
      const level = e.co2 < 0 ? 'green' : e.co2 < 0.5 ? 'low' : e.co2 < 2 ? 'med' : 'high';
      return `
      <div class="log-entry-item" id="entry-${e.id}">
        <span class="entry-icon">${e.icon}</span>
        <div class="entry-body">
          <div class="entry-name">${e.name}</div>
          <div class="entry-detail">${e.amount} ${e.unit} · ${e.category}</div>
        </div>
        <div class="entry-co2 ${level}">${e.co2 >= 0 ? '+' : ''}${e.co2.toFixed(3)} kg</div>
        <button class="entry-delete-btn" onclick="deleteEntry('${e.id}')" title="Delete entry" aria-label="Delete entry">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
        </button>
      </div>`;
    }).join('');
  }

  document.getElementById('logTotalBadge').innerHTML =
    `Total: <strong>${total.toFixed(3)} kg CO₂</strong>`;

  // Goal progress on log page
  const goal = Store.getGoal();
  const goalPct = Math.min((total / goal) * 100, 100);
  const goalEl = document.getElementById('logGoalBar');
  const goalLabelEl = document.getElementById('logGoalLabel');
  if (goalEl) goalEl.style.width = goalPct + '%';
  if (goalLabelEl) goalLabelEl.textContent =
    `${total.toFixed(2)} / ${goal} kg goal (${Math.round(goalPct)}%)`;
}

window.deleteEntry = function(id) {
  Store.deleteLog(id);
  renderLogEntries();
  refreshDashboard();
  showToast('🗑️ Entry deleted.');
};

// ─────────────────────────────────────────────────────────────
//  INSIGHTS (real personalization)
// ─────────────────────────────────────────────────────────────
function renderInsights() {
  // Personalize: sort by top emission category
  const breakdown = Store.getCategoryBreakdown();
  const topCat = Object.entries(breakdown)
    .filter(([, v]) => v.value > 0)
    .sort((a, b) => b[1].value - a[1].value)[0]?.[0];

  const completed = Store.getCompletedInsights();
  const sorted = [...INSIGHTS].sort((a, b) => {
    const aRelevant = a.category === topCat ? -1 : 1;
    const bRelevant = b.category === topCat ? -1 : 1;
    return aRelevant - bRelevant;
  });

  const grid = document.getElementById('insightsGrid');
  grid.innerHTML = sorted.map(ins => {
    const done = completed.has(ins.id);
    const isPersonalized = ins.category === topCat;
    return `
    <div class="insight-card ${ins.impact}-impact${isPersonalized ? ' personalized' : ''}" id="ins-${ins.id}">
      ${isPersonalized ? '<div class="personalized-tag">📍 Top priority for you</div>' : ''}
      <div class="insight-header">
        <span class="insight-icon">${ins.icon}</span>
        <span class="insight-impact-badge ${ins.impact}">${ins.impact.charAt(0).toUpperCase() + ins.impact.slice(1)} Impact</span>
      </div>
      <div class="insight-title">${ins.title}</div>
      <div class="insight-desc">${ins.desc}</div>
      <div class="insight-saving">${ins.saving}</div>
      <button class="done-btn ${done ? 'done' : ''}" onclick="markInsightDone('${ins.id}')" ${done ? 'disabled' : ''}>
        ${done ? '✅ Done!' : '✔ Mark as done'}
      </button>
    </div>`;
  }).join('');

  initCalculator();
}

window.markInsightDone = function(id) {
  Store.markInsightComplete(id);
  const btn = document.querySelector(`#ins-${id} .done-btn`);
  if (btn) { btn.textContent = '✅ Done!'; btn.classList.add('done'); btn.disabled = true; }
  showToast('🌿 Great choice! Insight marked complete.');
};

function initCalculator() {
  const update = () => {
    const drive  = parseFloat(document.getElementById('calcDrive')?.value  || 10);
    const meat   = parseFloat(document.getElementById('calcMeat')?.value   || 3);
    const energy = parseFloat(document.getElementById('calcEnergy')?.value || 5);

    document.getElementById('calcDriveVal').textContent  = `${drive} km/day`;
    document.getElementById('calcMeatVal').textContent   = `${meat} meals/week`;
    document.getElementById('calcEnergyVal').textContent = `${energy} kWh/day`;

    const driveSave  = Math.round(drive * 0.21 * 365);
    const meatSave   = Math.round(meat * (27 * 0.15) * 52);
    const energySave = Math.round(energy * 0.233 * 365);
    const total = driveSave + meatSave + energySave;
    const trees = Math.round(total / 21);

    document.getElementById('calcDriveSave').textContent  = `Save ~${driveSave.toLocaleString()} kg CO₂/year`;
    document.getElementById('calcMeatSave').textContent   = `Save ~${meatSave.toLocaleString()} kg CO₂/year`;
    document.getElementById('calcEnergySave').textContent = `Save ~${energySave.toLocaleString()} kg CO₂/year`;
    document.getElementById('calcTotalSave').textContent  = `${total.toLocaleString()} kg CO₂/year`;
    document.getElementById('calcTotalEquiv').textContent = `≈ ${trees} trees worth of CO₂ absorbed`;
  };
  ['calcDrive','calcMeat','calcEnergy'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', update);
  });
  update();
}

// ─────────────────────────────────────────────────────────────
//  PROGRESS CHARTS (real data)
// ─────────────────────────────────────────────────────────────
function renderProgressCharts() {
  const isMonth = state.progressPeriod === 'month';
  const n = isMonth ? 30 : 7;
  const dailyTotals = Store.getDailyTotals(n);
  const breakdown = Store.getCategoryBreakdown();

  // Update KPI tiles with real computed values
  const reduction = Store.getWeeklyReduction();
  const avgDay = Store.getAvgDaily(n);
  const weeklySaving = Store.getWeeklySaving();

  document.getElementById('progressReduction').textContent =
    reduction > 0 ? `↓ ${reduction}%` : reduction < 0 ? `↑ ${Math.abs(reduction)}%` : '0%';
  document.getElementById('progressAvgDay').textContent = `${avgDay.toFixed(1)} kg`;
  document.getElementById('progressSaved').textContent  = `${weeklySaving.toFixed(1)} kg`;

  const progressStreakEl = document.getElementById('progressStreak');
  if (progressStreakEl) progressStreakEl.textContent = `${Store.getStreak()}d`;

  renderMainProgressChart(dailyTotals);
  renderDonutChart(breakdown);
}

function renderMainProgressChart(dailyTotals) {
  const canvas = document.getElementById('progressChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.offsetWidth || 700;
  const H = 220;
  canvas.width = W; canvas.height = H;
  ctx.clearRect(0, 0, W, H);

  const goal = Store.getGoal();
  const data   = dailyTotals.map(d => d.total);
  const labels = dailyTotals.map(d => {
    const date = new Date(d.date + 'T00:00:00');
    const isMonth = state.progressPeriod === 'month';
    if (isMonth) {
      const dayNum = date.getDate();
      return dayNum % 5 === 1 || dayNum === 1 ? `${date.toLocaleDateString('en-US',{month:'short'})} ${dayNum}` : '';
    }
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  });

  const maxVal = Math.max(goal * 1.5, ...data, 10);
  const pad = { top: 20, bottom: 36, left: 44, right: 20 };
  const chartW = W - pad.left - pad.right;
  const chartH = H - pad.top - pad.bottom;
  const n = data.length;
  const stepX = chartW / Math.max(n - 1, 1);

  // Grid lines
  [0, 0.25, 0.5, 0.75, 1].forEach(frac => {
    const y = pad.top + chartH * (1 - frac);
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(pad.left + chartW, y); ctx.stroke();
    ctx.fillStyle = 'rgba(240,244,248,0.3)';
    ctx.font = '10px Inter'; ctx.textAlign = 'right';
    ctx.fillText(`${(maxVal * frac).toFixed(0)}`, pad.left - 6, y + 4);
  });

  // Goal line (amber)
  const goalY = pad.top + chartH - (goal / maxVal) * chartH;
  ctx.save();
  ctx.strokeStyle = 'rgba(245,158,11,0.5)';
  ctx.setLineDash([4, 3]); ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(pad.left, goalY); ctx.lineTo(pad.left + chartW, goalY); ctx.stroke();
  ctx.setLineDash([]); ctx.restore();
  ctx.fillStyle = 'rgba(245,158,11,0.7)'; ctx.font = '10px Inter'; ctx.textAlign = 'right';
  ctx.fillText('Goal', pad.left + chartW, goalY - 4);

  // Global avg line
  const avgY = pad.top + chartH - (12.4 / maxVal) * chartH;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.setLineDash([5, 4]); ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(pad.left, avgY); ctx.lineTo(pad.left + chartW, avgY); ctx.stroke();
  ctx.setLineDash([]); ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.font = '9px Inter'; ctx.textAlign = 'left';
  ctx.fillText('Global avg', pad.left + 4, avgY - 3);

  const pts = data.map((v, i) => ({
    x: pad.left + i * stepX,
    y: pad.top + chartH - (Math.min(v, maxVal) / maxVal) * chartH,
  }));

  const grad = ctx.createLinearGradient(0, pad.top, 0, H);
  grad.addColorStop(0, 'rgba(34,211,238,0.18)');
  grad.addColorStop(1, 'rgba(34,211,238,0)');

  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    const cpx = (pts[i-1].x + pts[i].x) / 2;
    ctx.bezierCurveTo(cpx, pts[i-1].y, cpx, pts[i].y, pts[i].x, pts[i].y);
  }
  ctx.lineTo(pts[n-1].x, H - pad.bottom);
  ctx.lineTo(pts[0].x, H - pad.bottom);
  ctx.closePath(); ctx.fillStyle = grad; ctx.fill();

  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    const cpx = (pts[i-1].x + pts[i].x) / 2;
    ctx.bezierCurveTo(cpx, pts[i-1].y, cpx, pts[i].y, pts[i].x, pts[i].y);
  }
  ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 2.5; ctx.stroke();

  ctx.font = '10px Inter'; ctx.textAlign = 'center';
  labels.forEach((lbl, i) => {
    if (!lbl) return;
    ctx.fillStyle = 'rgba(240,244,248,0.35)';
    ctx.fillText(lbl, pts[i].x, H - 5);
  });

  // Dots
  pts.forEach((p, i) => {
    const isLast = i === n - 1;
    const over = data[i] > goal && data[i] > 0;
    ctx.beginPath();
    ctx.arc(p.x, p.y, isLast ? 5 : (data[i] > 0 ? 3 : 2), 0, Math.PI * 2);
    ctx.fillStyle = data[i] === 0 ? 'rgba(255,255,255,0.15)' : over ? '#f87171' : (isLast ? '#4ade80' : '#22d3ee');
    ctx.fill();
    if (isLast) {
      ctx.strokeStyle = 'rgba(74,222,128,0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(p.x, p.y, 9, 0, Math.PI * 2); ctx.stroke();
    }
  });
}

function renderDonutChart(breakdown) {
  const canvas = document.getElementById('donutChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const SIZE = 200;
  canvas.width = SIZE; canvas.height = SIZE;
  ctx.clearRect(0, 0, SIZE, SIZE);

  const cx = SIZE/2, cy = SIZE/2, r = 80, inner = 50;
  const catData = Object.entries(breakdown).filter(([, v]) => v.value > 0);
  const total = catData.reduce((s, [, v]) => s + v.value, 0);

  if (total === 0) {
    ctx.fillStyle = 'rgba(240,244,248,0.15)';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, inner, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(7,13,20,0.95)'; ctx.fill();
    ctx.fillStyle = 'rgba(240,244,248,0.4)'; ctx.font = '11px Inter';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('No data yet', cx, cy);
    document.getElementById('donutLegend').innerHTML = '';
    return;
  }

  let startAngle = -Math.PI / 2;
  const legendEl = document.getElementById('donutLegend');
  legendEl.innerHTML = '';

  catData.forEach(([name, { value, color }]) => {
    const frac = value / total;
    const endAngle = startAngle + frac * 2 * Math.PI;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, startAngle, endAngle);
    ctx.closePath(); ctx.fillStyle = color; ctx.fill();
    startAngle = endAngle;

    const pct = Math.round(frac * 100);
    const item = document.createElement('div');
    item.className = 'donut-item';
    item.innerHTML = `<div class="donut-dot" style="background:${color}"></div>
      <span>${name}</span><span class="donut-pct">${pct}%</span>`;
    legendEl.appendChild(item);
  });

  // Inner cutout
  ctx.beginPath(); ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(7,13,20,0.95)'; ctx.fill();

  ctx.fillStyle = '#f0f4f8'; ctx.font = 'bold 17px Space Grotesk, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`${total.toFixed(1)}`, cx, cy - 8);
  ctx.font = '10px Inter'; ctx.fillStyle = 'rgba(240,244,248,0.5)';
  ctx.fillText('kg CO₂', cx, cy + 10);
}

// ─────────────────────────────────────────────────────────────
//  CHALLENGES (real state)
// ─────────────────────────────────────────────────────────────
function renderChallenges() {
  const states = Store.getAllChallengeStates();
  const streak = Store.getStreak();

  // Active challenge banner (first active challenge)
  const activeChal = CHALLENGES_DEF.find(c => {
    const s = states[c.id];
    return s && s.status === 'active';
  }) || CHALLENGES_DEF[0];

  const activeState = states[activeChal.id] || { status: 'active', startDate: Store.todayStr() };
  const daysElapsed = activeState.startDate
    ? Math.max(0, Math.floor((Date.now() - new Date(activeState.startDate + 'T00:00:00').getTime()) / 86400000))
    : 0;
  const progressPct = Math.min((daysElapsed / activeChal.duration) * 100, 100);

  document.getElementById('activeChallengeTitle').textContent = `${activeChal.icon} ${activeChal.title}`;
  document.getElementById('activeChallengeDesc').textContent  = activeChal.desc;
  document.getElementById('activeChallengeProgress').style.width = progressPct + '%';
  document.getElementById('activeChallengeDays').textContent  =
    `${Math.min(daysElapsed, activeChal.duration)} of ${activeChal.duration} day${activeChal.duration > 1 ? 's' : ''} completed`;
  document.getElementById('activeChallengeReward').textContent = activeChal.reward;

  // Challenge grid
  const grid = document.getElementById('challengesGrid');
  grid.innerHTML = CHALLENGES_DEF.map(c => {
    const s = states[c.id] || { status: c.defaultStatus };
    const isActive    = s.status === 'active';
    const isCompleted = s.status === 'completed';
    const isLocked    = s.status === 'locked' || (c.id === 'c6' && streak < 30);

    let btnLabel, btnClass;
    if (isCompleted) { btnLabel = '✅ Completed'; btnClass = 'join-btn completed'; }
    else if (isActive) { btnLabel = '🏃 In Progress'; btnClass = 'join-btn active-chal'; }
    else if (isLocked) { btnLabel = '🔒 Locked'; btnClass = 'join-btn'; }
    else { btnLabel = '+ Join Challenge'; btnClass = 'join-btn'; }

    const lockNote = c.id === 'c6' && isLocked
      ? `<div class="lock-note">Requires 30-day streak (you have ${streak})</div>` : '';

    return `
    <div class="challenge-card ${isCompleted ? 'completed' : ''} ${isLocked ? 'locked' : ''} ${isActive ? 'active-card' : ''}">
      <div class="challenge-card-icon">${c.icon}</div>
      <div class="challenge-card-title">${c.title}</div>
      <div class="challenge-card-desc">${c.desc}</div>
      <div class="challenge-card-saving">${c.saving}</div>
      <div class="challenge-card-reward">${c.reward}</div>
      <div style="margin-top:8px;font-size:0.75rem;color:var(--text-muted)">Duration: ${c.duration} day${c.duration > 1 ? 's' : ''}</div>
      ${lockNote}
      <button class="${btnClass}" style="margin-top:12px"
        onclick="handleChallengeBtn('${c.id}')"
        ${isCompleted || isLocked || isActive ? 'disabled' : ''}>
        ${btnLabel}
      </button>
    </div>`;
  }).join('');
}

window.handleChallengeBtn = function(id) {
  const states = Store.getAllChallengeStates();
  const s = states[id] || { status: CHALLENGES_DEF.find(c => c.id === id)?.defaultStatus || 'available' };
  if (s.status === 'available') {
    Store.joinChallenge(id);
    showToast(`🏃 Challenge started! Check your progress daily.`);
    renderChallenges();
  }
};

window.completeChallengeManual = function(id) {
  Store.completeChallenge(id);
  showToast(`🎉 Challenge complete! Badge awarded.`);
  renderChallenges();
};

function renderLeaderboard() {
  const myAvg = Store.getAvgDaily(7);
  const myProfile = Store.getProfile();
  const myEntry = {
    rank: 0,
    name: `${myProfile?.name || 'You'} (You)`,
    score: myAvg,
    avatar: 'linear-gradient(135deg,#22d3ee,#4ade80)',
    initials: myProfile?.initial || 'Y',
    isMe: true,
  };

  // Insert user in correct rank position
  const community = [...LEADERBOARD_COMMUNITY];
  const combined = [...community, myEntry].sort((a, b) => a.score - b.score);
  combined.forEach((p, i) => { p.rank = i + 1; });

  const list = document.getElementById('leaderboardList');
  const medals = { 1: '🥇', 2: '🥈', 3: '🥉' };
  const rankClass = { 1: 'gold', 2: 'silver', 3: 'bronze' };

  list.innerHTML = combined.map(p => `
    <div class="leaderboard-item ${p.isMe ? 'me' : ''}">
      <div class="lb-rank ${rankClass[p.rank] || ''}">${medals[p.rank] || p.rank}</div>
      <div class="lb-avatar" style="background:${p.avatar}">${p.initials}</div>
      <div class="lb-name">${p.name}${p.isMe ? ' 👈' : ''}</div>
      <div class="lb-score">${p.score.toFixed(1)} kg/day</div>
    </div>
  `).join('');
}

// ─────────────────────────────────────────────────────────────
//  EXPORT CSV
// ─────────────────────────────────────────────────────────────
window.exportCSV = function() {
  const csv = Store.exportCSV();
  const blob = new Blob([csv], { type: 'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url;
  a.download = `ecotrace-export-${Store.todayStr()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('📥 CSV exported successfully!');
};

// ─────────────────────────────────────────────────────────────
//  PROFILE EDIT
// ─────────────────────────────────────────────────────────────
window.openProfileEdit = function() {
  const profile = Store.getProfile();
  const name = prompt('Enter your name:', profile?.name || '');
  if (name !== null && name.trim()) {
    const updated = { ...profile, name: name.trim(), initial: name.trim().charAt(0).toUpperCase() };
    Store.setProfile(updated);
    refreshDashboard();
    showToast('✅ Profile updated!');
  }
};

// ─────────────────────────────────────────────────────────────
//  PERIOD TOGGLE (Progress)
// ─────────────────────────────────────────────────────────────
function initPeriodToggle() {
  document.querySelectorAll('.period-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.period-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.progressPeriod = btn.dataset.period;
      renderProgressCharts();
    });
  });
}

// ─────────────────────────────────────────────────────────────
//  TOAST
// ─────────────────────────────────────────────────────────────
let toastTimer;
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  
  // Announce to screen readers
  announce(msg);
  
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
}
window.showToast = showToast;

// ─────────────────────────────────────────────────────────────
//  DATA EXPORT & REPORTING
// ─────────────────────────────────────────────────────────────
window.exportData = function(format = 'json') {
  const allLogs = Store.getAllLogs();
  if (!allLogs.length) {
    showToast('No data to export');
    return;
  }

  if (format === 'csv') {
    const csv = Store.exportCSV();
    Utils.exportToCSV(allLogs, 'ecotrace-data.csv');
    showToast('✅ Data exported as CSV');
  } else {
    Utils.exportToJSON({
      profile: Store.getProfile(),
      settings: { goal_kg_per_day: Store.getGoal() },
      logs: allLogs,
      exportDate: new Date().toISOString(),
    }, 'ecotrace-data.json');
    showToast('✅ Data exported as JSON');
  }
  
  announce(`Your carbon data has been exported as ${format.toUpperCase()}`);
};

window.getMonthlyReport = function() {
  const now = new Date();
  const yearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  return Store.getMonthlyReport(yearMonth);
};

window.getRecommendations = function() {
  return Store.getPersonalRecommendations();
};

window.getImpactScore = function() {
  return Store.getImpactScore();
};

// ─────────────────────────────────────────────────────────────
//  MOBILE MENU
// ─────────────────────────────────────────────────────────────
document.getElementById('mobileMenuBtn')?.addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
});

// ─────────────────────────────────────────────────────────────
//  NAVIGATION BINDING
// ─────────────────────────────────────────────────────────────
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    navigateTo(item.dataset.page);
  });
});

// ─────────────────────────────────────────────────────────────
//  RESIZE HANDLER
// ─────────────────────────────────────────────────────────────
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (state.currentPage === 'dashboard') {
      renderWeeklyChart(Store.getDailyTotals(7));
    }
    if (state.currentPage === 'progress') renderProgressCharts();
  }, 200);
});

// ─────────────────────────────────────────────────────────────
//  INIT
// ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Setup accessibility features
  setupAccessibility();
  
  // Setup keyboard navigation
  setupKeyboardNav();

  // Onboarding → then app
  initOnboarding(() => {
    refreshDashboard();
    initLogActivity();
    initPeriodToggle();

    // Animate stat bars
    setTimeout(() => {
      document.querySelectorAll('.stat-fill').forEach((bar, i) => {
        const w = bar.style.width;
        bar.style.width = '0';
        setTimeout(() => { bar.style.width = w; }, i * 100 + 300);
      });
    }, 200);
  });
});

// ─────────────────────────────────────────────────────────────
//  ACCESSIBILITY SETUP
// ─────────────────────────────────────────────────────────────
function setupAccessibility() {
  // Add ARIA labels to navigation items
  document.querySelectorAll('.nav-item').forEach(item => {
    const label = item.querySelector('.nav-label')?.textContent || 'Navigation';
    item.setAttribute('role', 'button');
    item.setAttribute('aria-label', `Navigate to ${label}`);
  });

  // Add ARIA live region for announcements
  const liveRegion = document.createElement('div');
  liveRegion.className = 'sr-only';
  liveRegion.setAttribute('role', 'status');
  liveRegion.setAttribute('aria-live', 'polite');
  liveRegion.id = 'announcer';
  document.body.appendChild(liveRegion);

  // Add role to main content area
  const mainContent = document.querySelector('.main-content');
  if (mainContent) {
    mainContent.setAttribute('role', 'main');
  }

  // Add appropriate roles to cards and buttons
  document.querySelectorAll('.glass-card').forEach(card => {
    if (!card.getAttribute('role')) {
      card.setAttribute('role', 'region');
    }
  });
}

// ─────────────────────────────────────────────────────────────
//  KEYBOARD NAVIGATION
// ─────────────────────────────────────────────────────────────
function setupKeyboardNav() {
  // Navigation with Ctrl/Cmd + number keys
  document.addEventListener('keydown', (e) => {
    if (!(e.ctrlKey || e.metaKey)) return;

    const keyMap = {
      '1': 'dashboard',
      '2': 'log',
      '3': 'insights',
      '4': 'progress',
      '5': 'challenges'
    };

    if (keyMap[e.key]) {
      e.preventDefault();
      navigateTo(keyMap[e.key]);
    }
  });

  // Focus management for modals
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const modal = document.querySelector('.log-form-overlay:not(.hidden)');
      if (modal) {
        const closeBtn = modal.querySelector('.close-btn');
        if (closeBtn) closeBtn.click();
      }
    }
  });
}

// ─────────────────────────────────────────────────────────────
//  ANNOUNCEMENT FOR SCREEN READERS
// ─────────────────────────────────────────────────────────────
function announce(message) {
  const announcer = document.getElementById('announcer');
  if (announcer) {
    announcer.textContent = message;
  }
}
