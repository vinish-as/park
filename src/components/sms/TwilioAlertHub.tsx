import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Timer,
  MessageSquare,
  ShieldCheck,
  AlertTriangle,
  Clock,
  CheckCircle2,
  XCircle,
  Phone,
  RefreshCw,
  Sparkles,
  Zap,
  Radio,
  Play,
  Pause,
  RotateCcw,
  BellRing,
  Info,
  ExternalLink,
  Car,
} from 'lucide-react';
import { sendTwilioSMS, checkServerStatus, SendSMSResponse } from '../../utils/smsService';
import { useParking } from '../../context/ParkingContext';
import { playSMSAlertSound, playFiveMinuteWarningSound } from '../../utils/audio';

export interface SMSLogEntry {
  id: string;
  timestamp: string;
  to: string;
  message: string;
  success: boolean;
  sid?: string;
  error?: string;
  type: 'direct' | 'timer-5m' | 'booking-5m';
}

export const TwilioAlertHub: React.FC = () => {
  const { activeBooking, user } = useParking();

  // Active subtab: 'direct' | 'timer'
  const [activeTab, setActiveTab] = useState<'direct' | 'timer'>('timer');

  // Backend Status
  const [serverOnline, setServerOnline] = useState<boolean | null>(null);
  const [twilioConfigured, setTwilioConfigured] = useState<boolean>(false);
  const [senderPhone, setSenderPhone] = useState<string | null>(null);
  const [isCheckingServer, setIsCheckingServer] = useState(false);

  // Section 1: Direct SMS State
  const [directPhone, setDirectPhone] = useState<string>(user?.phone || '+91');
  const [directMessage, setDirectMessage] = useState<string>(
    'Hello from Srinivas Institute SmartPark! Your parking reservation telemetry is confirmed.'
  );
  const [directSending, setDirectSending] = useState(false);
  const [directResult, setDirectResult] = useState<SendSMSResponse | null>(null);

  // Section 2: Timer with 5-Min Alert State
  const [timerMinutes, setTimerMinutes] = useState<number>(30); // Default 30 min
  const [timerPhone, setTimerPhone] = useState<string>(user?.phone || '+91');
  const [timerCustomMsg, setTimerCustomMsg] = useState<string>(
    '⚠️ SmartPark Alert: Your parking session at SIT Valachil Campus will expire in 5 minutes! Please extend your booking or proceed to exit bay.'
  );
  const [totalSeconds, setTotalSeconds] = useState<number>(30 * 60);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(30 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [alertSent, setAlertSent] = useState<boolean>(false);
  const [alertSending, setAlertSending] = useState<boolean>(false);
  const [timerAlertResult, setTimerAlertResult] = useState<SendSMSResponse | null>(null);

  // Logs
  const [smsLogs, setSmsLogs] = useState<SMSLogEntry[]>([]);

  // Check server health on mount
  const checkHealth = async () => {
    setIsCheckingServer(true);
    const status = await checkServerStatus();
    setServerOnline(status.online);
    setTwilioConfigured(!!status.twilioConfigured);
    setSenderPhone(status.twilioPhoneNumber || '');
    setIsCheckingServer(false);
  };

  useEffect(() => {
    checkHealth();
  }, []);

  // Sync user's phone number if changed
  useEffect(() => {
    if (user?.phone) {
      if (directPhone === '+91' || !directPhone) setDirectPhone(user.phone);
      if (timerPhone === '+91' || !timerPhone) setTimerPhone(user.phone);
    }
  }, [user?.phone]);

  // Handle direct SMS submission
  const handleSendDirectSMS = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!directPhone.trim() || !directMessage.trim()) return;

    setDirectSending(true);
    setDirectResult(null);

    const res = await sendTwilioSMS({
      to: directPhone,
      message: directMessage,
    });

    setDirectSending(false);
    setDirectResult(res);

    if (res.success) {
      playSMSAlertSound(); // Play chime on successful dispatch
    }

    const logEntry: SMSLogEntry = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString(),
      to: directPhone,
      message: directMessage,
      success: res.success,
      sid: res.sid,
      error: res.error,
      type: 'direct',
    };
    setSmsLogs((prev) => [logEntry, ...prev]);
  };

  // Timer Tick Engine
  const lastDispatchedRef = useRef<boolean>(false);

  useEffect(() => {
    let interval: any = null;

    if (isTimerRunning) {
      interval = setInterval(() => {
        setRemainingSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            setIsTimerRunning(false);
            return 0;
          }

          const nextSec = prev - 1;

          // Trigger Alert exactly at 5 minutes (300 seconds) remaining or when hitting threshold
          if (nextSec <= 300 && !lastDispatchedRef.current && !alertSent) {
            lastDispatchedRef.current = true;
            triggerTimerAlertSMS();
          }

          return nextSec;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, alertSent]);

  // Trigger 5-Minute SMS function
  const triggerTimerAlertSMS = async () => {
    setAlertSending(true);
    setAlertSent(true);

    // Play 5-minute warning sound chime
    playFiveMinuteWarningSound();

    const msg =
      timerCustomMsg ||
      '⚠️ SmartPark Alert: Your parking session at Srinivas Institute will expire in 5 minutes! Please extend your booking or proceed to exit.';

    const res = await sendTwilioSMS({
      to: timerPhone,
      message: msg,
    });

    setAlertSending(false);
    setTimerAlertResult(res);

    if (res.success) {
      playSMSAlertSound();
    }

    const logEntry: SMSLogEntry = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString(),
      to: timerPhone,
      message: msg,
      success: res.success,
      sid: res.sid,
      error: res.error,
      type: 'timer-5m',
    };
    setSmsLogs((prev) => [logEntry, ...prev]);
  };

  // Start / Resume Timer
  const handleStartTimer = () => {
    if (remainingSeconds === 0) {
      const secs = timerMinutes * 60;
      setTotalSeconds(secs);
      setRemainingSeconds(secs);
      setAlertSent(false);
      lastDispatchedRef.current = false;
      setTimerAlertResult(null);
    }
    setIsTimerRunning(true);
  };

  // Pause Timer
  const handlePauseTimer = () => {
    setIsTimerRunning(false);
  };

  // Reset Timer
  const handleResetTimer = (mins?: number) => {
    const targetMins = mins !== undefined ? mins : timerMinutes;
    setIsTimerRunning(false);
    const secs = targetMins * 60;
    setTotalSeconds(secs);
    setRemainingSeconds(secs);
    setAlertSent(false);
    lastDispatchedRef.current = false;
    setTimerAlertResult(null);
  };

  // Manual Instant Test Trigger (Simulate 5-min mark now)
  const handleSimulate5MinTriggerNow = () => {
    setRemainingSeconds(300); // Jump to 5 minutes
    triggerTimerAlertSMS();
  };

  // Helper formatting for countdown mm:ss or hh:mm:ss
  const formatTime = (secs: number) => {
    const hours = Math.floor(secs / 3600);
    const minutes = Math.floor((secs % 3600) / 60);
    const seconds = secs % 60;

    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes
        .toString()
        .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Progress percentage
  const progressPercent = totalSeconds > 0 ? ((totalSeconds - remainingSeconds) / totalSeconds) * 100 : 0;

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-6 sm:py-8 space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B132B]/95 via-[#101D3A]/90 to-[#070D18] border border-white/10 p-6 sm:p-8 shadow-[0_12px_40px_rgba(0,0,0,0.5),0_0_25px_rgba(0,229,255,0.08)]">
        {/* Glow orb */}
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-[#00E5FF]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-[#00F59B]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-[#00E5FF]/15 text-[#00E5FF] border border-[#00E5FF]/30 flex items-center gap-1.5 shadow-sm">
                <Radio className="w-3 h-3 animate-pulse text-[#00F59B]" />
                TWILIO CLOUD SMS DISPATCHER
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-white/5 text-slate-300 border border-white/10">
                Port 5000 Express Gateway
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-white tracking-tight flex items-center gap-3">
              Twilio SMS Messaging & 5-Min Expiry Alert
              <Sparkles className="w-6 h-6 text-[#00E5FF] hidden sm:block" />
            </h1>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Real-time SMS notification infrastructure for Srinivas Institute SmartPark. Send direct test SMS or run automated countdown timers that notify drivers exactly 5 minutes prior to parking expiration.
            </p>
          </div>

          {/* Gateway Status Badge */}
          <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#070D18]/80 border border-white/10 backdrop-blur-md">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  serverOnline ? 'bg-[#00F59B] animate-pulse' : serverOnline === false ? 'bg-rose-500' : 'bg-amber-400'
                }`}
              />
              <div className="text-left">
                <div className="text-[11px] font-bold text-white flex items-center gap-1">
                  {serverOnline ? 'Express Server Online' : serverOnline === false ? 'Server Offline' : 'Connecting...'}
                </div>
                <div className="text-[10px] font-mono text-slate-400">
                  {twilioConfigured ? `Twilio: ${senderPhone || 'Active'}` : 'Twilio Initialized'}
                </div>
              </div>
              <button
                onClick={checkHealth}
                disabled={isCheckingServer}
                className="ml-2 p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all"
                title="Refresh Status"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isCheckingServer ? 'animate-spin text-[#00E5FF]' : ''}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Tab Navigation Controls */}
        <div className="mt-6 flex flex-wrap gap-2 border-t border-white/10 pt-5">
          <button
            onClick={() => setActiveTab('timer')}
            className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl font-display text-xs sm:text-sm font-bold transition-all duration-200 ${
              activeTab === 'timer'
                ? 'bg-gradient-to-r from-[#00E5FF] to-[#1D4E8F] text-white shadow-[0_0_20px_rgba(0,229,255,0.4)] scale-[1.02]'
                : 'bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 border border-white/5'
            }`}
          >
            <Timer className="w-4 h-4" />
            <span>Timer with 10-Min Alert</span>
            {isTimerRunning && (
              <span className="w-2 h-2 rounded-full bg-[#00F59B] animate-ping ml-1" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('direct')}
            className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl font-display text-xs sm:text-sm font-bold transition-all duration-200 ${
              activeTab === 'direct'
                ? 'bg-gradient-to-r from-[#00E5FF] to-[#1D4E8F] text-white shadow-[0_0_20px_rgba(0,229,255,0.4)] scale-[1.02]'
                : 'bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 border border-white/5'
            }`}
          >
            <Send className="w-4 h-4" />
            <span>Direct SMS Sender</span>
          </button>
        </div>
      </div>

      {/* Live Parking Context Sync Card */}
      {activeBooking && (
        <div className="rounded-2xl bg-gradient-to-r from-[#00E5FF]/10 via-[#1D4E8F]/15 to-[#0B132B] border border-[#00E5FF]/30 p-4 flex flex-wrap items-center justify-between gap-3 shadow-[0_0_15px_rgba(0,229,255,0.1)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#00E5FF]/20 border border-[#00E5FF]/40 flex items-center justify-center text-[#00E5FF]">
              <Car className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-sm text-white">
                  Active Parking Session: {activeBooking.slotNumber} ({activeBooking.locationName})
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#00F59B]/20 text-[#00F59B] border border-[#00F59B]/40 animate-pulse">
                  LIVE SESSION
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Driver: <span className="text-white font-medium">{user.name}</span> · Registered Phone:{' '}
                <span className="font-mono text-[#00E5FF]">{user.phone || '+918765432100'}</span> · Ends at:{' '}
                <span className="font-mono text-white">
                  {new Date(activeBooking.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setTimerPhone(user.phone || '+918765432100');
              setTimerCustomMsg(
                `⚠️ SmartPark SIT Alert: Your reserved slot ${activeBooking.slotNumber} expires in 10 mins (${new Date(activeBooking.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}). Please extend on the app!`
              );
              setActiveTab('timer');
            }}
            className="px-3.5 py-1.5 rounded-xl bg-[#00E5FF]/20 hover:bg-[#00E5FF]/30 text-[#00E5FF] border border-[#00E5FF]/40 text-xs font-bold transition-all flex items-center gap-1.5"
          >
            <Zap className="w-3.5 h-3.5" />
            Sync to 10-Min Alert Timer
          </button>
        </div>
      )}

      {/* SECTION 1: TIMER WITH 10-MIN ALERT TAB */}
      {activeTab === 'timer' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Timer Display & Controls */}
          <div className="lg:col-span-7 rounded-3xl bg-[#0B132B]/85 border border-white/10 p-6 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Timer className="w-5 h-5 text-[#00E5FF]" />
                  <h2 className="text-lg font-display font-bold text-white">
                    Smart Parking Countdown Timer
                  </h2>
                </div>
                {/* 10-min trigger badge */}
                <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/30 flex items-center gap-1">
                  <BellRing className="w-3 h-3" />
                  SMS at 10:00 Mark
                </span>
              </div>

              {/* Digital Neon Countdown Gauge */}
              <div className="relative my-6 p-8 rounded-3xl bg-gradient-to-b from-[#070D18] to-[#0A1220] border border-white/10 flex flex-col items-center justify-center text-center overflow-hidden shadow-inner">
                {/* Glow ring */}
                <div
                  className={`absolute inset-0 transition-opacity duration-700 pointer-events-none ${
                    isTimerRunning
                      ? remainingSeconds <= 600
                        ? 'bg-amber-500/10'
                        : 'bg-[#00E5FF]/10'
                      : 'bg-transparent'
                  }`}
                />

                <span className="text-xs font-mono tracking-widest uppercase text-slate-400 mb-1 flex items-center gap-1.5">
                  {isTimerRunning ? (
                    <>
                      <span className="w-2 h-2 rounded-full bg-[#00F59B] animate-ping" />
                      Session Countdown In Progress
                    </>
                  ) : remainingSeconds === 0 ? (
                    <span className="text-rose-400">Timer Expired</span>
                  ) : (
                    'Timer Ready / Paused'
                  )}
                </span>

                {/* Big Time Readout */}
                <div
                  className={`font-mono font-black text-5xl sm:text-7xl tracking-tight transition-colors duration-300 my-2 ${
                    remainingSeconds <= 600 && remainingSeconds > 0
                      ? 'text-amber-400 drop-shadow-[0_0_20px_rgba(251,191,36,0.5)] animate-pulse'
                      : remainingSeconds === 0
                      ? 'text-rose-500 drop-shadow-[0_0_20px_rgba(244,63,94,0.5)]'
                      : 'text-[#00E5FF] drop-shadow-[0_0_25px_rgba(0,229,255,0.4)]'
                  }`}
                >
                  {formatTime(remainingSeconds)}
                </div>

                {/* Alert Status Pill */}
                <div className="mt-2">
                  {alertSent ? (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00F59B]/20 border border-[#00F59B]/40 text-[#00F59B] text-xs font-mono font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Twilio 10-Min SMS Triggered!
                    </div>
                  ) : remainingSeconds <= 600 && remainingSeconds > 0 ? (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-mono font-bold">
                      <AlertTriangle className="w-3.5 h-3.5 animate-bounce" />
                      10-Minute Alert Window Active
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-slate-400 text-xs font-mono">
                      <Clock className="w-3.5 h-3.5 text-[#00E5FF]" />
                      Alert triggers when timer reaches 10:00
                    </div>
                  )}
                </div>

                {/* Cyber Progress Bar */}
                <div className="w-full max-w-md mt-6">
                  <div className="flex justify-between text-[11px] font-mono text-slate-400 mb-1.5">
                    <span>Elapsed: {Math.round(progressPercent)}%</span>
                    <span>10m SMS Milestone</span>
                  </div>
                  <div className="relative w-full h-3 bg-[#070D18] rounded-full overflow-hidden border border-white/10 p-0.5">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        remainingSeconds <= 600
                          ? 'bg-gradient-to-r from-amber-500 to-rose-500'
                          : 'bg-gradient-to-r from-[#00E5FF] to-[#00F59B]'
                      }`}
                      style={{ width: `${progressPercent}%` }}
                    />
                    {/* 10m marker flag */}
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-amber-400/80 shadow-[0_0_8px_#f59e0b]"
                      style={{
                        left: `${Math.max(
                          0,
                          Math.min(100, ((totalSeconds - 600) / totalSeconds) * 100)
                        )}%`,
                      }}
                      title="10-minute trigger point"
                    />
                  </div>
                </div>
              </div>

              {/* Preset Duration Chips */}
              <div className="space-y-2 mb-6">
                <label className="text-xs font-bold text-slate-300">Set Timer Duration:</label>
                <div className="grid grid-cols-5 gap-2">
                  {[
                    { label: '11m (Demo)', val: 11 },
                    { label: '15 Mins', val: 15 },
                    { label: '30 Mins', val: 30 },
                    { label: '45 Mins', val: 45 },
                    { label: '60 Mins', val: 60 },
                  ].map((preset) => (
                    <button
                      key={preset.val}
                      type="button"
                      disabled={isTimerRunning}
                      onClick={() => {
                        setTimerMinutes(preset.val);
                        handleResetTimer(preset.val);
                      }}
                      className={`py-2 rounded-xl text-xs font-mono font-bold transition-all border ${
                        timerMinutes === preset.val
                          ? 'bg-[#00E5FF]/20 border-[#00E5FF] text-[#00E5FF] shadow-[0_0_12px_rgba(0,229,255,0.3)]'
                          : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
                      } ${isTimerRunning ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Timer Action Buttons */}
            <div className="flex flex-wrap gap-3 pt-4 border-t border-white/10">
              {!isTimerRunning ? (
                <button
                  type="button"
                  onClick={handleStartTimer}
                  className="flex-1 py-3 px-6 rounded-2xl font-display font-bold text-sm bg-gradient-to-r from-[#00E5FF] via-[#00B4D8] to-[#1D4E8F] text-white shadow-[0_0_20px_rgba(0,229,255,0.4)] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>{remainingSeconds < totalSeconds ? 'Resume Timer' : 'Start 10-Min Alert Timer'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePauseTimer}
                  className="flex-1 py-3 px-6 rounded-2xl font-display font-bold text-sm bg-amber-500/20 border border-amber-500/40 text-amber-300 hover:bg-amber-500/30 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                  <Pause className="w-4 h-4" />
                  <span>Pause Timer</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => handleResetTimer()}
                className="py-3 px-4 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition-all flex items-center justify-center gap-1.5"
                title="Reset Timer"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="text-xs font-bold">Reset</span>
              </button>

              <button
                type="button"
                onClick={handleSimulate5MinTriggerNow}
                disabled={alertSending}
                className="py-3 px-4 rounded-2xl bg-gradient-to-r from-[#00F59B]/20 to-[#00E5FF]/20 hover:from-[#00F59B]/30 hover:to-[#00E5FF]/30 text-[#00F59B] border border-[#00F59B]/40 transition-all flex items-center justify-center gap-1.5 text-xs font-bold"
                title="Immediately triggers the 5-min SMS dispatch to verify Twilio sending"
              >
                <Zap className="w-4 h-4" />
                <span>{alertSending ? 'Sending...' : 'Test 5m Alert Now'}</span>
              </button>
            </div>
          </div>

          {/* Right Column: Timer Configuration & SMS Preview */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl bg-[#0B132B]/85 border border-white/10 p-6 shadow-xl space-y-4">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-[#00E5FF]" />
                <h3 className="text-base font-display font-bold text-white">
                  5-Min Alert Configuration
                </h3>
              </div>

              {/* Recipient Phone Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                  <span>Recipient Phone Number:</span>
                  <span className="text-[10px] font-mono text-slate-400">E.164 (+91 / +1)</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Phone className="w-4 h-4" />
                  </div>
                  <input
                    type="tel"
                    value={timerPhone}
                    onChange={(e) => setTimerPhone(e.target.value)}
                    placeholder="+918765432100"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#070D18] border border-white/10 text-white font-mono text-sm placeholder-slate-500 focus:outline-none focus:border-[#00E5FF] focus:ring-1 focus:ring-[#00E5FF] transition-all"
                  />
                </div>
                <p className="text-[11px] text-slate-400">
                  Note: On Twilio Trial accounts, the destination number must be verified in your Twilio Console.
                </p>
              </div>

              {/* Alert Message Template */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">
                  SMS Message Body (sent at 10:00 remaining):
                </label>
                <textarea
                  rows={4}
                  value={timerCustomMsg}
                  onChange={(e) => setTimerCustomMsg(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#070D18] border border-white/10 text-white text-xs leading-relaxed placeholder-slate-500 focus:outline-none focus:border-[#00E5FF] focus:ring-1 focus:ring-[#00E5FF] transition-all resize-none"
                />
              </div>

              {/* Twilio Dispatch Result Box */}
              {timerAlertResult && (
                <div
                  className={`p-4 rounded-2xl border text-xs ${
                    timerAlertResult.success
                      ? 'bg-[#00F59B]/10 border-[#00F59B]/40 text-[#00F59B]'
                      : 'bg-rose-500/10 border-rose-500/40 text-rose-300'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold mb-1">
                    {timerAlertResult.success ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-[#00F59B]" />
                        <span>Twilio SMS Dispatched Successfully!</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-rose-400" />
                        <span>SMS Dispatch Failed</span>
                      </>
                    )}
                  </div>
                  {timerAlertResult.sid && (
                    <div className="font-mono text-[11px] text-slate-300 mt-1 break-all">
                      SID: <span className="text-[#00E5FF]">{timerAlertResult.sid}</span>
                    </div>
                  )}
                  {timerAlertResult.error && (
                    <div className="text-[11px] text-rose-200 mt-1">
                      Error: {timerAlertResult.error}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Quick How It Works Info Box */}
            <div className="rounded-3xl bg-[#0B132B]/60 border border-white/10 p-5 space-y-2.5 text-xs text-slate-300">
              <div className="flex items-center gap-2 text-white font-bold">
                <Info className="w-4 h-4 text-[#00E5FF]" />
                <span>How the 10-Minute Alert Workflow Works:</span>
              </div>
              <ul className="space-y-1.5 list-disc pl-4 text-slate-400 text-[11px]">
                <li>Driver starts parking or sets a timer (e.g. 30 minutes).</li>
                <li>The system tracks remaining wall-clock seconds.</li>
                <li>
                  When remaining time hits <strong className="text-amber-300">600 seconds (10 mins)</strong>, the background trigger sends a real SMS from your configured Twilio sender.
                </li>
                <li>Driver receives immediate SMS on their mobile phone to extend parking.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: DIRECT SMS SENDER TAB */}
      {activeTab === 'direct' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-3xl bg-[#0B132B]/85 border border-white/10 p-6 sm:p-8 shadow-xl">
            <div className="flex items-center gap-2 mb-4">
              <Send className="w-5 h-5 text-[#00E5FF]" />
              <h2 className="text-lg font-display font-bold text-white">
                Direct SMS Dispatcher
              </h2>
            </div>
            <p className="text-xs text-slate-300 mb-6">
              Send an instant real-time SMS to any phone number using the official Twilio Node SDK and Express backend on port 5000.
            </p>

            <form onSubmit={handleSendDirectSMS} className="space-y-4">
              {/* Phone Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                  <span>Recipient Phone Number</span>
                  <span className="text-[10px] font-mono text-slate-400">Format: +919876543210</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Phone className="w-4 h-4" />
                  </div>
                  <input
                    type="tel"
                    required
                    value={directPhone}
                    onChange={(e) => setDirectPhone(e.target.value)}
                    placeholder="+919876543210"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#070D18] border border-white/10 text-white font-mono text-sm placeholder-slate-500 focus:outline-none focus:border-[#00E5FF] focus:ring-1 focus:ring-[#00E5FF] transition-all"
                  />
                </div>
              </div>

              {/* Message Templates */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Quick Templates:</label>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'SIT SmartPark: Parking confirmed at Slot P-102. Gate Entry QR active.',
                    '⚠️ 10-MIN ALERT: Your parking slot expires in 10 mins! Tap to extend.',
                    'SIT Mangaluru: Payment receipt of ₹50 received. Thank you!',
                  ].map((tpl, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setDirectMessage(tpl)}
                      className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] text-slate-300 hover:text-white border border-white/5 transition-all text-left"
                    >
                      {tpl.slice(0, 32)}...
                    </button>
                  ))}
                </div>
              </div>

              {/* Message Textarea */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs font-semibold text-slate-300">
                  <span>SMS Message Content</span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {directMessage.length} characters ({Math.ceil(directMessage.length / 160)} segment)
                  </span>
                </div>
                <textarea
                  required
                  rows={4}
                  value={directMessage}
                  onChange={(e) => setDirectMessage(e.target.value)}
                  placeholder="Type your SMS message here..."
                  className="w-full px-3.5 py-3 rounded-xl bg-[#070D18] border border-white/10 text-white text-sm leading-relaxed placeholder-slate-500 focus:outline-none focus:border-[#00E5FF] focus:ring-1 focus:ring-[#00E5FF] transition-all resize-none"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={directSending}
                className="w-full py-3.5 px-6 rounded-2xl font-display font-bold text-sm bg-gradient-to-r from-[#00E5FF] via-[#00B4D8] to-[#1D4E8F] text-white shadow-[0_0_20px_rgba(0,229,255,0.4)] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {directSending ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Dispatching via Twilio Gateway...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Send Twilio SMS Now</span>
                  </>
                )}
              </button>
            </form>

            {/* Direct Send Result Card */}
            {directResult && (
              <div
                className={`mt-5 p-4 rounded-2xl border text-xs ${
                  directResult.success
                    ? 'bg-[#00F59B]/10 border-[#00F59B]/40 text-[#00F59B]'
                    : 'bg-rose-500/10 border-rose-500/40 text-rose-300'
                }`}
              >
                <div className="flex items-center gap-2 font-bold mb-1">
                  {directResult.success ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#00F59B]" />
                      <span>SMS Sent Successfully to {directResult.to || directPhone}!</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-rose-400" />
                      <span>Failed to send SMS</span>
                    </>
                  )}
                </div>
                {directResult.sid && (
                  <div className="font-mono text-[11px] text-slate-300 mt-1 break-all">
                    Message SID: <span className="text-[#00E5FF] font-bold">{directResult.sid}</span>
                  </div>
                )}
                {directResult.error && (
                  <div className="text-[11px] text-rose-200 mt-1">
                    Error Details: {directResult.error}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Twilio Credentials & Trial Account Guidelines */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl bg-[#0B132B]/85 border border-white/10 p-6 shadow-xl space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#00F59B]" />
                <h3 className="text-base font-display font-bold text-white">
                  Twilio Node SDK Credentials
                </h3>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="p-3 rounded-xl bg-[#070D18] border border-white/10 font-mono">
                  <div className="text-[10px] text-slate-400 uppercase tracking-wider">Account SID</div>
                  <div className="text-[#00E5FF] font-bold truncate">
                    {twilioConfigured ? 'AC••••••••••••••••••••••••••••••••' : 'Configured in .env'}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#070D18] border border-white/10 font-mono">
                  <div className="text-[10px] text-slate-400 uppercase tracking-wider">Twilio Phone Number</div>
                  <div className="text-[#00F59B] font-bold">{senderPhone || 'Configured in .env'}</div>
                </div>

                <div className="p-3 rounded-xl bg-[#070D18] border border-white/10 font-mono">
                  <div className="text-[10px] text-slate-400 uppercase tracking-wider">Endpoint Route</div>
                  <div className="text-amber-300 font-bold">POST /api/send-sms</div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-amber-400/10 border border-amber-400/30 text-amber-200 text-xs space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-amber-300">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Twilio Trial Account Notice:</span>
                </div>
                <p className="text-[11px] leading-relaxed text-amber-200/90">
                  When using a Twilio Trial account, you can only send SMS messages to phone numbers that are <strong>Verified Caller IDs</strong> in your Twilio Console (Phone Numbers &gt; Verified Caller IDs).
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SMS Transmission Audit History Log */}
      <div className="rounded-3xl bg-[#0B132B]/85 border border-white/10 p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#00E5FF]" />
            <h3 className="text-base font-display font-bold text-white">
              Twilio SMS Dispatch Activity Log
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-400">
            {smsLogs.length} transmissions logged
          </span>
        </div>

        {smsLogs.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-500">
            No SMS messages sent during this session yet. Test by sending a direct SMS or setting the 10-minute timer!
          </div>
        ) : (
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {smsLogs.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-2xl bg-[#070D18] border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  {log.success ? (
                    <CheckCircle2 className="w-4 h-4 text-[#00F59B] shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  )}
                  <div>
                    <div className="font-semibold text-white flex items-center gap-2">
                      <span>To: {log.to}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/5 text-slate-300">
                        {log.type === 'timer-5m' || log.type === 'booking-5m' ? '5-Min Alert' : 'Direct SMS'}
                      </span>
                    </div>
                    <div className="text-slate-400 text-[11px] truncate max-w-md">
                      "{log.message}"
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-mono text-[10px] text-slate-400">{log.timestamp}</div>
                  {log.sid && (
                    <div className="font-mono text-[10px] text-[#00E5FF] truncate max-w-[140px]">
                      SID: {log.sid.slice(0, 10)}...
                    </div>
                  )}
                  {log.error && (
                    <div className="text-[10px] text-rose-400 truncate max-w-[180px]">
                      {log.error}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
