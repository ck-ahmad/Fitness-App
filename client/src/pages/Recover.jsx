import React, { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api.js';
import { weekKey } from '../lib/macros.js';

export default function Recover({ program, date, showToast }) {
  const [mode, setMode] = useState(1);
  const [sec, setSec] = useState(0);
  const [running, setRunning] = useState(false);
  const [doneIds, setDoneIds] = useState([]);
  const [suppDone, setSuppDone] = useState([]);
  const [freq, setFreq] = useState([]);
  const timer = useRef(null);

  useEffect(() => { loadKegel(); loadSupp(); loadFreq(); }, [date]);

  async function loadKegel() { setDoneIds(await api.getKegel(date)); }
  async function loadSupp() { setSuppDone((await api.getSupplements(date)).map(r => r.supplement_index)); }
  async function loadFreq() { setFreq(await api.getFreq(weekKey())); }

  function cfg(m) { return m === 1 ? { title: 'Session 1 — Power holds', phase: 'Morning · 10s hold / 10s release × 20' } : { title: 'Session 2 — Pulse contractions', phase: 'Evening · pulses + holds × 3 rounds' }; }
  function fmt(s) { const m = Math.floor(s / 60), r = s % 60; return `${m < 10 ? '0' : ''}${m}:${r < 10 ? '0' : ''}${r}`; }

  function toggleTimer() {
    if (running) { clearInterval(timer.current); setRunning(false); }
    else { setRunning(true); timer.current = setInterval(() => setSec(s => s + 1), 1000); }
  }
  function switchSession() {
    setMode(m => (m === 1 ? 2 : 1));
    clearInterval(timer.current); setRunning(false); setSec(0);
  }
  async function markComplete() {
    if (doneIds.length >= 2) return;
    await api.addKegel(date, mode);
    clearInterval(timer.current); setRunning(false); setSec(0);
    loadKegel(); showToast('Session marked complete');
  }
  async function undoKegel() {
    if (!doneIds.length) return;
    await api.deleteKegel(doneIds[doneIds.length - 1].id);
    loadKegel();
  }

  async function toggleSupp(i) { await api.toggleSupplement(date, i); loadSupp(); }

  const wk = weekKey();
  async function toggleFreq(i) {
    if (i < freq.length) { await api.deleteFreq(freq[freq.length - 1].id); }
    else { await api.addFreq(wk); }
    loadFreq();
  }

  const c = cfg(mode);

  return (
    <section>
      <h1 style={{ fontSize: 20, marginBottom: 12 }}>Recover</h1>

      <div className="card kegel-card">
        <div className="card-head" style={{ justifyContent: 'center' }}><h2>{c.title}</h2></div>
        <div className="kegel-timer" onDoubleClick={markComplete} title="Double-click to mark this session complete">{fmt(sec)}</div>
        <div className="kegel-phase">{c.phase}</div>
        <div className="kegel-btns">
          <button onClick={toggleTimer}>{running ? 'Pause' : sec > 0 ? 'Resume' : 'Start'}</button>
          <button className="secondary" onClick={switchSession}>Switch to Session {mode === 1 ? 2 : 1}</button>
        </div>
        <div className="count-line" style={{ justifyContent: 'center', marginTop: 14 }}>
          Done today: <span>{doneIds.length}</span> / 2 <button className="link-btn" onClick={undoKegel}>undo last</button>
        </div>
        <p className="card-note">Double-click the timer once a session is finished to mark it done.</p>
      </div>

      <p className="section-title">Daily supplement stack</p>
      <div className="card">
        {program.supplements.map((s, i) => (
          <div className="supp-row" key={s.name}>
            <button className={'supp-check' + (suppDone.includes(i) ? ' checked' : '')} onClick={() => toggleSupp(i)}>{suppDone.includes(i) ? '✓' : ''}</button>
            <div className="supp-name"><b>{s.name}</b><span>{s.dose} — {s.why}</span></div>
          </div>
        ))}
      </div>

      <p className="section-title">Frequency tracker — max 2×/week</p>
      <div className="card">
        <div className="freq-tracker">
          <div>
            <b style={{ fontSize: 13.5 }}>This week</b>
            <p className="card-note" style={{ marginTop: 2 }}>Tap a dot to log a session. 48–72hrs gap supports zinc & sperm replenishment.</p>
          </div>
          <div className="freq-dots">
            {[0, 1, 2, 3].map(i => <button key={i} className={'freq-dot' + (i < freq.length ? ' filled' : '')} onClick={() => toggleFreq(i)} />)}
          </div>
        </div>
      </div>

      <p className="section-title">Cold-water finisher & cardio</p>
      <div className="card">
        <div className="protocol-item"><b>End every shower — 30–45s cold, lower body</b><p>Keeps testicular temperature 2–3°C below body temp for optimal testosterone and sperm production.</p></div>
        <div className="protocol-item"><b>Cardio finisher, 10 min, after every session</b><p>Treadmill, rowing, jump rope, or bike at 70% max HR. Never skip — never exceed 15 min.</p></div>
        <div className="protocol-item"><b>Sleep 10 PM – 6 AM</b><p>80% of testosterone and growth hormone is produced during deep sleep.</p></div>
      </div>

      <p className="section-title">Semen recovery protocol</p>
      <div className="card">
        <div className="protocol-item"><b>Zinc is the primary fix</b><p>30mg daily with food — the direct mineral precursor to sperm formation.</p></div>
        <div className="protocol-item"><b>Recovery timeline</b><p>Wk 1–2 visibly thicker · Wk 3–4 zinc effect shows · Wk 6–8 significant improvement · Wk 10–12 near-full recovery. See a doctor if no change by week 12.</p></div>
      </div>
    </section>
  );
}
