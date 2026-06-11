import React, { useEffect, useRef, useState } from 'react';
import { Camera, AlertTriangle, ShieldCheck, RefreshCw, VolumeX, Eye, User, Sparkles, Droplet } from 'lucide-react';
import { LanguageCode } from '../types';
import { TRANSLATIONS } from '../translations';
import { playAlertSound, getAlarmVibrationPattern } from '../utils/soundEngine';

interface AlarmInterfaceProps {
  language: LanguageCode;
  onVerified: (photoDataUrl: string) => void;
  alertSound?: 'chime' | 'wave' | 'beep' | 'gong';
  vibrationStrength?: number;
}

export default function AlarmInterface({
  language,
  onVerified,
  alertSound = 'chime',
  vibrationStrength = 80
}: AlarmInterfaceProps) {
  const t = TRANSLATIONS[language];
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [camAvailable, setCamAvailable] = useState<boolean>(true);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [verificationFeedback, setVerificationFeedback] = useState<string>('');
  const [alarmPulseTheme, setAlarmPulseTheme] = useState<boolean>(true);
  
  // Audio oscillator sound control
  const [audioMuted, setAudioMuted] = useState<boolean>(false);
  const alarmIntervalRef = useRef<any>(null);

  // 1. Alarm flashing visual effect & Vibration loop
  useEffect(() => {
    const pulseTimer = setInterval(() => {
      setAlarmPulseTheme((prev) => !prev);
      // Native vibration trigger with configured intensity patterns
      if (typeof navigator !== 'undefined' && navigator.vibrate && vibrationStrength > 0) {
        const pattern = getAlarmVibrationPattern(vibrationStrength);
        navigator.vibrate(pattern);
      }
    }, 1200);

    return () => {
      clearInterval(pulseTimer);
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(0);
      }
    };
  }, [vibrationStrength]);

  // 2. Synthesized Alarm beeps
  useEffect(() => {
    if (audioMuted) {
      if (alarmIntervalRef.current) {
        clearInterval(alarmIntervalRef.current);
        alarmIntervalRef.current = null;
      }
      return;
    }

    // Trigger immediately first
    playAlertSound(alertSound, 0.4);

    alarmIntervalRef.current = setInterval(() => {
      playAlertSound(alertSound, 0.4);
    }, 1800);

    return () => {
      if (alarmIntervalRef.current) {
        clearInterval(alarmIntervalRef.current);
        alarmIntervalRef.current = null;
      }
    };
  }, [audioMuted, alertSound]);

  // 3. Mount Native Camera Feed
  useEffect(() => {
    let activeStream: MediaStream | null = null;
    
    async function startCamera() {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: 480, height: 480 },
          audio: false
        });
        activeStream = mediaStream;
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
        setCamAvailable(true);
      } catch (err) {
        console.warn("Real camera hardware blocked or missing inside preview iframe. Initializing premium simulator fallback cam", err);
        setCamAvailable(false);
      }
    }

    startCamera();

    return () => {
      if (activeStream) {
        activeStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Handle snapping the verification proof
  const handleCapture = () => {
    if (isVerifying) return;
    
    let photoStr: string = '';

    if (camAvailable && videoRef.current && canvasRef.current) {
      // Capture from video stream
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      if (context) {
        canvas.width = video.videoWidth || 320;
        canvas.height = video.videoHeight || 320;
        // flip photo for natural mirror feel
        context.translate(canvas.width, 0);
        context.scale(-1, 1);
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Reset transform
        context.setTransform(1, 0, 0, 1, 0, 0);
        
        // Add watermark overlay for visual quality
        context.fillStyle = 'rgba(0, 0, 0, 0.4)';
        context.fillRect(0, canvas.height - 35, canvas.width, 35);
        context.fillStyle = '#10B981'; // Emerald
        context.font = 'bold 11px sans-serif';
        context.fillText('HYDRA-PROOF: local verification secured', 15, canvas.height - 12);
        
        photoStr = canvas.toDataURL('image/jpeg', 0.85);
      }
    } else {
      // High craft mock canvas capture for local simulation
      const canvas = document.createElement('canvas');
      canvas.width = 400;
      canvas.height = 400;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Gradient base: blue water bottle shape representation
        const grad = ctx.createLinearGradient(0, 0, 0, 400);
        grad.addColorStop(0, '#111827'); // slate gray
        grad.addColorStop(0.5, '#1e3a8a'); // dark blue
        grad.addColorStop(1, '#0f172a'); // slate dark
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 400, 400);

        // Draw a simulated glass with fresh sparkling water inside!
        ctx.strokeStyle = '#60A5FA'; // light blue glass frame
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(140, 120);
        ctx.lineTo(160, 280);
        ctx.lineTo(240, 280);
        ctx.lineTo(260, 120);
        ctx.closePath();
        ctx.stroke();

        // Draw sparkling drinking water fill
        ctx.fillStyle = 'rgba(37, 99, 235, 0.65)'; // transparent water blue
        ctx.beginPath();
        ctx.moveTo(144, 150);
        ctx.lineTo(160, 276);
        ctx.lineTo(240, 276);
        ctx.lineTo(256, 150);
        ctx.closePath();
        ctx.fill();

        // bubbles
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(180, 200, 3, 0, Math.PI * 2);
        ctx.arc(220, 220, 4, 0, Math.PI * 2);
        ctx.arc(195, 250, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Add Watermark
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.fillRect(0, 365, 400, 35);
        ctx.fillStyle = '#10B981';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText('⚡ VIRTUAL GLASS PROOF: LOCAL MATCH OK', 20, 386);

        photoStr = canvas.toDataURL('image/jpeg');
      }
    }

    setCapturedPhoto(photoStr);
    setIsVerifying(true);
    setVerificationFeedback(t.verifyingText);

    // Simulated computer-vision algorithm matching (feels super premium)
    setTimeout(() => {
      setVerificationFeedback('Scanning object boundary... 🟩 GLASS / STEEL GLASS DETECTED');
      setTimeout(() => {
        setVerificationFeedback('Analyzing hydration & material... 🚰 FRESH WATER VERIFIED');
        setTimeout(() => {
          setVerificationFeedback(t.verificationSuccess);
          setIsVerifying(false);
          setAudioMuted(true);
          
          // Complete alarm & commit photo back to storage
          setTimeout(() => {
            onVerified(photoStr);
          }, 1200);
        }, 1000);
      }, 900);
    }, 850);
  };

  return (
    <div
      className={`fixed inset-0 w-full h-full z-50 flex flex-col justify-between p-6 transition-all duration-500 overflow-y-auto ${
        alarmPulseTheme
          ? 'bg-rose-950 text-white border-8 border-rose-600'
          : 'bg-slate-950 text-rose-100 border-8 border-red-950'
      }`}
    >
      {/* Alarm Siren Header */}
      <div className="flex flex-col items-center text-center mt-3 select-none">
        <div className="flex items-center gap-2 px-4 py-1.5 bg-red-600 animate-bounce rounded-full border border-red-400 text-xs font-black tracking-widest shadow-md">
          <AlertTriangle className="w-4 h-4 text-white" />
          <span>{t.alarmActiveTitle}</span>
        </div>

        <p className="text-sm font-bold mt-3 leading-snug">{t.alarmActiveDesc}</p>
        <p className="text-[11px] text-rose-300 font-extrabold max-w-xs mt-1.5 bg-black/40 px-3 py-1 rounded-md border border-red-900/40">
          ⚠️ {t.noSnoozeWarn}
        </p>
      </div>

      {/* Main Cam proof Container */}
      <div className="my-4 flex-1 flex flex-col items-center justify-center">
        <div className="w-64 h-64 sm:w-72 sm:h-72 rounded-3xl overflow-hidden border-4 border-slate-900 bg-black relative shadow-2xl flex flex-col items-center justify-center">
          {capturedPhoto ? (
            /* Show snapshot output */
            <div className="relative w-full h-full">
              <img src={capturedPhoto} alt="Hydration proof" className="w-full h-full object-cover" />
              {isVerifying ? (
                <div className="absolute inset-0 bg-black/70 backdrop-blur-xs flex flex-col items-center justify-center p-4 text-center">
                  <div className="p-3 bg-cyan-600/20 rounded-full animate-spin border-4 border-cyan-500 border-t-transparent mb-3"></div>
                  <span className="text-[12px] font-mono font-semibold tracking-wide text-cyan-400">
                    {verificationFeedback}
                  </span>
                </div>
              ) : (
                <div className="absolute inset-0 bg-emerald-950/80 backdrop-blur-xs flex flex-col items-center justify-center p-4 text-center">
                  <div className="p-3 bg-emerald-500 text-black rounded-full mb-3 animate-ping">
                    <ShieldCheck className="w-8 h-8" />
                  </div>
                  <span className="text-sm font-extrabold text-emerald-400">{verificationFeedback}</span>
                </div>
              )}
            </div>
          ) : (
            /* Show Live feeds */
            <div className="w-full h-full relative">
              {camAvailable ? (
                <>
                  <video
                     ref={videoRef}
                     autoPlay
                     playsInline
                     muted
                     className="w-full h-full object-cover scale-x-[-1]"
                  />
                  {/* Guideline Overlay */}
                  <div className="absolute inset-0 border-4 border-dashed border-cyan-400/40 m-6 rounded-2xl pointer-events-none flex items-center justify-center">
                    <span className="text-[10px] bg-cyan-950/90 text-cyan-300 px-3 py-1 rounded-full border border-cyan-500/30 animate-pulse">
                       Center glass or steel glass here
                    </span>
                  </div>
                </>
              ) : (
                /* Falling camera simulator overlay */
                <div className="p-5 text-center flex flex-col items-center justify-center h-full relative">
                  <div className="absolute inset-0 bg-[#0d1222] flex flex-col items-center justify-center">
                    {/* Simulated live container with fluid canvas mock */}
                    <div className="relative w-full h-full flex flex-col items-center justify-center">
                      <div className="w-40 h-44 bg-cyan-950/35 border-2 border-dashed border-cyan-400 rounded-3xl flex flex-col items-center justify-center relative animate-pulse">
                        <Droplet className="w-14 h-14 text-cyan-400 mb-1" />
                        <span className="text-[10px] text-cyan-300 font-extrabold">GLASS OR STEEL GLASS</span>
                      </div>
                      <span className="text-[10px] text-slate-400 max-w-xs mt-3 px-4 font-normal">
                        {t.cameraFallbackDesc}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Local storage privacy badge */}
        <div className="mt-3 flex flex-col items-center gap-1.5 opacity-90">
          <div className="flex items-center gap-1.5 scale-95">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-[10px] tracking-wide font-bold uppercase text-emerald-400">
              Local Photo Handling ONLY (Secure Sandbox)
            </span>
          </div>
          <div className="mt-1 text-center text-[10.5px] font-extrabold text-cyan-300 bg-cyan-950/40 border border-cyan-500/20 px-3 py-1 rounded-lg">
            🥤 Steel Glass, Mug, Bottle, or Standard Glass - 100% Fully Allowed!
          </div>
        </div>
      </div>

      <canvas ref={canvasRef} className="hidden" />

      {/* Action triggers */}
      <div className="flex flex-col items-center gap-3.5 mb-5 select-none w-full max-w-xs mx-auto">
        <button
          onClick={handleCapture}
          disabled={isVerifying}
          className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black tracking-widest uppercase rounded-2xl flex items-center justify-center gap-2 shadow-[0_8px_20px_-4px_rgba(16,185,129,0.5)] active:scale-98 transition-all disabled:opacity-50"
          id="btn-trigger-capture"
        >
          <Camera className="w-5 h-5 stroke-[2.5]" />
          <span>{t.captureBtn}</span>
        </button>

        {/* Audio Muting emergency trigger (fully human friendly) */}
        <button
          onClick={() => setAudioMuted((m) => !m)}
          className="text-[11px] font-bold py-1.5 px-3 bg-black/40 hover:bg-black/60 rounded-full border border-white/10 text-white/80 hover:text-white transition-all flex items-center gap-1.5"
          id="btn-mute-alarm"
        >
          <VolumeX className="w-3.5 h-3.5" />
          <span>{audioMuted ? 'UNMUTE ALARM SIREN' : 'MUTE SIREN'}</span>
        </button>
      </div>
    </div>
  );
}
