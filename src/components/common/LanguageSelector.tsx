import React, { useState, useRef, useEffect } from 'react';
import { Globe, Check, ChevronDown, Sparkles } from 'lucide-react';
import { useParking } from '../../context/ParkingContext';
import { SUPPORTED_LANGUAGES, Language } from '../../utils/translations';

interface LanguageSelectorProps {
  className?: string;
  showName?: boolean;
  align?: 'left' | 'right';
  compact?: boolean;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  className = '',
  showName = false,
  align = 'right',
  compact = false,
}) => {
  const { language, setLanguage } = useParking();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentLang = SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (code: Language) => {
    setLanguage(code);
    setIsOpen(false);
  };

  return (
    <div ref={dropdownRef} className={`relative inline-block text-left ${className}`}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 rounded-xl border transition-all ${
          compact
            ? 'p-1.5 bg-white/10 hover:bg-white/20 border-white/15 text-white'
            : 'px-2.5 py-1.5 bg-white/10 hover:bg-white/20 border-white/15 text-xs font-semibold text-white shadow-sm'
        } ${isOpen ? 'ring-2 ring-cyan-400/50 bg-white/20' : ''}`}
        title={`Language: ${currentLang.name} (${currentLang.nativeName})`}
      >
        <span className="text-sm leading-none">{currentLang.flag}</span>
        {showName ? (
          <span className="font-bold text-xs text-white">{currentLang.nativeName}</span>
        ) : (
          <span className="font-bold text-[11px] uppercase tracking-wider text-white">
            {currentLang.code}
          </span>
        )}
        <ChevronDown className={`w-3 h-3 text-cyan-300 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Popover Menu */}
      {isOpen && (
        <div
          className={`absolute ${
            align === 'right' ? 'right-0' : 'left-0'
          } mt-2 w-64 rounded-3xl bg-white dark:bg-[#0E1726] text-slate-800 dark:text-white shadow-[0_20px_50px_rgba(0,0,0,0.4)] border border-slate-200 dark:border-cyan-500/30 py-2 z-50 animate-fade-in backdrop-blur-md`}
        >
          <div className="px-3.5 py-1.5 border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-[#00E5FF]" />
              <span>Select Language</span>
            </span>
            <span className="text-[#00E5FF] font-mono text-[9px]">12 Languages</span>
          </div>

          {/* Quick Primary Language Option Buttons (Kannada, English, Tamil, Hindi) */}
          <div className="p-2.5 bg-cyan-50/50 dark:bg-[#131F33] mx-2 my-1.5 rounded-2xl border border-cyan-200 dark:border-cyan-500/30">
            <span className="text-[9px] font-bold uppercase text-cyan-700 dark:text-[#00E5FF] block mb-1.5 flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              <span>Choose Language Option:</span>
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {/* Kannada Option */}
              <button
                type="button"
                onClick={() => handleSelect('kn')}
                className={`py-1.5 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  language === 'kn'
                    ? 'bg-gradient-to-r from-amber-500 to-red-600 text-white shadow-md ring-1 ring-amber-300'
                    : 'bg-white dark:bg-black/30 text-slate-700 dark:text-slate-200 hover:border-cyan-400 border border-transparent'
                }`}
              >
                <span>🇮🇳</span>
                <span>ಕನ್ನಡ (KN)</span>
              </button>

              {/* English Option */}
              <button
                type="button"
                onClick={() => handleSelect('en')}
                className={`py-1.5 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  language === 'en'
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md ring-1 ring-cyan-300'
                    : 'bg-white dark:bg-black/30 text-slate-700 dark:text-slate-200 hover:border-cyan-400 border border-transparent'
                }`}
              >
                <span>🇬🇧</span>
                <span>English (EN)</span>
              </button>

              {/* Tamil Option */}
              <button
                type="button"
                onClick={() => handleSelect('ta')}
                className={`py-1.5 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  language === 'ta'
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md ring-1 ring-emerald-300'
                    : 'bg-white dark:bg-black/30 text-slate-700 dark:text-slate-200 hover:border-cyan-400 border border-transparent'
                }`}
              >
                <span>🇮🇳</span>
                <span>தமிழ் (TA)</span>
              </button>

              {/* Hindi Option */}
              <button
                type="button"
                onClick={() => handleSelect('hi')}
                className={`py-1.5 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  language === 'hi'
                    ? 'bg-gradient-to-r from-orange-500 to-amber-600 text-white shadow-md ring-1 ring-orange-300'
                    : 'bg-white dark:bg-black/30 text-slate-700 dark:text-slate-200 hover:border-cyan-400 border border-transparent'
                }`}
              >
                <span>🇮🇳</span>
                <span>हिंदी (HI)</span>
              </button>
            </div>
          </div>

          {/* All Languages List */}
          <div className="max-h-60 overflow-y-auto py-1 px-1">
            {SUPPORTED_LANGUAGES.map((lang) => {
              const isSelected = language === lang.code;

              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => handleSelect(lang.code)}
                  className={`w-full px-3 py-2 text-xs rounded-xl flex items-center justify-between transition-colors ${
                    isSelected
                      ? 'bg-cyan-50 dark:bg-cyan-500/20 text-cyan-800 dark:text-[#00E5FF] font-bold'
                      : 'hover:bg-slate-50 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-base leading-none">{lang.flag}</span>
                    <div className="text-left">
                      <span className="font-semibold block leading-tight">{lang.nativeName}</span>
                      <span className="text-[10px] text-slate-400 block">{lang.name}</span>
                    </div>
                  </div>

                  {isSelected && <Check className="w-3.5 h-3.5 text-[#00E5FF]" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
