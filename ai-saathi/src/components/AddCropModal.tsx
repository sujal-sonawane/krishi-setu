import React, { useState } from "react";
import { CropItem, Language } from "../types";
import { t } from "../utils/i18n";

interface AddCropModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddCrop: (crop: CropItem) => void;
  websiteLanguage: Language;
}

export const AddCropModal: React.FC<AddCropModalProps> = ({
  isOpen,
  onClose,
  onAddCrop,
  websiteLanguage,
}) => {
  const [name, setName] = useState("");
  const [season, setSeason] = useState<"Kharif" | "Rabi" | "Zaid">("Kharif");
  const [location, setLocation] = useState("Pune");
  const [plantedDate, setPlantedDate] = useState("");
  const [estimatedHarvest, setEstimatedHarvest] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newCrop: CropItem = {
      id: `crop-${Date.now()}`,
      name: name.trim(),
      season,
      location,
      plantedDate: plantedDate || "Today",
      estimatedHarvest: estimatedHarvest || "Next 3 Months",
      status: "Healthy",
      iconName: "agriculture",
      colorClass: "#486730",
    };

    onAddCrop(newCrop);
    setName("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-[#30312d] text-[#1b1c19] dark:text-[#faf9f3] w-full max-w-md rounded-3xl p-6 shadow-2xl border border-[#c1c9be] dark:border-[#414941] relative animate-fade-in">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-white"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-[#c9eea8]/50 text-[#486730] flex items-center justify-center">
            <span className="material-symbols-outlined">add_circle</span>
          </div>
          <div>
            <h3 className="font-extrabold text-lg">{t("registerNewCrop", websiteLanguage)}</h3>
            <p className="text-xs text-gray-500">{t("trackCultivation", websiteLanguage)}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1">{t("cropNameLabel", websiteLanguage)}</label>
            <input
              type="text"
              required
              placeholder={t("cropNamePlaceholder", websiteLanguage)}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#faf9f3] dark:bg-[#1b1c19] border border-[#c1c9be] dark:border-[#414941] rounded-xl p-3 text-sm focus:outline-none focus:border-[#164525]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">{t("seasonLabel", websiteLanguage)}</label>
            <select
              value={season}
              onChange={(e) => setSeason(e.target.value as any)}
              className="w-full bg-[#faf9f3] dark:bg-[#1b1c19] border border-[#c1c9be] dark:border-[#414941] rounded-xl p-3 text-sm focus:outline-none"
            >
              <option value="Kharif">{t("kharif", websiteLanguage)}</option>
              <option value="Rabi">{t("rabi", websiteLanguage)}</option>
              <option value="Zaid">{t("zaid", websiteLanguage)}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">{t("districtLabel", websiteLanguage)}</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full bg-[#faf9f3] dark:bg-[#1b1c19] border border-[#c1c9be] dark:border-[#414941] rounded-xl p-3 text-sm focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">{t("plantedDateLabel", websiteLanguage)}</label>
              <input
                type="text"
                placeholder="15 Jun 2023"
                value={plantedDate}
                onChange={(e) => setPlantedDate(e.target.value)}
                className="w-full bg-[#faf9f3] dark:bg-[#1b1c19] border border-[#c1c9be] dark:border-[#414941] rounded-xl p-2.5 text-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">{t("estHarvestLabel", websiteLanguage)}</label>
              <input
                type="text"
                placeholder="Oct 2023"
                value={estimatedHarvest}
                onChange={(e) => setEstimatedHarvest(e.target.value)}
                className="w-full bg-[#faf9f3] dark:bg-[#1b1c19] border border-[#c1c9be] dark:border-[#414941] rounded-xl p-2.5 text-xs focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl font-bold text-xs text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              {t("cancel", websiteLanguage)}
            </button>
            <button
              type="submit"
              className="bg-[#164525] text-white px-5 py-2.5 rounded-xl font-bold text-xs hover:bg-[#164525]/90 shadow-sm"
            >
              {t("saveCrop", websiteLanguage)}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
