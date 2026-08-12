import React, { useState } from "react";
import { Language, WeatherInfo } from "../types";
import { t } from "../utils/i18n";

interface WeatherViewProps {
  weather: WeatherInfo;
  websiteLanguage: Language;
}

export const WeatherView: React.FC<WeatherViewProps> = ({ weather, websiteLanguage }) => {
  const [selectedDistrict, setSelectedDistrict] = useState(weather.district);

  const districts = ["Pune", "Nashik", "Nagpur", "Kolhapur", "Latur", "Aurangabad"];

  const forecast = [
    { day: "Today", temp: "24°C", icon: "rainy", condition: t("heavyRain", websiteLanguage) || "Heavy Rain", pop: "90%" },
    { day: "Tomorrow", temp: "26°C", icon: "partly_cloudy_day", condition: t("moderateRain", websiteLanguage) || "Moderate Rain", pop: "60%" },
    { day: "Thu", temp: "28°C", icon: "wb_sunny", condition: t("sunnySpells", websiteLanguage) || "Sunny Spells", pop: "20%" },
    { day: "Fri", temp: "29°C", icon: "wb_sunny", condition: t("clearSky", websiteLanguage) || "Clear Sky", pop: "10%" },
    { day: "Sat", temp: "27°C", icon: "cloud", condition: t("overcast", websiteLanguage) || "Overcast", pop: "40%" },
  ];

  return (
    <main className="flex-1 min-h-[calc(100vh-64px)] overflow-y-auto bg-[#faf9f3] dark:bg-[#1b1c19] text-[#1b1c19] dark:text-[#faf9f3] p-4 sm:p-8 md:ml-[20%] md:mr-[20%] transition-colors pb-24">
      {/* Header & District Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#164525] dark:text-[#a1d4a8]">
              {t("weatherTitle", websiteLanguage)}
            </h1>
            <span className="bg-[#164525]/10 text-[#164525] dark:bg-[#a1d4a8]/20 dark:text-[#a1d4a8] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#164525]/20 dark:border-[#a1d4a8]/30 uppercase tracking-wider">
              {t("demoData", websiteLanguage)}
            </span>
          </div>
          <p className="text-sm text-[#414941] dark:text-[#c1c9be]">
            {t("weatherSubtitle", websiteLanguage)}
          </p>
        </div>

        <select
          value={selectedDistrict}
          onChange={(e) => setSelectedDistrict(e.target.value)}
          className="bg-white dark:bg-[#30312d] border border-[#c1c9be] dark:border-[#414941] rounded-xl py-2 px-4 text-xs font-bold text-[#1b1c19] dark:text-[#faf9f3] focus:outline-none focus:border-[#164525]"
        >
          {districts.map((d) => (
            <option key={d} value={d}>
              📍 {d} {t("district", websiteLanguage)}
            </option>
          ))}
        </select>
      </div>

      {/* Main Weather Card */}
      <div className="bg-gradient-to-br from-[#164525] to-[#2f5d3a] text-white rounded-3xl p-6 sm:p-8 shadow-md mb-8 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="material-symbols-outlined text-[20px]">location_on</span>
              <span className="text-sm font-semibold">{selectedDistrict}, Maharashtra</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl sm:text-6xl font-extrabold tracking-tight">
                {weather.temperature}°
              </span>
              <span className="text-xl text-gray-200">C</span>
            </div>
            <p className="text-base font-medium mt-1 text-[#a1d4a8]">
              {t("heavyRain", websiteLanguage) || weather.condition}
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 sm:p-6 grid grid-cols-2 gap-4 text-xs w-full sm:w-auto">
            <div>
              <span className="text-gray-300 block">{t("humidity", websiteLanguage)}</span>
              <span className="text-base font-bold">{weather.humidity}%</span>
            </div>
            <div>
              <span className="text-gray-300 block">{t("windSpeed", websiteLanguage)}</span>
              <span className="text-base font-bold">{weather.windSpeed} km/h</span>
            </div>
            <div>
              <span className="text-gray-300 block">{t("rainProb", websiteLanguage)}</span>
              <span className="text-base font-bold">{weather.rainProbability}%</span>
            </div>
            <div>
              <span className="text-gray-300 block">{t("uvIndex", websiteLanguage)}</span>
              <span className="text-base font-bold">{t("moderateUV", websiteLanguage)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Agri Weather Advisory Callout */}
      <div className="mb-8 p-4 bg-[#ffdeaa]/30 dark:bg-[#6f4d00]/30 border-l-4 border-[#f5bd58] rounded-2xl flex items-start gap-3">
        <span className="material-symbols-outlined text-[#513700] dark:text-[#f5bd58] text-[24px]">
          warning
        </span>
        <div>
          <h4 className="font-bold text-xs sm:text-sm text-[#513700] dark:text-[#f5bd58]">
            {t("weatherAdvisory", websiteLanguage)} ({selectedDistrict})
          </h4>
          <p className="text-xs text-[#414941] dark:text-[#c1c9be] mt-1 leading-relaxed">
            {weather.advisory}
          </p>
        </div>
      </div>

      {/* 5-Day Forecast */}
      <h3 className="font-bold text-base text-[#1b1c19] dark:text-[#faf9f3] mb-4">
        {t("fiveDayForecast", websiteLanguage)}
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
        {forecast.map((f, idx) => (
          <div
            key={idx}
            className="bg-white dark:bg-[#30312d] border border-[#c1c9be]/40 dark:border-[#414941] rounded-2xl p-4 text-center shadow-xs flex flex-col items-center justify-between"
          >
            <span className="text-xs font-bold text-[#414941] dark:text-[#c1c9be]">
              {f.day}
            </span>
            <span className="material-symbols-outlined text-[#2f5d3a] dark:text-[#a1d4a8] text-[32px] my-2">
              {f.icon}
            </span>
            <span className="text-base font-extrabold text-[#1b1c19] dark:text-[#faf9f3]">
              {f.temp}
            </span>
            <span className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold mt-1">
              💧 {f.pop}
            </span>
          </div>
        ))}
      </div>
    </main>
  );
};
