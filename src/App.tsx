import React, { useState, useEffect } from 'react';
import DeviceSimulator from './components/DeviceSimulator';
import Onboarding from './components/Onboarding';
import AlarmInterface from './components/AlarmInterface';
import Dashboard from './components/Dashboard';
import { UserPreferences, LanguageCode, HydrationSchedule, HydrationLog } from './types';

const STORAGE_KEY = 'hydraproof_user_preferences_v1';

const DEFAULT_PREFERENCES: UserPreferences = {
  onboardingCompleted: false,
  selectedLanguage: 'en',
  cameraPermissionGranted: false,
  notifPermissionGranted: false,
  schedule: {
    wakeupTime: '07:00',
    sleepTime: '22:00',
    intervalHours: 1,
    dailyTargetMl: 2000,
  },
  logs: [],
  isAlarmActiveExternally: false,
  alertSound: 'chime',
  vibrationStrength: 80,
  glassSizeMl: 250,
  bottleSizeMl: 750,
};

export default function App() {
  const [preferences, setPreferences] = useState<UserPreferences>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_PREFERENCES,
          ...parsed,
          schedule: {
            ...DEFAULT_PREFERENCES.schedule,
            ...(parsed.schedule || {}),
          },
        };
      }
    } catch (e) {
      console.warn("Storage check failed. Loading clean preferences: ", e);
    }
    return DEFAULT_PREFERENCES;
  });

  const [isAlarmActive, setIsAlarmActive] = useState<boolean>(false);

  // Sync state mutations cleanly with localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch (e) {
      console.error("Local storage sync error: ", e);
    }
  }, [preferences]);

  // Periodically check if we have hit an hourly schedule match
  useEffect(() => {
    if (!preferences.onboardingCompleted || isAlarmActive) return;

    const checkHourlyAlarmMatch = () => {
      const now = new Date();
      const currentH = now.getHours();
      const currentM = now.getMinutes();

      // Skip checking if it overlaps sleeping hours
      const [wakeH, wakeM] = preferences.schedule.wakeupTime.split(':').map(Number);
      const [sleepH, sleepM] = preferences.schedule.sleepTime.split(':').map(Number);

      const isSleepingTime =
         wakeH < sleepH
          ? currentH < wakeH || currentH > sleepH
          : currentH > sleepH && currentH < wakeH; // handle night shift wake/sleep

      if (isSleepingTime) return;

      // Trigger if current minute is exactly wakeupTime minute and hourly interval divides wakeH difference
      const hourDiff = currentH - wakeH;
      if (currentM === wakeM && hourDiff >= 0 && hourDiff % preferences.schedule.intervalHours === 0) {
        // Trigger Alarm popup
        setIsAlarmActive(true);
      }
    };

    // Check every 30 seconds for hourly transitions
    checkHourlyAlarmMatch();
    const intervalId = setInterval(checkHourlyAlarmMatch, 30000);
    return () => clearInterval(intervalId);
  }, [preferences.onboardingCompleted, preferences.schedule, isAlarmActive]);

  const handleOnboardingComplete = (lang: LanguageCode, schedule: HydrationSchedule) => {
    setPreferences((prev) => ({
      ...prev,
      onboardingCompleted: true,
      selectedLanguage: lang,
      schedule,
    }));
  };

  const handleUpdatePreferences = (
    schedule: HydrationSchedule,
    lang: LanguageCode,
    alertSound?: 'chime' | 'wave' | 'beep' | 'gong',
    vibrationStrength?: number,
    glassSizeMl?: number,
    bottleSizeMl?: number
  ) => {
    setPreferences((prev) => ({
      ...prev,
      selectedLanguage: lang,
      schedule,
      alertSound: alertSound ?? prev.alertSound ?? 'chime',
      vibrationStrength: vibrationStrength ?? prev.vibrationStrength ?? 80,
      glassSizeMl: glassSizeMl ?? prev.glassSizeMl ?? 250,
      bottleSizeMl: bottleSizeMl ?? prev.bottleSizeMl ?? 750,
    }));
  };

  const handleResetData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setPreferences(DEFAULT_PREFERENCES);
    setIsAlarmActive(false);
  };

  // When proof is snapped & verified successfully, append to history log and close overlay
  const handleAlarmVerified = (photoDataUrl: string) => {
    const newLog: HydrationLog = {
      id: `verified-log-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      timestamp: new Date().toISOString(),
      amountMl: preferences.glassSizeMl || 250, // default glass volume
      isVerified: true,
      photoDataUrl,
    };

    setPreferences((prev) => ({
      ...prev,
      logs: [newLog, ...prev.logs],
    }));
    setIsAlarmActive(false);
  };

  const handleManualDrinkLog = (amountMl: number) => {
    const newLog: HydrationLog = {
      id: `manual-log-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      timestamp: new Date().toISOString(),
      amountMl,
      isVerified: true, // Manual log is also marked self-verified
    };

    setPreferences((prev) => ({
      ...prev,
      logs: [newLog, ...prev.logs],
    }));
  };

  const handleLanguageChangeOnboarding = (lang: LanguageCode) => {
    setPreferences((prev) => ({
      ...prev,
      selectedLanguage: lang,
    }));
  };

  const handleTriggerTestAlarm = () => {
    setIsAlarmActive(true);
  };

  return (
    <DeviceSimulator activeLanguage={preferences.selectedLanguage}>
      {isAlarmActive && (
        <AlarmInterface
          language={preferences.selectedLanguage}
          onVerified={handleAlarmVerified}
          alertSound={preferences.alertSound}
          vibrationStrength={preferences.vibrationStrength}
        />
      )}

      {!preferences.onboardingCompleted ? (
        <Onboarding
          onComplete={handleOnboardingComplete}
          selectedLanguage={preferences.selectedLanguage}
          onLanguageChange={handleLanguageChangeOnboarding}
        />
      ) : (
        <Dashboard
          preferences={preferences}
          onUpdatePreferences={handleUpdatePreferences}
          onReset={handleResetData}
          onManualLog={handleManualDrinkLog}
          onTriggerTestAlarm={handleTriggerTestAlarm}
        />
      )}
    </DeviceSimulator>
  );
}
