import React, { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { computeTotals, weekNum, todayName } from '../lib/macros.js';

function Ring({ value, target, color }) {
  const c = 2 * Math.PI * 27;
  const pct = Math.max(0, Math.min(1, target > 0 ? value / target : 0));
  return (
    <div className="ring-wrap">
      <svg viewBox="0 0 64 64">
        <circle className="ring-bg" cx="32" cy="32" r="27" />
        <circle className="ring-fg" cx="32" cy="32" r="27" stroke={color} strokeDasharray={c} strokeDashoffset={c * (1 - pct)} style={{ transform: 'rotate(-90deg)', transformOrigin: '32px 32px' }} />
      </svg>
      <div className="ring-val">{Math.round(value)}</div>
    </div>
  );
}

export default function Today({ program, settings, date, logs, refreshLogs, showToast, goTrain, goRecover }) {
  const t = computeTotals(logs);
  const [kegelDoneCount, setKegelDoneCount] = useState(0);

  useEffect(() => { api.getKegel(date).then(rows => setKegelDoneCount(rows.length)).catch(() => {}); }, [date]);

  const dn = todayName();
  const day = program.train[dn];

  async function logZinc() {
    await api.addLog({ type: 'zinc', date });
    showToast('Zinc logged');
    refreshLogs();
  }

  return (
    <section>
      <header className="hero">
        <span className="hero-eyebrow">Today</span>
        <h1>{new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })}</h1>
        <p className="hero-sub">82 kg · 6'1" · age 21 · <strong>endomorph protocol</strong></p>
        <div className="week-pill"><b>Week {Math.min(16, weekNum(settings.start_date))}</b><span>of 16 · goal 76–77 kg @ 15% BF</span></div>
      </header>

      <div className="ring-row">
        <div className="ring-stat">
          <Ring value={t.kcal} target={settings.calorie_target} color="#c2613f" />
          <div className="ring-label">Calories<br /><span>{settings.calorie_target}</span> kcal</div>
        </div>
        <div className="ring-stat">
          <Ring value={t.protein} target={settings.protein_target} color="#e0a53c" />
          <div className="ring-label">Protein<br /><span>{settings.protein_target}</span>g</div>
        </div>
        <div className="ring-stat">
          <Ring value={t.water} target={settings.water_target} color="#6b9080" />
          <div className="ring-label">Water<br /><span>{settings.water_target}</span>ml</div>
        </div>
      </div>

      <div className="card today-train-card" style={{ marginTop: 12 }}>
        <div className="today-train-info">
          <b>{day.title}</b>
          <span>{day.sub}{program.absDays.includes(dn) ? ' · abs after' : ''}{program.runDays.includes(dn) ? ' · fasted run AM' : ''}</span>
        </div>
        <button className="go-btn" onClick={goTrain}>Open</button>
      </div>

      <div className="quickgrid">
        <div className="quick-card">
          <b>Zinc 30mg</b>
          <span>{t.zinc > 0 ? `${t.zinc} taken today` : 'Not logged'}</span>
          <button onClick={logZinc}>{t.zinc > 0 ? 'Log another' : 'Log tablet'}</button>
        </div>
        <div className="quick-card">
          <b>Kegel sessions</b>
          <span>{kegelDoneCount} / 2 done</span>
          <button onClick={goRecover}>Open Recover</button>
        </div>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="card-head"><h2>Non-negotiables today</h2></div>
        <p className="card-note" style={{ marginTop: 0 }}>
          {settings.calorie_target} kcal & {settings.protein_target}g protein · cardio finisher every session · zero carbs at dinner · max 2× masturbation/week · sleep 10 PM–6 AM · Friday 30-min walk.
        </p>
      </div>
    </section>
  );
}
