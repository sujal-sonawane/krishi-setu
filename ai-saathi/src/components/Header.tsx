import React, { useState } from "react";
import { Language } from "../types";

import { t } from "../utils/i18n";

interface HeaderProps {
  websiteLanguage: Language;
  onLanguageChange: (lang: Language) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onToggleMobileNav: () => void;
  onToggleRightSidebar: () => void;
  farmerName: string;
  onSignOut: () => void;
  connectionStatus?: "online" | "offline" | "weak";
}

export const Header: React.FC<HeaderProps> = ({
  websiteLanguage,
  onLanguageChange,
  darkMode,
  onToggleDarkMode,
  onToggleMobileNav,
  onToggleRightSidebar,
  farmerName,
  onSignOut,
  connectionStatus = "online",
}) => {
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const farmerAvatar =
    "https://lh3.googleusercontent.com/aida-public/AB6AXuBll_G806q9ScENX_bGiXuFg2dcoBQRNjo_3OUPDg0Vm9yewRZo8Vuz-iRGX52JmBMFqWtbkzAMBmtLHG9SMiM3Sro9HopHyHJEzgikjU-0uwMtwBKxbwFmQgaKocZpK6IxraWBrBf1wgawgAfbju21xLM-xxFl89ArR6K32CXLYzXsxQt14ZRW8-QsahbAtx2MVVNIl6oNnCew9SVPtu1snGrB1Xi2-Z3k-RmuOflC9SMglAJ4SPqh9A";

  const getLanguageLabel = (lang: Language) => {
    switch (lang) {
      case "marathi":
        return "अ भाषा (मराठी)";
      case "hindi":
        return "हिन्दी";
      case "english":
        return "English";
    }
  };

  return (
    <>
    <nav className="bg-[#faf9f3] dark:bg-[#1b1c19] text-[#1b1c19] dark:text-[#faf9f3] flex justify-between items-center w-full px-4 md:px-8 h-16 sticky top-0 z-50 border-b border-[#e3e3dd] dark:border-[#30312d] transition-colors">
      {/* Left: Menu toggle (Mobile) + Farmer Avatar & Name */}
      <div className="flex items-center gap-3 w-1/3">
        <button
          onClick={onToggleMobileNav}
          className="md:hidden p-2 rounded-full hover:bg-[#e3e3dd]/50 dark:hover:bg-[#30312d] transition-colors"
          aria-label="Open menu"
        >
          <span className="material-symbols-outlined text-[24px]">menu</span>
        </button>

        <div className="relative shrink-0">
          <img
            src={farmerAvatar}
            alt="Ramesh Patil Profile Avatar"
            className="w-10 h-10 rounded-full object-cover border-2 border-white dark:border-[#30312d] shadow-sm"
          />
          <div
            className="absolute bottom-0 right-0 w-3 h-3 bg-[#486730] rounded-full border-2 border-white dark:border-[#1b1c19]"
            title="Online"
          />
        </div>
        <span className="hidden sm:inline font-semibold text-sm md:text-base text-[#1b1c19] dark:text-[#faf9f3]">
          {farmerName}
        </span>
      </div>

      {/* Center: Brand Title */}
      <div className="flex justify-center w-1/3 text-center">
        <h1 className="font-extrabold text-2xl md:text-3xl text-[#164525] dark:text-[#a1d4a8] tracking-tight font-sans">
          KRISHI SETU
        </h1>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center justify-end gap-1 sm:gap-2 w-1/3 relative">
        {/* Language Dropdown Button */}
        <div className="relative">
          <button
            onClick={() => setShowLangMenu(!showLangMenu)}
            aria-label={t("websiteLanguage", websiteLanguage)}
            className="flex items-center gap-1 bg-[#e3e3dd]/40 dark:bg-[#30312d] hover:bg-[#c1c9be]/50 dark:hover:bg-[#414941] px-3 py-1.5 rounded-full transition-colors text-xs font-medium border border-transparent focus:border-[#164525] focus:outline-none"
          >
            <span className="material-symbols-outlined text-[16px]">language</span>
            <span>{getLanguageLabel(websiteLanguage)}</span>
            <span className="material-symbols-outlined text-[16px]">
              arrow_drop_down
            </span>
          </button>

          {/* Language Menu Dropdown */}
          {showLangMenu && (
            <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-[#1b1c19] rounded-xl shadow-lg border border-[#c1c9be] dark:border-[#30312d] py-1 z-50 overflow-hidden">
              <div className="px-3 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 dark:border-gray-800">
                {t("websiteLanguage", websiteLanguage)}
              </div>
              <button
                onClick={() => {
                  onLanguageChange("marathi");
                  setShowLangMenu(false);
                }}
                className={`w-full text-left px-4 py-2 text-sm hover:bg-[#f5f4ee] dark:hover:bg-[#30312d] flex items-center justify-between transition-colors ${
                  websiteLanguage === "marathi" ? "font-bold text-[#164525] dark:text-[#a1d4a8]" : ""
                }`}
              >
                <span>मराठी</span>
                {websiteLanguage === "marathi" && <span className="material-symbols-outlined text-sm">check</span>}
              </button>

              <button
                onClick={() => {
                  onLanguageChange("hindi");
                  setShowLangMenu(false);
                }}
                className={`w-full text-left px-4 py-2 text-sm hover:bg-[#f5f4ee] dark:hover:bg-[#30312d] flex items-center justify-between transition-colors ${
                  websiteLanguage === "hindi" ? "font-bold text-[#164525] dark:text-[#a1d4a8]" : ""
                }`}
              >
                <span>हिंदी</span>
                {websiteLanguage === "hindi" && <span className="material-symbols-outlined text-sm">check</span>}
              </button>

              <button
                onClick={() => {
                  onLanguageChange("english");
                  setShowLangMenu(false);
                }}
                className={`w-full text-left px-4 py-2 text-sm hover:bg-[#f5f4ee] dark:hover:bg-[#30312d] flex items-center justify-between transition-colors ${
                  websiteLanguage === "english" ? "font-bold text-[#164525] dark:text-[#a1d4a8]" : ""
                }`}
              >
                <span>English</span>
                {websiteLanguage === "english" && <span className="material-symbols-outlined text-sm">check</span>}
              </button>
            </div>
          )}
        </div>

        {/* Farm Tools Toggle */}
        <button
          onClick={onToggleRightSidebar}
          aria-label="Toggle Farm Tools"
          className="hidden md:inline-block p-2 rounded-full hover:bg-[#e3e3dd]/60 dark:hover:bg-[#30312d] transition-colors text-[#414941] dark:text-[#c1c9be]"
        >
          <span className="material-symbols-outlined">build</span>
        </button>

        {/* Theme Toggle */}
        <button
          onClick={onToggleDarkMode}
          aria-label="Theme toggle"
          className="p-2 rounded-full hover:bg-[#e3e3dd]/60 dark:hover:bg-[#30312d] transition-colors text-[#414941] dark:text-[#c1c9be]"
        >
          <span className="material-symbols-outlined">
            {darkMode ? "light_mode" : "dark_mode"}
          </span>
        </button>

        {/* Notifications Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            aria-label="Notifications"
            className="p-2 rounded-full hover:bg-[#e3e3dd]/60 dark:hover:bg-[#30312d] transition-colors text-[#414941] dark:text-[#c1c9be] relative"
          >
            <span className="material-symbols-outlined">notifications</span>
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-600 rounded-full animate-ping" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-600 rounded-full" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white dark:bg-[#30312d] rounded-2xl shadow-xl border border-[#e3e3dd] dark:border-[#414941] p-4 z-50">
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-bold text-sm text-[#164525] dark:text-[#a1d4a8]">
                  {t("weatherAdvisory", websiteLanguage)}
                </h4>
                <button
                  onClick={() => setShowNotifications(false)}
                  className="text-xs text-gray-500 hover:text-gray-700"
                  aria-label={t("close", websiteLanguage)}
                >
                  {t("close", websiteLanguage)}
                </button>
              </div>

              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded-xl bg-[#f5f4ee] dark:bg-[#1b1c19] border-l-4 border-[#D9A441]">
                  <p className="font-semibold text-[#1b1c19] dark:text-[#faf9f3]">🌾 {t("mandiAlertTitle", websiteLanguage)}</p>
                  <p className="text-gray-600 dark:text-gray-400 mt-0.5">
                    {t("mandiAlertDesc", websiteLanguage)}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-[#f5f4ee] dark:bg-[#1b1c19] border-l-4 border-blue-500">
                  <p className="font-semibold text-[#1b1c19] dark:text-[#faf9f3]">🌧️ {t("weatherAdvisory", websiteLanguage)}</p>
                  <p className="text-gray-600 dark:text-gray-400 mt-0.5">
                    {t("weatherAdvisoryDesc", websiteLanguage)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sign In Button */}
        <button 
          onClick={onSignOut}
          className="hidden sm:inline-block ml-1 font-semibold text-xs sm:text-sm text-[#164525] dark:text-[#a1d4a8] hover:bg-[#164525]/10 dark:hover:bg-[#a1d4a8]/10 px-3 py-1.5 rounded-full transition-colors"
        >
          {t("signOut", websiteLanguage)}
        </button>
      </div>
    </nav>
    
    {/* Network Status Banners */}
    {connectionStatus === "offline" && (
      <div className="bg-red-500 text-white text-xs font-semibold px-4 py-1.5 text-center flex items-center justify-center gap-2">
        <span className="material-symbols-outlined text-[16px]">wifi_off</span>
        {t("offlineMode", websiteLanguage)}: {t("offlineMessage", websiteLanguage)}
      </div>
    )}
    {connectionStatus === "weak" && (
      <div className="bg-orange-500 text-white text-xs font-semibold px-4 py-1.5 text-center flex items-center justify-center gap-2">
        <span className="material-symbols-outlined text-[16px]">signal_cellular_connected_no_internet_4_bar</span>
        {t("weakNetwork", websiteLanguage)}: {t("weakNetworkMessage", websiteLanguage)}
      </div>
    )}
    </>
  );
};
