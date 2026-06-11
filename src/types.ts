export type LanguageCode = 'en' | 'hi' | 'bn' | 'te' | 'mr' | 'ta' | 'gu' | 'kn' | 'ml' | 'pa';

export interface TranslationSet {
  appName: string;
  tagline: string;
  selectLanguage: string;
  onboardingTitle: string;
  onboardingDesc: string;
  permissionTitle: string;
  permissionDesc: string;
  cameraPerm: string;
  notifPerm: string;
  allowBtn: string;
  continueBtn: string;
  setupScheduleTitle: string;
  setupScheduleDesc: string;
  wakeupTime: string;
  sleepTime: string;
  intervalHours: string;
  dailyGoal: string;
  startBtn: string;
  nextReminder: string;
  dailyIntake: string;
  drinkLogged: string;
  logWaterBtn: string;
  waterLogSuccess: string;
  settingsTitle: string;
  privacyNoticeTitle: string;
  privacyNoticeDesc: string;
  alarmActiveTitle: string;
  alarmActiveDesc: string;
  noSnoozeWarn: string;
  captureBtn: string;
  verificationSuccess: string;
  verifyingText: string;
  historyTitle: string;
  historyEmpty: string;
  testAlarmBtn: string;
  testAlarmDesc: string;
  saveBtn: string;
  resetBtn: string;
  ml: string;
  hour: string;
  hours: string;
  mins: string;
  secs: string;
  cameraHardwareMissing: string;
  cameraFallbackDesc: string;
  dismissAlarm: string;
  verifiedBadge: string;
  statsTitle: string;
  statusTitle: string;
  batteryStatus: string;
}

export type Translations = Record<LanguageCode, TranslationSet>;

export interface HydrationLog {
  id: string;
  timestamp: string; // ISO String
  amountMl: number;
  isVerified: boolean;
  photoDataUrl?: string; // local base64 representation of proof
}

export interface HydrationSchedule {
  wakeupTime: string; // "HH:MM" format
  sleepTime: string;  // "HH:MM" format
  intervalHours: number; // e.g. 1
  dailyTargetMl: number; // e.g. 2000
}

export interface UserPreferences {
  onboardingCompleted: boolean;
  selectedLanguage: LanguageCode;
  cameraPermissionGranted: boolean;
  notifPermissionGranted: boolean;
  schedule: HydrationSchedule;
  logs: HydrationLog[];
  isAlarmActiveExternally: boolean;
  alertSound?: 'chime' | 'wave' | 'beep' | 'gong';
  vibrationStrength?: number;
  glassSizeMl?: number;
  bottleSizeMl?: number;
}
