import React, { useState, useEffect } from 'react';
import { Smartphone, Laptop, Sparkles, Battery, Wifi, Signal, Volume2, Moon, Sun } from 'lucide-react';

interface DeviceSimulatorProps {
  children: React.ReactNode;
  activeLanguage: string;
}

export default function DeviceSimulator({ children, activeLanguage }: DeviceSimulatorProps) {
  const [deviceMode, setDeviceMode] = useState<'ios' | 'android' | 'web'>('ios');
  const [now, setNow] = useState<Date>(new Date());
  const [batteryLevel, setBatteryLevel] = useState<number>(100);
  const [isCharging, setIsCharging] = useState<boolean>(true);

  // Sync virtual clock with computer real-time
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Softly simulate battery discharge and recharge cycle just for fun/realism
  useEffect(() => {
    const batteryTimer = setInterval(() => {
      setBatteryLevel((prev) => {
        if (prev <= 15) {
          setIsCharging(true);
          return prev + 1;
        }
        if (prev >= 100) {
          setIsCharging(false);
          return prev - 1;
        }
        return isCharging ? prev + 1 : prev - 1;
      });
    }, 30000);
    return () => clearInterval(batteryTimer);
  }, [isCharging]);

  const formatTime = (date: Date) => {
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    if (deviceMode === 'ios') {
      // iOS style: 24h or simple HH:MM
      const hStr = hours < 10 ? `0${hours}` : `${hours}`;
      const mStr = minutes < 10 ? `0${minutes}` : `${minutes}`;
      return `${hStr}:${mStr}`;
    } else {
      // Android style: 12h or 24h
      const h12 = hours % 12 || 12;
      const mStr = minutes < 10 ? `0${minutes}` : `${minutes}`;
      return `${h12}:${mStr} ${ampm}`;
    }
  };

  return (
    <div className="min-h-screen bg-[#070913] text-slate-100 flex flex-col items-center justify-start p-3 sm:p-6 select-none font-sans">
      {/* Top Controller Header */}
      <div className="w-full max-w-4xl flex flex-col md:flex-row items-center justify-between gap-4 mb-6 bg-[#0d1222]/90 backdrop-blur-md p-4 rounded-2xl border border-slate-800/80 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-cyan-500/10 text-cyan-400 rounded-xl border border-cyan-500/20 shadow-glow">
            <Smartphone className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
              <span>HydraProof Native Simulator</span>
              <span className="text-[10px] bg-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded-full border border-cyan-500/30 font-mono">
                ACTIVE
              </span>
            </h1>
            <p className="text-xs text-slate-400">
              Simulating React Native build environment inside the web sandbox
            </p>
          </div>
        </div>

        {/* Device Switches */}
        <div className="flex bg-[#070913] p-1.5 rounded-xl border border-slate-800 gap-1.5">
          <button
            onClick={() => setDeviceMode('ios')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all ${
              deviceMode === 'ios'
                ? 'bg-cyan-500 text-black shadow-lg font-extrabold shadow-cyan-500/25'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
            id="btn-switch-ios"
          >
            🍏 iPhone 15 Pro
          </button>
          <button
            onClick={() => setDeviceMode('android')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all ${
              deviceMode === 'android'
                ? 'bg-cyan-500 text-black shadow-lg font-extrabold shadow-cyan-500/25'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
            id="btn-switch-android"
          >
            🤖 Pixel 8 Pro
          </button>
          <button
            onClick={() => setDeviceMode('web')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all ${
              deviceMode === 'web'
                ? 'bg-slate-700 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
            id="btn-switch-web"
          >
            🌐 Responsive Web
          </button>
        </div>
      </div>

      {deviceMode === 'web' ? (
        /* Full Web Wrapper */
        <div className="w-full max-w-4xl bg-[#070913] rounded-3xl border border-slate-800/60 overflow-hidden shadow-2xl relative min-h-[720px] flex flex-col">
          <div className="bg-[#0d1222] border-b border-slate-800/65 px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-full bg-red-500/80"></span>
              <span className="w-3.5 h-3.5 rounded-full bg-yellow-500/80"></span>
              <span className="w-3.5 h-3.5 rounded-full bg-green-500/80"></span>
              <span className="text-xs text-slate-500 font-mono ml-3">localhost:3000/hydraproof</span>
            </div>
            <div className="text-xs text-slate-400 font-medium">Web Preview (Stretch-aligned grid)</div>
          </div>
          <div className="flex-1 flex flex-col bg-[#070913] p-2 sm:p-4">
            {children}
          </div>
        </div>
      ) : (
        /* Physical Device Frame Simulator */
        <div className="relative flex justify-center items-center py-4 w-full">
          {/* Outer Ring Ambient Side Controls for visual realism */}
          <div className="absolute left-[50%] -translate-x-[208px] top-40 flex flex-col gap-3.5 pointer-events-none z-0">
            <div className="w-1.5 h-10 bg-slate-700/85 rounded-r-md border-r border-slate-800"></div>
            <div className="w-1.5 h-14 bg-slate-700/90 rounded-r-md border-r border-slate-800"></div>
            <div className="w-1.5 h-14 bg-slate-700/90 rounded-r-md border-r border-slate-800"></div>
          </div>
          <div className="absolute right-[50%] translate-x-[203px] top-48 flex flex-col gap-4 pointer-events-none z-0">
            <div className="w-1.5 h-16 bg-slate-700/90 rounded-l-md border-l border-slate-800"></div>
          </div>

          {/* Core Device Border Frame */}
          <div
            className={`w-[400px] h-[820px] rounded-[52px] p-3.5 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] bg-black border-4 relative transition-all ${
              deviceMode === 'ios'
                ? 'border-slate-800 ring-12 ring-slate-900/60'
                : 'border-slate-800/90 ring-10 ring-slate-900/40 rounded-[44px]'
            }`}
          >
            {/* Screen Inner Container */}
            <div
              className={`w-full h-full relative overflow-hidden bg-[#070913] flex flex-col select-all ${
                deviceMode === 'ios' ? 'rounded-[38px]' : 'rounded-[30px]'
              }`}
            >
              {/* STATUS BAR */}
              <div className="h-11 bg-[#070913] flex items-center justify-between px-6 z-45 shrink-0 select-none text-white font-semibold">
                {/* Clock on Left (iOS format shows clock on left) */}
                <div className="text-xs font-semibold tracking-tight text-white/95">
                  {formatTime(now)}
                </div>

                {/* iOS Notch / Dynamic Island */}
                {deviceMode === 'ios' ? (
                  <div className="w-28 h-6 bg-black rounded-full absolute left-1/2 -translate-x-1/2 top-2 flex items-center justify-between px-4 transition-all duration-300 hover:w-36 hover:h-8">
                    {/* Tiny lens dot */}
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-900/90 border border-slate-800/80 flex ml-0.5"></div>
                    <div className="flex gap-1 items-center">
                      <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-spin" style={{ animationDuration: '6s' }} />
                      <span className="text-[9px] text-cyan-400 font-bold scale-90">Proof</span>
                    </div>
                  </div>
                ) : (
                  /* Android Punch Hole */
                  <div className="w-4 h-4 bg-black rounded-full absolute left-1/2 -translate-x-1/2 top-2.5 border border-slate-900/70"></div>
                )}

                {/* Right Area Icons: Signal, Wifi, Battery */}
                <div className="flex items-center gap-1.5">
                  <Signal className="w-3.5 h-3.5 text-white/90" />
                  <Wifi className="w-3.5 h-3.5 text-white/90" />
                  <div className="flex items-center gap-0.5">
                    <span className="text-[10px] text-white/80 font-bold scale-90 font-mono">
                      {batteryLevel}%
                    </span>
                    <Battery className="w-4 h-4 text-cyan-400" />
                  </div>
                </div>
              </div>

              {/* Main Application Container wrapped in screen */}
              <div className="flex-1 w-full overflow-hidden flex flex-col relative bg-[#070913]">
                {children}
              </div>

              {/* NAVIGATION BAR SIMULATION (HOME HANDLE) */}
              <div className="h-6 bg-[#070913] flex items-center justify-center shrink-0 w-full z-45">
                {deviceMode === 'ios' ? (
                  /* iOS Home Indicator Bar */
                  <div className="w-28 h-1 bg-white/70 rounded-full mb-1"></div>
                ) : (
                  /* Android Virtual Navigation (Back, Home, Recents) */
                  <div className="flex justify-around items-center w-full px-12 pb-1 text-slate-500 text-xs font-mono select-none">
                    <button className="opacity-70 hover:opacity-100" title="Back">
                      ◀
                    </button>
                    <button className="opacity-70 hover:opacity-100 border border-slate-500 rounded px-1.5 py-0" title="Home">
                      ●
                    </button>
                    <button className="opacity-70 hover:opacity-100" title="Recents">
                      ■
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
