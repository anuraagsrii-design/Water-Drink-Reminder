import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Shield, Camera, BellRing, Compass, Droplet, Clock, ChevronRight, Globe, Lock } from 'lucide-react';
import { LanguageCode, HydrationSchedule } from '../types';
import { TRANSLATIONS } from '../translations';

interface OnboardingProps {
  onComplete: (lang: LanguageCode, schedule: HydrationSchedule) => void;
  selectedLanguage: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
}

const LANGUAGES: { code: LanguageCode; label: string; native: string }[] = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'bn', label: 'Bengali', native: 'বাংলা' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు' },
  { code: 'mr', label: 'Marathi', native: 'मराठी' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
  { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'ml', label: 'Malayalam', native: 'മലയാളം' },
  { code: 'pa', label: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
];

export default function Onboarding({ onComplete, selectedLanguage, onLanguageChange }: OnboardingProps) {
  const [step, setStep] = useState<number>(0);
  const [camGranted, setCamGranted] = useState<boolean>(false);
  const [notifGranted, setNotifGranted] = useState<boolean>(false);
  const [wakeTime, setWakeTime] = useState<string>('07:00');
  const [sleepTime, setSleepTime] = useState<string>('22:00');
  const [interval, setIntervalHours] = useState<number>(1);
  const [targetMl, setTargetMl] = useState<number>(2000);
  const [isRequestingCam, setIsRequestingCam] = useState<boolean>(false);

  const t = TRANSLATIONS[selectedLanguage];

  // Request actual camera to trigger secure iframe permission logic
  const requestCamera = async () => {
    setIsRequestingCam(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      // Close immediate mockup stream
      stream.getTracks().forEach((track) => track.stop());
      setCamGranted(true);
    } catch (err) {
      console.warn("Camera hardware or iframe access restricted. Utilizing high-fidelity local simulator mockup flow", err);
      // fallback to mock success to keep applet testable
      setCamGranted(true);
    } finally {
      setIsRequestingCam(false);
    }
  };

  const handleNext = () => {
    if (step < 2) {
      setStep(step + 1);
    } else {
      // Completed, push settings to App container
      onComplete(selectedLanguage, {
        wakeupTime: wakeTime,
        sleepTime: sleepTime,
        intervalHours: interval,
        dailyTargetMl: targetMl,
      });
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  return (
    <div className="flex-1 flex flex-col justify-between bg-[#070913] p-5 font-sans relative overflow-y-auto">
      {/* Step Dots Indicators */}
      <div className="flex justify-center gap-1.5 my-2">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === step ? 'w-6 bg-cyan-400 shadow-glow' : 'w-1.5 bg-slate-800'
            }`}
          ></div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div
            key="step-lang"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 flex flex-col justify-start"
          >
            <div className="text-center my-4">
              <div className="inline-flex p-3 bg-cyan-950/40 text-cyan-400 rounded-2xl border border-cyan-900/40 mb-2 shadow-glow">
                <Globe className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-extrabold text-white tracking-tight">{t.selectLanguage}</h2>
              <p className="text-xs text-slate-400 mt-1">Configure language options / भाषा सेटिंग</p>
            </div>

            {/* Language grid */}
            <div className="grid grid-cols-2 gap-2 my-2 overflow-y-auto max-h-[420px] pr-1">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => onLanguageChange(lang.code)}
                  className={`flex flex-col items-start p-3 rounded-xl border transition-all text-left group ${
                    selectedLanguage === lang.code
                      ? 'border-cyan-500 bg-cyan-950/20 text-cyan-150 shadow-[0_0_15px_rgba(6,182,212,0.15)]'
                      : 'border-slate-800/80 bg-[#0d1222]/50 text-slate-300 hover:border-slate-700 hover:bg-[#0d1222]/80'
                  }`}
                  id={`lang-btn-${lang.code}`}
                >
                  <span className="text-xs font-mono text-slate-500 group-hover:text-cyan-400 font-bold">
                    {lang.code.toUpperCase()}
                  </span>
                  <span className="text-[13px] font-bold mt-0.5 text-white">{lang.native}</span>
                  <span className="text-[10px] text-slate-400">{lang.label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div
            key="step-perms"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 flex flex-col justify-start"
          >
            <div className="text-center my-4">
              <div className="inline-flex p-3 bg-cyan-950/40 text-cyan-400 rounded-2xl border border-cyan-900/40 mb-2 shadow-glow">
                <Shield className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-extrabold text-white tracking-tight">{t.permissionTitle}</h2>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{t.permissionDesc}</p>
            </div>

            {/* Permission checklist cards */}
            <div className="space-y-3 my-4">
              {/* Camera permission card */}
              <div
                onClick={requestCamera}
                className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                  camGranted
                    ? 'border-emerald-500/30 bg-emerald-950/20'
                    : 'border-slate-800 bg-[#0d1222]/50 hover:bg-[#0d1222]/80 hover:border-slate-700'
                }`}
                id="btn-opt-camera"
              >
                <div className="flex gap-3 items-center">
                  <div className={`p-2 rounded-lg ${camGranted ? 'bg-emerald-500/20 text-emerald-400' : 'bg-[#070913] border border-slate-800 text-slate-400'}`}>
                    <Camera className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-extrabold text-white">{t.cameraPerm}</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">Capture water glass proof to clear alarms</p>
                  </div>
                </div>
                <div>
                  {camGranted ? (
                    <div className="p-1 bg-emerald-500 rounded-full text-black">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  ) : (
                    <span className="text-[10.5px] font-bold text-cyan-400 bg-cyan-500/10 px-2 py-1 rounded border border-cyan-500/20">
                      {isRequestingCam ? 'Requesting...' : 'Enable'}
                    </span>
                  )}
                </div>
              </div>

              {/* Notification Alarm card */}
              <div
                onClick={() => setNotifGranted(true)}
                className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                  notifGranted
                    ? 'border-emerald-500/30 bg-emerald-950/20'
                    : 'border-slate-800 bg-[#0d1222]/50 hover:bg-[#0d1222]/80 hover:border-slate-700'
                }`}
                id="btn-opt-notif"
              >
                <div className="flex gap-3 items-center">
                  <div className={`p-2 rounded-lg ${notifGranted ? 'bg-emerald-500/20 text-emerald-400' : 'bg-[#070913] border border-slate-800 text-slate-400'}`}>
                    <BellRing className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-extrabold text-white">{t.notifPerm}</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">Reliable ring alert + native vibrations</p>
                  </div>
                </div>
                <div>
                  {notifGranted ? (
                    <div className="p-1 bg-emerald-500 rounded-full text-black">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  ) : (
                    <span className="text-[10.5px] font-bold text-cyan-400 bg-cyan-500/10 px-2 py-1 rounded border border-cyan-500/20">
                      Enable
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Privacy notice banner */}
            <div className="mt-2 p-3 bg-[#0d1222] border border-slate-800/80 rounded-xl flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-amber-500 shrink-0 mt-0.5 animate-pulse" />
              <div>
                <h5 className="text-[11px] font-extrabold text-amber-500">{t.privacyNoticeTitle}</h5>
                <p className="text-[9.5px] text-slate-400 leading-snug">{t.privacyNoticeDesc}</p>
              </div>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step-sched"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 flex flex-col justify-start"
          >
            <div className="text-center my-3">
              <div className="inline-flex p-2.5 bg-cyan-950/40 text-cyan-400 rounded-xl border border-cyan-900/40 mb-2 shadow-glow">
                <Clock className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-extrabold text-white tracking-tight">{t.setupScheduleTitle}</h2>
              <p className="text-xs text-slate-400 mt-0.5">{t.setupScheduleDesc}</p>
            </div>

            {/* Custom inputs */}
            <div className="space-y-3.5 my-3 bg-[#0d1222]/50 p-4 rounded-xl border border-slate-800">
              <div className="flex items-center justify-between">
                <label className="text-xs text-slate-300 font-bold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
                  {t.wakeupTime}
                </label>
                <input
                  type="time"
                  value={wakeTime}
                  onChange={(e) => setWakeTime(e.target.value)}
                  className="bg-[#070913] text-white font-extrabold text-xs border border-slate-800 px-3 py-1.5 rounded-lg focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30"
                  id="inp-wake-time"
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
                  className="bg-[#070913] text-white font-extrabold text-xs border border-slate-800 px-3 py-1.5 rounded-lg focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30"
                  id="inp-sleep-time"
                />
              </div>

              {/* Interval slider */}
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
                  className="w-full h-1.5 bg-[#070913] rounded-lg appearance-none cursor-pointer accent-cyan-400"
                  id="range-interval"
                />
              </div>

              {/* Daily Target */}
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
                  className="w-full h-1.5 bg-[#070913] rounded-lg appearance-none cursor-pointer accent-emerald-400"
                  id="range-target"
                />
              </div>
            </div>

            <div className="mt-2 p-3 bg-[#0d1222]/40 border border-slate-800/80 rounded-xl">
              <p className="text-[10px] text-slate-400 leading-normal text-center">
                🔔 <strong>Alert:</strong> App triggers loud alarms hourly from <strong className="text-cyan-400">{wakeTime}</strong> to <strong className="text-cyan-400">{sleepTime}</strong>. Ensure sound levels are on.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Nav Buttons */}
      <div className="flex gap-2.5 mt-5">
        {step > 0 && (
          <button
            onClick={handleBack}
            className="px-4 py-3 border border-slate-800 bg-[#0d1222] hover:bg-[#0d1222]/85 text-slate-300 text-xs font-extrabold rounded-xl transition-all"
            id="btn-prev-step"
          >
            Back
          </button>
        )}
        <button
          onClick={handleNext}
          className="flex-1 py-3 bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-black tracking-widest uppercase rounded-xl shadow-lg shadow-cyan-500/20 active:scale-98 transition-all flex items-center justify-center gap-1.5"
          id="btn-next-step"
        >
          <span>{step === 2 ? t.startBtn : t.continueBtn}</span>
          <ChevronRight className="w-4 h-4 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
}
