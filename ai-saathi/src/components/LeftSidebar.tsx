import React from "react";
import { ChatThread, ViewTab, Language } from "../types";

import { t } from "../utils/i18n";

interface LeftSidebarProps {
  threads: ChatThread[];
  activeThreadId: string | null;
  onSelectThread: (threadId: string) => void;
  onNewChat: () => void;
  activeTab: ViewTab;
  onSelectTab: (tab: ViewTab) => void;
  isMobileDrawerOpen?: boolean;
  onCloseMobileDrawer?: () => void;
  websiteLanguage: Language;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  threads,
  activeThreadId,
  onSelectThread,
  onNewChat,
  activeTab,
  onSelectTab,
  isMobileDrawerOpen = false,
  onCloseMobileDrawer,
  websiteLanguage,
}) => {
  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#1b1c19] border-r border-[#c1c9be] dark:border-[#30312d] p-4 transition-colors">
      {/* User Context */}
      <div className="mb-6 px-2 flex justify-end items-center">
        {onCloseMobileDrawer && (
          <button
            onClick={onCloseMobileDrawer}
            className="md:hidden p-1 rounded-full text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
            aria-label={t("close", websiteLanguage)}
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        )}
      </div>

      {/* Primary Action Button */}
      <button
        onClick={() => {
          onNewChat();
          if (onCloseMobileDrawer) onCloseMobileDrawer();
        }}
        className="bg-[#2f5d3a] hover:bg-[#164525] text-white rounded-xl font-bold text-sm w-full py-3 px-4 flex items-center justify-center gap-2 mb-4 transition-colors shadow-sm"
      >
        <span className="material-symbols-outlined text-[20px]">add_comment</span>
        <span>{t("newChat", websiteLanguage)}</span>
      </button>

      {/* Search Bar */}
      <div className="relative mb-4">
        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#414941] dark:text-[#c1c9be] text-[18px]">
          search
        </span>
        <input
          type="text"
          placeholder={t("searchChats", websiteLanguage)}
          className="w-full bg-[#f5f4ee] dark:bg-[#30312d] border border-[#c1c9be] dark:border-[#414941] rounded-full py-2 pl-9 pr-3 text-xs text-[#1b1c19] dark:text-[#faf9f3] focus:outline-none focus:border-[#164525] transition-all"
        />
      </div>

      {/* Navigation / Recent History List */}
      <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar space-y-4">
        <div>
          <h3 className="text-[11px] font-bold text-[#414941] dark:text-[#c1c9be] uppercase tracking-wider mb-2 px-2">
            {t("recentHistory", websiteLanguage)}
          </h3>
          <div className="space-y-1">
            {threads.map((t) => {
              const isActive = activeTab === "chat" && activeThreadId === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    onSelectThread(t.id);
                    onSelectTab("chat");
                    if (onCloseMobileDrawer) onCloseMobileDrawer();
                  }}
                  className={`w-full text-left p-2.5 rounded-xl transition-all flex flex-col ${
                    isActive
                      ? "bg-[#2f5d3a] text-white font-semibold shadow-sm"
                      : "text-[#414941] dark:text-[#c1c9be] hover:bg-[#e3e3dd]/40 dark:hover:bg-[#30312d]"
                  }`}
                >
                  <span className="text-[10px] opacity-75 mb-0.5">{t.timeLabel}</span>
                  <span className="text-xs truncate">{t.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Secondary Links */}
        <div className="pt-3 border-t border-[#e3e3dd] dark:border-[#30312d] space-y-1">

          <button
            onClick={() => {
              onSelectTab("settings");
              if (onCloseMobileDrawer) onCloseMobileDrawer();
            }}
            className={`w-full text-left p-2.5 rounded-xl transition-all flex items-center gap-3 ${
              activeTab === "settings"
                ? "bg-[#2f5d3a] text-white font-semibold shadow-sm"
                : "text-[#414941] dark:text-[#c1c9be] hover:bg-[#e3e3dd]/40 dark:hover:bg-[#30312d]"
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">settings</span>
            <span className="text-xs">{t("settings", websiteLanguage)}</span>
          </button>

          <button
            onClick={() => {
              onSelectTab("help");
              if (onCloseMobileDrawer) onCloseMobileDrawer();
            }}
            className={`w-full text-left p-2.5 rounded-xl transition-colors flex items-center gap-3 text-xs font-medium ${
              activeTab === "help"
                ? "bg-[#2f5d3a] text-white"
                : "text-[#414941] dark:text-[#c1c9be] hover:bg-[#e3e3dd]/40 dark:hover:bg-[#30312d]"
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">help</span>
            <span className="text-xs">{t("help", websiteLanguage)}</span>
          </button>

          <button
            onClick={() => {
              alert(t("loggedOutSession", websiteLanguage));
            }}
            className="w-full text-left p-2.5 rounded-xl text-[#ba1a1a] dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors flex items-center gap-3 text-xs font-medium mt-4"
            aria-label={t("logOut", websiteLanguage)}
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
            <span>{t("logOut", websiteLanguage)}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Left Sidebar */}
      <aside className="hidden md:block w-1/5 max-w-[240px] xl:max-w-[280px] h-[calc(100vh-64px)] fixed left-0 top-16 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isMobileDrawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            onClick={onCloseMobileDrawer}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
          />
          <div className="fixed left-0 top-0 bottom-0 w-3/4 max-w-xs bg-white dark:bg-[#1b1c19] shadow-2xl z-50">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
