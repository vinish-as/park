import React from 'react';
import { useParking } from '../../context/ParkingContext';
import { Language } from '../../utils/translations';
import { Check } from 'lucide-react';

interface LanguageOptionBarProps {
  className?: string;
  variant?: 'compact' | 'cards' | 'segmented';
}

export const MAIN_LANGUAGES: { code: Language; name: string; nativeName: string; flag: string }[] = [
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', flag: '🇮🇳' },
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', flag: '🇮🇳' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिंदी', flag: '🇮🇳' },
];

export const LanguageOptionBar: React.FC<LanguageOptionBarProps> = ({
  className = '',
  variant = 'segmented',
}) => {
  const { language, setLanguage } = useParking();

  if (variant === 'cards') {
    return (
      <div className={`grid grid-cols-2 sm:grid-cols-4 gap-2 ${className}`}>
        {MAIN_LANGUAGES.map((l) => {
          const isActive = language === l.code;
          return (
            <button
              key={l.code}
              type="button"
              onClick={() => setLanguage(l.code)}
              className={`p-3 rounded-2xl border text-left transition-all relative flex flex-col justify-between ${
                isActive
                  ? 'border-[#00E5FF] bg-gradient-to-br from-cyan-500/20 to-blue-600/20 ring-2 ring-[#00E5FF] shadow-[0_0_20px_rgba(0,229,255,0.25)] text-white'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121E33] hover:border-slate-300 dark:hover:border-slate-700 text-slate-800 dark:text-slate-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xl leading-none">{l.flag}</span>
                {isActive && (
                  <span className="w-4 h-4 rounded-full bg-[#00E5FF] text-black flex items-center justify-center text-[10px] font-bold">
                    ✓
                  </span>
                )}
              </div>
              <div className="mt-2">
                <span className="font-bold text-sm block leading-tight">{l.nativeName}</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 block">{l.name}</span>
              </div>
            </button>
          );
        })}
      </div>
    );
  }

  // Segmented / Pill Button Bar (for Headers and compact toolbars)
  return (
    <div
      className={`inline-flex items-center p-1 rounded-2xl bg-black/40 dark:bg-[#070D18] border border-white/10 backdrop-blur-md shadow-inner gap-1 ${className}`}
    >
      {MAIN_LANGUAGES.map((l) => {
        const isActive = language === l.code;
        return (
          <button
            key={l.code}
            type="button"
            onClick={() => setLanguage(l.code)}
            className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
              isActive
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md scale-[1.02]'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
            title={`Select ${l.name} (${l.nativeName})`}
          >
            <span className="text-xs">{l.flag}</span>
            <span>{l.nativeName}</span>
            {isActive && <span className="text-[10px] ml-0.5">✓</span>}
          </button>
        );
      })}
    </div>
  );
};
