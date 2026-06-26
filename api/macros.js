const { ROTI, YOGURT, MEAT, EGG, MILK, OIL } = require('./program');

// Computes {kcal, protein, fat, fiber, label} for a given log entry input.
// Never trust client-sent macros for the fixed food types — only for
// food-library items and gemini estimates, where the number IS the data.
function computeEntry(body) {
  const type = body.type;
  let m = { kcal: 0, protein: 0, fat: 0, fiber: 0 };
  let label = '';

  if (type === 'water') {
    const ml = Number(body.ml) || 0;
    label = `${ml}ml water`;
    return { type, label, payload: { ml }, ...m };
  }
  if (type === 'zinc') {
    label = 'Zinc tablet (30mg)';
    return { type, label, payload: {}, ...m };
  }
  if (type === 'egg') {
    m = { kcal: EGG.kcal, protein: EGG.protein, fat: EGG.fat, fiber: 0 };
    label = '1 egg';
    return { type, label, payload: {}, ...m };
  }
  if (type === 'roti') {
    const size = ROTI[body.size] ? body.size : 'small';
    const count = Math.max(1, Number(body.count) || 1);
    const r = ROTI[size];
    m = { kcal: r.kcal * count, protein: r.protein * count, fat: r.fat * count, fiber: r.fiber * count };
    label = `${count} ${size} roti`;
    return { type, label, payload: { size, count }, ...m };
  }
  if (type === 'milk') {
    const ml = Number(body.ml) || 0;
    m = { kcal: MILK.kcal * ml, protein: MILK.protein * ml, fat: MILK.fat * ml, fiber: 0 };
    label = `${ml}ml milk`;
    return { type, label, payload: { ml }, ...m };
  }
  if (type === 'yogurt') {
    const subtype = YOGURT[body.subtype] ? body.subtype : 'desi';
    const grams = Number(body.grams) || 0;
    const y = YOGURT[subtype], f = grams / 100;
    m = { kcal: y.kcal * f, protein: y.protein * f, fat: y.fat * f, fiber: 0 };
    label = `${grams}g ${subtype} yogurt`;
    return { type, label, payload: { subtype, grams }, ...m };
  }
  if (type === 'meat') {
    const protein = MEAT[body.protein] ? body.protein : 'chicken';
    const style = OIL[body.style] ? body.style : 'pakistani';
    const grams = Number(body.grams) || 0;
    const p = MEAT[protein], fc = grams / 100, of = OIL[style];
    m = { kcal: p.kcal * fc * of, protein: p.protein * fc, fat: p.fat * fc * of, fiber: 0 };
    label = `${grams}g ${protein} · ${style === 'pakistani' ? 'Pakistani salan' : 'Western style'}`;
    return { type, label, payload: { protein, style, grams }, ...m };
  }
  if (type === 'food') {
    m = { kcal: Number(body.kcal) || 0, protein: Number(body.protein) || 0, fat: Number(body.fat) || 0, fiber: Number(body.fiber) || 0 };
    label = body.name + (body.serving ? ` (${body.serving})` : '');
    return { type, label, payload: { name: body.name, serving: body.serving || '' }, ...m };
  }
  if (type === 'gemini') {
    // Trusted as-is: produced by the photo-estimate endpoint and confirmed by the user.
    m = { kcal: Number(body.kcal) || 0, protein: Number(body.protein) || 0, fat: Number(body.fat) || 0, fiber: Number(body.fiber) || 0 };
    label = body.name || 'Photo estimate';
    return { type, label, payload: { name: body.name, confidence: body.confidence, notes: body.notes }, imageUrl: body.imageUrl || null, confidence: body.confidence || null, ...m };
  }
  throw new Error('Unknown entry type: ' + type);
}

module.exports = { computeEntry };
