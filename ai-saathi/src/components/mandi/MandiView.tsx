import React, { useState, useEffect } from "react";
import { Language, MandiPrice } from "../../types";
import { t } from "../../utils/i18n";
import { mandiService } from "../../services/mandiService";

interface Props {
  websiteLanguage: Language;
}

export const MandiView: React.FC<Props> = ({ websiteLanguage }) => {
  const [prices, setPrices] = useState<MandiPrice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [quantity, setQuantity] = useState("");
  const [transportCost, setTransportCost] = useState("");

  useEffect(() => {
    const fetchPrices = async () => {
      setIsLoading(true);
      try {
        const data = await mandiService.getMandiPrices(searchQuery || undefined);
        setPrices(data);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };

    const timer = setTimeout(fetchPrices, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const getTrendIcon = (trend?: "up" | "down" | "stable") => {
    switch (trend) {
      case "up":
        return <span className="material-symbols-outlined text-red-600">trending_up</span>;
      case "down":
        return <span className="material-symbols-outlined text-[#486730] dark:text-[#aed18f]">trending_down</span>;
      default:
        return <span className="material-symbols-outlined text-gray-500">trending_flat</span>;
    }
  };

  const getTrendColor = (trend?: "up" | "down" | "stable") => {
    switch (trend) {
      case "up":
        return "text-red-600 bg-red-50 dark:bg-red-900/20";
      case "down":
        return "text-[#486730] dark:text-[#aed18f] bg-[#c9eea8]/20 dark:bg-[#486730]/20";
      default:
        return "text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800";
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#faf9f3] dark:bg-[#1b1c19] p-4 lg:p-8 custom-scrollbar">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="mb-6">
          <h1 className="text-2xl font-black text-[#1b1c19] dark:text-[#faf9f3] tracking-tight">
            {t("mandiTitle", websiteLanguage)}
          </h1>
          <p className="text-sm text-[#414941] dark:text-[#c1c9be] mt-1">
            {t("mandiSubtitle", websiteLanguage)}
          </p>
        </header>

        {/* Search */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <span className="material-symbols-outlined text-gray-400">search</span>
          </div>
          <input
            type="text"
            placeholder={t("searchCropMandi", websiteLanguage)}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white dark:bg-[#30312d] border border-[#c1c9be]/50 dark:border-[#414941] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#486730] text-[#1b1c19] dark:text-[#faf9f3] text-lg transition-shadow"
          />
        </div>

        {/* Alert Card */}
        <div className="bg-[#c9eea8]/20 dark:bg-[#486730]/20 border border-[#c9eea8] dark:border-[#486730] rounded-2xl p-5 flex items-start gap-4">
          <div className="bg-[#486730] dark:bg-[#aed18f] text-white dark:text-[#1b1c19] rounded-full p-2 shrink-0">
            <span className="material-symbols-outlined">notifications_active</span>
          </div>
          <div>
            <h3 className="font-bold text-[#1b1c19] dark:text-[#faf9f3] mb-1">
              {t("mandiAlertTitle", websiteLanguage)}
            </h3>
            <p className="text-sm text-[#414941] dark:text-[#c1c9be]">
              {t("mandiAlertDesc", websiteLanguage)}
            </p>
          </div>
        </div>

        {/* Profitability Calculator */}
        <div className="bg-white dark:bg-[#30312d] rounded-2xl p-5 shadow-sm border border-[#c1c9be]/50 dark:border-[#414941]">
          <h3 className="font-bold text-[#1b1c19] dark:text-[#faf9f3] mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-[#486730] dark:text-[#aed18f]">calculate</span>
            Calculate Profit
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#414941] dark:text-[#c1c9be] mb-1">Quantity (Quintals)</label>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="e.g. 10"
                className="w-full bg-[#f5f4ee] dark:bg-[#1b1c19] border border-[#c1c9be] dark:border-[#414941] rounded-xl px-3 py-2 text-sm text-[#1b1c19] dark:text-[#faf9f3]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#414941] dark:text-[#c1c9be] mb-1">Transport Cost (₹)</label>
              <input
                type="number"
                value={transportCost}
                onChange={(e) => setTransportCost(e.target.value)}
                placeholder="e.g. 500"
                className="w-full bg-[#f5f4ee] dark:bg-[#1b1c19] border border-[#c1c9be] dark:border-[#414941] rounded-xl px-3 py-2 text-sm text-[#1b1c19] dark:text-[#faf9f3]"
              />
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center p-12">
            <span className="material-symbols-outlined animate-spin text-[#486730] text-4xl">sync</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {prices.map(price => (
              <div key={price.id} className="bg-white dark:bg-[#30312d] border border-[#c1c9be]/50 dark:border-[#414941] rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-black text-[#1b1c19] dark:text-[#faf9f3]">{price.cropName}</h3>
                    <div className="flex items-center gap-1.5 text-sm text-[#414941] dark:text-[#c1c9be] mt-1">
                      <span className="material-symbols-outlined text-[16px]">storefront</span>
                      {price.marketName}, {price.district}
                    </div>
                  </div>
                  <div className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold ${getTrendColor(price.trend)}`}>
                    {getTrendIcon(price.trend)}
                    {price.trend === "up" ? "Up" : price.trend === "down" ? "Down" : t("stable", websiteLanguage)}
                  </div>
                </div>

                <div className="bg-[#f5f4ee] dark:bg-[#1b1c19] rounded-xl p-4 flex justify-between items-end mb-4">
                  <div>
                    <span className="block text-xs font-bold text-[#414941] dark:text-[#c1c9be] mb-1">Avg Price / Qtl</span>
                    <span className="text-2xl font-black text-[#164525] dark:text-[#c9eea8]">{price.avgPrice}</span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[10px] text-gray-500 mb-0.5">Min - Max</span>
                    <span className="text-xs font-bold text-[#1b1c19] dark:text-[#faf9f3]">{price.minPrice} - {price.maxPrice}</span>
                  </div>
                </div>

                {quantity && (
                  <div className="mb-4 bg-[#f0fdf4] dark:bg-[#164525]/20 border border-[#bbf7d0] dark:border-[#164525] rounded-xl p-3">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-[#1b1c19] dark:text-[#faf9f3]">Expected Revenue:</span>
                      <span className="font-bold text-[#164525] dark:text-[#c9eea8]">₹{ (parseFloat(price.avgPrice.replace(/[^0-9.]/g, '')) * parseFloat(quantity)).toLocaleString() }</span>
                    </div>
                    {transportCost && (
                      <div className="flex justify-between text-sm border-t border-[#bbf7d0] dark:border-[#164525] pt-1 mt-1">
                        <span className="text-[#1b1c19] dark:text-[#faf9f3]">Net (after transport):</span>
                        <span className="font-bold text-[#164525] dark:text-[#c9eea8]">₹{ ((parseFloat(price.avgPrice.replace(/[^0-9.]/g, '')) * parseFloat(quantity)) - parseFloat(transportCost)).toLocaleString() }</span>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500 dark:text-gray-400">
                    <span className="material-symbols-outlined text-[12px] align-middle mr-1">schedule</span>
                    Updated: {price.lastUpdated}
                  </span>
                  <button className="text-[#486730] dark:text-[#aed18f] font-bold hover:underline">
                    {t("askBestTimeSell" as any, websiteLanguage) || "Ask Best Time To Sell"}
                  </button>
                </div>
              </div>
            ))}
            
            {prices.length === 0 && (
              <div className="col-span-full p-8 text-center bg-white dark:bg-[#30312d] border border-[#c1c9be]/50 dark:border-[#414941] rounded-2xl">
                <span className="material-symbols-outlined text-4xl text-gray-400 mb-2">search_off</span>
                <p className="text-[#414941] dark:text-[#c1c9be]">No Mandi prices found for your search.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
