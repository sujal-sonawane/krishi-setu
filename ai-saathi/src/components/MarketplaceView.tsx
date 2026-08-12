import React, { useState, useEffect } from "react";
import { Language, MarketplaceProduct } from "../types";
import { t } from "../utils/i18n";
import { marketplaceService } from "../services/marketplaceService";

interface Props {
  websiteLanguage: Language;
}

export const MarketplaceView: React.FC<Props> = ({ websiteLanguage }) => {
  const [products, setProducts] = useState<MarketplaceProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSelling, setIsSelling] = useState(false);
  const [filter, setFilter] = useState<string>("");

  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      try {
        const data = await marketplaceService.getMarketplaceProducts(filter || undefined);
        setProducts(data);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, [filter]);

  if (isSelling) {
    return (
      <div className="flex-1 overflow-y-auto bg-[#faf9f3] dark:bg-[#1b1c19] p-4 lg:p-8 custom-scrollbar">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="flex items-center gap-3 mb-6">
            <button
              onClick={() => setIsSelling(false)}
              className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 transition-colors"
              aria-label="Go back"
            >
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <h1 className="text-2xl font-black text-[#1b1c19] dark:text-[#faf9f3]">
              {t("sellProduct", websiteLanguage)}
            </h1>
          </div>

          <div className="bg-white dark:bg-[#30312d] rounded-3xl p-6 shadow-sm border border-[#c1c9be]/50 dark:border-[#414941]">
            <div className="space-y-4">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-bold text-[#1b1c19] dark:text-[#faf9f3]">Product Name</label>
                <input type="text" placeholder="e.g. Soybean Seeds" className="bg-[#f5f4ee] dark:bg-[#1b1c19] border border-gray-300 dark:border-[#414941] rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#486730] dark:text-[#faf9f3]" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-bold text-[#1b1c19] dark:text-[#faf9f3]">Quantity</label>
                <input type="text" placeholder="e.g. 50 kg" className="bg-[#f5f4ee] dark:bg-[#1b1c19] border border-gray-300 dark:border-[#414941] rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#486730] dark:text-[#faf9f3]" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-bold text-[#1b1c19] dark:text-[#faf9f3]">Expected Price</label>
                <input type="text" placeholder="e.g. ₹3,200 / Quintal" className="bg-[#f5f4ee] dark:bg-[#1b1c19] border border-gray-300 dark:border-[#414941] rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#486730] dark:text-[#faf9f3]" />
              </div>
              <div className="mt-8">
                <button
                  onClick={() => setIsSelling(false)}
                  className="w-full bg-[#164525] hover:bg-[#0e2e18] text-white font-bold py-4 rounded-xl transition-all shadow-md"
                >
                  List Product (Demo)
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-[#faf9f3] dark:bg-[#1b1c19] p-4 lg:p-8 custom-scrollbar">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="mb-6 flex justify-between items-end">
          <div>
            <h1 className="text-2xl font-black text-[#1b1c19] dark:text-[#faf9f3] tracking-tight">
              {t("localMarketplace", websiteLanguage)}
            </h1>
            <p className="text-sm text-[#414941] dark:text-[#c1c9be] mt-1">
              {t("buy", websiteLanguage)} & {t("sell", websiteLanguage)} {t("nearby", websiteLanguage)}
            </p>
          </div>
          <button
            onClick={() => setIsSelling(true)}
            className="bg-[#c9eea8] text-[#164525] font-bold py-2 px-4 rounded-xl hover:bg-[#b8e88e] transition-colors flex items-center gap-2 text-sm shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            {t("sellProduct", websiteLanguage)}
          </button>
        </header>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
          {["", "Seeds", "Vegetables", "Grains", "Fertilizers", "Handicrafts"].map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-bold whitespace-nowrap transition-colors ${
                filter === cat
                  ? "bg-[#164525] text-white"
                  : "bg-white dark:bg-[#30312d] border border-[#c1c9be]/50 dark:border-[#414941] text-[#414941] dark:text-[#c1c9be] hover:bg-gray-50 dark:hover:bg-gray-800"
              }`}
            >
              {cat === "" ? "All" : cat}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="flex justify-center p-8">
            <span className="material-symbols-outlined animate-spin text-[#486730] text-3xl">sync</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map(product => (
              <div key={product.id} className="bg-white dark:bg-[#30312d] border border-[#c1c9be]/50 dark:border-[#414941] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <div className="h-32 bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                  <span className="material-symbols-outlined text-4xl text-gray-400">image</span>
                </div>
                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-[#1b1c19] dark:text-[#faf9f3] text-lg leading-tight">{product.name}</h3>
                    <span className="bg-[#f5f4ee] dark:bg-[#1b1c19] text-[#486730] dark:text-[#aed18f] text-[10px] font-bold px-2 py-0.5 rounded-sm whitespace-nowrap">
                      {product.category}
                    </span>
                  </div>
                  <p className="text-sm font-black text-[#486730] dark:text-[#aed18f] mb-3">
                    {product.price} <span className="text-xs font-normal text-gray-500">/ {product.unit}</span>
                  </p>
                  
                  <div className="space-y-1 mb-4">
                    <div className="flex items-center gap-1.5 text-xs text-[#414941] dark:text-[#c1c9be]">
                      <span className="material-symbols-outlined text-[14px]">inventory_2</span>
                      <span>{product.quantity} Available</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-[#414941] dark:text-[#c1c9be]">
                      <span className="material-symbols-outlined text-[14px]">person</span>
                      <span>{product.sellerName}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-[#414941] dark:text-[#c1c9be]">
                      <span className="material-symbols-outlined text-[14px]">location_on</span>
                      <span>{product.location}</span>
                    </div>
                  </div>

                  <button className="w-full bg-transparent border border-[#486730] text-[#486730] dark:border-[#aed18f] dark:text-[#aed18f] font-bold py-2 rounded-xl text-sm hover:bg-[#c9eea8]/10 transition-colors">
                    {t("viewDetails" as any, websiteLanguage) || "View Details"}
                  </button>
                </div>
              </div>
            ))}
            
            {products.length === 0 && (
              <div className="col-span-full p-8 text-center bg-white dark:bg-[#30312d] border border-[#c1c9be]/50 dark:border-[#414941] rounded-2xl">
                <span className="material-symbols-outlined text-4xl text-gray-400 mb-2">storefront</span>
                <p className="text-[#414941] dark:text-[#c1c9be]">No products found in this category.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
