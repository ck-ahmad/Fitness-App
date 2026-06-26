import React, { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api.js';
import { computeTotals } from '../lib/macros.js';

export default function Fuel({ settings, date, logs, refreshLogs, showToast }) {
  const t = computeTotals(logs);
  const [mealPlan, setMealPlan] = useState([]);
  const [foodLibrary, setFoodLibrary] = useState([]);

  const [rotiSize, setRotiSize] = useState('small');
  const [rotiQty, setRotiQty] = useState(1);
  const [yogurtType, setYogurtType] = useState('desi');
  const [yogurtGrams, setYogurtGrams] = useState(150);
  const [meatStyle, setMeatStyle] = useState('pakistani');
  const [meatProtein, setMeatProtein] = useState('chicken');
  const [meatGrams, setMeatGrams] = useState('');
  const [milkCustom, setMilkCustom] = useState('');
  const [waterCustom, setWaterCustom] = useState('');

  const [foodName, setFoodName] = useState('');
  const [foodServing, setFoodServing] = useState('');
  const [foodCal, setFoodCal] = useState('');
  const [foodProtein, setFoodProtein] = useState('');
  const [foodFat, setFoodFat] = useState('');
  const [foodFiber, setFoodFiber] = useState('');

  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [estimate, setEstimate] = useState(null);
  const [photoError, setPhotoError] = useState('');
  const fileInput = useRef(null);

  useEffect(() => {
    api.program().then(p => setMealPlan(p.mealPlan));
    refreshFL();
  }, []);

  async function refreshFL() { setFoodLibrary(await api.getFoodLibrary()); }

  async function log(entry) {
    await api.addLog({ ...entry, date });
    refreshLogs();
  }

  async function onPhotoSelected(e) {
    const file = e.target.files[0];
    if (!file) return;
    setPhotoError(''); setEstimate(null);
    setPhotoPreview(URL.createObjectURL(file));
    setPhotoBusy(true);
    try {
      const result = await api.estimatePhoto(file);
      setEstimate(result);
    } catch (err) {
      setPhotoError(err.message);
    } finally { setPhotoBusy(false); }
  }

  async function confirmEstimate() {
    if (!estimate) return;
    await log({ type: 'gemini', name: estimate.name, kcal: estimate.kcal, protein: estimate.protein, fat: estimate.fat, fiber: estimate.fiber, confidence: estimate.confidence });
    showToast(estimate.name + ' logged');
    setEstimate(null); setPhotoPreview(null);
    if (fileInput.current) fileInput.current.value = '';
  }

  async function deleteLog(id) { await api.deleteLog(id); refreshLogs(); }
  async function clearDay() { if (confirm('Clear all entries logged today?')) { await api.clearLogs(date); refreshLogs(); showToast('Day cleared'); } }

  async function saveFood() {
    if (!foodName.trim()) return showToast('Give the food a name');
    await api.addFood({ name: foodName, serving: foodServing, kcal: +foodCal || 0, protein: +foodProtein || 0, fat: +foodFat || 0, fiber: +foodFiber || 0 });
    setFoodName(''); setFoodServing(''); setFoodCal(''); setFoodProtein(''); setFoodFat(''); setFoodFiber('');
    refreshFL(); showToast('Saved');
  }
  async function logFood(f) { await log({ type: 'food', name: f.name, serving: f.serving, kcal: f.kcal, protein: f.protein, fat: f.fat, fiber: f.fiber }); showToast(f.name + ' logged'); }
  async function deleteFood(id) { await api.deleteFood(id); refreshFL(); }

  function eLabel(e) {
    if (e.type === 'water') return `${e.payload.ml}ml water`;
    if (e.type === 'zinc') return 'Zinc tablet (30mg)';
    if (e.type === 'egg') return '1 egg';
    if (e.type === 'roti') return `${e.payload.count} ${e.payload.size} roti`;
    if (e.type === 'milk') return `${e.payload.ml}ml milk`;
    if (e.type === 'yogurt') return `${e.payload.grams}g ${e.payload.subtype} yogurt`;
    if (e.type === 'meat') return `${e.payload.grams}g ${e.payload.protein} · ${e.payload.style === 'pakistani' ? 'Pakistani salan' : 'Western style'}`;
    if (e.type === 'food') return e.label;
    if (e.type === 'gemini') return '📷 ' + e.label;
    return e.label;
  }
  function eSub(e) {
    if (!e.kcal && !e.protein && !e.fat && !e.fiber) return '';
    return `${Math.round(e.kcal)} kcal · ${e.protein}g P · ${e.fat}g F · ${e.fiber}g fib`;
  }

  return (
    <section>
      <h1 style={{ fontSize: 20, marginBottom: 12 }}>Fuel</h1>

      <section className="overview">
        <div className="ov-stat">
          <span className="ov-label">Calories</span>
          <span className="ov-value">{t.kcal}<span className="ov-target">&nbsp;/&nbsp;{settings.calorie_target}</span></span>
          <div className="bar"><div className="bar-fill cal" style={{ width: Math.min(100, (t.kcal / settings.calorie_target) * 100) + '%' }} /></div>
        </div>
        <div className="ov-div" />
        <div className="ov-stat">
          <span className="ov-label">Protein</span>
          <span className="ov-value">{t.protein}<span className="ov-target">&nbsp;/&nbsp;{settings.protein_target}g</span></span>
          <div className="bar"><div className="bar-fill" style={{ width: Math.min(100, (t.protein / settings.protein_target) * 100) + '%' }} /></div>
        </div>
        <div className="ov-div" />
        <div className="ov-stat">
          <span className="ov-label">Water</span>
          <span className="ov-value">{t.water}<span className="ov-target">&nbsp;/&nbsp;{settings.water_target}ml</span></span>
          <div className="bar"><div className="bar-fill water" style={{ width: Math.min(100, (t.water / settings.water_target) * 100) + '%' }} /></div>
        </div>
        <div className="macro-strip">
          <span>Fat: <b>{t.fat}</b>g</span>
          <span>Fiber: <b>{t.fiber}</b>g</span>
          <span>Zinc: <b>{t.zinc > 0 ? t.zinc + ' taken' : 'Not logged'}</b></span>
        </div>
        <div className='section-title'> Note : You calories in take shoild be 1700 or less not below 1400.</div>
      </section>

      {/* ── GEMINI PHOTO ESTIMATE ── */}
      <p className="section-title">Snap a photo — Gemini estimates calories</p>
      <article className="card gemini-card">
        <div className="card-head"><h2>Scan a meal</h2><span className="tag plum">Gemini Vision</span></div>
        <p className="card-note" style={{ marginTop: 0 }}>Take or upload a photo of your plate. Gemini estimates calories, protein, fat and fiber — review before logging.</p>
        <input ref={fileInput} type="file" accept="image/*" capture="environment" onChange={onPhotoSelected} style={{ display: 'none' }} id="photoInput" />
        <button className="btn-primary ghost" onClick={() => fileInput.current.click()} disabled={photoBusy}>
          {photoBusy ? <><span className="spinner" /> Analyzing photo…</> : '📷 Take or upload photo'}
        </button>
        {photoPreview && <img className="gemini-preview" src={photoPreview} alt="meal preview" />}
        {photoError && <p className="auth-error">{photoError}</p>}
        {estimate && (
          <div className="gemini-result">
            <div className="gemini-result-top">
              <b>{estimate.name}</b>
              <span className="tag plum">{estimate.confidence} confidence</span>
            </div>
            {estimate.serving && <p className="card-note" style={{ marginTop: 4 }}>{estimate.serving}</p>}
            <div className="gemini-macro-row">
              <span><b>{estimate.kcal}</b> kcal</span>
              <span><b>{estimate.protein}</b>g protein</span>
              <span><b>{estimate.fat}</b>g fat</span>
              <span><b>{estimate.fiber}</b>g fiber</span>
            </div>
            {estimate.notes && <p className="card-note">{estimate.notes}</p>}
            <button className="btn-primary" style={{ marginTop: 12 }} onClick={confirmEstimate}>Log this estimate</button>
          </div>
        )}
      </article>

      <p className="section-title">Plan reference — {settings.calorie_target} kcal · {settings.protein_target}g protein</p>
      <div className="card">
        {mealPlan.map(m => (
          <div className="mealref" key={m.title}>
            <div className="mealref-top"><b>{m.time} — {m.title}</b><span>{m.macro}</span></div>
            <ul>{m.items.map(i => <li key={i}>{i}</li>)}</ul>
          </div>
        ))}
      </div>

      <p className="section-title">Quick log</p>
      <article className="card">
        <div className="card-head"><h2>Water</h2></div>
        <div className="quick-row">
          {[250, 500, 750].map(v => <button key={v} className="chip" onClick={() => log({ type: 'water', ml: v })}>+{v}ml</button>)}
        </div>
        <div className="manual-row">
          <input type="number" placeholder="custom ml" value={waterCustom} onChange={e => setWaterCustom(e.target.value)} />
          <button className="btn-add" onClick={() => { if (+waterCustom > 0) { log({ type: 'water', ml: +waterCustom }); setWaterCustom(''); } }}>Add</button>
        </div>
      </article>

      <article className="card">
        <div className="card-head"><h2>Zinc tablet</h2></div>
        <p className="card-note" style={{ marginTop: 0 }}>30mg, with food</p>
        <button className="btn-primary" onClick={() => log({ type: 'zinc' })}>Log tablet taken</button>
        <div className="count-line">Today: <span>{t.zinc}</span> tablet(s)</div>
      </article>

      <article className="card">
        <div className="card-head"><h2>Eggs</h2></div>
        <div className="stepper" style={{ justifyContent: 'center' }}>
          <span className="step-val" style={{ fontSize: 20 }}>{t.eggs}</span>
        </div>
        <div className="quick-row" style={{ justifyContent: 'center', marginTop: 8 }}>
          <button className="chip" onClick={() => log({ type: 'egg' })}>+1 egg</button>
        </div>
        <p className="card-note" style={{ textAlign: 'center' }}>Target 5/day (keep yolk) · ~78 kcal each</p>
      </article>

      <article className="card">
        <div className="card-head"><h2>Roti</h2></div>
        <div className="size-row">
          {['small', 'medium', 'large'].map(s => (
            <button key={s} className={'size-chip' + (rotiSize === s ? ' active' : '')} onClick={() => setRotiSize(s)}>{s[0].toUpperCase() + s.slice(1)}</button>
          ))}
        </div>
        <div className="stepper">
          <button className="step-btn" onClick={() => setRotiQty(q => Math.max(1, q - 1))}>−</button>
          <span className="step-val">{rotiQty}</span>
          <button className="step-btn" onClick={() => setRotiQty(q => Math.min(10, q + 1))}>+</button>
          <button className="btn-add" onClick={() => { log({ type: 'roti', size: rotiSize, count: rotiQty }); setRotiQty(1); }}>Add</button>
        </div>
        <p className="card-note">Logged: <span>{t.roti}</span> · breakfast target 2 · zero at dinner</p>
      </article>

      <article className="card">
        <div className="card-head"><h2>Milk</h2></div>
        <div className="quick-row">
          <button className="chip" onClick={() => log({ type: 'milk', ml: 125 })}>½ cup</button>
          <button className="chip" onClick={() => log({ type: 'milk', ml: 250 })}>1 cup</button>
        </div>
        <div className="manual-row">
          <input type="number" placeholder="custom ml" value={milkCustom} onChange={e => setMilkCustom(e.target.value)} />
          <button className="btn-add" onClick={() => { if (+milkCustom > 0) { log({ type: 'milk', ml: +milkCustom }); setMilkCustom(''); } }}>Add</button>
        </div>
      </article>

      <article className="card">
        <div className="card-head"><h2>Yogurt</h2></div>
        <div className="size-row">
          <button className={'size-chip' + (yogurtType === 'desi' ? ' active' : '')} onClick={() => setYogurtType('desi')}>Desi</button>
          <button className={'size-chip' + (yogurtType === 'greek' ? ' active' : '')} onClick={() => setYogurtType('greek')}>Greek</button>
        </div>
        <div className="manual-row">
          <input type="number" value={yogurtGrams} onChange={e => setYogurtGrams(e.target.value)} placeholder="grams" />
          <button className="btn-add" onClick={() => { if (+yogurtGrams > 0) log({ type: 'yogurt', subtype: yogurtType, grams: +yogurtGrams }); }}>Add</button>
        </div>
      </article>

      <article className="card">
        <div className="card-head"><h2>Meat & salan</h2></div>
        <div className="size-row">
          <button className={'size-chip' + (meatStyle === 'pakistani' ? ' active' : '')} onClick={() => setMeatStyle('pakistani')}>Pakistani salan</button>
          <button className={'size-chip' + (meatStyle === 'western' ? ' active' : '')} onClick={() => setMeatStyle('western')}>Western style</button>
        </div>
        <div className="size-row">
          <button className={'size-chip' + (meatProtein === 'chicken' ? ' active' : '')} onClick={() => setMeatProtein('chicken')}>Chicken thigh</button>
          <button className={'size-chip' + (meatProtein === 'beef' ? ' active' : '')} onClick={() => setMeatProtein('beef')}>Beef</button>
        </div>
        <div className="manual-row">
          <input type="number" placeholder="quantity in grams" value={meatGrams} onChange={e => setMeatGrams(e.target.value)} />
          <button className="btn-add" onClick={() => { if (+meatGrams > 0) { log({ type: 'meat', style: meatStyle, protein: meatProtein, grams: +meatGrams }); setMeatGrams(''); } }}>Add</button>
        </div>
      </article>

      <article className="card">
        <div className="card-head"><h2>Custom foods</h2><span className="tag plum">Dynamic</span></div>
        <p className="card-note" style={{ marginTop: 0 }}>Save any food once with its macros, then tap to log a serving.</p>
        <div className="manual-row"><input type="text" placeholder="Food name" value={foodName} onChange={e => setFoodName(e.target.value)} /></div>
        <div className="manual-row" style={{ marginTop: 6 }}><input type="text" placeholder="Serving label, e.g. 1 bowl" value={foodServing} onChange={e => setFoodServing(e.target.value)} /></div>
        <div className="macro-grid">
          <label>Calories (kcal)<input type="number" value={foodCal} onChange={e => setFoodCal(e.target.value)} placeholder="0" /></label>
          <label>Protein (g)<input type="number" value={foodProtein} onChange={e => setFoodProtein(e.target.value)} placeholder="0" /></label>
          <label>Fat (g)<input type="number" value={foodFat} onChange={e => setFoodFat(e.target.value)} placeholder="0" /></label>
          <label>Fiber (g)<input type="number" value={foodFiber} onChange={e => setFoodFiber(e.target.value)} placeholder="0" /></label>
        </div>
        <button className="btn-primary ghost" style={{ marginTop: 12 }} onClick={saveFood}>Save to library</button>
        <div className="food-lib">
          {foodLibrary.map(f => (
            <div className="food-pill" key={f.id}>
              <span>{f.name}{f.serving ? <span style={{ color: 'var(--ash-dim)' }}> · {f.serving}</span> : null}</span>
              <button className="log" onClick={() => logFood(f)}>Log</button>
              <button className="del" onClick={() => deleteFood(f.id)}>✕</button>
            </div>
          ))}
        </div>
        {!foodLibrary.length && <p className="food-empty">No saved foods yet.</p>}
      </article>

      <section className="ledger">
        <div className="ledger-head"><span>Today's log</span><button className="link-btn" onClick={clearDay}>Reset day</button></div>
        <div className="ledger-body">
          {!logs.length && <div className="log-empty">No entries yet today.</div>}
          {logs.slice().reverse().map(e => (
            <div className="log-row" key={e.id}>
              <span className="log-text">{eLabel(e)}{eSub(e) && <span className="log-sub">{eSub(e)}</span>}</span>
              <span className="log-time">{new Date(e.created_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span>
              <button className="log-del" onClick={() => deleteLog(e.id)}>✕</button>
            </div>
          ))}
        </div>
      </section>
    </section>
  );
}
