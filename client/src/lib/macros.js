export function computeTotals(logs) {
  const t = { water: 0, zinc: 0, eggs: 0, roti: 0, protein: 0, kcal: 0, fat: 0, fiber: 0 };
  logs.forEach((e) => {
    if (e.type === 'water') t.water += e.payload?.ml || 0;
    if (e.type === 'zinc') t.zinc++;
    if (e.type === 'egg') t.eggs++;
    if (e.type === 'roti') t.roti += e.payload?.count || 0;
    t.kcal += Number(e.kcal) || 0;
    t.protein += Number(e.protein) || 0;
    t.fat += Number(e.fat) || 0;
    t.fiber += Number(e.fiber) || 0;
  });
  t.kcal = Math.round(t.kcal);
  t.protein = Math.round(t.protein);
  t.fat = Math.round(t.fat * 10) / 10;
  t.fiber = Math.round(t.fiber * 10) / 10;
  return t;
}

export function weekNum(startDate) {
  if (!startDate) return 1;
  const s = new Date(startDate);
  const d = Math.floor((new Date() - s) / 86400000);
  return Math.max(1, Math.floor(d / 7) + 1);
}

export function weekKey() {
  const d = new Date();
  const j = new Date(d.getFullYear(), 0, 1);
  const w = Math.ceil((((d - j) / 86400000) + j.getDay() + 1) / 7);
  return d.getFullYear() + '-W' + w;
}

export function todayName() {
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()];
}
