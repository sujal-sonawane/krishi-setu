import React, { useState, useEffect } from "react";
import { Language, SchemeItem } from "../types";
import { t } from "../utils/i18n";

interface SchemeDetailModalProps {
  scheme: SchemeItem | null;
  onClose: () => void;
  onAskInChat: (schemeTitle: string) => void;
  websiteLanguage: Language;
}

export const SchemeDetailModal: React.FC<SchemeDetailModalProps> = ({
  scheme,
  onClose,
  onAskInChat,
  websiteLanguage,
}) => {
  const [viewMode, setViewMode] = useState<"details" | "draft">("details");
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!scheme) return;
    try {
      const saved = localStorage.getItem(`checked_docs_${scheme.id}`);
      if (saved) {
        setCheckedDocs(JSON.parse(saved));
      } else {
        setCheckedDocs({});
      }
    } catch (e) {}
  }, [scheme]);

  if (!scheme) return null;

  const docs = scheme.requiredDocuments || [
    "7/12 Land Record Extract Document",
    "Aadhaar Card linked with Mobile Number",
    "Active Bank Passbook Copy with IFSC Code",
    "Crop Sowing Certificate / Pahani Record",
  ];

  const toggleDoc = (docName: string) => {
    const next = { ...checkedDocs, [docName]: !checkedDocs[docName] };
    setCheckedDocs(next);
    try {
      localStorage.setItem(`checked_docs_${scheme.id}`, JSON.stringify(next));
    } catch (e) {}
  };

  const readyCount = docs.filter((d) => checkedDocs[d]).length;
  const progressPct = Math.round((readyCount / docs.length) * 100);

  const handlePrintDraft = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-[#30312d] text-[#1b1c19] dark:text-[#faf9f3] w-full max-w-xl rounded-3xl p-6 sm:p-8 shadow-2xl border border-[#c1c9be] dark:border-[#414941] relative max-h-[90vh] overflow-y-auto custom-scrollbar animate-fade-in">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-white"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>

        {/* Tab Header */}
        <div className="flex gap-2 mb-6 border-b border-[#e3e3dd] dark:border-[#414941] pb-3">
          <button
            onClick={() => setViewMode("details")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              viewMode === "details"
                ? "bg-[#164525] text-white shadow-xs"
                : "text-[#414941] dark:text-[#c1c9be] hover:bg-gray-100 dark:hover:bg-gray-800"
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">info</span>
            Scheme Details
          </button>
          <button
            onClick={() => setViewMode("draft")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              viewMode === "draft"
                ? "bg-[#164525] text-white shadow-xs"
                : "text-[#414941] dark:text-[#c1c9be] hover:bg-gray-100 dark:hover:bg-gray-800"
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">description</span>
            Application Summary Draft ({readyCount}/{docs.length} Ready)
          </button>
        </div>

        {viewMode === "details" ? (
          <>
            <div className="flex items-center gap-3 mb-4">
              <div
                className={`w-12 h-12 ${scheme.iconBg} rounded-2xl flex items-center justify-center ${scheme.iconColor}`}
              >
                <span className="material-symbols-outlined text-[28px]">{scheme.icon}</span>
              </div>
              <div>
                <span className="bg-[#c9eea8]/50 text-[#486730] text-[10px] px-2.5 py-0.5 rounded-full font-extrabold uppercase tracking-wider">
                  {scheme.category}
                </span>
                <h2 className="font-extrabold text-xl sm:text-2xl mt-0.5">{scheme.title}</h2>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <h4 className="font-bold text-sm text-[#164525] dark:text-[#a1d4a8] mb-1">
                  {t("overviewObj", websiteLanguage)}
                </h4>
                <p className="text-xs sm:text-sm text-[#414941] dark:text-[#c1c9be] leading-relaxed">
                  {scheme.fullDetails || scheme.description}
                </p>
              </div>

              {scheme.benefits && (
                <div className="p-4 bg-[#c9eea8]/20 dark:bg-[#2f5d3a]/30 border-l-4 border-[#486730] rounded-2xl">
                  <h4 className="font-bold text-xs text-[#164525] dark:text-[#a1d4a8] mb-1">
                    {t("primaryBenefit", websiteLanguage)}
                  </h4>
                  <p className="text-xs font-semibold text-[#1b1c19] dark:text-[#faf9f3]">
                    {scheme.benefits}
                  </p>
                </div>
              )}

              {/* Document Readiness Locker */}
              <div className="bg-[#f5f4ee] dark:bg-[#1b1c19] border border-[#c1c9be]/50 dark:border-[#414941] rounded-2xl p-4">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-bold text-xs text-[#164525] dark:text-[#a1d4a8] flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[18px]">folder_managed</span>
                    Document Readiness Locker
                  </h4>
                  <span className="text-[11px] font-bold text-[#486730] dark:text-[#a1d4a8]">
                    {progressPct}% Ready
                  </span>
                </div>

                <div className="w-full bg-gray-200 dark:bg-gray-700 h-2 rounded-full mb-4 overflow-hidden">
                  <div
                    className="bg-[#164525] dark:bg-[#a1d4a8] h-full transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                <div className="space-y-2">
                  {docs.map((doc, idx) => {
                    const isChecked = !!checkedDocs[doc];
                    return (
                      <label
                        key={idx}
                        className="flex items-center gap-2.5 p-2 rounded-xl bg-white dark:bg-[#30312d] border border-[#c1c9be]/30 cursor-pointer hover:border-[#164525] transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleDoc(doc)}
                          className="w-4 h-4 accent-[#164525] rounded cursor-pointer"
                        />
                        <span
                          className={`text-xs font-medium ${
                            isChecked
                              ? "line-through text-gray-400 dark:text-gray-500"
                              : "text-[#1b1c19] dark:text-[#faf9f3]"
                          }`}
                        >
                          {doc}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {scheme.eligibility && (
                <div>
                  <h4 className="font-bold text-sm text-[#164525] dark:text-[#a1d4a8] mb-2">
                    {t("eligibilityChecklist", websiteLanguage)}
                  </h4>
                  <ul className="space-y-2 text-xs text-[#414941] dark:text-[#c1c9be]">
                    {scheme.eligibility.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="material-symbols-outlined text-green-600 dark:text-green-400 text-[16px] shrink-0 mt-0.5">
                          check_circle
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-4 border-t border-[#e3e3dd] dark:border-[#414941] flex flex-col sm:flex-row gap-3 justify-end">
                <button
                  onClick={() => setViewMode("draft")}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#c9eea8] text-[#164525] hover:bg-[#b8e88e] transition-colors flex items-center justify-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[16px]">print</span>
                  Draft Application Summary
                </button>
                <button
                  onClick={() => {
                    onAskInChat(scheme.title);
                    onClose();
                  }}
                  className="bg-[#164525] text-white px-5 py-2.5 rounded-xl font-bold text-xs hover:bg-[#164525]/90 flex items-center justify-center gap-2 shadow-sm"
                >
                  <span className="material-symbols-outlined text-[18px]">chat</span>
                  <span>{t("askApply", websiteLanguage)}</span>
                </button>
              </div>
            </div>
          </>
        ) : (
          /* Application Summary Draft View */
          <div className="space-y-6">
            <div className="border-2 border-dashed border-[#164525] dark:border-[#a1d4a8] rounded-2xl p-6 bg-[#faf9f3] dark:bg-[#1b1c19] space-y-4">
              <div className="flex justify-between items-start border-b border-[#c1c9be]/50 pb-4">
                <div>
                  <span className="text-[10px] font-black tracking-widest text-[#164525] dark:text-[#a1d4a8] uppercase">
                    Krishi Setu Scheme Application Summary Draft
                  </span>
                  <h3 className="text-xl font-black mt-1 text-[#1b1c19] dark:text-[#faf9f3]">
                    {scheme.title}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">Category: {scheme.category}</p>
                </div>
                <div className="text-right">
                  <span className="inline-block px-3 py-1 bg-[#164525] text-white text-[10px] font-bold rounded-full">
                    {progressPct === 100 ? "Ready to Submit" : "Draft In Progress"}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
                  Expected Benefit
                </h4>
                <p className="text-sm font-bold text-[#164525] dark:text-[#a1d4a8]">
                  {scheme.benefits || "Direct Support & Financial Subsidies"}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                  Document Readiness Status ({readyCount}/{docs.length})
                </h4>
                <div className="grid grid-cols-1 gap-2">
                  {docs.map((doc, idx) => {
                    const ready = !!checkedDocs[doc];
                    return (
                      <div
                        key={idx}
                        className={`flex items-center justify-between p-2.5 rounded-xl border text-xs font-semibold ${
                          ready
                            ? "bg-green-50 dark:bg-green-900/20 border-green-300 dark:border-green-800 text-green-800 dark:text-green-300"
                            : "bg-amber-50 dark:bg-amber-900/20 border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-[16px]">
                            {ready ? "check_box" : "check_box_outline_blank"}
                          </span>
                          {doc}
                        </span>
                        <span>{ready ? "READY" : "MISSING"}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 text-[11px] text-gray-500 border-t border-gray-200 dark:border-gray-800 flex justify-between">
                <span>Generated via Krishi Setu Platform</span>
                <span>Date: {new Date().toLocaleDateString()}</span>
              </div>
            </div>

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setViewMode("details")}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                Back to Details
              </button>
              <button
                onClick={handlePrintDraft}
                className="bg-[#164525] text-white px-6 py-2.5 rounded-xl font-bold text-xs hover:bg-[#164525]/90 flex items-center gap-2 shadow-sm"
              >
                <span className="material-symbols-outlined text-[18px]">print</span>
                Print / Save Draft
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

