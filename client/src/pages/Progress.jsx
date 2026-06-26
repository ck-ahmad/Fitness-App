import React, { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { weekNum } from '../lib/macros.js';

function WeightChart({ weights }) {
  if (weights.length < 2) return <p className="chart-empty">Log at least 2 weigh-ins to see your trend line.</p>;
  const W = 500, H = 140, P = 18;
  const vals = weights.map(w => w.kg);
  const mn = Math.min(...vals) - 0.5, mx = Math.max(...vals) + 0.5;
  const pts = weights.map((w, i) => [
    P + (i / (weights.length - 1)) * (W - 2 * P),
    H - P - ((w.kg - mn) / (mx - mn)) * (H - 2 * P),
  ]);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 140 }}>
      <polyline points={pts.map(p => p.join(',')).join(' ')} fill="none" stroke="#e0a53c" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="3.5" fill="#e0a53c" />)}
    </svg>
  );
}

export default function Progress({ settings, setSettings, refreshSettings, showToast }) {
  const [weights, setWeights] = useState([]);
  const [weightInput, setWeightInput] = useState('');
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(settings);

  useEffect(() => { loadWeights(); }, []);
  useEffect(() => { setForm(settings); }, [settings]);

  async function loadWeights() { setWeights(await api.getWeights()); }

  async function addWeight() {
    const v = parseFloat(weightInput);
    if (!v || v <= 0) return;
    await api.addWeight(v);
    setWeightInput(''); loadWeights(); showToast('Weight logged');
  }
  async function removeWeight(id) { await api.deleteWeight(id); loadWeights(); }

  async function saveSettings() {
    const saved = await api.saveSettings(form);
    setSettings(saved);
    setEditing(false);
    showToast('Targets saved');
  }

  const wn = weekNum(settings.start_date);
  const dl = settings.start_date ? Math.max(0, 16 * 7 - Math.floor((new Date() - new Date(settings.start_date)) / 86400000)) : 16 * 7;
  const lat = weights.length ? weights[weights.length - 1] : null;
  const delta = lat && weights.length > 1 ? Math.round((lat.kg - weights[0].kg) * 10) / 10 : null;

  const ISSB = [
    { wk: '1–4', target: '2km without stopping', pace: '7:00 min/km' },
    { wk: '5–8', target: '2km under 14 min', pace: '~7:00 min/km steady' },
    { wk: '9–12', target: '1.6km under 9 min', pace: '5:45 min/km' },
    { wk: '13–16', target: '1.6km under 8 min', pace: 'sub-5:00 min/km' },
  ];

  return (
    <section>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <h1 style={{ fontSize: 20, marginBottom: 12 }}>Progress</h1>
        <button className="link-btn" onClick={() => setEditing(e => !e)}>{editing ? 'close' : 'edit targets'}</button>
      </div>

      {editing && (
        <div className="card" style={{ marginBottom: 12 }}>
          <label style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>Calories <input type="number" value={form.calorie_target} onChange={e => setForm({ ...form, calorie_target: +e.target.value })} style={{ width: 90 }} /></label>
          <label style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>Protein (g) <input type="number" value={form.protein_target} onChange={e => setForm({ ...form, protein_target: +e.target.value })} style={{ width: 90 }} /></label>
          <label style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>Water (ml) <input type="number" value={form.water_target} onChange={e => setForm({ ...form, water_target: +e.target.value })} style={{ width: 90 }} /></label>
          <label style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>Start date <input type="date" value={form.start_date || ''} onChange={e => setForm({ ...form, start_date: e.target.value })} /></label>
          <button className="btn-primary" style={{ marginTop: 10 }} onClick={saveSettings}>Save targets</button>
        </div>
      )}

      <div className="stat-grid">
        <div className="stat-tile"><div className="sl">Current weight</div><div className="sv">{lat ? lat.kg : 82} kg</div><div className="ss">{delta != null ? `${delta <= 0 ? delta : '+' + delta} kg since start` : 'starting point'}</div></div>
        <div className="stat-tile"><div className="sl">Goal weight</div><div className="sv">76–77 kg</div><div className="ss">~15% body fat</div></div>
        <div className="stat-tile"><div className="sl">BMR / TDEE</div><div className="sv">1,879 / 2,912</div><div className="ss">kcal · 712 deficit at 2,200</div></div>
        <div className="stat-tile"><div className="sl">Week</div><div className="sv">{Math.min(16, wn)} / 16</div><div className="ss">{dl} days left</div></div>
      </div>

      <p className="section-title">Weigh in — fasted, every Monday</p>
      <div className="card">
        <div className="weight-form">
          <input type="number" step="0.1" placeholder="Weight today (kg)" value={weightInput} onChange={e => setWeightInput(e.target.value)} />
          <button className="btn-add" onClick={addWeight}>Log</button>
        </div>
        <div style={{ marginTop: 14 }}><WeightChart weights={weights} /></div>
      </div>

      <p className="section-title">ISSB 1.6km pace target</p>
      <div className="card">
        {ISSB.map(p => <div className="protocol-item" key={p.wk}><b>Weeks {p.wk}</b><p>Target: {p.target} · pace {p.pace}</p></div>)}
      </div>

      <p className="section-title">Weigh-in history</p>
      <div className="card">
        {!weights.length && <p className="chart-empty">No weigh-ins logged yet.</p>}
        {weights.slice().reverse().map(w => (
          <div className="weight-log-row" key={w.id}>
            <span>{w.kg} kg</span>
            <span className="wd">{new Date(w.logged_at).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}</span>
            <button onClick={() => removeWeight(w.id)}>remove</button>
          </div>
        ))}
      </div>
    </section>
  );
}
