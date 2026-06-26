import React, { useEffect, useState, useCallback } from 'react';
import { api } from './lib/api.js';
import Auth from './pages/Auth.jsx';
import Today from './pages/Today.jsx';
import Train from './pages/Train.jsx';
import Fuel from './pages/Fuel.jsx';
import Recover from './pages/Recover.jsx';
import Progress from './pages/Progress.jsx';

const TABS = [
  { id: 'today', label: 'Today' },
  { id: 'train', label: 'Train' },
  { id: 'fuel', label: 'Fuel' },
  { id: 'recover', label: 'Recover' },
  { id: 'stats', label: 'Progress' },
];

function todayKey() { return new Date().toLocaleDateString('en-CA'); }

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [tab, setTab] = useState('today');
  const [toast, setToast] = useState('');

  const [program, setProgram] = useState(null);
  const [settings, setSettings] = useState(null);
  const [date, setDate] = useState(todayKey());
  const [logs, setLogs] = useState([]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(window.__forgeToastT);
    window.__forgeToastT = setTimeout(() => setToast(''), 2200);
  }, []);

  const refreshLogs = useCallback(async () => {
    const d = todayKey();
    setDate(d);
    const rows = await api.getLogs(d);
    setLogs(rows);
  }, []);

  const refreshSettings = useCallback(async () => {
    const s = await api.getSettings();
    setSettings(s);
  }, []);

  useEffect(() => {
    if (!api.getToken()) { setChecking(false); return; }
    (async () => {
      try {
        const [p] = await Promise.all([api.program()]);
        setProgram(p);
        await refreshSettings();
        await refreshLogs();
        setUser({ loggedIn: true });
      } catch (e) {
        api.setToken(null);
      } finally { setChecking(false); }
    })();
  }, []);

  async function handleAuthed() {
    setChecking(true);
    const p = await api.program();
    setProgram(p);
    await refreshSettings();
    await refreshLogs();
    setUser({ loggedIn: true });
    setChecking(false);
  }

  function logout() {
    api.setToken(null);
    setUser(null);
  }

  // midnight rollover check
  useEffect(() => {
    const t = setInterval(() => { if (todayKey() !== date) refreshLogs(); }, 20000);
    return () => clearInterval(t);
  }, [date, refreshLogs]);

  if (checking) return <div className="loading-screen">Loading…</div>;
  if (!user) return <Auth onAuthed={handleAuthed} />;
  if (!program || !settings) return <div className="loading-screen">Loading…</div>;

  const shared = { program, settings, setSettings, date, logs, refreshLogs, refreshSettings, showToast };

  return (
    <div className="app">
      <div className="brandbar">
        <div className="brand">
          <div className="brand-mark">F</div>
          <span className="brand-name">Forge · Endomorph PPL</span>
        </div>
        <button className="icon-btn" onClick={logout} title="Log out">⎋</button>
      </div>

      {tab === 'today' && <Today {...shared} goTrain={() => setTab('train')} goRecover={() => setTab('recover')} />}
      {tab === 'train' && <Train {...shared} />}
      {tab === 'fuel' && <Fuel {...shared} />}
      {tab === 'recover' && <Recover {...shared} />}
      {tab === 'stats' && <Progress {...shared} />}

      <div className="tabbar">
        <div className="tabbar-inner">
          {TABS.map(t => (
            <button key={t.id} className={'tab-btn' + (tab === t.id ? ' active' : '')} onClick={() => { setTab(t.id); window.scrollTo({ top: 0 }); }}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
