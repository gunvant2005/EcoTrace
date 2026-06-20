/* =============================================
   EcoTrace – Application Logic
   ============================================= */

// ---- State ----
const state = {
  currentPage: 'dashboard',
  streak: 7,
  todayTotal: 6.8,
  logEntries: [
    { icon: '🚗', name: 'Petrol Car – commute', detail: '10 km', co2: 2.1, level: 'high' },
    { icon: '🥩', name: 'Beef – dinner', detail: '0.1 kg', co2: 2.7, level: 'high' },
    { icon: '💡', name: 'Electricity – home', detail: '5 kWh', co2: 1.165, level: 'med' },
    { icon: '📦', name: 'Online Delivery', detail: '1 package', co2: 0.5, level: 'low' },
    { icon: '♻️', name: 'Recycling', detail: '0.6 kg', co2: -0.3, level: 'green' },
  ],
  weeklyData: [8.9, 10.2, 7.4, 9.1, 6.8, 7.2, 6.8],
  weeklyLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Today'],
  monthlyData: [11.2, 10.8, 9.4, 8.9, 10.2, 7.4, 9.1, 6.8, 7.2, 8.0, 7.8, 7.1, 6.8, 7.3, 8.1, 7.6, 9.2, 8.4, 7.9, 7.3, 6.5, 7.0, 8.2, 7.7, 6.9, 7.8, 8.3, 7.4, 6.8, 7.2],
  categoryBreakdown: {
    Transport: { value: 2.1, color: '#f87171' },
    Food: { value: 2.9, color: '#f59e0b' },
    Energy: { value: 1.165, color: '#22d3ee' },
    Shopping: { value: 0.5, color: '#818cf8' },
    Other: { value: -0.3, color: '#4ade80' },
  },
  selectedActivity: null,
  progressPeriod: 'week',
  completedInsights: new Set(),
};

// ---- Insights Data ----
const insights = [
  {
    id: 'i1', icon: '🚲', title: 'Bike for Short Trips',
    desc: 'Replace car trips under 5 km with cycling. This is one of the most impactful changes you can make.',
    saving: 'Saves ~0.8 kg CO₂/day', impact: 'high', category: 'Transport',
  },
  {
    id: 'i2', icon: '🥦', title: 'Go Plant-Based 3x/Week',
    desc: 'Substituting just 3 meat meals with plant-based options dramatically cuts food emissions.',
    saving: 'Saves ~1.2 kg CO₂/day', impact: 'high', category: 'Food',
  },
  {
    id: 'i3', icon: '🌡️', title: 'Lower Thermostat by 2°C',
    desc: 'Reducing heating or cooling by 2°C cuts home energy use by up to 10%.',
    saving: 'Saves ~0.3 kg CO₂/day', impact: 'medium', category: 'Energy',
  },
  {
    id: 'i4', icon: '🔌', title: 'Unplug Idle Electronics',
    desc: 'Standby power accounts for 5–10% of home energy use. Unplug when not in use.',
    saving: 'Saves ~0.1 kg CO₂/day', impact: 'low', category: 'Energy',
  },
  {
    id: 'i5', icon: '🚆', title: 'Take the Train',
    desc: 'Rail travel emits 6× less CO₂ than flying. For trips under 600 km, always prefer the train.',
    saving: 'Saves ~15 kg CO₂/trip', impact: 'high', category: 'Transport',
  },
  {
    id: 'i6', icon: '♻️', title: 'Recycle Consistently',
    desc: 'Recycling paper, glass, and plastic prevents landfill methane and saves production energy.',
    saving: 'Saves ~0.5 kg CO₂/day', impact: 'medium', category: 'Waste',
  },
  {
    id: 'i7', icon: '🛍️', title: 'Buy Second-Hand',
    desc: 'One second-hand clothing item saves up to 30 kg CO₂ compared to buying new.',
    saving: 'Saves ~30 kg CO₂/item', impact: 'medium', category: 'Shopping',
  },
  {
    id: 'i8', icon: '💧', title: 'Shorter Showers',
    desc: 'Cutting your shower from 10 to 5 minutes saves both water and heating energy.',
    saving: 'Saves ~0.3 kg CO₂/day', impact: 'low', category: 'Energy',
  },
  {
    id: 'i9', icon: '🍱', title: 'Reduce Food Waste',
    desc: 'About one-third of all food produced is wasted. Plan meals and compost scraps.',
    saving: 'Saves ~0.8 kg CO₂/day', impact: 'medium', category: 'Food',
  },
];

// ---- Challenges Data ----
const challenges = [
  {
    id: 'c1', icon: '🚶', title: 'Walk & Cycle Week',
    desc: 'Use only non-motorized transport for all trips under 3 km for 7 days.',
    reward: '🌿 Green Commuter badge', saving: 'Save ~5.6 kg CO₂',
    duration: '7 days', status: 'available',
  },
  {
    id: 'c2', icon: '🌱', title: 'Zero Waste Weekend',
    desc: 'Produce zero single-use plastic waste for 2 days.',
    reward: '♻️ Waste Warrior badge', saving: 'Save ~1.2 kg CO₂',
    duration: '2 days', status: 'available',
  },
  {
    id: 'c3', icon: '⚡', title: 'Energy Audit',
    desc: 'Reduce home electricity use by 20% compared to your daily average.',
    reward: '💡 Energy Saver badge', saving: 'Save ~2.3 kg CO₂',
    duration: '3 days', status: 'available',
  },
  {
    id: 'c4', icon: '🛒', title: 'Shop Local',
    desc: 'Buy all groceries from local farmers markets or local stores for one week.',
    reward: '🌾 Local Hero badge', saving: 'Save ~3.0 kg CO₂',
    duration: '7 days', status: 'available',
  },
  {
    id: 'c5', icon: '🌳', title: 'Tree Planting',
    desc: 'Plant one tree and log it in EcoTrace.',
    reward: '🌳 Tree Hugger badge', saving: 'Save 21 kg CO₂/year',
    duration: 'Once', status: 'completed',
  },
  {
    id: 'c6', icon: '✈️', title: 'Flight-Free Month',
    desc: 'Avoid all air travel for 30 days and choose train or remote alternatives.',
    reward: '🌍 Earth Ambassador badge', saving: 'Save ~800 kg CO₂',
    duration: '30 days', status: 'locked',
  },
];

// ---- Leaderboard Data ----
const leaderboard = [
  { rank: 1, name: 'Priya S.', score: '3.2 kg/day', avatar: '#22d3ee', initials: 'P' },
  { rank: 2, name: 'Marco D.', score: '4.7 kg/day', avatar: '#4ade80', initials: 'M' },
  { rank: 3, name: 'Lena K.', score: '5.1 kg/day', avatar: '#818cf8', initials: 'L' },
  { rank: 4, name: 'Alex G. (You)', score: '6.8 kg/day', avatar: 'linear-gradient(135deg,#22d3ee,#4ade80)', initials: 'A', isMe: true },
  { rank: 5, name: 'James T.', score: '7.4 kg/day', avatar: '#f59e0b', initials: 'J' },
  { rank: 6, name: 'Amira B.', score: '8.9 kg/day', avatar: '#f87171', initials: 'A' },
];

// ============================================================
//  NAVIGATION
// ============================================================
function navigateTo(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById(`page-${page}`).classList.add('active');
  const navEl = document.getElementById(`nav-${page}`);
  if (navEl) navEl.classList.add('active');
  state.currentPage = page;

  // Trigger chart rendering on first visit
  if (page === 'progress') setTimeout(renderProgressCharts, 100);
  if (page === 'dashboard') setTimeout(renderWeeklyChart, 100);
  if (page === 'challenges') renderLeaderboard();

  // Close mobile sidebar
  document.getElementById('sidebar').classList.remove('open');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    navigateTo(item.dataset.page);
  });
});

// ============================================================
//  DASHBOARD INIT
// ============================================================
function initDashboard() {
  // Date
  const now = new Date();
  document.getElementById('currentDate').textContent =
    now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  // Trees visual
  const treesEl = document.getElementById('treesVisual');
  treesEl.textContent = '🌳'.repeat(3);

  // Animate score ring
  animateRing(state.todayTotal);
  renderWeeklyChart();
}

function animateRing(value) {
  // Max ~20 kg, map to dasharray 515
  const maxKg = 20;
  const circumference = 515;
  const offset = circumference - (Math.min(value, maxKg) / maxKg) * circumference;
  const ring = document.getElementById('scoreRingProgress');
  if (ring) {
    setTimeout(() => {
      ring.style.strokeDashoffset = offset;
    }, 300);
  }

  // Rating
  const ratingEl = document.getElementById('scoreRating');
  if (ratingEl) {
    if (value < 7) {
      ratingEl.textContent = 'Great 🌿';
      ratingEl.className = 'score-rating good';
    } else if (value < 12) {
      ratingEl.textContent = 'Average';
      ratingEl.className = 'score-rating average';
    } else {
      ratingEl.textContent = 'High 🔴';
      ratingEl.className = 'score-rating high';
    }
  }
}

// ============================================================
//  WEEKLY MINI CHART (Dashboard)
// ============================================================
function renderWeeklyChart() {
  const canvas = document.getElementById('weeklyChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.offsetWidth || 600;
  const H = 140;
  canvas.width = W;
  canvas.height = H;
  ctx.clearRect(0, 0, W, H);

  const data = state.weeklyData;
  const labels = state.weeklyLabels;
  const maxVal = 14;
  const pad = { top: 12, bottom: 30, left: 20, right: 20 };
  const chartW = W - pad.left - pad.right;
  const chartH = H - pad.top - pad.bottom;
  const n = data.length;
  const stepX = chartW / (n - 1);

  // Global avg line
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.setLineDash([5, 4]);
  ctx.lineWidth = 1.5;
  const avgY = pad.top + chartH - (12.4 / maxVal) * chartH;
  ctx.beginPath();
  ctx.moveTo(pad.left, avgY);
  ctx.lineTo(pad.left + chartW, avgY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Gradient fill
  const grad = ctx.createLinearGradient(0, pad.top, 0, H);
  grad.addColorStop(0, 'rgba(34,211,238,0.25)');
  grad.addColorStop(1, 'rgba(34,211,238,0)');

  // Points
  const pts = data.map((v, i) => ({
    x: pad.left + i * stepX,
    y: pad.top + chartH - (v / maxVal) * chartH,
  }));

  // Area
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    const cp1x = (pts[i-1].x + pts[i].x) / 2;
    ctx.bezierCurveTo(cp1x, pts[i-1].y, cp1x, pts[i].y, pts[i].x, pts[i].y);
  }
  ctx.lineTo(pts[n-1].x, H - pad.bottom);
  ctx.lineTo(pts[0].x, H - pad.bottom);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Line
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    const cp1x = (pts[i-1].x + pts[i].x) / 2;
    ctx.bezierCurveTo(cp1x, pts[i-1].y, cp1x, pts[i].y, pts[i].x, pts[i].y);
  }
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Labels + dots
  ctx.font = '11px Inter, sans-serif';
  ctx.textAlign = 'center';
  pts.forEach((p, i) => {
    // dot
    ctx.beginPath();
    ctx.arc(p.x, p.y, i === n - 1 ? 5 : 3.5, 0, Math.PI * 2);
    ctx.fillStyle = i === n - 1 ? '#4ade80' : '#22d3ee';
    ctx.fill();
    if (i === n - 1) {
      ctx.strokeStyle = 'rgba(74,222,128,0.4)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 8, 0, Math.PI * 2);
      ctx.stroke();
    }
    // label
    ctx.fillStyle = i === n - 1 ? '#4ade80' : 'rgba(240,244,248,0.4)';
    ctx.fillText(labels[i], p.x, H - 4);
  });
}

// ============================================================
//  PROGRESS CHARTS
// ============================================================
function renderProgressCharts() {
  renderMainProgressChart();
  renderDonutChart();
}

function renderMainProgressChart() {
  const canvas = document.getElementById('progressChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.offsetWidth || 700;
  const H = 220;
  canvas.width = W;
  canvas.height = H;
  ctx.clearRect(0, 0, W, H);

  const isMonth = state.progressPeriod === 'month';
  const data = isMonth ? state.monthlyData : state.weeklyData;
  const labels = isMonth
    ? data.map((_, i) => i % 5 === 0 ? `Day ${i + 1}` : '')
    : state.weeklyLabels;

  const maxVal = 14;
  const pad = { top: 20, bottom: 36, left: 44, right: 20 };
  const chartW = W - pad.left - pad.right;
  const chartH = H - pad.top - pad.bottom;
  const n = data.length;
  const stepX = chartW / (n - 1);

  // Grid lines
  [0, 0.25, 0.5, 0.75, 1].forEach(frac => {
    const y = pad.top + chartH * (1 - frac);
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.left, y); ctx.lineTo(pad.left + chartW, y);
    ctx.stroke();
    ctx.fillStyle = 'rgba(240,244,248,0.3)';
    ctx.font = '10px Inter';
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.round(maxVal * frac)}`, pad.left - 6, y + 4);
  });

  // Global avg
  const avgY = pad.top + chartH - (12.4 / maxVal) * chartH;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.setLineDash([5, 4]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad.left, avgY); ctx.lineTo(pad.left + chartW, avgY);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.font = '10px Inter';
  ctx.textAlign = 'left';
  ctx.fillText('Global avg', pad.left + 4, avgY - 4);

  const pts = data.map((v, i) => ({
    x: pad.left + i * stepX,
    y: pad.top + chartH - (Math.min(v, maxVal) / maxVal) * chartH,
  }));

  // Fill gradient
  const grad = ctx.createLinearGradient(0, pad.top, 0, H);
  grad.addColorStop(0, 'rgba(34,211,238,0.2)');
  grad.addColorStop(1, 'rgba(34,211,238,0)');

  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    const cp1x = (pts[i-1].x + pts[i].x) / 2;
    ctx.bezierCurveTo(cp1x, pts[i-1].y, cp1x, pts[i].y, pts[i].x, pts[i].y);
  }
  ctx.lineTo(pts[n-1].x, H - pad.bottom);
  ctx.lineTo(pts[0].x, H - pad.bottom);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    const cp1x = (pts[i-1].x + pts[i].x) / 2;
    ctx.bezierCurveTo(cp1x, pts[i-1].y, cp1x, pts[i].y, pts[i].x, pts[i].y);
  }
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Labels
  ctx.fillStyle = 'rgba(240,244,248,0.4)';
  ctx.font = '10px Inter';
  ctx.textAlign = 'center';
  labels.forEach((lbl, i) => {
    if (lbl) ctx.fillText(lbl, pts[i].x, H - 4);
  });

  // Last point
  const last = pts[pts.length - 1];
  ctx.beginPath();
  ctx.arc(last.x, last.y, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#4ade80'; ctx.fill();
  ctx.strokeStyle = 'rgba(74,222,128,0.4)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(last.x, last.y, 9, 0, Math.PI * 2); ctx.stroke();
}

function renderDonutChart() {
  const canvas = document.getElementById('donutChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const SIZE = 200;
  canvas.width = SIZE; canvas.height = SIZE;
  ctx.clearRect(0, 0, SIZE, SIZE);

  const cx = SIZE / 2, cy = SIZE / 2, r = 80, inner = 50;
  const catData = Object.entries(state.categoryBreakdown);
  const positiveTotal = catData.reduce((s, [, v]) => s + Math.max(0, v.value), 0);

  let startAngle = -Math.PI / 2;
  const legendEl = document.getElementById('donutLegend');
  legendEl.innerHTML = '';

  catData.forEach(([name, { value, color }]) => {
    if (value <= 0) return;
    const frac = value / positiveTotal;
    const endAngle = startAngle + frac * 2 * Math.PI;

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, startAngle, endAngle);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();

    // Cut inner circle
    startAngle = endAngle;

    // Legend
    const pct = Math.round(frac * 100);
    const item = document.createElement('div');
    item.className = 'donut-item';
    item.innerHTML = `<div class="donut-dot" style="background:${color}"></div>
      <span>${name}</span><span class="donut-pct">${pct}%</span>`;
    legendEl.appendChild(item);
  });

  // Inner circle cutout
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(7,13,20,0.95)';
  ctx.fill();

  // Center text
  ctx.fillStyle = '#f0f4f8';
  ctx.font = 'bold 18px Space Grotesk, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${positiveTotal.toFixed(1)}`, cx, cy - 8);
  ctx.font = '10px Inter, sans-serif';
  ctx.fillStyle = 'rgba(240,244,248,0.5)';
  ctx.fillText('kg CO₂', cx, cy + 10);
}

// ============================================================
//  LOG ACTIVITY
// ============================================================
function initLogActivity() {
  // Category switcher
  document.querySelectorAll('.cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.log-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`panel-${btn.dataset.cat}`).classList.add('active');
    });
  });

  // Activity cards – open form
  document.querySelectorAll('.activity-card').forEach(card => {
    card.addEventListener('click', () => openLogForm(card));
  });

  // Close form
  document.getElementById('closeLogForm').addEventListener('click', closeLogForm);
  document.getElementById('logFormOverlay').addEventListener('click', e => {
    if (e.target === document.getElementById('logFormOverlay')) closeLogForm();
  });

  // Amount input – live preview
  document.getElementById('logAmount').addEventListener('input', updateEmissionsPreview);

  // Submit
  document.getElementById('submitLogEntry').addEventListener('click', submitLogEntry);
}

function openLogForm(card) {
  state.selectedActivity = {
    icon: card.querySelector('.activity-icon').textContent,
    name: card.querySelector('.activity-name').textContent,
    factor: parseFloat(card.dataset.factor),
    unit: card.dataset.unit,
    activity: card.dataset.activity,
  };
  document.getElementById('logFormIcon').textContent = state.selectedActivity.icon;
  document.getElementById('logFormTitle').textContent = state.selectedActivity.name;
  document.getElementById('logFormFactor').textContent =
    `${state.selectedActivity.factor} kg CO₂ per ${state.selectedActivity.unit}`;
  document.getElementById('logUnitLabel').textContent = state.selectedActivity.unit;
  document.getElementById('logAmount').value = '';
  document.getElementById('logNote').value = '';
  document.getElementById('emissionsPreview').textContent = '0.00 kg CO₂';
  document.getElementById('logFormOverlay').classList.remove('hidden');
}

function closeLogForm() {
  document.getElementById('logFormOverlay').classList.add('hidden');
  state.selectedActivity = null;
}

function updateEmissionsPreview() {
  if (!state.selectedActivity) return;
  const amt = parseFloat(document.getElementById('logAmount').value) || 0;
  const co2 = amt * state.selectedActivity.factor;
  const preview = document.getElementById('emissionsPreview');
  preview.textContent = `${co2.toFixed(3)} kg CO₂`;
  preview.style.color = co2 < 0 ? '#4ade80' : co2 > 2 ? '#f87171' : '#22d3ee';
}

function submitLogEntry() {
  if (!state.selectedActivity) return;
  const amt = parseFloat(document.getElementById('logAmount').value);
  if (!amt || amt <= 0) {
    showToast('⚠️ Please enter a valid amount.');
    return;
  }
  const note = document.getElementById('logNote').value || state.selectedActivity.name;
  const co2 = parseFloat((amt * state.selectedActivity.factor).toFixed(3));

  // Add to entries
  const entry = {
    icon: state.selectedActivity.icon,
    name: `${state.selectedActivity.name}${note ? ' – ' + note : ''}`,
    detail: `${amt} ${state.selectedActivity.unit}`,
    co2,
    level: co2 < 0 ? 'green' : co2 < 0.5 ? 'low' : co2 < 2 ? 'med' : 'high',
  };
  state.logEntries.unshift(entry);
  state.todayTotal = parseFloat((state.todayTotal + co2).toFixed(3));

  renderLogEntries();
  closeLogForm();
  updateDashboardScore();
  showToast(`✅ Logged: ${co2 >= 0 ? '+' : ''}${co2} kg CO₂`);
}

function renderLogEntries() {
  const container = document.getElementById('logEntries');
  container.innerHTML = state.logEntries.map(e => `
    <div class="log-entry-item">
      <span class="entry-icon">${e.icon}</span>
      <div class="entry-body">
        <div class="entry-name">${e.name}</div>
        <div class="entry-detail">${e.detail}</div>
      </div>
      <div class="entry-co2 ${e.level}">${e.co2 >= 0 ? '' : ''}${e.co2.toFixed(2)} kg</div>
    </div>
  `).join('');

  // Update total badge
  document.getElementById('logTotalBadge').innerHTML =
    `Total: <strong>${state.todayTotal.toFixed(2)} kg CO₂</strong>`;
}

function updateDashboardScore() {
  const el = document.getElementById('dashScore');
  if (el) el.textContent = state.todayTotal.toFixed(1);
  animateRing(state.todayTotal);
}

// ============================================================
//  INSIGHTS
// ============================================================
function renderInsights() {
  const grid = document.getElementById('insightsGrid');
  grid.innerHTML = insights.map(ins => {
    const done = state.completedInsights.has(ins.id);
    return `
    <div class="insight-card ${ins.impact}-impact" id="ins-${ins.id}">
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

  // Impact calculator
  initCalculator();
}

function markInsightDone(id) {
  state.completedInsights.add(id);
  const btn = document.querySelector(`#ins-${id} .done-btn`);
  if (btn) {
    btn.textContent = '✅ Done!';
    btn.classList.add('done');
    btn.disabled = true;
  }
  showToast('🌿 Great job! Insight marked as done.');
}

function initCalculator() {
  const update = () => {
    const drive = parseInt(document.getElementById('calcDrive').value);
    const meat = parseInt(document.getElementById('calcMeat').value);
    const energy = parseInt(document.getElementById('calcEnergy').value);

    document.getElementById('calcDriveVal').textContent = `${drive} km/day`;
    document.getElementById('calcMeatVal').textContent = `${meat} meals/week`;
    document.getElementById('calcEnergyVal').textContent = `${energy} kWh/day`;

    const driveSave = Math.round(drive * 0.21 * 365);
    const meatSave = Math.round(meat * (27 * 0.15) * 52);
    const energySave = Math.round(energy * 0.233 * 365);
    const total = driveSave + meatSave + energySave;
    const trees = Math.round(total / 21);

    document.getElementById('calcDriveSave').textContent = `Save ~${driveSave.toLocaleString()} kg CO₂/year`;
    document.getElementById('calcMeatSave').textContent = `Save ~${meatSave.toLocaleString()} kg CO₂/year`;
    document.getElementById('calcEnergySave').textContent = `Save ~${energySave.toLocaleString()} kg CO₂/year`;
    document.getElementById('calcTotalSave').textContent = `${total.toLocaleString()} kg CO₂/year`;
    document.getElementById('calcTotalEquiv').textContent = `≈ ${trees} trees worth of CO₂ absorbed`;
  };

  ['calcDrive', 'calcMeat', 'calcEnergy'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', update);
  });
  update();
}

// ============================================================
//  CHALLENGES
// ============================================================
function renderChallenges() {
  const grid = document.getElementById('challengesGrid');
  grid.innerHTML = challenges.map(c => {
    const isCompleted = c.status === 'completed';
    const isLocked = c.status === 'locked';
    return `
    <div class="challenge-card ${isCompleted ? 'completed' : ''} ${isLocked ? 'locked' : ''}">
      <div class="challenge-card-icon">${c.icon}</div>
      <div class="challenge-card-title">${c.title}</div>
      <div class="challenge-card-desc">${c.desc}</div>
      <div class="challenge-card-saving">${c.saving}</div>
      <div class="challenge-card-reward">${c.reward}</div>
      <div style="margin-top:12px;font-size:0.75rem;color:var(--text-muted)">Duration: ${c.duration}</div>
      <button class="join-btn ${isCompleted ? 'completed' : ''}" style="margin-top:12px"
        onclick="joinChallenge('${c.id}')" ${isCompleted || isLocked ? 'disabled' : ''}>
        ${isCompleted ? '✅ Completed' : isLocked ? '🔒 Locked' : '+ Join Challenge'}
      </button>
    </div>`;
  }).join('');
}

function joinChallenge(id) {
  const c = challenges.find(x => x.id === id);
  if (!c || c.status !== 'available') return;
  showToast(`🏃 Challenge started: ${c.title}`);
  c.status = 'active';
  renderChallenges();
}

function renderLeaderboard() {
  const list = document.getElementById('leaderboardList');
  const rankColors = { 1: 'gold', 2: 'silver', 3: 'bronze' };
  list.innerHTML = leaderboard.map(p => `
    <div class="leaderboard-item ${p.isMe ? 'me' : ''}">
      <div class="lb-rank ${rankColors[p.rank] || ''}">${p.rank === 1 ? '🥇' : p.rank === 2 ? '🥈' : p.rank === 3 ? '🥉' : p.rank}</div>
      <div class="lb-avatar" style="background:${p.avatar}">${p.initials}</div>
      <div class="lb-name">${p.name}${p.isMe ? ' 👈' : ''}</div>
      <div class="lb-score">${p.score}</div>
    </div>
  `).join('');
}

// ============================================================
//  PERIOD TOGGLE (Progress)
// ============================================================
function initPeriodToggle() {
  document.querySelectorAll('.period-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.period-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.progressPeriod = btn.dataset.period;

      if (state.progressPeriod === 'week') {
        document.getElementById('progressReduction').textContent = '18%';
        document.getElementById('progressAvgDay').textContent = '7.2 kg';
        document.getElementById('progressSaved').textContent = '12.4 kg';
      } else {
        document.getElementById('progressReduction').textContent = '32%';
        document.getElementById('progressAvgDay').textContent = '8.1 kg';
        document.getElementById('progressSaved').textContent = '128 kg';
      }

      renderMainProgressChart();
    });
  });
}

// ============================================================
//  TOAST
// ============================================================
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3200);
}

// ============================================================
//  MOBILE MENU
// ============================================================
document.getElementById('mobileMenuBtn').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
});

// ============================================================
//  RESIZE HANDLER
// ============================================================
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (state.currentPage === 'dashboard') renderWeeklyChart();
    if (state.currentPage === 'progress') renderProgressCharts();
  }, 200);
});

// ============================================================
//  INIT
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  initDashboard();
  initLogActivity();
  renderInsights();
  renderChallenges();
  renderLeaderboard();
  initPeriodToggle();

  // Animate stat bars with delay
  setTimeout(() => {
    document.querySelectorAll('.stat-fill').forEach((bar, i) => {
      const w = bar.style.width;
      bar.style.width = '0';
      setTimeout(() => { bar.style.width = w; }, i * 100);
    });
  }, 400);
});
