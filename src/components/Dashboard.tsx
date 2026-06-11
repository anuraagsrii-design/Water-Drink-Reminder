import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Droplet, Clock, Settings, History, Lock, ChevronRight, 
  Trash2, ShieldCheck, BatteryWarning, Volume2, Plus, Check, AlertCircle, PlayCircle, TrendingUp
} from 'lucide-react';
import { UserPreferences, LanguageCode, HydrationLog } from '../types';
import { TRANSLATIONS } from '../translations';
import SettingsPanel from './SettingsPanel';
import StatsPanel from './StatsPanel';

interface DashboardProps {
  preferences: UserPreferences;
  onUpdatePreferences: (
    schedule: UserPreferences['schedule'], 
    lang: LanguageCode,
    alertSound: 'chime' | 'wave' | 'beep' | 'gong',
    vibrationStrength: number,
    glassSizeMl: number,
    bottleSizeMl: number
  ) => void;
  onReset: () => void;
  onManualLog: (amountMl: number) => void;
  onTriggerTestAlarm: () => void;
}

export default function Dashboard({
  preferences,
  onUpdatePreferences,
  onReset,
  onManualLog,
  onTriggerTestAlarm,
}: DashboardProps) {
  const [activeTab, setActiveTab] = useState<'home' | 'history' | 'stats' | 'settings'>('home');
  const [countdownStr, setCountdownStr] = useState<string>('--m --s');
  const t = TRANSLATIONS[preferences.selectedLanguage];

  // Calculate daily progress details
  const logsToday = preferences.logs;
  const totalDrunkToday = logsToday.reduce((sum, log) => sum + log.amountMl, 0);
  const targetMl = preferences.schedule.dailyTargetMl;
  const percentDrunk = Math.min(Math.round((totalDrunkToday / targetMl) * 100), 100);

  // Equivalents calculations
  const glassSize = preferences.glassSizeMl || 250;
  const bottleSize = preferences.bottleSizeMl || 750;
  const glassCount = Math.round((totalDrunkToday / glassSize) * 10) / 10;
  const bottleCount = Math.round((totalDrunkToday / bottleSize) * 10) / 10;

  // 1. Calculate next alarm countdown in real-time
  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const [wakeH, wakeM] = preferences.schedule.wakeupTime.split(':').map(Number);
      const [sleepH, sleepM] = preferences.schedule.sleepTime.split(':').map(Number);
      const intervalHrs = preferences.schedule.intervalHours;

      // Construct alarms for today
      let nextAlarm: Date | null = null;
      let checkHour = wakeH;

      const candidates: Date[] = [];
      while (checkHour <= sleepH) {
        const d = new Date();
        d.setHours(checkHour, wakeM, 0, 0);
        candidates.push(d);
        checkHour += intervalHrs;
      }

      // Find the first alarm later than now
      let found = candidates.find((c) => c > now);

      if (!found) {
        // Next alarm is tomorrow's waking time
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(wakeH, wakeM, 0, 0);
        nextAlarm = tomorrow;
      } else {
        nextAlarm = found;
      }

      const diffMs = nextAlarm.getTime() - now.getTime();
      if (diffMs <= 0) {
        setCountdownStr(`0${t.mins} 00${t.secs}`);
        return;
      }

      const hours = Math.floor(diffMs / (1000 * 60 * 60));
      const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diffMs % (1000 * 60)) / 1000);

      let str = '';
      if (hours > 0) str += `${hours}h `;
      str += `${mins}m ${secs}s`;
      setCountdownStr(str);
    };

    updateCountdown();
    const intervalId = setInterval(updateCountdown, 1000);
    return () => clearInterval(intervalId);
  }, [preferences.schedule, t]);

  const glassSizes = [250, 350, 500];

  return (
    <div className="flex-1 flex flex-col justify-between bg-[#070913] font-sans select-none text-slate-100">
      {/* Dynamic Screen panel */}
      <div className="flex-1 overflow-y-auto px-4 pt-3 pb-24">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div
              key="tab-home"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {/* App Tiny Branding Banner */}
              <div className="flex justify-between items-center bg-[#0d1222]/40 p-3 rounded-2xl border border-slate-800/80">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse shadow-glow"></div>
                  <span className="text-[11px] font-mono tracking-wide font-extrabold text-cyan-400">
                    HYDRAPROOF ACTIVE SECURE
                  </span>
                </div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">
                  {preferences.selectedLanguage.toUpperCase()} MODE
                </span>
              </div>

              {/* High Contrast Liquid level circular progress display */}
              <div className="flex flex-col items-center bg-gradient-to-b from-[#0d1222]/85 to-[#070913] p-6 rounded-3xl border border-slate-800/60 shadow-inner">
                <div className="relative w-48 h-48 rounded-full border-4 border-slate-800/70 flex items-center justify-center overflow-hidden bg-[#070913] shadow-glow">
                  {/* Dynamic wave overlay representation styled inside circle */}
                  <div 
                    className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-cyan-600/40 to-blue-500/20 transition-all duration-1000 ease-out animate-pulse"
                    style={{ height: `${percentDrunk}%` }}
                  />
                  <div 
                    className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-cyan-500/25 to-blue-400/10 transition-all duration-1000 ease-out"
                    style={{ height: `${Math.max(percentDrunk - 10, 0)}%`, animationDuration: '3s' }}
                  />

                  {/* Text layers */}
                  <div className="z-10 text-center flex flex-col items-center">
                    <Droplet className="w-7 h-7 text-cyan-400 drop-shadow-[0_2px_8px_rgba(6,182,212,0.4)] animate-bounce" />
                    <span className="text-4xl font-black mt-1 text-white font-mono tracking-tight drop-shadow-md">{percentDrunk}%</span>
                    <span className="text-[10.5px] font-extrabold text-slate-400 uppercase tracking-widest mt-0.5">
                      {totalDrunkToday} / {targetMl} {t.ml}
                    </span>
                  </div>
                </div>

                <div className="mt-4 text-center w-full">
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">{t.dailyIntake}</p>
                </div>

                {/* Highly high contrast Intake Equivalents Display */}
                <div className="w-full mt-4 pt-4 border-t border-slate-800/60 flex items-center justify-around gap-2.5">
                  <div className="text-center p-2.5 rounded-xl bg-[#070913]/40 border border-slate-800/50 flex-1">
                    <p className="text-[8.5px] uppercase tracking-wider text-slate-500 font-black">Glass Preset</p>
                    <p className="text-sm font-black text-cyan-400 mt-1 font-mono">
                      {glassCount} <span className="text-[9.5px] text-slate-400 font-extrabold uppercase">Glasses</span>
                    </p>
                    <p className="text-[8.5px] text-slate-600 mt-0.5">Preset: {glassSize} ml</p>
                  </div>
                  <div className="text-center p-2.5 rounded-xl bg-[#070913]/40 border border-slate-800/50 flex-1">
                    <p className="text-[8.5px] uppercase tracking-wider text-slate-500 font-black">Bottle Preset</p>
                    <p className="text-sm font-black text-emerald-400 mt-1 font-mono">
                      {bottleCount} <span className="text-[9.5px] text-slate-400 font-extrabold uppercase">Bottles</span>
                    </p>
                    <p className="text-[8.5px] text-slate-600 mt-0.5">Preset: {bottleSize} ml</p>
                  </div>
                </div>
              </div>

              {/* Countdown Reminder block */}
              <div className="p-4 bg-[#0d1222] rounded-2xl border border-slate-800/80 flex items-center justify-between shadow-xl">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-cyan-950/40 text-cyan-400 border border-cyan-900/40 rounded-xl justify-center items-center">
                    <Clock className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h5 className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">{t.nextReminder}</h5>
                    <p className="text-sm font-black tracking-wide text-white mt-0.5 font-mono">{countdownStr}</p>
                  </div>
                </div>

                <div className="p-1 px-3.5 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[10px] font-extrabold uppercase rounded-full tracking-wider font-mono">
                  hourly
                </div>
              </div>

              {/* Instant Manual Logger & presets */}
              <div className="space-y-2.5">
                <h4 className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider pl-1 font-mono">
                  Log Water preset
                </h4>
                <div className="grid grid-cols-3 gap-2.5">
                  {glassSizes.map((ml) => (
                    <button
                      key={ml}
                      onClick={() => onManualLog(ml)}
                      className="group py-3.5 border border-slate-800/80 bg-[#0d1222]/50 hover:bg-[#0d1222]/90 hover:border-cyan-500/50 rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer shadow-md active:scale-97"
                      id={`log-preset-${ml}`}
                    >
                      <Plus className="w-4 h-4 text-slate-400 group-hover:text-cyan-400 group-hover:scale-110 transition-all font-black" />
                      <span className="text-[13px] font-extrabold text-white mt-1 font-mono">{ml}</span>
                      <span className="text-[9px] text-slate-500 font-semibold">{t.ml}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic Instant Test Alarm Trigger box */}
              <div className="p-4 border border-rose-950 bg-rose-950/20 rounded-2xl flex flex-col gap-3">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 bg-rose-950 text-rose-400 border border-rose-900 rounded-xl">
                    <AlertCircle className="w-5 h-5 text-rose-400" />
                  </div>
                  <div className="flex-1">
                    <h5 className="text-xs font-black text-rose-400 uppercase tracking-wide">{t.testAlarmBtn}</h5>
                    <p className="text-[10px] text-slate-400 leading-relaxed mt-0.5">
                      {t.testAlarmDesc}. This verifies full screen cover, synthetic audio alerts, device vibrations, and live camera snapshot proofs.
                    </p>
                  </div>
                </div>
                <button
                  onClick={onTriggerTestAlarm}
                  className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-black tracking-widest uppercase rounded-xl transition-all shadow-md active:scale-98 cursor-pointer flex items-center justify-center gap-1.5"
                  id="btn-test-alarm"
                >
                  <PlayCircle className="w-4.5 h-4.5" />
                  <span>Execute Test Alarm</span>
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div
              key="tab-history"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="flex justify-between items-center pb-2 border-b border-slate-800/80">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest pl-1 font-mono">
                  {t.historyTitle}
                </h3>
                <span className="text-[10px] bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 px-2.5 py-0.5 rounded-full font-mono font-bold">
                  {logsToday.length} logs
                </span>
              </div>

              {logsToday.length === 0 ? (
                <div className="py-12 text-center bg-[#0d1222]/30 rounded-2xl border border-slate-800/60 p-6 flex flex-col items-center">
                  <Droplet className="w-10 h-10 text-slate-700 animate-pulse mb-3" />
                  <p className="text-xs text-slate-400 font-extrabold">{t.historyEmpty}</p>
                  <p className="text-[10px] text-slate-500 max-w-xs mt-1 leading-relaxed">
                    Once bells ring, verify your water lock by capturing photo checkins.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 pb-6">
                  {logsToday.map((log) => (
                    <div
                      key={log.id}
                      className="bg-[#0d1222]/70 rounded-2xl overflow-hidden border border-slate-800/70 shadow-md flex flex-col"
                    >
                      {/* Photo Header */}
                      <div className="relative aspect-square bg-[#070913] flex items-center justify-center">
                        {log.photoDataUrl ? (
                          <img src={log.photoDataUrl} alt="Proof" className="w-full h-full object-cover" />
                        ) : (
                          <div className="flex flex-col items-center text-center p-3 opacity-30 select-none">
                            <Plus className="w-6 h-6 text-slate-500 mb-1" />
                            <span className="text-[9px] font-mono">Manual Log</span>
                          </div>
                        )}

                        {/* Top verified badge overlays */}
                        <div className="absolute top-2 left-2 flex gap-1">
                          {log.isVerified && (
                            <span className="text-[8px] bg-emerald-500 text-black px-1.5 py-0.5 rounded font-black tracking-wide uppercase flex items-center gap-0.5 shadow-sm">
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                              <span>PROVEN</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Info Panel footer */}
                      <div className="p-2.5 space-y-1 bg-[#0d1222]">
                        <div className="flex justify-between items-center">
                          <span className="text-[12px] font-black text-white font-mono">{log.amountMl} {t.ml}</span>
                          <span className="text-[8.5px] font-mono text-slate-500">
                            {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-[9px] text-slate-500 truncate">
                          ID: {log.id.slice(0, 8)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'stats' && (
            <motion.div
              key="tab-stats"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <StatsPanel
                logs={preferences.logs}
                dailyTargetMl={preferences.schedule.dailyTargetMl}
                selectedLanguage={preferences.selectedLanguage}
              />
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div
              key="tab-settings"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <SettingsPanel
                preferences={preferences}
                onSave={onUpdatePreferences}
                onReset={onReset}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Unified Mobile Bottom Navigation Bar */}
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-[#070913] border-t border-slate-800/80 px-4 flex items-center justify-around z-40">
        <button
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center justify-center p-1.5 transition-all text-xs font-bold gap-0.5 cursor-pointer ${
            activeTab === 'home' ? 'text-cyan-400 scale-105' : 'text-slate-400 hover:text-slate-200'
          }`}
          id="tab-btn-home"
        >
          <Droplet className={`w-5.5 h-5.5 ${activeTab === 'home' ? 'drop-shadow-[0_0_8px_rgba(6,182,212,0.5)]' : ''}`} />
          <span className="text-[10px] tracking-wide">Tracker</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`flex flex-col items-center justify-center p-1.5 transition-all text-xs font-bold gap-0.5 cursor-pointer relative ${
            activeTab === 'history' ? 'text-cyan-400 scale-105' : 'text-slate-400 hover:text-slate-200'
          }`}
          id="tab-btn-history"
        >
          <History className={`w-5.5 h-5.5 ${activeTab === 'history' ? 'drop-shadow-[0_0_8px_rgba(6,182,212,0.5)]' : ''}`} />
          <span className="text-[10px] tracking-wide">History</span>
          {logsToday.length > 0 && (
            <span className="absolute top-1 right-2.5 w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.5)]"></span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('stats')}
          className={`flex flex-col items-center justify-center p-1.5 transition-all text-xs font-bold gap-0.5 cursor-pointer relative ${
            activeTab === 'stats' ? 'text-cyan-400 scale-105' : 'text-slate-400 hover:text-slate-200'
          }`}
          id="tab-btn-stats"
        >
          <TrendingUp className={`w-5.5 h-5.5 ${activeTab === 'stats' ? 'drop-shadow-[0_0_8px_rgba(6,182,212,0.5)]' : ''}`} />
          <span className="text-[10px] tracking-wide">Trends</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`flex flex-col items-center justify-center p-1.5 transition-all text-xs font-bold gap-0.5 cursor-pointer ${
            activeTab === 'settings' ? 'text-cyan-400 scale-105' : 'text-slate-400 hover:text-slate-200'
          }`}
          id="tab-btn-settings"
        >
          <Settings className={`w-5.5 h-5.5 ${activeTab === 'settings' ? 'drop-shadow-[0_0_8px_rgba(6,182,212,0.5)]' : ''}`} />
          <span className="text-[10px] tracking-wide">Settings</span>
        </button>
      </div>
    </div>
  );
}
