import React, { useState } from "react";
import { Language } from "../types";
import { t } from "../utils/i18n";

interface LandingPageProps {
  onLogin: (name: string, language: Language) => void;
  onNavigateSignup: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onLogin, onNavigateSignup }) => {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [language, setLanguage] = useState<Language>("marathi");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && phone.trim()) {
      onLogin(name, language);
    }
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center bg-cover bg-center relative"
      style={{ backgroundImage: `url('/landing_hero_bg.png')` }}
    >
      {/* Dark gradient overlay for better text readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent z-0"></div>

      <div className="z-10 w-full max-w-6xl px-6 flex flex-col md:flex-row items-center justify-between gap-12">
        {/* Left Side: Hero Text */}
        <div className="flex-1 text-white text-center md:text-left">
          <h1 className="font-extrabold text-5xl md:text-7xl mb-6 tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#c9eea8] to-white drop-shadow-sm">
            KRISHI SETU
          </h1>
          <p className="text-lg md:text-2xl font-light mb-8 max-w-xl text-gray-200 leading-relaxed">
            {t("landingSubtitle", language)}
          </p>
          <div className="hidden md:flex gap-4 opacity-80">
            <div className="flex items-center gap-2 bg-black/30 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
              <span className="material-symbols-outlined text-[#a1d4a8]">psychology</span>
              <span className="text-sm font-semibold">{t("smartDiagnosis", language)}</span>
            </div>
            <div className="flex items-center gap-2 bg-black/30 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
              <span className="material-symbols-outlined text-[#a1d4a8]">translate</span>
              <span className="text-sm font-semibold">{t("localLanguages", language)}</span>
            </div>
            <div className="flex items-center gap-2 bg-black/30 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
              <span className="material-symbols-outlined text-[#a1d4a8]">eco</span>
              <span className="text-sm font-semibold">{t("voiceEnabled", language)}</span>
            </div>
          </div>
        </div>

        {/* Right Side: Glassmorphic Signup/Login Card */}
        <div className="w-full max-w-md bg-white/10 dark:bg-black/40 backdrop-blur-xl border border-white/20 p-8 rounded-3xl shadow-2xl transition-all duration-300 hover:shadow-[0_0_40px_rgba(201,238,168,0.15)]">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">{t("welcomeBack", language)}</h2>
            <p className="text-gray-300 text-sm">{t("enterDetails", language)}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold mb-1.5 text-gray-200">{t("fullName", language)}</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ramesh Patil"
                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#c9eea8] transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5 text-gray-200">{t("phoneNumber", language)}</label>
              <div className="flex">
                <span className="inline-flex items-center px-4 bg-white/10 border border-r-0 border-white/10 rounded-l-xl text-gray-300 text-sm font-semibold">
                  +91
                </span>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="98765 43210"
                  pattern="[0-9]{10}"
                  className="w-full bg-white/5 border border-white/10 rounded-r-xl p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#c9eea8] transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5 text-gray-200">{t("preferredLanguage", language)}</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-[#c9eea8] transition-all appearance-none cursor-pointer [&>option]:bg-gray-800"
              >
                <option value="marathi">Marathi (मराठी)</option>
                <option value="hindi">Hindi (हिंदी)</option>
                <option value="english">English</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full mt-4 bg-gradient-to-r from-[#486730] to-[#5a823c] hover:from-[#5a823c] hover:to-[#6c9c48] text-white font-bold py-3.5 rounded-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-95 shadow-lg flex items-center justify-center gap-2"
            >
              <span>{t("startUsing", language) || "Log in"}</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
          </form>
          
          <div className="mt-8 text-center">
            <p className="text-sm text-gray-300">
              Don't have an account?{" "}
              <button 
                onClick={onNavigateSignup}
                className="font-bold text-[#c9eea8] hover:text-white hover:underline focus:outline-none transition-colors"
              >
                Sign up
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
