import React, { useEffect, useState } from "react";

import {
  Language,
  ViewTab,
  ChatMessage,
  ChatThread,
  CropItem,
  SchemeItem,
} from "./types";

import {
  initialCrops,
  initialThreads,
  initialSchemes,
  initialWeather,
} from "./data/mockData";

import { Header } from "./components/Header";
import { LeftSidebar } from "./components/LeftSidebar";
import { RightSidebar } from "./components/RightSidebar";
import { ChatView } from "./components/ChatView";
import { CropsView } from "./components/CropsView";
import { SchemesView } from "./components/SchemesView";
import { WeatherView } from "./components/WeatherView";
import { MarketplaceView } from "./components/MarketplaceView";
import { MandiView } from "./components/mandi/MandiView";
import { AddCropModal } from "./components/AddCropModal";
import { SchemeDetailModal } from "./components/SchemeDetailModal";
import { FarmToolsBottomSheet } from "./components/FarmToolsBottomSheet";
import { LandingPage } from "./components/LandingPage";
import { SignupPage } from "./components/SignupPage";

import { t } from "./utils/i18n";
import { useConnection } from "./utils/useConnection";

import { authService } from "./services/authService";
import { chatApi } from "./services/api/chatApi";

export function App() {
  // =========================================================
  // LANGUAGE
  // =========================================================

  const [websiteLanguage, setWebsiteLanguage] = useState<Language>(() => {
    return (
      (localStorage.getItem("websiteLanguage") as Language) ||
      "marathi"
    );
  });

  const [aiResponseLanguage, setAiResponseLanguage] =
    useState<Language>(() => {
      return (
        (localStorage.getItem("aiResponseLanguage") as Language) ||
        "marathi"
      );
    });

  useEffect(() => {
    localStorage.setItem("websiteLanguage", websiteLanguage);
  }, [websiteLanguage]);

  useEffect(() => {
    localStorage.setItem("aiResponseLanguage", aiResponseLanguage);
  }, [aiResponseLanguage]);

  // =========================================================
  // CONNECTION
  // =========================================================

  const connectionStatus = useConnection();

  // =========================================================
  // ROUTING / AUTH
  // =========================================================

  const [darkMode, setDarkMode] = useState(false);

  const [currentRoute, setCurrentRoute] = useState<
    "login" | "signup" | "home"
  >(() => {
    const path = window.location.pathname;
    if (path === "/signup") {
      return "signup";
    }
    const savedUser = localStorage.getItem("krishi_setu_user");
    if (savedUser) {
      return "home";
    }
    return "login";
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return !!localStorage.getItem("krishi_setu_user");
  });

  const [farmerName, setFarmerName] = useState(() => {
    try {
      const saved = localStorage.getItem("krishi_setu_user");
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.name || "Farmer";
      }
    } catch (e) {}
    return "Farmer";
  });

  const [isAuthChecking, setIsAuthChecking] = useState(true);

  // =========================================================
  // UI STATE
  // =========================================================

  const [activeTabState, setActiveTabState] = useState<ViewTab>(() => {
    const savedTab = localStorage.getItem("activeTab") as ViewTab;
    if (
      savedTab &&
      [
        "chat",
        "crops",
        "weather",
        "schemes",
        "marketplace",
        "mandi",
        "calendar",
        "settings",
        "help",
      ].includes(savedTab)
    ) {
      return savedTab;
    }
    return "chat";
  });

  const activeTab = activeTabState;

  const setActiveTab = (tab: ViewTab) => {
    localStorage.setItem("activeTab", tab);
    setActiveTabState(tab);
  };

  const [isMobileDrawerOpen, setIsMobileDrawerOpen] =
    useState(false);

  const [isRightSidebarOpen, setIsRightSidebarOpen] =
    useState(false);

  const [isAddCropOpen, setIsAddCropOpen] = useState(false);

  const [selectedSchemeForModal, setSelectedSchemeForModal] =
    useState<SchemeItem | null>(null);

  const [isLoading, setIsLoading] = useState(false);

  // =========================================================
  // DATA
  // =========================================================

  /*
   * IMPORTANT:
   *
   * We initialize threads from user-scoped localStorage if available,
   * falling back to initialThreads.
   */
  const [threads, setThreads] = useState<ChatThread[]>(() => {
    try {
      const savedUserStr = localStorage.getItem("krishi_setu_user");
      const userKey = savedUserStr
        ? JSON.parse(savedUserStr).name || "default"
        : "default";
      const savedThreads = localStorage.getItem(`krishi_setu_threads_${userKey}`);
      if (savedThreads) {
        const parsed = JSON.parse(savedThreads);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {}
    return initialThreads;
  });

  const [activeThreadId, setActiveThreadId] = useState<string>(() => {
    try {
      const savedUserStr = localStorage.getItem("krishi_setu_user");
      const userKey = savedUserStr
        ? JSON.parse(savedUserStr).name || "default"
        : "default";
      const savedActive = localStorage.getItem(`krishi_setu_active_thread_${userKey}`);
      if (savedActive) return savedActive;
    } catch (e) {}
    return initialThreads[0]?.id || "local-thread";
  });

  // Sync threads & active thread ID to localStorage whenever they change
  useEffect(() => {
    try {
      const userKey = farmerName || "default";
      localStorage.setItem(`krishi_setu_threads_${userKey}`, JSON.stringify(threads));
      if (activeThreadId) {
        localStorage.setItem(`krishi_setu_active_thread_${userKey}`, activeThreadId);
      }
    } catch (e) {}
  }, [threads, activeThreadId, farmerName]);

  const [crops, setCrops] =
    useState<CropItem[]>(initialCrops);

  const [schemes] =
    useState<SchemeItem[]>(initialSchemes);

  const [weather] =
    useState(initialWeather);

  // =========================================================
  // SAFE ACTIVE THREAD
  // =========================================================

  /*
   * NEVER directly assume that activeThread exists.
   *
   * This fallback protects the entire application from the
   * blank-page crash.
   */

  const activeThread =
    threads.find((thread) => thread.id === activeThreadId) ||
    threads[0] ||
    null;

  // =========================================================
  // DARK MODE
  // =========================================================

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  // =========================================================
  // AUTH CHECK
  // =========================================================

  useEffect(() => {
    let mounted = true;

    const checkAuth = async () => {
      try {
        const user = await authService.fetchCurrentUser();

        if (!mounted) return;

        if (user) {
          setIsAuthenticated(true);
          setFarmerName(user.name);
          setWebsiteLanguage(user.preferredWebsiteLanguage || "marathi");
          setAiResponseLanguage(
            user.preferredAiLanguage ||
              user.preferredWebsiteLanguage ||
              "marathi"
          );
          localStorage.setItem(
            "krishi_setu_user",
            JSON.stringify({
              name: user.name,
              language: user.preferredWebsiteLanguage,
            })
          );
          setCurrentRoute("home");
        } else {
          const savedUserStr = localStorage.getItem("krishi_setu_user");
          if (savedUserStr) {
            try {
              const savedUser = JSON.parse(savedUserStr);
              setIsAuthenticated(true);
              setFarmerName(savedUser.name || "Farmer");
              if (savedUser.language) {
                setWebsiteLanguage(savedUser.language);
              }
              setCurrentRoute("home");
            } catch (e) {
              setIsAuthenticated(false);
              const path = window.location.pathname;
              setCurrentRoute(path === "/signup" ? "signup" : "login");
            }
          } else {
            setIsAuthenticated(false);
            const path = window.location.pathname;
            setCurrentRoute(path === "/signup" ? "signup" : "login");
          }
        }
      } catch (error) {
        console.error("Authentication check failed:", error);
        if (!mounted) return;

        const savedUserStr = localStorage.getItem("krishi_setu_user");
        if (savedUserStr) {
          try {
            const savedUser = JSON.parse(savedUserStr);
            setIsAuthenticated(true);
            setFarmerName(savedUser.name || "Farmer");
            setCurrentRoute("home");
          } catch (e) {
            setIsAuthenticated(false);
            setCurrentRoute("login");
          }
        } else {
          setIsAuthenticated(false);
          setCurrentRoute("login");
        }
      } finally {
        if (mounted) {
          setIsAuthChecking(false);
        }
      }
    };

    checkAuth();

    return () => {
      mounted = false;
    };
  }, []);

  // =========================================================
  // LOAD BACKEND CONVERSATIONS
  // =========================================================

  useEffect(() => {
    if (!isAuthenticated) return;

    let cancelled = false;

    const loadConversations = async () => {
      try {
        const backendThreads =
          await chatApi.getConversations();

        if (cancelled) return;

        /*
         * Backend has conversations with messages.
         */
        if (backendThreads && backendThreads.length > 0) {
          const normalizedThreads: ChatThread[] =
            backendThreads.map((thread) => ({
              id: thread.id,
              title:
                thread.title || "Farm Discussion",
              timeLabel: "Today",
              cropContext:
                thread.cropContext || "General Farming",
              messages: (thread.messages || []).map(
                (message) => ({
                  id: message.id,
                  sender: message.sender,
                  text: message.text,
                  timestamp:
                    message.timestamp ||
                    new Date().toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    }),
                  imageData: message.imageUrl,
                  cropContext:
                    thread.cropContext ||
                    "General Farming",
                })
              ),
            }));

          setThreads(normalizedThreads);

          setActiveThreadId(
            normalizedThreads[0].id
          );

          const userKey = farmerName || "default";
          localStorage.setItem(
            `krishi_setu_threads_${userKey}`,
            JSON.stringify(normalizedThreads)
          );
          localStorage.setItem(
            `krishi_setu_active_thread_${userKey}`,
            normalizedThreads[0].id
          );
          return;
        }

        /*
         * Backend returned empty array. Check local storage first.
         */
        const userKey = farmerName || "default";
        const savedLocal = localStorage.getItem(`krishi_setu_threads_${userKey}`);
        if (savedLocal) {
          try {
            const parsed = JSON.parse(savedLocal);
            if (Array.isArray(parsed) && parsed.length > 0) {
              setThreads(parsed);
              const savedActive = localStorage.getItem(`krishi_setu_active_thread_${userKey}`);
              if (savedActive && parsed.some((t: ChatThread) => t.id === savedActive)) {
                setActiveThreadId(savedActive);
              } else {
                setActiveThreadId(parsed[0].id);
              }
              return;
            }
          } catch (e) {}
        }

        /*
         * User has no conversations locally or on backend.
         * Create the first conversation in backend.
         */
        const newConversation =
          await chatApi.createConversation(
            "New Farm Discussion",
            "General Farming"
          );

        if (cancelled) return;

        const firstThread: ChatThread = {
          id: newConversation.id,
          title:
            newConversation.title ||
            "New Farm Discussion",
          timeLabel: "Just now",
          cropContext:
            newConversation.cropContext ||
            "General Farming",
          messages: (newConversation.messages || []).map(
            (message) => ({
              id: message.id,
              sender: message.sender,
              text: message.text,
              timestamp:
                message.timestamp ||
                new Date().toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                }),
              imageData: message.imageUrl,
              cropContext:
                newConversation.cropContext ||
                "General Farming",
            })
          ),
        };

        setThreads([firstThread]);

        setActiveThreadId(firstThread.id);
      } catch (error) {
        console.error(
          "Failed to load backend conversations:",
          error
        );

        if (!cancelled) {
          const userKey = farmerName || "default";
          const savedLocal = localStorage.getItem(`krishi_setu_threads_${userKey}`);
          if (savedLocal) {
            try {
              const parsed = JSON.parse(savedLocal);
              if (Array.isArray(parsed) && parsed.length > 0) {
                setThreads(parsed);
                return;
              }
            } catch (e) {}
          }
          if (threads.length === 0) {
            setThreads(initialThreads);
            setActiveThreadId(
              initialThreads[0]?.id || ""
            );
          }
        }
      }
    };

    loadConversations();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, farmerName]);

  // =========================================================
  // BROWSER NAVIGATION
  // =========================================================

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;

      if (path === "/signup") {
        setCurrentRoute("signup");
      } else if (path === "/login") {
        setCurrentRoute("login");
      } else {
        setCurrentRoute(
          isAuthenticated ? "home" : "login"
        );
      }
    };

    window.addEventListener(
      "popstate",
      handlePopState
    );

    return () => {
      window.removeEventListener(
        "popstate",
        handlePopState
      );
    };
  }, [isAuthenticated]);

  const navigateTo = (
    route: "login" | "signup" | "home"
  ) => {
    setCurrentRoute(route);

    const path =
      route === "home"
        ? "/"
        : `/${route}`;

    window.history.pushState({}, "", path);
  };

  // =========================================================
  // NEW CHAT
  // =========================================================

  const handleNewChat = async () => {
    try {
      /*
       * Create the conversation in the backend first.
       */
      if (isAuthenticated) {
        const conversation =
          await chatApi.createConversation(
            "New Farm Discussion",
            "General Farming"
          );

        const newThread: ChatThread = {
          id: conversation.id,
          title:
            conversation.title ||
            "New Farm Discussion",
          timeLabel: "Just now",
          cropContext:
            conversation.cropContext ||
            "General Farming",
          messages: (conversation.messages || []).map(
            (message) => ({
              id: message.id,
              sender: message.sender,
              text: message.text,
              timestamp:
                message.timestamp ||
                new Date().toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                }),
              imageData: message.imageUrl,
              cropContext:
                conversation.cropContext ||
                "General Farming",
            })
          ),
        };

        setThreads((previous) => [
          newThread,
          ...previous,
        ]);

        setActiveThreadId(newThread.id);
        setActiveTab("chat");

        return;
      }
    } catch (error) {
      console.error(
        "Failed to create backend conversation:",
        error
      );
    }

    /*
     * Local fallback.
     */
    const localThread: ChatThread = {
      id: `local-thread-${Date.now()}`,
      title: "New Farm Discussion",
      timeLabel: "Just now",
      cropContext: "General Farming",
      messages: [],
    };

    setThreads((previous) => [
      localThread,
      ...previous,
    ]);

    setActiveThreadId(localThread.id);
    setActiveTab("chat");
  };

  // =========================================================
  // SEND MESSAGE
  // =========================================================

  const handleSendMessage = async (
    text: string,
    imageData?: string
  ) => {
    if (!activeThread) {
      console.warn(
        "Cannot send message: no active conversation."
      );
      return;
    }

    if (!text.trim() && !imageData) {
      return;
    }

    const timestamp =
      new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

    const userMessage: ChatMessage = {
      id: `local-user-${Date.now()}`,
      sender: "user",
      text: text.trim(),
      timestamp,
      imageData,
      cropContext: activeThread.cropContext,
      status:
        connectionStatus === "offline"
          ? "pending"
          : "sending",
    };

    // =======================================================
    // UPDATE UI IMMEDIATELY
    // =======================================================

    setThreads((previousThreads) =>
      previousThreads.map((thread) => {
        if (thread.id !== activeThread.id) {
          return thread;
        }

        return {
          ...thread,

          title:
            thread.messages.length === 0 &&
              text.trim()
              ? text.trim().slice(0, 40)
              : thread.title,

          messages: [
            ...thread.messages,
            userMessage,
          ],
        };
      })
    );

    // =======================================================
    // OFFLINE
    // =======================================================

    if (connectionStatus === "offline") {
      const pendingAiMessage: ChatMessage = {
        id: `pending-ai-${Date.now()}`,
        sender: "ai",
        text:
          t(
            "offlineMessage",
            websiteLanguage
          ) ||
          "Saved. We'll send this when internet returns.",
        timestamp,
        status: "pending",
        originalQuery: text,
        originalImage: imageData,
      };

      setThreads((previousThreads) =>
        previousThreads.map((thread) => {
          if (thread.id !== activeThread.id) {
            return thread;
          }

          return {
            ...thread,
            messages: [
              ...thread.messages,
              pendingAiMessage,
            ],
          };
        })
      );

      return;
    }

    // =======================================================
    // BACKEND CHAT
    // =======================================================

    setIsLoading(true);

    try {
      /*
       * IMPORTANT:
       *
       * Use the conversationId.
       *
       * Your backend /api/chat requires this.
       */
      const response =
        await chatApi.sendMessage(
          activeThread.id,
          text.trim() || undefined,
          imageData,
          activeThread.cropContext
        );

      const aiMessage: ChatMessage = {
        id: response.id,
        sender: "ai",
        text:
          response.text ||
          "Sorry, I could not generate a response.",
        timestamp:
          response.timestamp || timestamp,
        cropContext:
          activeThread.cropContext,
        status: "sent",
      };

      setThreads((previousThreads) =>
        previousThreads.map((thread) => {
          if (thread.id !== activeThread.id) {
            return thread;
          }

          return {
            ...thread,

            messages: thread.messages.map(
              (message) =>
                message.id === userMessage.id
                  ? {
                    ...message,
                    status: "sent",
                  }
                  : message
            ).concat(aiMessage),
          };
        })
      );
    } catch (error) {
      console.error(
        "Chat API request failed:",
        error
      );

      /*
       * Mark user message as failed.
       */
      setThreads((previousThreads) =>
        previousThreads.map((thread) => {
          if (thread.id !== activeThread.id) {
            return thread;
          }

          return {
            ...thread,
            messages: thread.messages.map(
              (message) =>
                message.id === userMessage.id
                  ? {
                    ...message,
                    status: "failed",
                  }
                  : message
            ),
          };
        })
      );

      const errorMessage: ChatMessage = {
        id: `error-${Date.now()}`,
        sender: "ai",
        text:
          websiteLanguage === "marathi"
            ? "नेटवर्क त्रुटी झाली. कृपया पुन्हा प्रयत्न करा."
            : websiteLanguage === "hindi"
              ? "नेटवर्क त्रुटि हुई। कृपया फिर से प्रयास करें."
              : "A network error occurred. Please try again.",
        timestamp,
        status: "failed",
      };

      setThreads((previousThreads) =>
        previousThreads.map((thread) => {
          if (thread.id !== activeThread.id) {
            return thread;
          }

          return {
            ...thread,
            messages: [
              ...thread.messages,
              errorMessage,
            ],
          };
        })
      );
    } finally {
      setIsLoading(false);
    }
  };

  // =========================================================
  // OFFLINE QUEUE PROCESSOR
  // =========================================================

  useEffect(() => {
    if (connectionStatus !== "online") {
      return;
    }

    if (!isAuthenticated) {
      return;
    }

    let cancelled = false;

    const processQueue = async () => {
      const snapshot = [...threads];

      for (const thread of snapshot) {
        if (cancelled) return;

        const pendingAiIndex =
          thread.messages.findIndex(
            (message) =>
              message.sender === "ai" &&
              message.status === "pending" &&
              !!message.originalQuery
          );

        if (pendingAiIndex === -1) {
          continue;
        }

        const pendingAiMessage =
          thread.messages[pendingAiIndex];

        const query =
          pendingAiMessage.originalQuery;

        if (!query) {
          continue;
        }

        try {
          const response =
            await chatApi.sendMessage(
              thread.id,
              query,
              pendingAiMessage.originalImage,
              thread.cropContext
            );

          if (cancelled) return;

          setThreads((previousThreads) =>
            previousThreads.map(
              (currentThread) => {
                if (
                  currentThread.id !==
                  thread.id
                ) {
                  return currentThread;
                }

                return {
                  ...currentThread,

                  messages:
                    currentThread.messages.map(
                      (message) => {
                        if (
                          message.id ===
                          pendingAiMessage.id
                        ) {
                          return {
                            ...message,
                            id: response.id,
                            text:
                              response.text,
                            timestamp:
                              response.timestamp ||
                              new Date().toLocaleTimeString(
                                [],
                                {
                                  hour: "2-digit",
                                  minute:
                                    "2-digit",
                                }
                              ),
                            status: "sent",
                            originalQuery:
                              undefined,
                            originalImage:
                              undefined,
                          };
                        }

                        if (
                          message.sender ===
                          "user" &&
                          message.status ===
                          "pending"
                        ) {
                          return {
                            ...message,
                            status: "sent",
                          };
                        }

                        return message;
                      }
                    ),
                };
              }
            )
          );
        } catch (error) {
          console.error(
            "Failed to sync pending message:",
            error
          );
        }
      }
    };

    processQueue();

    return () => {
      cancelled = true;
    };

    // Intentionally process when connection changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connectionStatus, isAuthenticated]);

  // =========================================================
  // QUICK ACTIONS
  // =========================================================

  const handleAskAboutCrop = (
    cropName: string
  ) => {
    setActiveTab("chat");

    const query =
      websiteLanguage === "marathi"
        ? `माझ्या ${cropName} पिकाबद्दल मला सल्ला हवा आहे. सद्यस्थितीत मी कोणती काळजी घ्यावी?`
        : websiteLanguage === "hindi"
          ? `मेरी ${cropName} फसल के लिए मुझे सलाह चाहिए। अभी मुझे कौन सी सावधानी रखनी चाहिए?`
          : `I need advice for my ${cropName} crop. What immediate care steps should I take?`;

    /*
     * Send after state change.
     */
    setTimeout(() => {
      handleSendMessage(query);
    }, 0);
  };

  const handleAskAboutPrice = (
    cropName: string
  ) => {
    setActiveTab("chat");

    const query =
      websiteLanguage === "marathi"
        ? `महाराष्ट्रातील बाजारपेठेत ${cropName} विकण्यासाठी सर्वोत्तम वेळ कोणती आहे?`
        : websiteLanguage === "hindi"
          ? `${cropName} को मंडी में बेचने का सबसे अच्छा समय क्या है?`
          : `When is the best time to sell ${cropName} in the APMC mandi for maximum profit?`;

    setTimeout(() => {
      handleSendMessage(query);
    }, 0);
  };

  const handleAskAboutScheme = (
    schemeTitle: string
  ) => {
    setActiveTab("chat");

    const query =
      websiteLanguage === "marathi"
        ? `${schemeTitle} योजनेसाठी अर्जाची प्रक्रिया आणि आवश्यक कागदपत्रे कोणती आहेत?`
        : websiteLanguage === "hindi"
          ? `${schemeTitle} योजना के लिए आवेदन प्रक्रिया और आवश्यक दस्तावेज क्या हैं?`
          : `What is the step-by-step application process and required documents for ${schemeTitle}?`;

    setTimeout(() => {
      handleSendMessage(query);
    }, 0);
  };

  // =========================================================
  // LOGOUT
  // =========================================================

  const handleSignOut = async () => {
    await authService.logOut();

    localStorage.removeItem("krishi_setu_user");
    localStorage.removeItem("activeTab");

    setIsAuthenticated(false);

    setThreads(initialThreads);

    setActiveThreadId(
      initialThreads[0]?.id || ""
    );

    setActiveTab("chat");

    navigateTo("login");
  };

  // =========================================================
  // AUTH LOADING
  // =========================================================

  if (isAuthChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500 mx-auto" />

          <p className="mt-4 text-sm text-gray-500">
            Loading Krishi Setu...
          </p>
        </div>
      </div>
    );
  }

  // =========================================================
  // LOGIN
  // =========================================================

  if (
    !isAuthenticated &&
    currentRoute === "login"
  ) {
    return (
      <LandingPage
        onNavigateSignup={() =>
          navigateTo("signup")
        }
        onLogin={async (
          name,
          lang
        ) => {
          setFarmerName(name);
          setWebsiteLanguage(lang);
          setAiResponseLanguage(lang);

          setIsAuthenticated(true);
          localStorage.setItem(
            "krishi_setu_user",
            JSON.stringify({ name, language: lang })
          );

          navigateTo("home");
        }}
      />
    );
  }

  // =========================================================
  // SIGNUP
  // =========================================================

  if (
    !isAuthenticated &&
    currentRoute === "signup"
  ) {
    return (
      <SignupPage
        onNavigateLogin={() =>
          navigateTo("login")
        }
        onSignupSuccess={(
          name,
          lang
        ) => {
          setFarmerName(name);
          setWebsiteLanguage(lang);
          setAiResponseLanguage(lang);

          setIsAuthenticated(true);
          localStorage.setItem(
            "krishi_setu_user",
            JSON.stringify({ name, language: lang })
          );

          navigateTo("home");
        }}
      />
    );
  }

  // =========================================================
  // MAIN APPLICATION
  // =========================================================

  return (
    <div className="min-h-screen bg-[#faf9f3] dark:bg-[#1b1c19] text-[#1b1c19] dark:text-[#faf9f3] flex flex-col font-sans transition-colors selection:bg-[#c9eea8] selection:text-[#164525]">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <Header
        websiteLanguage={websiteLanguage}
        onLanguageChange={
          setWebsiteLanguage
        }
        darkMode={darkMode}
        onToggleDarkMode={() =>
          setDarkMode(
            (previous) => !previous
          )
        }
        onToggleMobileNav={() =>
          setIsMobileDrawerOpen(
            (previous) => !previous
          )
        }
        onToggleRightSidebar={() =>
          setIsRightSidebarOpen(
            (previous) => !previous
          )
        }
        farmerName={farmerName}
        onSignOut={handleSignOut}
        connectionStatus={
          connectionStatus
        }
      />

      {/* =====================================================
          MAIN LAYOUT
      ===================================================== */}

      <div className="flex-1 flex relative w-full overflow-hidden">

        {/* ===================================================
            LEFT SIDEBAR
        =================================================== */}

        <LeftSidebar
          threads={threads}
          activeThreadId={
            activeThread?.id || ""
          }
          onSelectThread={(
            threadId
          ) => {
            setActiveThreadId(threadId);
            setActiveTab("chat");
          }}
          onNewChat={handleNewChat}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          isMobileDrawerOpen={
            isMobileDrawerOpen
          }
          onCloseMobileDrawer={() =>
            setIsMobileDrawerOpen(false)
          }
          websiteLanguage={
            websiteLanguage
          }
        />

        {/* ===================================================
            CHAT
        =================================================== */}

        {activeTab === "chat" &&
          activeThread && (
            <ChatView
              messages={
                activeThread.messages
              }
              onSendMessage={
                handleSendMessage
              }
              isLoading={isLoading}
              websiteLanguage={
                websiteLanguage
              }
              aiResponseLanguage={
                aiResponseLanguage
              }
              onAiLanguageChange={
                setAiResponseLanguage
              }
              onSelectTab={
                setActiveTab
              }
              cropContext={
                activeThread.cropContext
              }
              connectionStatus={
                connectionStatus
              }
              isRightSidebarOpen={
                isRightSidebarOpen
              }
            />
          )}

        {/* ===================================================
            CROPS
        =================================================== */}

        {activeTab === "crops" && (
          <CropsView
            websiteLanguage={
              websiteLanguage
            }
            crops={crops}
            onAddCropClick={() =>
              setIsAddCropOpen(true)
            }
            onAskAboutCrop={
              handleAskAboutCrop
            }
          />
        )}

        {/* ===================================================
            SCHEMES
        =================================================== */}

        {activeTab === "schemes" && (
          <SchemesView
            websiteLanguage={
              websiteLanguage
            }
            schemes={schemes}
            onSelectScheme={
              setSelectedSchemeForModal
            }
          />
        )}

        {/* ===================================================
            WEATHER
        =================================================== */}

        {activeTab === "weather" && (
          <WeatherView
            websiteLanguage={
              websiteLanguage
            }
            weather={weather}
          />
        )}

        {/* ===================================================
            MARKETPLACE
        =================================================== */}

        {activeTab === "marketplace" && (
          <MarketplaceView
            websiteLanguage={
              websiteLanguage
            }
          />
        )}

        {/* ===================================================
            MANDI
        =================================================== */}

        {activeTab === "mandi" && (
          <MandiView
            websiteLanguage={
              websiteLanguage
            }
          />
        )}

        {/* ===================================================
            SETTINGS
        =================================================== */}

        {activeTab === "settings" && (
          <main className="flex-1 min-h-[calc(100vh-64px)] p-8 md:ml-[20%] md:mr-[20%] overflow-y-auto">

            <h1 className="text-2xl font-bold mb-2">
              {t(
                "settings",
                websiteLanguage
              )}
            </h1>

            <p className="text-sm text-gray-500 mb-6">
              {t(
                "configureProfile",
                websiteLanguage
              )}
            </p>

            <div className="bg-white dark:bg-[#30312d] p-6 rounded-2xl border border-[#c1c9be]/40 space-y-4 max-w-lg">

              <div>
                <label className="block text-xs font-bold mb-1">
                  {t(
                    "farmerName",
                    websiteLanguage
                  )}
                </label>

                <input
                  type="text"
                  value={farmerName}
                  onChange={(e) =>
                    setFarmerName(
                      e.target.value
                    )
                  }
                  className="w-full border border-gray-300 dark:border-gray-700 rounded-xl p-2.5 text-sm bg-transparent"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">
                  {t(
                    "websiteLanguage",
                    websiteLanguage
                  )}
                </label>

                <select
                  value={websiteLanguage}
                  onChange={(e) =>
                    setWebsiteLanguage(
                      e.target.value as Language
                    )
                  }
                  className="w-full border border-gray-300 dark:border-gray-700 rounded-xl p-2.5 text-sm bg-transparent"
                >
                  <option value="marathi">
                    Marathi (मराठी)
                  </option>

                  <option value="hindi">
                    Hindi (हिंदी)
                  </option>

                  <option value="english">
                    English
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">
                  {t(
                    "aiResponseLanguage",
                    websiteLanguage
                  )}
                </label>

                <select
                  value={aiResponseLanguage}
                  onChange={(e) =>
                    setAiResponseLanguage(
                      e.target.value as Language
                    )
                  }
                  className="w-full border border-gray-300 dark:border-gray-700 rounded-xl p-2.5 text-sm bg-transparent"
                >
                  <option value="marathi">
                    Marathi (मराठी)
                  </option>

                  <option value="hindi">
                    Hindi (हिंदी)
                  </option>

                  <option value="english">
                    English
                  </option>
                </select>
              </div>

            </div>
          </main>
        )}

        {/* ===================================================
            HELP
        =================================================== */}

        {activeTab === "help" && (
          <main className="flex-1 min-h-[calc(100vh-64px)] p-8 md:ml-[20%] md:mr-[20%] overflow-y-auto">

            <h1 className="text-2xl font-bold mb-2">
              {t(
                "helpTitle",
                websiteLanguage
              )}
            </h1>

            <p className="text-sm text-gray-500 mb-6">
              {t(
                "helpSubtitle",
                websiteLanguage
              )}
            </p>

            <div className="bg-white dark:bg-[#30312d] p-6 rounded-2xl border border-[#c1c9be]/40 space-y-4 max-w-lg text-sm leading-relaxed">

              <p>
                {t(
                  "helpP1",
                  websiteLanguage
                )}
              </p>

              <p>
                {t(
                  "helpP2",
                  websiteLanguage
                )}
              </p>

              <p>
                {t(
                  "helpP3",
                  websiteLanguage
                )}
              </p>

            </div>
          </main>
        )}

        {/* ===================================================
            RIGHT SIDEBAR
        =================================================== */}

        <RightSidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          isOpen={isRightSidebarOpen}
          onClose={() =>
            setIsRightSidebarOpen(false)
          }
          websiteLanguage={
            websiteLanguage
          }
          weatherTemp={
            weather.temperature
          }
        />

      </div>

      {/* =====================================================
          MOBILE FARM TOOLS
      ===================================================== */}

      <FarmToolsBottomSheet
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        websiteLanguage={
          websiteLanguage
        }
      />

      {/* =====================================================
          ADD CROP MODAL
      ===================================================== */}

      <AddCropModal
        isOpen={isAddCropOpen}
        onClose={() =>
          setIsAddCropOpen(false)
        }
        onAddCrop={(newCrop) =>
          setCrops((previous) => [
            newCrop,
            ...previous,
          ])
        }
        websiteLanguage={
          websiteLanguage
        }
      />

      {/* =====================================================
          SCHEME DETAIL MODAL
      ===================================================== */}

      <SchemeDetailModal
        scheme={
          selectedSchemeForModal
        }
        onClose={() =>
          setSelectedSchemeForModal(null)
        }
        websiteLanguage={
          websiteLanguage
        }
        onAskInChat={
          handleAskAboutScheme
        }
      />

    </div>
  );
}

export default App;