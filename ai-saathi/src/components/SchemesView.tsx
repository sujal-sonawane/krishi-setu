import React, { useState, useEffect } from "react";
import { FarmerSchemeProfile, Language, SchemeItem } from "../types";
import { t } from "../utils/i18n";
import { SchemeEligibilityModal } from "./SchemeEligibilityModal";

interface SchemesViewProps {
  schemes: SchemeItem[];
  onSelectScheme: (scheme: SchemeItem) => void;
  websiteLanguage: Language;
}

export const SchemesView: React.FC<SchemesViewProps> = ({
  schemes,
  onSelectScheme,
  websiteLanguage,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [showCalculator, setShowCalculator] = useState<boolean>(false);
  const [highMatchOnly, setHighMatchOnly] = useState<boolean>(false);

  const [profile, setProfile] = useState<FarmerSchemeProfile>(() => {
    try {
      const saved = localStorage.getItem("farmer_scheme_profile");
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {
      landholdingHa: "small",
      category: "owner",
      primaryCrop: "all",
    };
  });

  const handleSaveProfile = (newProfile: FarmerSchemeProfile) => {
    setProfile(newProfile);
    try {
      localStorage.setItem("farmer_scheme_profile", JSON.stringify(newProfile));
    } catch (e) {}
  };

  const calculateMatchScore = (scheme: SchemeItem): number => {
    let score = 75; // Baseline score

    // Landholding check
    if (scheme.maxLandholdingHa) {
      if (scheme.maxLandholdingHa === "all") {
        score += 15;
      } else if (scheme.maxLandholdingHa === profile.landholdingHa) {
        score += 20;
      } else if (profile.landholdingHa === "small" && scheme.maxLandholdingHa === "medium") {
        score += 10;
      } else {
        score -= 25;
      }
    }

    // Farmer category check
    if (scheme.targetFarmerCategory && scheme.targetFarmerCategory.length > 0) {
      if (scheme.targetFarmerCategory.includes(profile.category)) {
        score += 10;
      } else {
        score -= 15;
      }
    }

    // Crop match check
    if (scheme.targetCropCategories && scheme.targetCropCategories.length > 0) {
      if (
        scheme.targetCropCategories.includes("all") ||
        scheme.targetCropCategories.includes(profile.primaryCrop)
      ) {
        score += 10;
      }
    }

    return Math.min(98, Math.max(40, score));
  };

  const categories = ["All", "Direct Benefit", "Risk Protection", "Subsidy", "Infrastructure", "Credit"];

  let filteredSchemes =
    selectedCategory === "All"
      ? schemes
      : schemes.filter((s) => s.category === selectedCategory);

  if (highMatchOnly) {
    filteredSchemes = filteredSchemes.filter((s) => calculateMatchScore(s) >= 85);
  }

  const heroBg =
    "https://lh3.googleusercontent.com/aida-public/AB6AXuBIKN9WTDTvk-qc5i-c6sz5dYWkwhlqNoQJt-uOlsEWoMjA9oGi2CAhrrunK2SGXay268YsqHVyAAZH6xeCtUpi5po1Dy_ReZXLSP-Vw8JEaY3f3vHZ9zGuszfPTSjKR6dhJMvjOWOwyHukHQdXkf-wpr-oLTi3eLFPujYo7BmiFGIigHoJLmvrWGdBnGRIqDgzMx2xcW6HB_B80GNqVKMP0KkEW_w0gvWpLrHTfI91TgOUTjIsSMvPSw";

  return (
    <main className="flex-1 min-h-[calc(100vh-64px)] overflow-y-auto bg-[#faf9f3] dark:bg-[#1b1c19] text-[#1b1c19] dark:text-[#faf9f3] p-4 sm:p-8 md:ml-[20%] md:mr-[20%] transition-colors pb-24">
      {/* Hero Banner */}
      <div
        className="w-full h-44 sm:h-48 bg-cover bg-center rounded-2xl mb-6 relative overflow-hidden shadow-sm flex items-end p-6 border border-[#c1c9be]/30"
        style={{ backgroundImage: `url(${heroBg})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        <div className="relative z-10 text-white w-full flex justify-between items-end">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {t("govtSchemes", websiteLanguage)}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-gray-200">
              {t("exploreSchemes", websiteLanguage) || "Explore and apply for central and state agricultural support programs."}
            </p>
          </div>

          <button
            onClick={() => setShowCalculator(true)}
            className="bg-[#c9eea8] hover:bg-[#b8e88e] text-[#164525] font-extrabold px-4 py-2.5 rounded-xl text-xs shadow-md transition-all flex items-center gap-2 shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">psychology</span>
            <span>Check My Eligibility</span>
          </button>
        </div>
      </div>

      {/* AI Calculator Banner */}
      <div className="bg-[#164525] text-white rounded-2xl p-5 mb-8 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-[#c9eea8]/30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#c9eea8]/20 flex items-center justify-center text-[#c9eea8]">
            <span className="material-symbols-outlined text-[24px]">verified</span>
          </div>
          <div>
            <h4 className="font-bold text-sm">Smart Profile Active</h4>
            <p className="text-xs text-gray-300">
              Land: <span className="font-semibold text-white capitalize">{profile.landholdingHa}</span> | Category: <span className="font-semibold text-white capitalize">{profile.category}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={() => setHighMatchOnly(!highMatchOnly)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
              highMatchOnly
                ? "bg-[#c9eea8] text-[#164525] border-[#c9eea8]"
                : "bg-transparent text-white border-white/30 hover:bg-white/10"
            }`}
          >
            {highMatchOnly ? "Showing 85%+ High Match" : "Show 85%+ High Match Only"}
          </button>
          <button
            onClick={() => setShowCalculator(true)}
            className="text-xs font-bold text-[#c9eea8] hover:underline"
          >
            Edit Profile
          </button>
        </div>
      </div>

      {/* Filter Categories */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 custom-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
              selectedCategory === cat
                ? "bg-[#164525] text-white shadow-xs"
                : "bg-white dark:bg-[#30312d] text-[#414941] dark:text-[#c1c9be] border border-[#c1c9be]/50 hover:bg-[#e3e3dd]/50"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Recommended for you Section */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <span className="material-symbols-outlined text-[#f5bd58] text-[22px]">
            star
          </span>
          <h3 className="font-bold text-lg text-[#1b1c19] dark:text-[#faf9f3]">
            {t("recommended", websiteLanguage) || "Recommended for you"}
          </h3>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {filteredSchemes.map((scheme) => {
            const score = calculateMatchScore(scheme);
            const isHighMatch = score >= 85;

            return (
              <div
                key={scheme.id}
                className="bg-white dark:bg-[#30312d] border border-[#e3e3dd] dark:border-[#414941] rounded-2xl p-6 flex flex-col hover:shadow-md transition-all relative overflow-hidden group min-h-[220px]"
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-[#f5bd58] opacity-0 group-hover:opacity-100 transition-opacity" />

                <div className="flex items-start justify-between mb-4">
                  <div
                    className={`w-12 h-12 ${scheme.iconBg} rounded-xl flex items-center justify-center ${scheme.iconColor}`}
                  >
                    <span className="material-symbols-outlined text-[24px]">
                      {scheme.icon}
                    </span>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="bg-[#c9eea8]/50 dark:bg-[#2f5d3a]/50 text-[#4e6d35] dark:text-[#a1d4a8] text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider font-extrabold">
                      {scheme.category}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 ${
                        isHighMatch
                          ? "bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300"
                          : "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[12px]">
                        {isHighMatch ? "verified" : "help_outline"}
                      </span>
                      {score}% Match
                    </span>
                  </div>
                </div>

                <h4 className="font-extrabold text-lg text-[#1b1c19] dark:text-[#faf9f3] mb-1">
                  {scheme.title}
                </h4>
                <p className="text-xs text-[#414941] dark:text-[#c1c9be] mb-6 flex-grow leading-relaxed line-clamp-3">
                  {scheme.description}
                </p>

                <button
                  onClick={() => onSelectScheme(scheme)}
                  className="font-bold text-[#164525] dark:text-[#a1d4a8] text-xs px-4 py-2 bg-[#164525]/10 dark:bg-[#a1d4a8]/10 hover:bg-[#164525]/20 rounded-full transition-colors w-max flex items-center gap-2"
                >
                  <span>{t("viewDetails", websiteLanguage)}</span>
                  <span className="material-symbols-outlined text-[16px]">
                    arrow_forward
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {showCalculator && (
        <SchemeEligibilityModal
          profile={profile}
          onSaveProfile={handleSaveProfile}
          onClose={() => setShowCalculator(false)}
          websiteLanguage={websiteLanguage}
        />
      )}
    </main>
  );
};

