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
    <div className="w-full space-y-4 text-[#F1F5F9]">
      {/* Header Banner */}
      <div className="rounded-[16px] bg-[#1E293B] border border-[#334155] p-3.5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-[8px] bg-[#22C55E]/15 text-[#22C55E] flex items-center justify-center">
              <Radio className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <h2 className="text-[14px] font-bold text-[#F1F5F9]">
                Twilio SMS Dispatcher
              </h2>
              <p className="text-[11px] text-[#94A3B8]">
                Driver alerts & 5-min expiry warnings
              </p>
            </div>
          </div>

          {/* Gateway Status Badge */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] bg-[#0F172A] border border-[#334155]">
            <span
              className={`w-2 h-2 rounded-full ${
                serverOnline ? 'bg-[#22C55E] animate-pulse' : serverOnline === false ? 'bg-[#EF4444]' : 'bg-[#F5A524]'
              }`}
            />
            <span className="text-[10px] font-mono text-[#F1F5F9]">
              {serverOnline ? 'Online' : serverOnline === false ? 'Offline' : 'Connecting'}
            </span>
            <button
              onClick={checkHealth}
              disabled={isCheckingServer}
              className="p-0.5 rounded text-[#94A3B8] hover:text-[#F1F5F9]"
              title="Refresh"
            >
              <RefreshCw className={`w-3 h-3 ${isCheckingServer ? 'animate-spin text-[#F5A524]' : ''}`} />
            </button>
          </div>
        </div>

        {/* Tab Navigation Controls */}
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#0F172A] rounded-[10px] border border-[#334155]">
          <button
            onClick={() => setActiveTab('timer')}
            className={`py-1.5 px-2 rounded-[8px] text-[11.5px] font-semibold transition-colors flex items-center justify-center gap-1.5 ${
              activeTab === 'timer'
                ? 'bg-[#F5A524] text-[#1A1203]'
                : 'text-[#94A3B8] hover:text-[#F1F5F9]'
            }`}
          >
            <Timer className="w-3.5 h-3.5" />
            <span>5-Min Alert Timer</span>
            {isTimerRunning && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] animate-ping" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('direct')}
            className={`py-1.5 px-2 rounded-[8px] text-[11.5px] font-semibold transition-colors flex items-center justify-center gap-1.5 ${
              activeTab === 'direct'
                ? 'bg-[#F5A524] text-[#1A1203]'
                : 'text-[#94A3B8] hover:text-[#F1F5F9]'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>Direct SMS</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: TIMER WITH 5-MIN ALERT TAB */}
      {activeTab === 'timer' && (
        <div className="space-y-4">
          {/* Timer Display & Controls */}
          <div className="rounded-[16px] bg-[#1E293B] border border-[#334155] p-4 shadow-sm space-y-3">
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5">
                  <Timer className="w-4 h-4 text-[#F5A524]" />
                  <h3 className="text-sm font-semibold text-[#F1F5F9]">
                    Parking Countdown
                  </h3>
                </div>
                {/* 5-min trigger badge */}
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#F5A524]/15 text-[#F5A524] border border-[#F5A524]/30 flex items-center gap-1">
                  <BellRing className="w-3 h-3" />
                  SMS at 05:00
                </span>
              </div>

              {/* Digital Countdown Gauge */}
              <div className="relative my-3 p-4 rounded-[14px] bg-[#0F172A] border border-[#334155] flex flex-col items-center justify-center text-center shadow-inner">
                <span className="text-[10px] font-mono tracking-wider uppercase text-[#94A3B8] mb-1 flex items-center gap-1.5">
                  {isTimerRunning ? (
                    <>
                      <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] animate-ping" />
                      Session In Progress
                    </>
                  ) : remainingSeconds === 0 ? (
                    <span className="text-[#EF4444]">Timer Expired</span>
                  ) : (
                    'Ready / Paused'
                  )}
                </span>

                {/* Time Readout */}
                <div
                  className={`font-mono font-black text-4xl sm:text-5xl tracking-tight transition-colors duration-300 my-1.5 ${
                    remainingSeconds <= 300 && remainingSeconds > 0
                      ? 'text-[#F5A524] animate-pulse'
                      : remainingSeconds === 0
                      ? 'text-[#EF4444]'
                      : 'text-[#F5A524]'
                  }`}
                >
                  {formatTime(remainingSeconds)}
                </div>

                {/* Alert Status Pill */}
                <div className="mt-1">
                  {alertSent ? (
                    <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#22C55E]/15 border border-[#22C55E]/30 text-[#22C55E] text-[10px] font-mono font-bold">
                      <CheckCircle2 className="w-3 h-3" />
                      Twilio 5-Min SMS Dispatched!
                    </div>
                  ) : remainingSeconds <= 300 && remainingSeconds > 0 ? (
                    <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F5A524]/15 border border-[#F5A524]/30 text-[#F5A524] text-[10px] font-mono font-bold">
                      <AlertTriangle className="w-3 h-3 animate-bounce" />
                      5-Minute Alert Window Active
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#1E293B] border border-[#334155] text-[#94A3B8] text-[10px] font-mono">
                      <Clock className="w-3 h-3 text-[#F5A524]" />
                      SMS triggers at 05:00
                    </div>
                  )}
                </div>

                {/* Progress Bar */}
                <div className="w-full mt-3">
                  <div className="relative w-full h-2 bg-[#1E293B] rounded-full overflow-hidden border border-[#334155]">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        remainingSeconds <= 300
                          ? 'bg-[#EF4444]'
                          : 'bg-[#F5A524]'
                      }`}
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Preset Duration Chips */}
              <div className="space-y-1.5 mb-3">
                <label className="text-[11px] font-semibold text-[#94A3B8]">Set Duration:</label>
                <div className="grid grid-cols-5 gap-1.5">
                  {[
                    { label: '6m', val: 6 },
                    { label: '15m', val: 15 },
                    { label: '30m', val: 30 },
                    { label: '45m', val: 45 },
                    { label: '60m', val: 60 },
                  ].map((preset) => (
                    <button
                      key={preset.val}
                      type="button"
                      disabled={isTimerRunning}
                      onClick={() => {
                        setTimerMinutes(preset.val);
                        handleResetTimer(preset.val);
                      }}
                      className={`py-1.5 rounded-[8px] text-[11px] font-mono font-semibold transition-all border ${
                        timerMinutes === preset.val
                          ? 'bg-[#F5A524] text-[#1A1203] border-[#F5A524]'
                          : 'bg-[#0F172A] border-[#334155] text-[#94A3B8] hover:text-[#F1F5F9]'
                      } ${isTimerRunning ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Timer Action Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#334155]">
              {!isTimerRunning ? (
                <button
                  type="button"
                  onClick={handleStartTimer}
                  className="py-2.5 px-3 rounded-[10px] font-semibold text-xs bg-[#F5A524] text-[#1A1203] hover:bg-[#D97706] transition-all flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <Play className="w-3.5 h-3.5 fill-[#1A1203]" />
                  <span>{remainingSeconds < totalSeconds ? 'Resume' : 'Start Timer'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePauseTimer}
                  className="py-2.5 px-3 rounded-[10px] font-semibold text-xs bg-amber-500/20 border border-amber-500/40 text-[#F5A524] transition-all flex items-center justify-center gap-1.5"
                >
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause Timer</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleSimulate5MinTriggerNow}
                disabled={alertSending}
                className="py-2.5 px-3 rounded-[10px] bg-[#22C55E]/15 border border-[#22C55E]/30 text-[#22C55E] hover:bg-[#22C55E]/25 transition-all flex items-center justify-center gap-1 text-xs font-semibold"
                title="Immediately test the 5-min SMS dispatch"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>{alertSending ? 'Sending...' : 'Test 5m Alert'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleResetTimer()}
                className="col-span-2 py-2 px-3 rounded-[10px] bg-[#0F172A] hover:bg-[#1E293B] text-[#94A3B8] hover:text-[#F1F5F9] border border-[#334155] transition-all flex items-center justify-center gap-1 text-xs"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Timer</span>
              </button>
            </div>
          </div>

          {/* Timer Configuration & SMS Preview */}
          <div className="rounded-[16px] bg-[#1E293B] border border-[#334155] p-3.5 shadow-sm space-y-3">
            <div className="flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-[#F5A524]" />
              <h3 className="text-xs font-semibold text-[#F1F5F9]">
                5-Min Alert Configuration
              </h3>
            </div>

            {/* Recipient Phone Input */}
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-[#94A3B8]">
                Driver Phone (E.164):
              </label>
              <div className="relative">
                <Phone className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#94A3B8]" />
                <input
                  type="tel"
                  value={timerPhone}
                  onChange={(e) => setTimerPhone(e.target.value)}
                  placeholder="+919448122910"
                  className="w-full pl-9 pr-3 py-2 rounded-[10px] bg-[#0F172A] border border-[#334155] text-xs font-mono text-[#F1F5F9] focus:outline-none focus:border-[#F5A524]"
                />
              </div>
            </div>

            {/* Alert Message Template */}
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-[#94A3B8]">
                Alert Body (sent 5 mins before expiry):
              </label>
              <textarea
                rows={3}
                value={timerCustomMsg}
                onChange={(e) => setTimerCustomMsg(e.target.value)}
                className="w-full px-3 py-2 rounded-[10px] bg-[#0F172A] border border-[#334155] text-xs text-[#F1F5F9] leading-relaxed focus:outline-none focus:border-[#F5A524] resize-none"
              />
            </div>

            {/* Twilio Dispatch Result Box */}
            {timerAlertResult && (
              <div
                className={`p-3 rounded-[10px] border text-xs ${
                  timerAlertResult.success
                    ? 'bg-[#22C55E]/15 border-[#22C55E]/40 text-[#22C55E]'
                    : 'bg-[#EF4444]/15 border-[#EF4444]/40 text-[#EF4444]'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold">
                  {timerAlertResult.success ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E]" />
                      <span>Twilio SMS Dispatched!</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3.5 h-3.5 text-[#EF4444]" />
                      <span>SMS Dispatch Failed</span>
                    </>
                  )}
                </div>
                {timerAlertResult.sid && (
                  <div className="font-mono text-[10px] text-[#94A3B8] mt-1 break-all">
                    SID: {timerAlertResult.sid}
                  </div>
                )}
                {timerAlertResult.error && (
                  <div className="text-[10px] text-[#EF4444] mt-0.5">
                    {timerAlertResult.error}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SECTION 2: DIRECT SMS SENDER TAB */}
      {activeTab === 'direct' && (
        <div className="space-y-4">
          <div className="rounded-[16px] bg-[#1E293B] border border-[#334155] p-3.5 shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <Send className="w-4 h-4 text-[#F5A524]" />
              <h3 className="text-[13px] font-semibold text-[#F1F5F9]">
                Direct Driver SMS Dispatcher
              </h3>
            </div>

            <form onSubmit={handleSendDirectSMS} className="space-y-3">
              {/* Phone Input */}
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-[#94A3B8]">
                  Recipient Phone (+91...)
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#94A3B8]" />
                  <input
                    type="tel"
                    required
                    value={directPhone}
                    onChange={(e) => setDirectPhone(e.target.value)}
                    placeholder="+919448122910"
                    className="w-full pl-9 pr-3 py-2 rounded-[10px] bg-[#0F172A] border border-[#334155] text-xs font-mono text-[#F1F5F9] focus:outline-none focus:border-[#F5A524]"
                  />
                </div>
              </div>

              {/* Message Templates */}
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-[#94A3B8]">Quick Templates:</label>
                <div className="flex flex-col gap-1">
                  {[
                    'SIT SmartPark: Parking confirmed at Slot 02. Gate Entry QR active.',
                    '⚠️ 5-MIN ALERT: Your parking slot expires in 5 mins! Extend in app.',
                    'SIT Mangaluru: Payment receipt of ₹50 received. Thank you!',
                  ].map((tpl, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setDirectMessage(tpl)}
                      className="px-2.5 py-1.5 rounded-[8px] bg-[#0F172A] hover:bg-[#1E293B] text-[11px] text-[#94A3B8] hover:text-[#F1F5F9] border border-[#334155] text-left truncate transition-colors"
                    >
                      {tpl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Message Textarea */}
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-[#94A3B8]">
                  SMS Message Body:
                </label>
                <textarea
                  required
                  rows={3}
                  value={directMessage}
                  onChange={(e) => setDirectMessage(e.target.value)}
                  placeholder="Type your SMS message here..."
                  className="w-full px-3 py-2 rounded-[10px] bg-[#0F172A] border border-[#334155] text-xs text-[#F1F5F9] leading-relaxed focus:outline-none focus:border-[#F5A524] resize-none"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={directSending}
                className="w-full py-2.5 px-4 rounded-[10px] font-semibold text-xs bg-[#F5A524] hover:bg-[#D97706] text-[#1A1203] transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {directSending ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Dispatching SMS...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Send SMS via Twilio</span>
                  </>
                )}
              </button>
            </form>

            {/* Direct Send Result Card */}
            {directResult && (
              <div
                className={`p-3 rounded-[10px] border text-xs ${
                  directResult.success
                    ? 'bg-[#22C55E]/15 border-[#22C55E]/40 text-[#22C55E]'
                    : 'bg-[#EF4444]/15 border-[#EF4444]/40 text-[#EF4444]'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold">
                  {directResult.success ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E]" />
                      <span>SMS Sent Successfully!</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3.5 h-3.5 text-[#EF4444]" />
                      <span>Failed to send SMS</span>
                    </>
                  )}
                </div>
                {directResult.sid && (
                  <div className="font-mono text-[10px] text-[#94A3B8] mt-1 break-all">
                    SID: {directResult.sid}
                  </div>
                )}
                {directResult.error && (
                  <div className="text-[10px] text-[#EF4444] mt-0.5">
                    {directResult.error}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SMS Transmission Audit History Log */}
      <div className="rounded-[16px] bg-[#1E293B] border border-[#334155] p-3.5 shadow-sm space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[#F5A524]" />
            <h3 className="text-xs font-semibold text-[#F1F5F9]">
              Twilio SMS Dispatch Log
            </h3>
          </div>
          <span className="text-[10px] font-mono text-[#94A3B8]">
            {smsLogs.length} logs
          </span>
        </div>

        {smsLogs.length === 0 ? (
          <div className="text-center py-4 text-xs text-[#94A3B8]">
            No SMS messages sent during this session yet.
          </div>
        ) : (
          <div className="space-y-1.5 max-h-40 overflow-y-auto no-scrollbar">
            {smsLogs.map((log) => (
              <div
                key={log.id}
                className="p-2 rounded-[10px] bg-[#0F172A] border border-[#334155] flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  {log.success ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 text-[#EF4444] shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="font-medium text-[#F1F5F9] text-[11px] truncate">
                      To: {log.to}
                    </div>
                    <div className="text-[#94A3B8] text-[10px] truncate max-w-[180px]">
                      "{log.message}"
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-mono text-[9px] text-[#94A3B8]">{log.timestamp}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
