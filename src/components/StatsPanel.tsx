import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  TrendingUp, Calendar, CalendarDays, Flame, Clock, 
  HelpCircle, Sparkles, Filter 
} from 'lucide-react';
import { HydrationLog, LanguageCode } from '../types';
import { TRANSLATIONS } from '../translations';

interface StatsPanelProps {
  logs: HydrationLog[];
  dailyTargetMl: number;
  selectedLanguage: LanguageCode;
}

// Generate realistic mock logs for the demo data switch
const GENERATE_MOCK_LOGS = (targetMl: number): HydrationLog[] => {
  const result: HydrationLog[] = [];
  const now = new Date();
  
  // Create logs for the last 30 days
  for (let i = 0; i < 30; i++) {
    const date = new Date();
    date.setDate(now.getDate() - i);
    
    // Most days they meet goals (streak), some days they drink less
    const daySeed = Math.sin(i * 0.5) * 0.3 + 0.85; // oscillates between 0.55 and 1.15
    const totalDrunk = Math.round(targetMl * daySeed);
    
    // Split into 3-5 drink logs throughout the day
    const entriesCount = 3 + (i % 3);
    let cumulative = 0;
    for (let j = 0; j < entriesCount; j++) {
      const entryHour = 8 + Math.round((12 / entriesCount) * j) + (i % 2);
      const entryMin = (j * 17) % 60;
      
      const logDate = new Date(date);
      logDate.setHours(entryHour, entryMin, 0, 0);
      
      const chunk = j === entriesCount - 1 
        ? Math.max(100, totalDrunk - cumulative) 
        : Math.round((totalDrunk / entriesCount) * (0.8 + (j % 3) * 0.15));
      cumulative += chunk;

      result.push({
        id: `mock-log-${i}-${j}`,
        timestamp: logDate.toISOString(),
        amountMl: chunk,
        isVerified: true
      });
    }
  }
  return result;
};

export default function StatsPanel({ logs, dailyTargetMl, selectedLanguage }: StatsPanelProps) {
  const [useDemoData, setUseDemoData] = useState<boolean>(logs.length < 5);
  const t = TRANSLATIONS[selectedLanguage] || TRANSLATIONS.en;

  const displayLogs = useMemo(() => {
    return useDemoData ? GENERATE_MOCK_LOGS(dailyTargetMl) : logs;
  }, [useDemoData, logs, dailyTargetMl]);

  // Helper: date string in YYYY-MM-DD
  const getLocalDateString = (isoStr: string) => {
    const d = new Date(isoStr);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  // Group logs by day
  const dailyTotals = useMemo(() => {
    const Map: Record<string, number> = {};
    displayLogs.forEach(log => {
      const dayKey = getLocalDateString(log.timestamp);
      Map[dayKey] = (Map[dayKey] || 0) + log.amountMl;
    });
    return Map;
  }, [displayLogs]);

  // 1. STREAK COUNTER
  const streakDetails = useMemo(() => {
    const todayStr = getLocalDateString(new Date().toISOString());
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = getLocalDateString(yesterday.toISOString());

    let activeStreak = 0;
    let maxStreak = 0;
    
    // To calculate streaks, let's search backwards
    const dateKeys = Object.keys(dailyTotals).sort((a,b) => b.localeCompare(a));
    
    // Sort array of met targets
    let tempStreak = 0;
    let checkDate = new Date();
    
    // We walk backward day by day starting from today
    for (let i = 0; i < 60; i++) {
      const key = getLocalDateString(checkDate.toISOString());
      const sum = dailyTotals[key] || 0;
      
      if (sum >= dailyTargetMl) {
        tempStreak++;
        activeStreak = Math.max(activeStreak, tempStreak);
      } else {
        // Today is allowed to be incomplete
        if (key === todayStr) {
          // If today didn't meet, streak continues if yesterday met
          continue;
        } else {
          // broken streak
          break;
        }
      }
      checkDate.setDate(checkDate.getDate() - 1);
    }

    // Historical Longest Streak
    let hStreak = 0;
    let hMax = 0;
    // Walk back 45 days
    const walkDate = new Date();
    const sortedKeys: Record<string, boolean> = {};
    for (let i = 45; i >= 0; i--) {
      const d = new Date(walkDate);
      d.setDate(d.getDate() - i);
      const str = getLocalDateString(d.toISOString());
      if ((dailyTotals[str] || 0) >= dailyTargetMl) {
        hStreak++;
        hMax = Math.max(hMax, hStreak);
      } else {
        hStreak = 0;
      }
    }

    return {
      activeStreak: activeStreak,
      longestStreak: Math.max(activeStreak, hMax, useDemoData ? 14 : 0),
    };
  }, [dailyTotals, dailyTargetMl, useDemoData]);

  // 2. AVERAGE INTAKE TIMES
  const averageIntakeTimeStr = useMemo(() => {
    if (displayLogs.length === 0) return '--:--';
    
    let totalMinutes = 0;
    displayLogs.forEach(log => {
      const date = new Date(log.timestamp);
      totalMinutes += date.getHours() * 60 + date.getMinutes();
    });
    
    const avgMinutes = Math.round(totalMinutes / displayLogs.length);
    const avgHours = Math.floor(avgMinutes / 60);
    const avgMins = avgMinutes % 60;
    
    const ampm = avgHours >= 12 ? 'PM' : 'AM';
    const displayHour = avgHours % 12 === 0 ? 12 : avgHours % 12;
    const padMin = String(avgMins).padStart(2, '0');
    
    return `${displayHour}:${padMin} ${ampm}`;
  }, [displayLogs]);

  // 3. WEEKLY TREND DATA (List of last 7 calendar days)
  const weeklyTrends = useMemo(() => {
    const list = [];
    const daysName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const key = getLocalDateString(d.toISOString());
      const dayName = daysName[d.getDay()];
      const value = dailyTotals[key] || 0;
      list.push({ dayName, value, key });
    }
    return list;
  }, [dailyTotals]);

  // 4. MONTHLY TREND DATA (Group past 30 days into 6 points of 5-day averages)
  const monthlyTrends = useMemo(() => {
    const list = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      // 5-day blocks
      let blockSum = 0;
      const startDayLabel = new Date();
      startDayLabel.setDate(now.getDate() - (i * 5 + 4));
      
      const endDayLabel = new Date();
      endDayLabel.setDate(now.getDate() - (i * 5));

      for (let j = 0; j < 5; j++) {
        const d = new Date();
        d.setDate(now.getDate() - (i * 5 + j));
        const key = getLocalDateString(d.toISOString());
        blockSum += dailyTotals[key] || 0;
      }
      
      const blockAvg = Math.round(blockSum / 5);
      const monthLabel = startDayLabel.toLocaleDateString([], { month: 'short', day: 'numeric' });
      list.push({ label: monthLabel, avgValue: blockAvg });
    }
    return list;
  }, [dailyTotals]);

  // SVG Chart Dimensions & Helpers
  const maxWeeklyVal = useMemo(() => {
    const values = weeklyTrends.map(d => d.value);
    return Math.max(...values, dailyTargetMl, 2000);
  }, [weeklyTrends, dailyTargetMl]);

  const maxMonthlyVal = useMemo(() => {
    const values = monthlyTrends.map(d => d.avgValue);
    return Math.max(...values, dailyTargetMl, 2000);
  }, [monthlyTrends, dailyTargetMl]);

  return (
    <div className="flex-1 flex flex-col justify-start bg-[#070913] p-4 font-sans select-none overflow-y-auto max-h-[640px] space-y-4">
      {/* Tab Header layout */}
      <div className="flex justify-between items-center border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-cyan-950/40 text-cyan-405 rounded-lg border border-cyan-500/20 shadow-glow">
            <TrendingUp className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">{t.statsTitle}</h3>
            <p className="text-[10px] text-slate-500">Intelligent habit logs & historic trends</p>
          </div>
        </div>

        {/* Demo Switcher */}
        <button
          onClick={() => setUseDemoData(!useDemoData)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-extrabold uppercase tracking-wider border transition-all cursor-pointer ${
            useDemoData 
              ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300' 
              : 'bg-slate-900 border-slate-800 text-slate-500'
          }`}
          id="btn-stats-demo-toggle"
        >
          <Sparkles className="w-3 h-3" />
          <span>{useDemoData ? "Mock Mode" : "Real Active"}</span>
        </button>
      </div>

      {/* Stats Bento Grid highlights */}
      <div className="grid grid-cols-2 gap-3">
        {/* Streak element */}
        <div className="bg-gradient-to-br from-[#0d1222]/80 to-[#070913] border border-slate-800/80 p-3.5 rounded-2xl flex flex-col justify-between relative overflow-hidden shadow-md">
          <div className="absolute right-0 top-0 translate-x-1 -translate-y-1 opacity-10">
            <Flame className="w-20 h-20 text-orange-500" />
          </div>
          <p className="text-[9.5px] font-extrabold text-slate-500 uppercase tracking-widest block">Active Streak</p>
          <div className="flex items-baseline gap-1 mt-1.5">
            <span className="text-3xl font-black font-mono text-orange-400 drop-shadow-[0_2px_10px_rgba(251,146,60,0.15)]">
              {streakDetails.activeStreak}
            </span>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-tight">Days</span>
          </div>
          <p className="text-[9px] text-slate-400 font-medium mt-1 uppercase tracking-tight">
            Longest record: <span className="font-bold text-slate-200">{streakDetails.longestStreak}d</span>
          </p>
        </div>

        {/* Avg drink time element */}
        <div className="bg-gradient-to-br from-[#0d1222]/80 to-[#070913] border border-slate-800/80 p-3.5 rounded-2xl flex flex-col justify-between relative overflow-hidden shadow-md">
          <div className="absolute right-0 top-0 translate-x-1 -translate-y-1 opacity-10">
            <Clock className="w-20 h-20 text-cyan-500" />
          </div>
          <p className="text-[9.5px] font-extrabold text-slate-500 uppercase tracking-widest block">Peak Hydration</p>
          <div className="mt-1.5">
            <span className="text-xl font-black text-cyan-400 drop-shadow-[0_2px_10px_rgba(34,211,238,0.15)] font-mono">
              {averageIntakeTimeStr}
            </span>
          </div>
          <p className="text-[9px] text-slate-400 font-medium mt-2 uppercase tracking-tight">
            Avg alert check: <span className="font-bold text-slate-200">Verified</span>
          </p>
        </div>
      </div>

      {/* WEEKLY TREND COLUMN CHART */}
      <div className="bg-[#0d1222]/50 border border-slate-800 p-4 rounded-2xl space-y-3 shadow-lg">
        <div className="flex justify-between items-center pb-2 border-b border-slate-800/60">
          <div className="flex items-center gap-1.5">
            <CalendarDays className="w-4 h-4 text-cyan-400" />
            <h4 className="text-xs font-black text-white uppercase tracking-wider">Weekly Water Levels</h4>
          </div>
          <span className="text-[9.5px] font-mono text-slate-500 font-bold uppercase tracking-widest">
            Goal: {dailyTargetMl}ml
          </span>
        </div>

        {/* SVG Responsive chart rendering */}
        <div className="h-44 w-full flex items-end relative pt-4 px-1">
          {/* Background grid line helper corresponding to goal */}
          {(() => {
            const goalRatio = dailyTargetMl / maxWeeklyVal;
            const topPercent = (1 - goalRatio) * 100;
            return (
              <div 
                className="absolute left-0 right-0 border-t border-dashed border-cyan-500/30 flex justify-end z-0 items-center"
                style={{ top: `${topPercent}%` }}
              >
                <span className="text-[7.5px] text-cyan-400/80 bg-[#070913] px-1 rounded font-mono font-bold -mt-2">
                  Target
                </span>
              </div>
            );
          })()}

          {/* Render individual columns */}
          <div className="relative w-full h-full flex justify-between items-end z-10 pt-2">
            {weeklyTrends.map((col, index) => {
              const heightPct = (col.value / maxWeeklyVal) * 100;
              const metGoal = col.value >= dailyTargetMl;
              
              return (
                <div key={index} className="flex-1 flex flex-col items-center h-full group justify-end">
                  {/* Tooltip on hover */}
                  <div className="opacity-0 group-hover:opacity-100 absolute -top-1 bg-slate-900 border border-slate-700 text-white text-[9px] px-2 py-0.5 rounded shadow-xl font-mono font-extrabold pointer-events-none transition-all duration-200 z-30 select-none">
                    {col.value} ml
                  </div>

                  {/* Visual Bar segment */}
                  <div className="w-5/12 bg-slate-800/60 sm:bg-slate-805/40 rounded-t-md h-full flex items-end overflow-hidden">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${heightPct}%` }}
                      transition={{ duration: 0.6, delay: index * 0.05 }}
                      className={`w-full rounded-t-md ${
                        metGoal 
                          ? 'bg-gradient-to-t from-cyan-600 to-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.35)]' 
                          : col.value > 0 
                            ? 'bg-gradient-to-t from-slate-600 to-cyan-550/40'
                            : 'bg-transparent'
                      }`}
                    />
                  </div>

                  {/* Day label */}
                  <span className={`text-[9.5px] font-bold mt-2 font-mono ${
                    metGoal ? 'text-cyan-400' : 'text-slate-500'
                  }`}>
                    {col.dayName}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* MONTHLY TREND AREA GRADIENT GRAPH */}
      <div className="bg-[#0d1222]/50 border border-slate-800 p-4 rounded-2xl space-y-3 shadow-lg">
        <div className="flex justify-between items-center pb-2 border-b border-slate-800/60">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-emerald-400" />
            <h4 className="text-xs font-black text-white uppercase tracking-wider">30-Day Intake (5d Avg)</h4>
          </div>
          <span className="text-[9.5px] font-mono text-slate-500 font-bold uppercase tracking-widest">
            Last Month
          </span>
        </div>

        {/* Area Line Chart via SVG Paths */}
        <div className="h-32 w-full relative pt-2 px-1">
          {(() => {
            const width = 290;
            const height = 100;
            const pointsCount = monthlyTrends.length;
            
            // Build absolute point coordinates
            const coords = monthlyTrends.map((pt, index) => {
              const x = (index / (pointsCount - 1)) * width;
              const ratio = pt.avgValue / maxMonthlyVal;
              const y = height - (ratio * height * 0.85); // buffer spacing top
              return { x, y, val: pt.avgValue };
            });

            // Construct Area SVG string path
            let linePath = `M ${coords[0].x} ${coords[0].y}`;
            for (let i = 1; i < coords.length; i++) {
              linePath += ` L ${coords[i].x} ${coords[i].y}`;
            }

            const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${height} L ${coords[0].x} ${height} Z`;

            return (
              <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
                <defs>
                  <linearGradient id="chartAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0.00" />
                  </linearGradient>
                </defs>

                {/* Grid guidelines */}
                <line x1="0" y1={height * 0.5} x2={width} y2={height * 0.5} stroke="#334155" strokeDasharray="3,3" strokeWidth="0.5" />
                <line x1="0" y1={height} x2={width} y2={height} stroke="#334155" strokeWidth="0.5" />

                {/* Fill Area path */}
                <path d={areaPath} fill="url(#chartAreaGrad)" />

                {/* Stroke path */}
                <path d={linePath} fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

                {/* Points indicator dots */}
                {coords.map((c, idx) => (
                  <g key={idx} className="group/dot cursor-pointer">
                    <circle cx={c.x} cy={c.y} r="3" fill="#10b981" stroke="#070913" strokeWidth="1" />
                    <circle cx={c.x} cy={c.y} r="7" fill="#10b981" fillOpacity="0" className="hover:fill-opacity-20 transition-all duration-150" />
                  </g>
                ))}
              </svg>
            );
          })()}

          {/* Timeline labels beneath charting */}
          <div className="flex justify-between text-[9px] font-mono text-slate-500 pt-2 px-0.5 select-none font-bold">
            {monthlyTrends.map((col, idx) => (
              <span key={idx}>{col.label}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
