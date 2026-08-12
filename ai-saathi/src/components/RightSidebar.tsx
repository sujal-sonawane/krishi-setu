import React from "react";
import { ViewTab, Language } from "../types";

import { t } from "../utils/i18n";

interface RightSidebarProps {
  activeTab: ViewTab;
  onSelectTab: (tab: ViewTab) => void;
  weatherTemp?: number;
  isOpen: boolean;
  onClose: () => void;
  websiteLanguage: Language;
}

export const RightSidebar: React.FC<RightSidebarProps> = ({
  activeTab,
  onSelectTab,
  weatherTemp = 24,
  isOpen,
  onClose,
  websiteLanguage,
}) => {
  const toolsList: { id: ViewTab; label: string; icon: string; badge?: string; hasDot?: boolean }[] = [
    { id: "crops", label: t("myCrops", websiteLanguage), icon: "agriculture" },
    { id: "mandi", label: t("mandiPrices" as any, websiteLanguage) || "Mandi Prices", icon: "storefront", hasDot: true },
    { id: "schemes", label: t("govtSchemes", websiteLanguage), icon: "description" },
    { id: "marketplace", label: t("localMarketplace" as any, websiteLanguage) || "Local Marketplace", icon: "shopping_basket" }
  ];

  return (
    <aside
      className={`hidden md:flex flex-col w-1/5 max-w-[240px] xl:max-w-[280px] h-[calc(100vh-64px)] fixed right-0 top-16 z-30 bg-white dark:bg-[#1b1c19] border-l border-[#c1c9be] dark:border-[#30312d] p-4 transition-transform duration-300 ease-in-out ${
        isOpen ? "translate-x-0" : "translate-x-full"
      }`}
    >
      {/* Header */}
      <div className="mb-4 px-2 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-[#c9eea8] dark:bg-[#2f5d3a] text-[#4e6d35] dark:text-[#a1d4a8] p-2 rounded-xl">
            <span className="material-symbols-outlined text-[20px]">build</span>
          </div>
          <div>
            <h2 className="font-bold text-base text-[#486730] dark:text-[#aed18f] leading-tight">
              {t("farmTools", websiteLanguage)}
            </h2>
            <p className="text-[11px] text-[#414941] dark:text-[#c1c9be]">
              {t("contextualInsights", websiteLanguage)}
            </p>
          </div>
        </div>
        <button onClick={onClose} aria-label="Close Farm Tools" className="p-1 rounded-full text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800">
          <span className="material-symbols-outlined">menu</span>
        </button>
      </div>

      {/* Contextual Weather Card */}
      <button 
        onClick={() => onSelectTab("weather")}
        className="w-full text-left mb-4 bg-[#faf9f3] dark:bg-[#30312d] border border-[#c1c9be]/50 dark:border-[#414941] rounded-2xl p-3 shadow-xs border-t-3 border-t-[#D9A441] hover:bg-[#f5f4ee] dark:hover:bg-[#3a3b37] transition-colors cursor-pointer block"
      >
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#1b1c19] dark:text-[#faf9f3] uppercase tracking-wide flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">cloud</span>
              Weather
            </span>
            <span className="text-[9px] font-bold bg-[#f5bd58] text-[#513700] px-1.5 rounded-sm">Pune</span>
          </div>
          <span className="material-symbols-outlined text-[#6f4d00] dark:text-[#f5bd58] text-[18px]">
            rainy
          </span>
        </div>
        <div className="flex items-baseline gap-1 mt-1">
          <span className="text-2xl font-extrabold text-[#1b1c19] dark:text-[#faf9f3]">
            {weatherTemp}°C
          </span>
        </div>
        <p className="text-[11px] text-[#414941] dark:text-[#c1c9be] mt-0.5 leading-snug font-medium">
          Heavy rain expected
        </p>
        <p className="text-[10px] text-[#486730] dark:text-[#aed18f] font-bold mt-2 flex items-center gap-0.5">
          Tap for details <span className="material-symbols-outlined text-[12px]">arrow_forward</span>
        </p>
      </button>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto custom-scrollbar space-y-1">
        {toolsList.map((tool) => {
          const isActive = activeTab === tool.id;
          return (
            <button
              key={tool.id}
              onClick={() => onSelectTab(tool.id)}
              className={`w-full text-left p-2.5 rounded-xl transition-all flex items-center gap-3 text-xs font-semibold ${
                isActive
                  ? "border-l-4 border-[#486730] text-[#486730] dark:text-[#aed18f] bg-[#c9eea8]/30 dark:bg-[#2f5d3a]/30"
                  : "text-[#414941] dark:text-[#c1c9be] hover:bg-[#c9eea8]/10 hover:text-[#486730] border-l-4 border-transparent"
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">{tool.icon}</span>
              <span className="flex-1">{tool.label}</span>
              {tool.badge && (
                <span className="bg-[#f5bd58] text-[#271900] px-1.5 py-0.5 rounded text-[10px] font-bold">
                  {tool.badge}
                </span>
              )}
              {tool.hasDot && (
                <span className="w-2 h-2 rounded-full bg-[#ba1a1a]" title="New updates" />
              )}
            </button>
          );
        })}
      </nav>

    </aside>
  );
};
