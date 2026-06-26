import React, { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { todayName } from '../lib/macros.js';

export default function Train({ program, date }) {
  const [selDay, setSelDay] = useState(todayName());
  const [checks, setChecks] = useState({});

  useEffect(() => { loadChecks(); }, [selDay, date]);

  async function loadChecks() {
    const rows = await api.getSetChecks(date, selDay);
    const map = {};
    rows.forEach(r => {
      if (!map[r.exercise_index]) map[r.exercise_index] = [];
      map[r.exercise_index].push(r.set_number);
    });
    setChecks(map);
  }

  async function toggle(exi, setNum) {
    await api.toggleSetCheck(date, selDay, exi, setNum);
    loadChecks();
  }

  const day = program.train[selDay];

  return (
    <section>
      <h1 style={{ fontSize: 20, marginBottom: 12 }}>Train</h1>
      <div className="daystrip">
        {program.weekDays.map(d => (
          <button key={d} className={'day-chip' + (d === selDay ? ' active' : '')} onClick={() => setSelDay(d)}>
            <div className="dn">{d}</div>
            <div className="dl">{program.train[d].tag}</div>
          </button>
        ))}
      </div>

      <div className="coverage-card">
        <h3>Muscles trained today</h3>
        <div className="coverage-grid">
          {day.muscles.map((m, i) => (
            <div className="cov-item" key={m}><div className={'cov-dot' + (i % 2 === 1 ? ' sage' : '')} />{m}</div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-head"><h2>{day.title}</h2><span className="tag saffron">{day.exercises.length} ex</span></div>
        <p className="card-note" style={{ marginTop: 0 }}>{day.note}</p>
        {day.exercises.map((ex, i) => {
          const ns = typeof ex.sets === 'number' ? ex.sets : 1;
          const checked = checks[i] || [];
          return (
            <div className="exercise" key={ex.n}>
              <div className="ex-top"><span className="ex-name">{ex.n}</span><span className="ex-meta">{ex.sets}×{ex.reps}</span></div>
              <div className="ex-target">→ {ex.target}</div>
              <div className="ex-cue">{ex.cue}</div>
              <div className="ex-sets">
                {Array.from({ length: ns }, (_, idx) => idx + 1).map(s => (
                  <button key={s} className={'set-dot' + (checked.includes(s) ? ' checked' : '')} onClick={() => toggle(i, s)}>{s}</button>
                ))}
              </div>
            </div>
          );
        })}
        {selDay !== 'Fri' && (
          <div className="finisher-banner">
            <span>End with 10-min cardio finisher{program.absDays.includes(selDay) ? ' + 15-min abs' : ''}. Never skip.</span>
          </div>
        )}
      </div>
    </section>
  );
}
