/**
 * EcoTrace Store — localStorage-backed data layer
 * All app state persists here and survives page refresh.
 */

const STORE_KEY = 'ecotrace_v1';

// ── Default store shape ──────────────────────────────────────
const DEFAULT_STORE = {
  version: 1,
  profile: null,          // null = onboarding not completed
  logs: [],               // all activity log entries
  challenges: {},         // { challengeId: { status, startDate, completedDate } }
  completedInsights: [],  // array of insight ids
  badges: [],             // array of badge ids earned
  settings: {
    goal_kg_per_day: 7,
  },
};

// ── Load / Save ──────────────────────────────────────────────
export function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return structuredClone(DEFAULT_STORE);
    const parsed = JSON.parse(raw);
    // Merge to ensure new fields exist if schema evolves
    return { ...structuredClone(DEFAULT_STORE), ...parsed };
  } catch {
    return structuredClone(DEFAULT_STORE);
  }
}

export function saveStore(store) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch (e) {
    console.warn('EcoTrace: localStorage save failed', e);
  }
}

// ── Helpers ──────────────────────────────────────────────────
export function todayStr() {
  return new Date().toISOString().split('T')[0];
}

export function dateStr(date) {
  return date.toISOString().split('T')[0];
}

function getPastNDates(n) {
  const dates = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dates.push(dateStr(d));
  }
  return dates;
}

// ── Profile ──────────────────────────────────────────────────
export function getProfile() {
  return loadStore().profile;
}

export function setProfile(profile) {
  const store = loadStore();
  store.profile = profile;
  saveStore(store);
}

export function isOnboarded() {
  return !!loadStore().profile;
}

// ── Goal ─────────────────────────────────────────────────────
export function getGoal() {
  return loadStore().settings.goal_kg_per_day || 7;
}

export function setGoal(kg) {
  const store = loadStore();
  store.settings.goal_kg_per_day = kg;
  saveStore(store);
}

// ── Logs ─────────────────────────────────────────────────────
export function getAllLogs() {
  return loadStore().logs;
}

export function getTodayLogs() {
  const today = todayStr();
  return loadStore().logs.filter(l => l.date === today);
}

export function getLogsByDate(dateString) {
  return loadStore().logs.filter(l => l.date === dateString);
}

export function getTodayTotal() {
  return getTodayLogs().reduce((sum, l) => sum + l.co2, 0);
}

export function addLog(entry) {
  const store = loadStore();
  store.logs.unshift({ ...entry, id: entry.id || crypto.randomUUID() });
  saveStore(store);
  // Check and award badges after each log
  checkBadges(store);
}

export function deleteLog(id) {
  const store = loadStore();
  store.logs = store.logs.filter(l => l.id !== id);
  saveStore(store);
}

export function clearTodayLogs() {
  const store = loadStore();
  const today = todayStr();
  store.logs = store.logs.filter(l => l.date !== today);
  saveStore(store);
}

/**
 * Returns array of {date, total} for the last N days (index 0 = oldest).
 */
export function getDailyTotals(n) {
  const dates = getPastNDates(n);
  const logs = loadStore().logs;
  return dates.map(date => {
    const dayLogs = logs.filter(l => l.date === date);
    const total = dayLogs.reduce((sum, l) => sum + l.co2, 0);
    return { date, total: parseFloat(total.toFixed(3)) };
  });
}

/**
 * Returns { category: { value, color } } for a given date (default: today).
 */
const CAT_COLORS = {
  Transport: '#f87171',
  Food:      '#f59e0b',
  Energy:    '#22d3ee',
  Shopping:  '#818cf8',
  Other:     '#4ade80',
};

export function getCategoryBreakdown(date) {
  const d = date || todayStr();
  const logs = getLogsByDate(d);
  const breakdown = {};
  Object.keys(CAT_COLORS).forEach(cat => {
    const val = logs
      .filter(l => l.category === cat)
      .reduce((s, l) => s + l.co2, 0);
    breakdown[cat] = { value: parseFloat(val.toFixed(3)), color: CAT_COLORS[cat] };
  });
  return breakdown;
}

/**
 * Returns the current login streak (consecutive days with at least one log).
 */
export function getStreak() {
  const logs = loadStore().logs;
  if (!logs.length) return 0;

  const datesWithLogs = new Set(logs.map(l => l.date));
  let streak = 0;
  const today = new Date();

  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const ds = dateStr(d);
    if (datesWithLogs.has(ds)) {
      streak++;
    } else {
      // Allow a gap of 1 day only for today (user hasn't logged yet today)
      if (i === 0) continue;
      break;
    }
  }
  return streak;
}

/**
 * Monthly total CO₂ (current calendar month).
 */
export function getMonthlyTotal() {
  const now = new Date();
  const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const logs = loadStore().logs;
  return logs
    .filter(l => l.date.startsWith(ym))
    .reduce((s, l) => s + l.co2, 0);
}

/**
 * How many kg saved vs global avg this week (7-day window).
 */
export function getWeeklySaving() {
  const GLOBAL_AVG_PER_DAY = 12.4;
  const totals = getDailyTotals(7);
  const myTotal = totals.reduce((s, d) => s + d.total, 0);
  const globalTotal = GLOBAL_AVG_PER_DAY * 7;
  return Math.max(0, parseFloat((globalTotal - myTotal).toFixed(2)));
}

/**
 * Average daily CO₂ over last N days.
 */
export function getAvgDaily(n) {
  const totals = getDailyTotals(n);
  const withLogs = totals.filter(d => d.total > 0);
  if (!withLogs.length) return 0;
  const sum = withLogs.reduce((s, d) => s + d.total, 0);
  return parseFloat((sum / withLogs.length).toFixed(2));
}

/**
 * Weekly reduction % (this week vs last week).
 */
export function getWeeklyReduction() {
  const allTotals = getDailyTotals(14);
  const lastWeek = allTotals.slice(0, 7).reduce((s, d) => s + d.total, 0);
  const thisWeek = allTotals.slice(7).reduce((s, d) => s + d.total, 0);
  if (!lastWeek) return 0;
  const pct = ((lastWeek - thisWeek) / lastWeek) * 100;
  return parseFloat(pct.toFixed(1));
}

/**
 * Export all logs as CSV string.
 */
export function exportCSV() {
  const logs = getAllLogs();
  const header = ['Date', 'Category', 'Activity', 'Amount', 'Unit', 'CO2_kg', 'Note'].join(',');
  const rows = logs.map(l => [
    l.date,
    l.category,
    l.activity,
    l.amount,
    l.unit,
    l.co2,
    `"${(l.note || '').replace(/"/g, '""')}"`,
  ].join(','));
  return [header, ...rows].join('\n');
}

// ── Challenges ───────────────────────────────────────────────
export function getChallengeState(id) {
  return loadStore().challenges[id] || { status: 'available' };
}

export function getAllChallengeStates() {
  return loadStore().challenges;
}

export function setChallengeState(id, state) {
  const store = loadStore();
  store.challenges[id] = state;
  saveStore(store);
}

export function joinChallenge(id) {
  setChallengeState(id, { status: 'active', startDate: todayStr() });
}

export function completeChallenge(id) {
  setChallengeState(id, {
    ...getChallengeState(id),
    status: 'completed',
    completedDate: todayStr(),
  });
}

// ── Insights ─────────────────────────────────────────────────
export function getCompletedInsights() {
  return new Set(loadStore().completedInsights);
}

export function markInsightComplete(id) {
  const store = loadStore();
  if (!store.completedInsights.includes(id)) {
    store.completedInsights.push(id);
    saveStore(store);
  }
}

// ── Badges ───────────────────────────────────────────────────
export function getEarnedBadges() {
  return new Set(loadStore().badges);
}

export function awardBadge(id) {
  const store = loadStore();
  if (!store.badges.includes(id)) {
    store.badges.push(id);
    saveStore(store);
    return true; // newly awarded
  }
  return false;
}

/**
 * Auto-check and award badges based on current data.
 * Returns array of newly-awarded badge ids.
 */
export function checkBadges(storeArg) {
  const store = storeArg || loadStore();
  const newBadges = [];

  const totalLogs = store.logs.length;
  const streak = getStreak();
  const monthly = store.logs
    .filter(l => l.date.startsWith(new Date().toISOString().slice(0, 7)))
    .reduce((s, l) => s + l.co2, 0);

  const rules = [
    { id: 'first-step',   condition: () => totalLogs >= 1 },
    { id: 'green-day',    condition: () => getTodayTotal() < 5 },
    { id: 'hot-streak',   condition: () => streak >= 7 },
    { id: 'streak-30',    condition: () => streak >= 30 },
    { id: 'tree-hugger',  condition: () => store.logs.some(l => l.activity === 'tree-plant') },
    { id: 'plant-pioneer',condition: () => {
        const completed = store.challenges['c0'];
        return completed && completed.status === 'completed';
    }},
    { id: 'low-month',    condition: () => monthly > 0 && monthly < 120 }, // < 4 kg/day avg
  ];

  rules.forEach(({ id, condition }) => {
    if (!store.badges.includes(id) && condition()) {
      store.badges.push(id);
      newBadges.push(id);
    }
  });

  if (newBadges.length) saveStore(store);
  return newBadges;
}

// ── Seed demo data (first-time, optional) ────────────────────
export function seedDemoData(profileName) {
  const store = loadStore();
  if (store.logs.length) return; // don't overwrite real data

  const today = todayStr();
  const yesterday = dateStr(new Date(Date.now() - 86400000));
  const twoDaysAgo = dateStr(new Date(Date.now() - 2 * 86400000));
  const threeDaysAgo = dateStr(new Date(Date.now() - 3 * 86400000));

  store.logs = [
    // Today
    { id: crypto.randomUUID(), date: today, category: 'Transport', activity: 'car-petrol', icon: '🚗', name: 'Petrol Car – morning commute', amount: 12, unit: 'km', co2: 2.52, note: 'commute', ts: Date.now() - 3600000 },
    { id: crypto.randomUUID(), date: today, category: 'Food', activity: 'chicken', icon: '🍗', name: 'Chicken – lunch', amount: 0.15, unit: 'kg', co2: 1.035, note: 'lunch', ts: Date.now() - 7200000 },
    { id: crypto.randomUUID(), date: today, category: 'Energy', activity: 'electricity', icon: '💡', name: 'Electricity – home', amount: 5, unit: 'kWh', co2: 1.165, note: 'home use', ts: Date.now() - 10800000 },
    { id: crypto.randomUUID(), date: today, category: 'Other', activity: 'recycling', icon: '♻️', name: 'Recycling', amount: 0.5, unit: 'kg', co2: -0.25, note: '', ts: Date.now() - 14400000 },
    // Yesterday
    { id: crypto.randomUUID(), date: yesterday, category: 'Transport', activity: 'bus', icon: '🚌', name: 'Bus – commute', amount: 20, unit: 'km', co2: 1.78, note: '', ts: Date.now() - 90000000 },
    { id: crypto.randomUUID(), date: yesterday, category: 'Food', activity: 'vegetables', icon: '🥦', name: 'Vegetables – dinner', amount: 0.3, unit: 'kg', co2: 0.6, note: '', ts: Date.now() - 93600000 },
    { id: crypto.randomUUID(), date: yesterday, category: 'Energy', activity: 'electricity', icon: '💡', name: 'Electricity', amount: 6, unit: 'kWh', co2: 1.398, note: '', ts: Date.now() - 97200000 },
    // 2 days ago
    { id: crypto.randomUUID(), date: twoDaysAgo, category: 'Transport', activity: 'car-petrol', icon: '🚗', name: 'Petrol Car – errands', amount: 25, unit: 'km', co2: 5.25, note: '', ts: Date.now() - 180000000 },
    { id: crypto.randomUUID(), date: twoDaysAgo, category: 'Food', activity: 'beef', icon: '🥩', name: 'Beef – dinner', amount: 0.15, unit: 'kg', co2: 4.05, note: '', ts: Date.now() - 183600000 },
    { id: crypto.randomUUID(), date: twoDaysAgo, category: 'Shopping', activity: 'online-delivery', icon: '📦', name: 'Online Delivery', amount: 2, unit: 'package', co2: 1.0, note: '', ts: Date.now() - 187200000 },
    // 3 days ago
    { id: crypto.randomUUID(), date: threeDaysAgo, category: 'Transport', activity: 'train', icon: '🚆', name: 'Train – work trip', amount: 80, unit: 'km', co2: 3.28, note: '', ts: Date.now() - 266000000 },
    { id: crypto.randomUUID(), date: threeDaysAgo, category: 'Food', activity: 'plant-protein', icon: '🫘', name: 'Plant Protein – lunch', amount: 0.2, unit: 'kg', co2: 0.18, note: '', ts: Date.now() - 270000000 },
    { id: crypto.randomUUID(), date: threeDaysAgo, category: 'Other', activity: 'composting', icon: '🌱', name: 'Composting', amount: 0.4, unit: 'kg', co2: -0.12, note: '', ts: Date.now() - 273600000 },
  ];

  store.challenges = {
    'c0': { status: 'active', startDate: threeDaysAgo },
  };

  saveStore(store);
  checkBadges(store);
}

// ── Analytics & Reporting ──────────────────────────────────
/**
 * Get comprehensive monthly report
 */
export function getMonthlyReport(yearMonth) {
  const logs = loadStore().logs.filter(l => l.date.startsWith(yearMonth));
  const breakdown = {};
  const daily = [];

  logs.forEach(log => {
    // Category breakdown
    if (!breakdown[log.category]) {
      breakdown[log.category] = { count: 0, co2: 0, unit: log.unit };
    }
    breakdown[log.category].count++;
    breakdown[log.category].co2 += log.co2;

    // Daily totals
    const idx = daily.findIndex(d => d.date === log.date);
    if (idx >= 0) {
      daily[idx].co2 += log.co2;
      daily[idx].count++;
    } else {
      daily.push({ date: log.date, co2: log.co2, count: 1 });
    }
  });

  return {
    month: yearMonth,
    total: parseFloat(logs.reduce((s, l) => s + l.co2, 0).toFixed(2)),
    entries: logs.length,
    categoryBreakdown: breakdown,
    dailyBreakdown: daily.sort((a, b) => a.date.localeCompare(b.date)),
    average: logs.length > 0 ? parseFloat((logs.reduce((s, l) => s + l.co2, 0) / logs.length).toFixed(2)) : 0,
  };
}

/**
 * Get comparison between two periods
 */
export function getPeriodComparison(startDate, endDate, compareStartDate, compareEndDate) {
  const logs1 = loadStore().logs.filter(l => l.date >= startDate && l.date <= endDate);
  const logs2 = loadStore().logs.filter(l => l.date >= compareStartDate && l.date <= compareEndDate);

  const total1 = logs1.reduce((s, l) => s + l.co2, 0);
  const total2 = logs2.reduce((s, l) => s + l.co2, 0);
  const diff = parseFloat((total1 - total2).toFixed(2));
  const percentChange = total2 === 0 ? 0 : parseFloat(((diff / total2) * 100).toFixed(1));

  return {
    period1: { start: startDate, end: endDate, total: parseFloat(total1.toFixed(2)), entries: logs1.length },
    period2: { start: compareStartDate, end: compareEndDate, total: parseFloat(total2.toFixed(2)), entries: logs2.length },
    diff,
    percentChange,
    improved: diff < 0,
  };
}

/**
 * Get top activities by CO2 impact
 */
export function getTopActivities(n = 5) {
  const logs = loadStore().logs;
  const activityMap = {};

  logs.forEach(log => {
    const key = log.activity;
    if (!activityMap[key]) {
      activityMap[key] = { name: log.name, icon: log.icon, count: 0, co2: 0, unit: log.unit };
    }
    activityMap[key].count++;
    activityMap[key].co2 += log.co2;
  });

  return Object.entries(activityMap)
    .map(([id, data]) => ({ id, ...data }))
    .sort((a, b) => b.co2 - a.co2)
    .slice(0, n);
}

/**
 * Get most sustainable activities
 */
export function getMostSustainableActivities(n = 5) {
  const logs = loadStore().logs;
  const activityMap = {};

  logs.forEach(log => {
    const key = log.activity;
    if (!activityMap[key]) {
      activityMap[key] = { name: log.name, icon: log.icon, count: 0, co2: 0, unit: log.unit };
    }
    activityMap[key].count++;
    activityMap[key].co2 += log.co2;
  });

  return Object.entries(activityMap)
    .map(([id, data]) => ({ id, ...data }))
    .filter(a => a.co2 < 0)
    .sort((a, b) => a.co2 - b.co2)
    .slice(0, n);
}

/**
 * Get impact score (0-100) based on usage patterns
 */
export function getImpactScore() {
  const goal = getGoal();
  const avgDaily = getAvgDaily(30);
  const percentOfGoal = goal > 0 ? Math.min((avgDaily / goal) * 100, 100) : 50;
  
  // Score: 100 = at/below goal, lower as you exceed
  const score = Math.max(0, 100 - (percentOfGoal - 100) * 2);
  return Math.round(score);
}

/**
 * Personalized recommendation based on user data
 */
export function getPersonalRecommendations() {
  const topActivities = getTopActivities(3);
  const monthlyTotal = getMonthlyTotal();
  const goal = getGoal();
  const monthlyGoal = goal * 30;
  
  const recommendations = [];

  // Top activity recommendation
  if (topActivities.length > 0) {
    const top = topActivities[0];
    const suggestedReduction = Math.round(top.co2 * 0.2);
    recommendations.push({
      priority: 'high',
      category: top.id,
      message: `Your biggest contributor is "${top.name}". Reducing by just 20% saves ~${suggestedReduction} kg CO₂/month.`,
      icon: top.icon,
    });
  }

  // Overall trend
  if (monthlyTotal > monthlyGoal) {
    const excess = monthlyTotal - monthlyGoal;
    recommendations.push({
      priority: 'high',
      category: 'overall',
      message: `You're ${Math.round(excess)} kg over goal this month. Focus on your top 2 categories.`,
      icon: '📈',
    });
  } else {
    recommendations.push({
      priority: 'low',
      category: 'overall',
      message: `You're on track! Keep up the great work.`,
      icon: '✨',
    });
  }

  return recommendations;
}
