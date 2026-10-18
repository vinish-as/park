import React, { useState } from 'react';
import { Camera, Zap, QrCode, ArrowRight, Check, Globe } from 'lucide-react';
import { useParking } from '../../context/ParkingContext';
import { Language } from '../../utils/translations';

interface OnboardingModalProps {
  isOpen: boolean;
  onComplete: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ isOpen, onComplete }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const { language, setLanguage, t } = useParking();

  if (!isOpen) return null;

  const slides = [
    {
      icon: Camera,
      iconColor: 'text-[#2E9CCA]',
      iconBg: 'bg-[#2E9CCA]/10 border-[#2E9CCA]/20',
      title: 'AI Camera Slot Detection',
      subtitle: 'Never circle a full parking lot again. Our overhead AI vision tracks vacant spots in real-time with 99% accuracy.',
      badge: 'Real-Time Vision AI',
      visualPreview: (
        <div className="relative w-full h-36 rounded-2xl bg-gradient-to-br from-[#12213A] to-[#1D4E8F] p-4 flex flex-col justify-between overflow-hidden shadow-inner border border-white/10">
          <div className="flex justify-between items-center text-xs text-white/80">
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#2FAE7B] animate-ping" /> CCTV 04 · Live YOLOv8</span>
            <span className="bg-[#2FAE7B]/20 text-[#2FAE7B] border border-[#2FAE7B]/40 px-2 py-0.5 rounded-full font-mono font-bold">14 FREE SPOTS</span>
          </div>
          <div className="grid grid-cols-4 gap-2 my-auto">
            {['A-01', 'A-02', 'A-03', 'A-04'].map((s, idx) => (
              <div
                key={s}
                className={`p-2 rounded-lg text-center border text-xs font-mono font-bold ${
                  idx === 1 || idx === 2
                    ? 'border-[#2FAE7B] bg-[#2FAE7B]/20 text-[#2FAE7B]'
                    : 'border-[#D9534F] bg-[#D9534F]/20 text-[#D9534F]'
                }`}
              >
                <div>{s}</div>
                <div className="text-[10px] font-sans font-normal opacity-80">{idx === 1 || idx === 2 ? 'VACANT' : 'CAR'}</div>
              </div>
            ))}
          </div>
          <div className="text-[11px] text-white/60 font-mono text-center">Inference Latency: 14ms · 30 FPS</div>
        </div>
      ),
    },
    {
      icon: Zap,
      iconColor: 'text-[#2FAE7B]',
      iconBg: 'bg-[#2FAE7B]/10 border-[#2FAE7B]/20',
      title: 'Guaranteed 4-Tap Reservation',
      subtitle: 'Pick your slot, choose your duration, and pay seamlessly using UPI (GPay/PhonePe), Card, or VisionPark Wallet.',
      badge: 'Zero Waiting',
      visualPreview: (
        <div className="relative w-full h-36 rounded-2xl bg-white dark:bg-[#162235] p-3 flex flex-col justify-between shadow-md border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between text-xs font-semibold text-[#12213A] dark:text-white">
            <span>Nexus Orion Mall · Slot A-07</span>
            <span className="text-[#2FAE7B] font-bold">₹40/hr</span>
          </div>
          <div className="flex items-center gap-2 p-2 bg-slate-50 dark:bg-[#12213A] rounded-xl text-xs">
            <div className="w-8 h-8 rounded-lg bg-[#2E9CCA]/20 text-[#2E9CCA] flex items-center justify-center font-bold">2h</div>
            <div className="flex-1">
              <div className="font-semibold text-[#12213A] dark:text-white">Reserved for 2 Hours</div>
              <div className="text-[11px] text-slate-500">Includes 15 min free grace period</div>
            </div>
            <span className="font-mono font-bold text-[#12213A] dark:text-white">₹94.40</span>
          </div>
          <div className="flex items-center justify-center gap-2 text-xs font-semibold text-[#2FAE7B]">
            <Check className="w-4 h-4" /> Instant 100% Slot Guarantee
          </div>
        </div>
      ),
    },
    {
      icon: QrCode,
      iconColor: 'text-[#E8A33D]',
      iconBg: 'bg-[#E8A33D]/10 border-[#E8A33D]/20',
      title: 'Contactless ANPR & Gate QR',
      subtitle: 'Boom barriers open automatically by reading your license plate, or scan your digital pass QR code without rolling down the window.',
      badge: 'Contactless Gate',
      visualPreview: (
        <div className="relative w-full h-36 rounded-2xl bg-gradient-to-r from-[#12213A] to-[#162235] p-3 text-white flex items-center justify-around border border-white/10">
          <div className="text-center">
            <div className="w-16 h-16 rounded-xl bg-white p-1 mx-auto mb-1 flex items-center justify-center">
              <div className="w-full h-full bg-[#12213A] rounded-lg flex items-center justify-center text-[10px] font-mono font-bold text-white">
                QR PASS
              </div>
            </div>
            <span className="text-[10px] text-white/70">Phone QR Pass</span>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-[#2FAE7B] mb-1 animate-bounce">⚡ OPEN</div>
            <div className="px-2 py-1 rounded bg-black/40 border border-white/20 font-mono text-xs font-bold text-amber-300">
              MH 02 CZ 4481
            </div>
            <span className="text-[10px] text-white/70 mt-1 block">ANPR Plate Match</span>
          </div>
        </div>
      ),
    },
  ];

  const current = slides[currentSlide];
  const IconComponent = current.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
      <div className="relative w-full max-w-md bg-white dark:bg-[#142036] rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col p-6">
        {/* Header with Language selector & Skip */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#1E2D48] text-xs">
            <Globe className="w-3.5 h-3.5 text-slate-500 ml-1" />
            {(['en', 'hi', 'ta'] as Language[]).map((lang) => (
              <button
                key={lang}
                onClick={() => setLanguage(lang)}
                className={`px-2 py-0.5 rounded-lg font-medium transition-all ${
                  language === lang
                    ? 'bg-white dark:bg-[#12213A] text-[#12213A] dark:text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {lang === 'en' ? 'EN' : lang === 'hi' ? 'हिंदी' : 'தமிழ்'}
              </button>
            ))}
          </div>

          <button
            onClick={onComplete}
            className="text-xs font-semibold text-slate-500 hover:text-[#12213A] dark:hover:text-white px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Skip
          </button>
        </div>

        {/* Visual Preview */}
        <div className="mb-5">{current.visualPreview}</div>

        {/* Slide Indicator Badge */}
        <div className="flex items-center gap-2 mb-2">
          <div className={`p-2 rounded-xl border ${current.iconBg}`}>
            <IconComponent className={`w-5 h-5 ${current.iconColor}`} />
          </div>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#EBF7FC] text-[#1D4E8F] dark:bg-[#1D4E8F]/30 dark:text-[#2E9CCA]">
            {current.badge}
          </span>
        </div>

        {/* Content */}
        <h3 className="text-xl font-display font-bold text-[#12213A] dark:text-white mb-2">
          {current.title}
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
          {current.subtitle}
        </p>

        {/* Slide Dots & Action CTA */}
        <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-1.5">
            {slides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentSlide(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === currentSlide ? 'w-6 bg-[#2E9CCA]' : 'w-2 bg-slate-300 dark:bg-slate-700'
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>

          {currentSlide < slides.length - 1 ? (
            <button
              onClick={() => setCurrentSlide((c) => c + 1)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#12213A] dark:bg-[#2E9CCA] text-white font-semibold text-sm hover:bg-[#1D4E8F] dark:hover:bg-[#2E9CCA]/90 active:scale-95 transition-all shadow-md"
            >
              <span>Next</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={onComplete}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#2FAE7B] text-white font-semibold text-sm hover:bg-[#279469] active:scale-95 transition-all shadow-md"
            >
              <span>Get Started</span>
              <Check className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
