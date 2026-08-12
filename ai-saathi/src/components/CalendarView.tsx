import React from "react";
import { Language } from "../types";
import { t } from "../utils/i18n";

interface CalendarViewProps {
  websiteLanguage: Language;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ websiteLanguage }) => {
  const events = [
    {
      date: "10 Aug 2023",
      title: "Soybean - Secondary Weeding & Drainage Check",
      type: "Field Care",
      status: "Upcoming",
    },
    {
      date: "18 Aug 2023",
      title: "Cotton - First Top-Dressing Fertilization (Urea + Potash)",
      type: "Nutrition",
      status: "Upcoming",
    },
    {
      date: "05 Sep 2023",
      title: "Soybean - Pod Formation Pest Advisory Inspection",
      type: "Pest Check",
      status: "Scheduled",
    },
    {
      date: "15 Oct 2023",
      title: "Soybean - Expected Harvest Season Start",
      type: "Harvest",
      status: "Planned",
    },
    {
      date: "10 Nov 2023",
      title: "Wheat - Sowing & Soil Preparation Phase",
      type: "Sowing",
      status: "Planned",
    },
  ];

  return (
    <main className="flex-1 min-h-[calc(100vh-64px)] overflow-y-auto bg-[#faf9f3] dark:bg-[#1b1c19] text-[#1b1c19] dark:text-[#faf9f3] p-4 sm:p-8 md:ml-[20%] md:mr-[20%] transition-colors pb-24">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#164525] dark:text-[#a1d4a8] mb-1">
          {t("calendarTitle", websiteLanguage)}
        </h1>
        <p className="text-sm text-[#414941] dark:text-[#c1c9be]">
          {t("calendarSubtitle", websiteLanguage)}
        </p>
      </div>

      {/* Events Timeline */}
      <div className="bg-white dark:bg-[#30312d] border border-[#c1c9be]/50 dark:border-[#414941] rounded-3xl p-6 shadow-xs space-y-4">
        {events.map((ev, idx) => (
          <div
            key={idx}
            className="flex items-start gap-4 p-3.5 rounded-2xl hover:bg-[#faf9f3] dark:hover:bg-[#1b1c19] transition-colors border-b border-[#e3e3dd] dark:border-[#414941] last:border-none"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#c9eea8]/50 text-[#486730] dark:bg-[#2f5d3a]/40 dark:text-[#a1d4a8] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]">calendar_month</span>
            </div>

            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#164525] dark:text-[#a1d4a8]">
                  {ev.date}
                </span>
                <span className="text-[10px] uppercase font-extrabold bg-[#f5f4ee] dark:bg-[#1b1c19] text-gray-600 dark:text-gray-300 px-2.5 py-0.5 rounded-full">
                  {ev.type}
                </span>
              </div>
              <h4 className="font-bold text-sm text-[#1b1c19] dark:text-[#faf9f3] mt-1">
                {ev.title}
              </h4>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
};
