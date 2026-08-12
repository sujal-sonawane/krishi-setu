import React from "react";
import { FarmerSchemeProfile, Language } from "../types";
import { t } from "../utils/i18n";

interface Props {
  profile: FarmerSchemeProfile;
  onSaveProfile: (profile: FarmerSchemeProfile) => void;
  onClose: () => void;
  websiteLanguage: Language;
}

export const SchemeEligibilityModal: React.FC<Props> = ({
  profile,
  onSaveProfile,
  onClose,
  websiteLanguage,
}) => {
  const [landholding, setLandholding] = React.useState<FarmerSchemeProfile["landholdingHa"]>(profile.landholdingHa);
  const [category, setCategory] = React.useState<FarmerSchemeProfile["category"]>(profile.category);
  const [crop, setCrop] = React.useState<FarmerSchemeProfile["primaryCrop"]>(profile.primaryCrop);

  const handleSave = () => {
    onSaveProfile({
      landholdingHa: landholding,
      category,
      primaryCrop: crop,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-[#30312d] text-[#1b1c19] dark:text-[#faf9f3] w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl border border-[#c1c9be] dark:border-[#414941] relative animate-fade-in">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-white"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-[#164525] rounded-2xl flex items-center justify-center text-[#c9eea8]">
            <span className="material-symbols-outlined text-[26px]">psychology</span>
          </div>
          <div>
            <h2 className="font-extrabold text-xl sm:text-2xl">AI Eligibility Calculator</h2>
            <p className="text-xs text-[#414941] dark:text-[#c1c9be]">
              Enter your farm details to get personalized scheme match scores.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          {/* Landholding Size */}
          <div>
            <label className="block text-xs font-bold mb-2 text-[#1b1c19] dark:text-[#faf9f3]">
              Landholding Size
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "small", label: "Small (< 2 Ha)" },
                { id: "medium", label: "Medium (2-5 Ha)" },
                { id: "large", label: "Large (> 5 Ha)" },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLandholding(item.id as any)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                    landholding === item.id
                      ? "bg-[#164525] text-white border-[#164525]"
                      : "bg-[#f5f4ee] dark:bg-[#1b1c19] border-gray-300 dark:border-[#414941] text-[#414941] dark:text-[#c1c9be]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Farmer Category */}
          <div>
            <label className="block text-xs font-bold mb-2 text-[#1b1c19] dark:text-[#faf9f3]">
              Farmer Status / Ownership
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "owner", label: "Land Owner" },
                { id: "tenant", label: "Tenant / Sharecropper" },
                { id: "fpo", label: "FPO / Group" },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCategory(item.id as any)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                    category === item.id
                      ? "bg-[#164525] text-white border-[#164525]"
                      : "bg-[#f5f4ee] dark:bg-[#1b1c19] border-gray-300 dark:border-[#414941] text-[#414941] dark:text-[#c1c9be]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Primary Crop */}
          <div>
            <label className="block text-xs font-bold mb-2 text-[#1b1c19] dark:text-[#faf9f3]">
              Primary Crop Category
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "all", label: "All / Multi-crop" },
                { id: "grains", label: "Grains & Pulses" },
                { id: "horticulture", label: "Fruits & Veg (Horticulture)" },
                { id: "commercial", label: "Cotton & Sugarcane" },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCrop(item.id as any)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                    crop === item.id
                      ? "bg-[#164525] text-white border-[#164525]"
                      : "bg-[#f5f4ee] dark:bg-[#1b1c19] border-gray-300 dark:border-[#414941] text-[#414941] dark:text-[#c1c9be]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[#e3e3dd] dark:border-[#414941] flex gap-3 justify-end">
            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="bg-[#164525] hover:bg-[#0e2e18] text-white px-6 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">calculate</span>
              Calculate Match Scores
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
