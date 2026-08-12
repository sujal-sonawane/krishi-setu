import React, { useState } from "react";
import { Language, CropItem } from "../types";
import { t } from "../utils/i18n";

interface CropsViewProps {
  crops: CropItem[];
  onAddCropClick: () => void;
  onAskAboutCrop: (cropName: string) => void;
  websiteLanguage: Language;
}

export const CropsView: React.FC<CropsViewProps> = ({
  crops,
  onAddCropClick,
  onAskAboutCrop,
  websiteLanguage,
}) => {
  return (
    <main className="flex-1 min-h-[calc(100vh-64px)] overflow-y-auto bg-[#faf9f3] dark:bg-[#1b1c19] text-[#1b1c19] dark:text-[#faf9f3] p-4 sm:p-8 md:ml-[20%] md:mr-[20%] transition-colors pb-24">
      {/* Header */}
      <div className="mb-8 flex justify-between items-end">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#164525] dark:text-[#a1d4a8]">
              {t("myCrops", websiteLanguage)}
            </h1>
            <span className="bg-[#164525]/10 text-[#164525] dark:bg-[#a1d4a8]/20 dark:text-[#a1d4a8] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#164525]/20 dark:border-[#a1d4a8]/30 uppercase tracking-wider">
              {t("demoData", websiteLanguage)}
            </span>
          </div>
          <p className="text-sm text-[#414941] dark:text-[#c1c9be]">
            {t("manageCrops", websiteLanguage)}
          </p>
        </div>

        <button
          onClick={onAddCropClick}
          className="bg-[#2f5d3a] text-white px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-[#164525] transition-colors shadow-sm"
        >
          <span className="material-symbols-outlined text-[20px]">add</span>
          <span>{t("addCrop", websiteLanguage)}</span>
        </button>
      </div>

      {/* Bento Grid for Crops */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {crops.map((crop) => (
          <div
            key={crop.id}
            className="bg-white dark:bg-[#30312d] rounded-2xl border border-[#c1c9be] dark:border-[#414941] p-6 shadow-xs relative overflow-hidden group hover:border-[#2f5d3a] transition-all flex flex-col justify-between min-h-[200px]"
          >
            {/* Harvest Gold Accent Bar */}
            <div className="absolute top-0 left-0 w-full h-1.5 bg-[#D9A441]" />

            <div>
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-[#c9eea8]/40 dark:bg-[#2f5d3a]/40 flex items-center justify-center text-[#486730] dark:text-[#aed18f]">
                    <span className="material-symbols-outlined text-[24px]">
                      {crop.iconName || "agriculture"}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-extrabold text-lg text-[#1b1c19] dark:text-[#faf9f3]">
                      {crop.name}
                    </h3>
                    <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full bg-[#e3e3dd] dark:bg-[#414941] text-[#414941] dark:text-[#c1c9be] text-xs font-semibold">
                      {crop.season}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onAskAboutCrop(crop.name)}
                    className="p-1.5 rounded-full text-[#164525] dark:text-[#a1d4a8] hover:bg-[#164525]/10 text-xs font-semibold flex items-center gap-1"
                    title="Ask Krishi Setu about this crop"
                  >
                    <span className="material-symbols-outlined text-[18px]">chat</span>
                  </button>
                  <button
                    className="p-1 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                    aria-label="Options"
                  >
                    <span className="material-symbols-outlined text-[20px]">more_vert</span>
                  </button>
                </div>
              </div>

              <div className="mt-2 flex items-center gap-1.5 text-xs text-[#414941] dark:text-[#c1c9be]">
                <span className="material-symbols-outlined text-[18px]">location_on</span>
                <span>{crop.location} District</span>
              </div>
            </div>

            <div className="mt-4 flex gap-4 border-t border-[#e3e3dd] dark:border-[#414941] pt-3">
              <div className="flex-1">
                <div className="text-[11px] text-[#414941] dark:text-[#c1c9be]">{t("planted", websiteLanguage)}</div>
                <div className="text-xs sm:text-sm font-semibold text-[#1b1c19] dark:text-[#faf9f3]">
                  {crop.plantedDate}
                </div>
              </div>
              <div className="flex-1 border-l border-[#e3e3dd] dark:border-[#414941] pl-4">
                <div className="text-[11px] text-[#414941] dark:text-[#c1c9be]">{t("estHarvest", websiteLanguage)}</div>
                <div className="text-xs sm:text-sm font-bold text-[#D9A441]">
                  {crop.estimatedHarvest}
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Register New Crop Card Placeholder */}
        <div
          onClick={onAddCropClick}
          className="bg-[#f5f4ee] dark:bg-[#30312d]/50 rounded-2xl border-2 border-dashed border-[#c1c9be] dark:border-[#414941] p-6 flex items-center justify-center min-h-[200px] cursor-pointer hover:bg-[#e3e3dd]/30 hover:border-[#164525] transition-all group"
        >
          <div className="text-center">
            <div className="w-12 h-12 rounded-full bg-[#e3e3dd] dark:bg-[#414941] flex items-center justify-center text-[#414941] dark:text-[#c1c9be] mx-auto mb-3 group-hover:bg-[#2f5d3a] group-hover:text-white transition-colors">
              <span className="material-symbols-outlined text-[24px]">add</span>
            </div>
            <div className="font-bold text-sm text-[#414941] dark:text-[#c1c9be] group-hover:text-[#164525] dark:group-hover:text-[#a1d4a8] transition-colors">
              {t("registerNewCrop", websiteLanguage)}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};
