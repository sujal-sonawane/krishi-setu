import React from "react";
import { Language, ViewTab } from "../types";
import { t } from "../utils/i18n";

interface FarmToolsBottomSheetProps {
  activeTab: ViewTab;
  onSelectTab: (tab: ViewTab) => void;
  websiteLanguage: Language;
}

export const FarmToolsBottomSheet: React.FC<FarmToolsBottomSheetProps> = ({
  activeTab,
  onSelectTab,
  websiteLanguage,
}) => {
  const tabs: { id: ViewTab; label: string; icon: string }[] = [
    { id: "chat", label: t("assistant", websiteLanguage), icon: "chat" },
    { id: "crops", label: t("myCrops", websiteLanguage), icon: "agriculture" },
    { id: "weather", label: t("weather", websiteLanguage), icon: "cloud" },
    { id: "mandi", label: t("mandiPrices" as any, websiteLanguage) || "Mandi", icon: "storefront" },
    { id: "marketplace", label: t("localMarketplace" as any, websiteLanguage) || "Market", icon: "shopping_basket" },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-[#1b1c19] border-t border-[#c1c9be] dark:border-[#30312d] z-40 px-2 py-1.5 shadow-lg flex justify-around items-center">
      {tabs.map((t) => {
        const isActive = activeTab === t.id;
        return (
          <button
            key={t.id}
            onClick={() => onSelectTab(t.id)}
            className={`flex flex-col items-center py-1 px-2 rounded-xl transition-all ${
              isActive
                ? "text-[#164525] dark:text-[#a1d4a8] font-bold"
                : "text-[#414941] dark:text-[#c1c9be] hover:text-[#164525]"
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">{t.icon}</span>
            <span className="text-[10px] tracking-tight">{t.label}</span>
          </button>
        );
      })}
    </div>
  );
};
