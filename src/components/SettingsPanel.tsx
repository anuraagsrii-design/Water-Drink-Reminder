import React, { useState } from 'react';
import { UserPreferences, LanguageCode } from '../types';
import { TRANSLATIONS } from '../translations';
import { 
  ShieldCheck, Save, RefreshCw, Trash2, Globe, Clock, 
  Droplet, Sparkles, Volume2, Zap 
} from 'lucide-react';
import { playAlertSound, triggerVibrationFeedback } from '../utils/soundEngine';

interface SettingsPanelProps {
  preferences: UserPreferences;
  onSave: (
    schedule: UserPreferences['schedule'],
    lang: LanguageCode,
    alertSound: 'chime' | 'wave' | 'beep' | 'gong',
    vibrationStrength: number,
    glassSizeMl: number,
    bottleSizeMl: number
  ) => void;
  onReset: () => void;
}

const LANGUAGES: { code: LanguageCode; native: string }[] = [
  { code: 'en', native: 'English' },
  { code: 'hi', native: 'हिन्दी' },
  { code: 'bn', native: 'বাংলা' },
  { code: 'te', native: 'తెలుగు' },
  { code: 'mr', native: 'मराठी' },
  { code: 'ta', native: 'தமிழ்' },
  { code: 'gu', native: 'ગુજરાતી' },
  { code: 'kn', native: 'ಕನ್ನಡ' },
  { code: 'ml', native: 'മലയാളം' },
  { code: 'pa', native: 'ਪੰਜਾਬੀ' },
];

const SOUNDS: { id: 'chime' | 'wave' | 'beep' | 'gong'; label: string; desc: string }[] = [
  { id: 'chime', label: 'Hydro Chime', desc: 'Crystal clear chimes' },
  { id: 'wave', label: 'Ocean Wave', desc: 'Gentle water splash' },
  { id: 'beep', label: 'Digital Beep', desc: 'Sleek alert chirps' },
  { id: 'gong', label: 'Zen Gong', desc: 'Calming deep basin resonant bell' },
];

export default function SettingsPanel({ preferences, onSave, onReset }: SettingsPanelProps) {
  const [lang, setLang] = useState<LanguageCode>(preferences.selectedLanguage);
  const [wakeTime, setWakeTime] = useState<string>(preferences.schedule.wakeupTime);
  const [sleepTime, setSleepTime] = useState<string>(preferences.schedule.sleepTime);
  const [interval, setIntervalHours] = useState<number>(preferences.schedule.intervalHours);
  const [targetMl, setTargetMl] = useState<number>(preferences.schedule.dailyTargetMl);
  
  const [sound, setSound] = useState<'chime' | 'wave' | 'beep' | 'gong'>(preferences.alertSound || 'chime');
  const [vibration, setVibration] = useState<number>(preferences.vibrationStrength ?? 80);
  const [glassSize, setGlassSize] = useState<number>(preferences.glassSizeMl ?? 250);
  const [bottleSize, setBottleSize] = useState<number>(preferences.bottleSizeMl ?? 750);
  
  const [hasSaved, setHasSaved] = useState<boolean>(false);

  const t = TRANSLATIONS[lang];

  const handleSoundSelect = (soundId: 'chime' | 'wave' | 'beep' | 'gong') => {
    setSound(soundId);
    playAlertSound(soundId, 0.45);
  };

  const handleVibrationChange = (val: number) => {
    setVibration(val);
    triggerVibrationFeedback(val);
  };

  const handleSave = () => {
    onSave(
      {
        wakeupTime: wakeTime,
        sleepTime: sleepTime,
        intervalHours: interval,
        dailyTargetMl: targetMl,
      },
      lang,
      sound,
      vibration,
      glassSize,
      bottleSize
    );
    setHasSaved(true);
    setTimeout(() => setHasSaved(false), 2000);
  };

  const getVibrationLabel = (val: number) => {
    if (val === 0) return 'Disabled (Silent)';
    if (val < 30) return 'Soft Pulse';
    if (val < 70) return 'Medium Buzz';
    return 'Intense Buzz';
  };

  return (
    <div className="flex-1 flex flex-col justify-start bg-[#070913] p-4 font-sans select-none overflow-y-auto max-h-[640px]">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-4">
        <div className="p-1.5 bg-cyan-950/40 text-cyan-400 rounded-lg border border-cyan-500/20 shadow-glow">
          <Clock className="w-5 h-5 text-cyan-400" />
        </div>
        <div>
          <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">{t.settingsTitle}</h3>
          <p className="text-[10px] text-slate-500">Fine-tune alarms, tones, sounds & custom presets</p>
        </div>
      </div>

      <div className="space-y-4">
        {/* Dynamic Multi language selector */}
        <div className="space-y-2 bg-[#0d1222]/50 p-4 rounded-xl border border-slate-800">
          <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <Globe className="w-4 h-4 text-cyan-400" />
            <span>Select System Language</span>
          </label>
          <div className="grid grid-cols-2 gap-1.5 pt-1">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                onClick={() => setLang(l.code)}
                className={`py-2 px-3 border rounded-lg text-left text-xs font-semibold flex items-center justify-between transition-all ${
                  lang === l.code
                    ? 'border-cyan-500 bg-cyan-950/20 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.15)]'
                    : 'border-slate-800/80 bg-[#0d1222]/45 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
                id={`setting-lang-${l.code}`}
              >
                <span>{l.native}</span>
                <span className="text-[9px] font-mono opacity-50 uppercase">{l.code}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Customizable Sound Tones block */}
        <div className="space-y-2.5 bg-[#0d1222]/50 p-4 rounded-xl border border-slate-800">
          <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <Volume2 className="w-4 h-4 text-cyan-400" />
            <span>Custom Alert Ringtone</span>
          </label>
          <div className="grid grid-cols-2 gap-2 pt-1">
            {SOUNDS.map((s) => (
              <button
                key={s.id}
                onClick={() => handleSoundSelect(s.id)}
                className={`p-2.5 border rounded-xl text-left transition-all relative flex flex-col justify-between cursor-pointer ${
                  sound === s.id
                    ? 'border-cyan-500 bg-cyan-950/40 text-cyan-400'
                    : 'border-slate-800 bg-[#0d1222]/50 text-slate-450 hover:border-slate-700 hover:bg-[#0d1222]/80'
                }`}
                id={`setting-sound-${s.id}`}
              >
                <div className="flex justify-between items-start w-full">
                  <span className={`text-xs font-extrabold ${sound === s.id ? 'text-white' : 'text-slate-300'}`}>
                    {s.label}
                  </span>
                  {sound === s.id && <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-glow"></span>}
                </div>
                <span className="text-[9.5px] text-slate-500 mt-1 leading-tight">{s.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Vibration intensity slider */}
        <div className="space-y-2.5 bg-[#0d1222]/50 p-4 rounded-xl border border-slate-800">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-cyan-400" />
              <span>Vibration Intensity</span>
            </label>
            <span className="text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded-md">
              {getVibrationLabel(vibration)}
            </span>
          </div>
          <div className="space-y-1.5 pt-1">
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={vibration}
              onChange={(e) => handleVibrationChange(parseInt(e.target.value))}
              className="w-full h-1 bg-[#070913] rounded-lg appearance-none cursor-pointer accent-cyan-400"
              id="setting-vibration"
            />
            <div className="flex justify-between text-[9px] font-mono text-slate-650 px-1">
              <span>Mute</span>
              <span>Soft</span>
              <span>Intense</span>
            </div>
          </div>
        </div>

        {/* Custom Container Sizes presets configuration */}
        <div className="space-y-3 bg-[#0d1222]/50 p-4 rounded-xl border border-slate-800">
          <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <Droplet className="w-4 h-4 text-cyan-400" />
            <span>Customize Container Options</span>
          </label>
          <p className="text-[9.5px] text-slate-500 leading-tight">
            Adjust size settings for your standard Glass and Bottle. Dashboard stats and calculations use these sizes.
          </p>

          <div className="space-y-2 pt-1 border-t border-slate-800/60 mt-1">
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-slate-300">
                <span className="flex items-center gap-1">Standard Glass Size</span>
                <span className="text-cyan-400 font-mono font-extrabold">{glassSize} {t.ml}</span>
              </div>
              <input
                type="range"
                min="100"
                max="500"
                step="25"
                value={glassSize}
                onChange={(e) => setGlassSize(parseInt(e.target.value))}
                className="w-full h-1 bg-[#070913] rounded-lg appearance-none cursor-pointer accent-cyan-400"
                id="setting-glass-size"
              />
            </div>

            <div className="space-y-1 pt-2">
              <div className="flex justify-between text-xs font-bold text-slate-300">
                <span className="flex items-center gap-1">Large Bottle Size</span>
                <span className="text-emerald-400 font-mono font-extrabold">{bottleSize} {t.ml}</span>
              </div>
              <input
                type="range"
                min="500"
                max="1500"
                step="50"
                value={bottleSize}
                onChange={(e) => setBottleSize(parseInt(e.target.value))}
                className="w-full h-1 bg-[#070913] rounded-lg appearance-none cursor-pointer accent-emerald-400"
                id="setting-bottle-size"
              />
            </div>
          </div>
        </div>

        {/* Schedule settings */}
        <div className="space-y-3.5 bg-[#0d1222]/50 p-4 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between">
            <label className="text-xs text-slate-300 font-bold flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
              {t.wakeupTime}
            </label>
            <input
              type="time"
              value={wakeTime}
              onChange={(e) => setWakeTime(e.target.value)}
              className="bg-[#070913] text-white font-extrabold text-xs border border-slate-800 px-3 py-1.5 rounded-lg focus:border-cyan-500 focus:outline-none"
              id="setting-wake-time"
            />
          </div>

          <div className="flex items-center justify-between">
            <label className="text-xs text-slate-300 font-bold flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-glow"></span>
              {t.sleepTime}
            </label>
            <input
              type="time"
              value={sleepTime}
              onChange={(e) => setSleepTime(e.target.value)}
              className="bg-[#070913] text-white font-extrabold text-xs border border-slate-800 px-3 py-1.5 rounded-lg focus:border-cyan-500 focus:outline-none"
              id="setting-sleep-time"
            />
          </div>

          {/* Alarm frequency */}
          <div className="space-y-1.5 pt-1">
            <div className="flex justify-between text-xs font-bold text-slate-300">
              <span>{t.intervalHours}</span>
              <span className="text-cyan-400 font-mono font-extrabold">{interval} {interval === 1 ? t.hour : t.hours}</span>
            </div>
            <input
              type="range"
              min="1"
              max="4"
              step="1"
              value={interval}
              onChange={(e) => setIntervalHours(parseInt(e.target.value))}
              className="w-full h-1 bg-[#070913] rounded-lg appearance-none cursor-pointer accent-cyan-400"
              id="setting-interval"
            />
          </div>

          {/* Target water intake */}
          <div className="space-y-1.5 pt-1">
            <div className="flex justify-between text-xs font-bold text-slate-300">
              <span>{t.dailyGoal}</span>
              <span className="text-emerald-400 font-mono font-extrabold">{targetMl} {t.ml}</span>
            </div>
            <input
              type="range"
              min="1000"
              max="4000"
              step="250"
              value={targetMl}
              onChange={(e) => setTargetMl(parseInt(e.target.value))}
              className="w-full h-1 bg-[#070913] rounded-lg appearance-none cursor-pointer accent-emerald-400"
              id="setting-target"
            />
          </div>
        </div>

        {/* Local storage privacy security banner */}
        <div className="p-3 bg-[#0d1222]/80 border border-slate-800/80 rounded-xl">
          <div className="flex items-start gap-2">
            <ShieldCheck className="w-4.5 h-4.5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h5 className="text-[11px] font-extrabold text-emerald-400 tracking-wide uppercase">
                {t.privacyNoticeTitle}
              </h5>
              <p className="text-[9.5px] text-slate-400 leading-relaxed mt-0.5">
                {t.privacyNoticeDesc} Water verification images are hashed and stored strictly on-device in secure storage.
              </p>
            </div>
          </div>
        </div>

        {/* Action triggers */}
        <div className="flex flex-col gap-2 pt-2">
          <button
            onClick={handleSave}
            className={`w-full py-3 text-xs font-black uppercase tracking-wider rounded-xl shadow-lg cursor-pointer transition-all flex items-center justify-center gap-1.5 text-black ${
              hasSaved ? 'bg-emerald-500 hover:bg-emerald-400 shadow-emerald-500/20' : 'bg-cyan-500 hover:bg-cyan-400 shadow-cyan-500/20'
            }`}
            id="setting-btn-save"
          >
            <Save className="w-4 h-4 stroke-[2.5]" />
            <span>{hasSaved ? t.drinkLogged : t.saveBtn}</span>
          </button>

          <button
            onClick={() => {
              if (confirm('Are you sure you want to reset all water goals and history logs?')) {
                onReset();
              }
            }}
            className="w-full py-3 bg-[#0d1222] hover:bg-[#0d1222]/80 border border-slate-800 text-slate-400 hover:text-rose-400 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5"
            id="setting-btn-reset"
          >
            <Trash2 className="w-4 h-4" />
            <span>{t.resetBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
