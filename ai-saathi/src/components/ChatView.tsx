import React, { useState, useRef, useEffect } from "react";
import { ChatMessage, Language, ViewTab } from "../types";
import { voiceService, VoiceState } from "../services/voiceService";

import { t } from "../utils/i18n";

interface ChatViewProps {
  messages: ChatMessage[];
  onSendMessage: (text: string, imageData?: string) => void;
  isLoading: boolean;
  websiteLanguage: Language;
  aiResponseLanguage: Language;
  onAiLanguageChange: (lang: Language) => void;
  onSelectTab: (tab: ViewTab) => void;
  cropContext?: string;
  connectionStatus?: "online" | "offline" | "weak";
  isRightSidebarOpen?: boolean;
}

export const ChatView: React.FC<ChatViewProps> = ({
  messages,
  onSendMessage,
  isLoading,
  websiteLanguage,
  aiResponseLanguage,
  onAiLanguageChange,
  onSelectTab,
  cropContext = "Soybean",
  connectionStatus = "online",
  isRightSidebarOpen = false,
}) => {
  const [inputText, setInputText] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [currentlySpeakingId, setCurrentlySpeakingId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      voiceService.stopListening();
      voiceService.stopSpeaking();
    };
  }, []);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSend = () => {
    if (!inputText.trim() && !selectedImage) return;
    onSendMessage(inputText, selectedImage || undefined);
    setInputText("");
    setSelectedImage(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Basic client-side image compression for low bandwidth
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const MAX_WIDTH = 800;
          const MAX_HEIGHT = 800;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx?.drawImage(img, 0, 0, width, height);

          // Compress preserving original MIME type (fallback to image/jpeg if needed), quality 0.7
          const dataUrl = canvas.toDataURL(file.type || "image/jpeg", 0.7);
          setSelectedImage(dataUrl);
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  // Web Speech API Integration
  const toggleListening = () => {
    if (connectionStatus === "offline") {
      alert(t("voiceRequiresInternet", websiteLanguage));
      return;
    }

    if (voiceState === 'listening') {
      voiceService.stopListening();
      setVoiceState('idle');
      return;
    }

    if (!voiceService.isSpeechRecognitionSupported()) {
      setVoiceState('unsupported');
      setTimeout(() => setVoiceState('idle'), 4000);
      return;
    }

    setVoiceState('listening');

    const startingText = inputText ? inputText + ' ' : '';
    
    voiceService.startListening({
      language: aiResponseLanguage,
      onInterimResult: (text) => {
        setInputText(startingText + text);
      },
      onFinalResult: (text) => {
        setInputText(startingText + text);
      },
      onError: (err) => {
        console.error("Voice error:", err);
        if (err === 'permission-denied') {
          setVoiceState('permission-denied');
        } else if (err !== 'no-speech') {
          setVoiceState('error');
        }
        setTimeout(() => setVoiceState('idle'), 4000);
      },
      onEnd: () => {
        setVoiceState((prev) => (prev === 'listening' ? 'idle' : prev));
      }
    });
  };

  // Text to Speech
  const speakMessage = (id: string, text: string) => {
    if (!voiceService.isSpeechSynthesisSupported()) {
      alert("Text-to-speech is not supported in this browser.");
      return;
    }

    if (currentlySpeakingId === id) {
      voiceService.stopSpeaking();
      setCurrentlySpeakingId(null);
      return;
    }

    setCurrentlySpeakingId(id);
    voiceService.speak(text, aiResponseLanguage, () => {
      setCurrentlySpeakingId(null);
    });
  };

  const isEmptyState = messages.length === 0;

  return (
    <main className="w-full flex-1 h-[calc(100vh-64px)] flex bg-[#faf9f3] dark:bg-[#1b1c19] text-[#1b1c19] dark:text-[#faf9f3] transition-colors overflow-hidden">
      {/* Left spacer for fixed LeftSidebar */}
      <div className="hidden md:block w-1/5 max-w-[240px] xl:max-w-[280px] shrink-0" />

      {/* Center Chat Workspace */}
      <div className="flex-1 flex flex-col relative min-w-0 transition-all duration-300">
        {/* Scrollable Chat Area */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 pb-36 max-w-4xl mx-auto w-full custom-scrollbar">
          {isEmptyState ? (
          /* Empty State View */
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center my-auto animate-fade-in-up">
            <div className="w-16 h-16 bg-white dark:bg-[#30312d] rounded-2xl shadow-xs border border-[#c1c9be] dark:border-[#414941] flex items-center justify-center mb-6 transform rotate-3">
              <span className="material-symbols-outlined text-[#164525] dark:text-[#a1d4a8] text-[36px]">
                agriculture
              </span>
            </div>

            <h2 className="font-extrabold text-2xl sm:text-3xl text-[#164525] dark:text-[#a1d4a8] mb-2 tracking-tight">
              {t("howCanIHelp", websiteLanguage)}
            </h2>
            <p className="text-sm sm:text-base text-[#414941] dark:text-[#c1c9be] mb-8">
              {t("askAnything", websiteLanguage)}
            </p>

            {/* Suggested Actions Bento Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 w-full max-w-3xl mb-6">
              <button
                onClick={() => toggleListening()}
                className="bg-[#f5bd58] border border-[#d9a441] rounded-2xl p-4 flex flex-col items-center justify-center gap-2 text-center hover:bg-[#d9a441]/80 transition-all group shadow-sm col-span-2 sm:col-span-4"
              >
                <div className="bg-white/30 p-2.5 rounded-full text-[#513700] group-hover:scale-110 transition-transform pulse-soft">
                  <span className="material-symbols-outlined text-[28px]">mic</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-[#271900] text-lg">
                    {t("qaVoice", websiteLanguage)}
                  </span>
                </div>
              </button>

              <button
                onClick={() => setInputText(t("qaCropIssue", websiteLanguage) + " - ")}
                className="bg-white dark:bg-[#30312d] border border-[#c1c9be] dark:border-[#414941] rounded-2xl p-3 flex flex-col items-center justify-center gap-2 text-center hover:bg-[#e3e3dd]/30 dark:hover:bg-[#414941]/30 transition-all group shadow-xs hover:shadow-sm"
              >
                <div className="bg-[#164525]/10 dark:bg-[#a1d4a8]/20 p-2 rounded-xl text-[#164525] dark:text-[#a1d4a8] group-hover:scale-105 transition-transform">
                  <span className="text-2xl">🌱</span>
                </div>
                <span className="font-bold text-xs sm:text-sm">{t("qaCropIssue", websiteLanguage)}</span>
              </button>

              <button
                onClick={() => onSelectTab("mandi")}
                className="bg-white dark:bg-[#30312d] border border-[#c1c9be] dark:border-[#414941] rounded-2xl p-3 flex flex-col items-center justify-center gap-2 text-center hover:bg-[#e3e3dd]/30 dark:hover:bg-[#414941]/30 transition-all group shadow-xs hover:shadow-sm"
              >
                <div className="bg-[#513700]/10 dark:bg-[#f5bd58]/20 p-2 rounded-xl text-[#513700] dark:text-[#f5bd58] group-hover:scale-105 transition-transform">
                  <span className="text-2xl">💰</span>
                </div>
                <span className="font-bold text-xs sm:text-sm">{t("qaMandiBhav", websiteLanguage)}</span>
              </button>

              <button
                onClick={() => setInputText(t("qaFertilizer", websiteLanguage) + " - ")}
                className="bg-white dark:bg-[#30312d] border border-[#c1c9be] dark:border-[#414941] rounded-2xl p-3 flex flex-col items-center justify-center gap-2 text-center hover:bg-[#e3e3dd]/30 dark:hover:bg-[#414941]/30 transition-all group shadow-xs hover:shadow-sm"
              >
                <div className="bg-[#004a77]/10 dark:bg-[#90ccff]/20 p-2 rounded-xl text-[#004a77] dark:text-[#90ccff] group-hover:scale-105 transition-transform">
                  <span className="text-2xl">🧪</span>
                </div>
                <span className="font-bold text-xs sm:text-sm">{t("qaFertilizer", websiteLanguage)}</span>
              </button>

              <button
                onClick={() => onSelectTab("weather")}
                className="bg-white dark:bg-[#30312d] border border-[#c1c9be] dark:border-[#414941] rounded-2xl p-3 flex flex-col items-center justify-center gap-2 text-center hover:bg-[#e3e3dd]/30 dark:hover:bg-[#414941]/30 transition-all group shadow-xs hover:shadow-sm"
              >
                <div className="bg-sky-100 dark:bg-sky-900/30 p-2 rounded-xl text-sky-700 dark:text-sky-300 group-hover:scale-105 transition-transform">
                  <span className="text-2xl">🌧️</span>
                </div>
                <span className="font-bold text-xs sm:text-sm">{t("weatherAction", websiteLanguage)}</span>
              </button>

              <button
                onClick={() => onSelectTab("schemes")}
                className="bg-white dark:bg-[#30312d] border border-[#c1c9be] dark:border-[#414941] rounded-2xl p-3 flex flex-col items-center justify-center gap-2 text-center hover:bg-[#e3e3dd]/30 dark:hover:bg-[#414941]/30 transition-all group shadow-xs hover:shadow-sm"
              >
                <div className="bg-orange-100 dark:bg-orange-900/30 p-2 rounded-xl text-orange-700 dark:text-orange-300 group-hover:scale-105 transition-transform">
                  <span className="text-2xl">🏛️</span>
                </div>
                <span className="font-bold text-xs sm:text-sm">{t("qaSchemes", websiteLanguage)}</span>
              </button>

              <button
                onClick={() => setInputText(t("qaWater", websiteLanguage) + " - ")}
                className="bg-white dark:bg-[#30312d] border border-[#c1c9be] dark:border-[#414941] rounded-2xl p-3 flex flex-col items-center justify-center gap-2 text-center hover:bg-[#e3e3dd]/30 dark:hover:bg-[#414941]/30 transition-all group shadow-xs hover:shadow-sm"
              >
                <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-xl text-blue-700 dark:text-blue-300 group-hover:scale-105 transition-transform">
                  <span className="text-2xl">💧</span>
                </div>
                <span className="font-bold text-xs sm:text-sm">{t("qaWater", websiteLanguage)}</span>
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="col-span-2 bg-white dark:bg-[#30312d] border border-[#c1c9be] dark:border-[#414941] rounded-2xl p-3 flex flex-row items-center justify-center gap-3 text-center hover:bg-[#e3e3dd]/30 dark:hover:bg-[#414941]/30 transition-all group shadow-xs hover:shadow-sm"
              >
                <div className="bg-[#164525]/10 dark:bg-[#a1d4a8]/20 p-2 rounded-xl text-[#164525] dark:text-[#a1d4a8] group-hover:scale-105 transition-transform">
                  <span className="text-2xl">📷</span>
                </div>
                <span className="font-bold text-sm">{t("qaPhoto", websiteLanguage)}</span>
              </button>
            </div>
          </div>
        ) : (
          /* Active Chat Conversation View */
          <div className="space-y-6">


            {/* Message History */}
            {messages.map((m) => {
              const isUser = m.sender === "user";
              return (
                <div
                  key={m.id}
                  className={`flex ${isUser ? "justify-end" : "justify-start gap-3"} group`}
                >
                  {!isUser && (
                    <div className="w-8 h-8 rounded-full bg-[#2f5d3a] text-white flex items-center justify-center shrink-0 shadow-xs mt-1">
                      <span className="material-symbols-outlined text-[18px]">smart_toy</span>
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl p-4 shadow-xs relative transition-all ${
                      isUser
                        ? "bg-[#486730] text-white rounded-tr-xs"
                        : "bg-white dark:bg-[#30312d] text-[#1b1c19] dark:text-[#faf9f3] rounded-tl-xs border border-[#c1c9be]/40 dark:border-[#414941]"
                    }`}
                  >
                    {/* User attached image preview */}
                    {m.imageData && (
                      <div className="mb-3 rounded-xl overflow-hidden max-h-48">
                        <img
                          src={m.imageData}
                          alt="Uploaded crop image"
                          className="w-full object-cover"
                        />
                      </div>
                    )}

                    {/* Message text with line formatting */}
                    <div className="text-sm leading-relaxed whitespace-pre-wrap font-sans">
                      {m.text}
                    </div>

                    {/* Pending state indicator */}
                    {m.status === "pending" && (
                      <div className="mt-2 text-xs italic text-[#486730] dark:text-[#aed18f] flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">schedule</span>
                        {t("pending", websiteLanguage)}
                      </div>
                    )}

                    {/* Footer bar for AI responses */}
                    {!isUser && (
                      <div className="mt-3 pt-2 border-t border-[#e3e3dd] dark:border-[#414941] flex flex-col gap-2">
                        <div className="flex items-center justify-between text-xs text-[#414941] dark:text-[#c1c9be]">
                          <button
                            onClick={() => speakMessage(m.id, m.text)}
                            className="flex items-center gap-1 hover:text-[#164525] dark:hover:text-[#a1d4a8] font-semibold transition-colors bg-[#164525]/10 dark:bg-[#a1d4a8]/10 px-2 py-1 rounded-md"
                          >
                            <span className="material-symbols-outlined text-[18px]">
                              {currentlySpeakingId === m.id ? "volume_off" : "volume_up"}
                            </span>
                            <span>{currentlySpeakingId === m.id ? (websiteLanguage === "marathi" ? "थांबवा" : websiteLanguage === "hindi" ? "रोकें" : "Stop") : "Listen (ऐका)"}</span>
                          </button>
                          <span className="text-[10px] opacity-70">{m.timestamp}</span>
                        </div>
                        {/* Human Expert Escalation (if AI is uncertain) */}
                        {(m.text.includes("खात्री नाही") || m.text.includes("not completely sure") || m.text.includes("यकीन नहीं")) && (
                          <div className="mt-3 bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-800 rounded-xl p-4 flex flex-col gap-3 shadow-sm">
                            <div className="flex items-center gap-2">
                              <span className="material-symbols-outlined text-red-600 dark:text-red-400">warning</span>
                              <span className="text-sm text-red-800 dark:text-red-300 font-bold">
                                {websiteLanguage === "marathi" ? "तज्ञांचा सल्ला आवश्यक" : websiteLanguage === "hindi" ? "विशेषज्ञ की सलाह आवश्यक" : "Expert Advice Required"}
                              </span>
                            </div>
                            <p className="text-xs text-red-700 dark:text-red-400 font-medium">
                              {websiteLanguage === "marathi" ? "या प्रश्नासाठी मी अचूक माहिती देऊ शकत नाही. कृपया कृषी तज्ज्ञांशी संपर्क साधा." : websiteLanguage === "hindi" ? "मैं इस प्रश्न के लिए सटीक जानकारी नहीं दे सकता। कृपया कृषि विशेषज्ञ से संपर्क करें।" : "I cannot provide accurate information for this question. Please contact an agriculture expert."}
                            </p>
                            <button
                              onClick={() => alert("Connecting to KVK Expert... (Mock)")}
                              className="w-full bg-red-600 text-white text-sm font-bold px-4 py-3 rounded-lg hover:bg-red-700 transition-colors shadow-md flex justify-center items-center gap-2"
                            >
                              <span className="material-symbols-outlined text-white">support_agent</span>
                              {websiteLanguage === "marathi" ? "कृषी तज्ज्ञांशी बोला" : websiteLanguage === "hindi" ? "कृषि विशेषज्ञ से बात करें" : "Talk to Expert"}
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {isUser && (
                      <span className="block text-[10px] text-white/80 text-right mt-1">
                        {m.timestamp}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Loading / Thinking State */}
            {isLoading && (
              <div className="flex justify-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#2f5d3a] text-white flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]">psychology</span>
                </div>
                <div className="bg-white dark:bg-[#30312d] border border-[#c1c9be]/40 rounded-2xl rounded-tl-xs p-4 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#164525] animate-ping" />
                  <div
                    className="w-2 h-2 rounded-full bg-[#164525] animate-ping"
                    style={{ animationDelay: "0.2s" }}
                  />
                  <div
                    className="w-2 h-2 rounded-full bg-[#164525] animate-ping"
                    style={{ animationDelay: "0.4s" }}
                  />
                  <span className="text-xs text-gray-500 font-medium ml-1">
                    Krishi Setu is analyzing...
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Sticky Bottom Input Area */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#faf9f3] via-[#faf9f3] to-transparent dark:from-[#1b1c19] dark:via-[#1b1c19] pt-8 pb-4 px-4 sm:px-8 z-20">
        <div className="max-w-3xl mx-auto flex flex-col gap-2 relative">
          {/* Voice State Indicators */}
          {voiceState === 'listening' && (
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 flex items-center gap-1.5 h-8 bg-white dark:bg-[#30312d] px-4 py-1 rounded-full shadow-md border border-[#f5bd58] z-30">
              <div className="w-1.5 bg-[#f5bd58] rounded-t-full animate-bounce" style={{ animationDelay: "0.1s", height: "16px" }} />
              <div className="w-1.5 bg-[#f5bd58] rounded-t-full animate-bounce" style={{ animationDelay: "0.2s", height: "24px" }} />
              <div className="w-1.5 bg-[#f5bd58] rounded-t-full animate-bounce" style={{ animationDelay: "0.3s", height: "30px" }} />
              <div className="w-1.5 bg-[#f5bd58] rounded-t-full animate-bounce" style={{ animationDelay: "0.2s", height: "20px" }} />
              <span className="text-xs font-bold text-[#513700] dark:text-[#f5bd58] ml-2">
                {websiteLanguage === 'marathi' ? "ऐकत आहे..." : websiteLanguage === 'hindi' ? "सुन रहा हूँ..." : "Listening..."}
              </span>
            </div>
          )}
          {voiceState === 'unsupported' && (
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-[#f5f4ee] dark:bg-[#30312d] px-4 py-2 rounded-full shadow-md border border-[#c1c9be] z-30 whitespace-nowrap animate-fade-in-up">
              <span className="material-symbols-outlined text-[16px] text-[#414941]">info</span>
              <span className="text-xs font-semibold text-[#1b1c19] dark:text-[#faf9f3]">
                Voice input isn't available here. You can type your question.
              </span>
            </div>
          )}
          {voiceState === 'permission-denied' && (
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-[#f5f4ee] dark:bg-[#30312d] px-4 py-2 rounded-full shadow-md border border-red-300 z-30 whitespace-nowrap animate-fade-in-up">
              <span className="material-symbols-outlined text-[16px] text-red-500">mic_off</span>
              <span className="text-xs font-semibold text-[#1b1c19] dark:text-[#faf9f3]">
                Microphone permission is turned off. You can type your question instead.
              </span>
            </div>
          )}
          {voiceState === 'error' && (
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-[#f5f4ee] dark:bg-[#30312d] px-4 py-2 rounded-full shadow-md border border-red-300 z-30 whitespace-nowrap animate-fade-in-up">
              <span className="material-symbols-outlined text-[16px] text-red-500">warning</span>
              <span className="text-xs font-semibold text-[#1b1c19] dark:text-[#faf9f3]">
                Couldn't understand. Please try again.
              </span>
            </div>
          )}

          {/* Image Selection Preview & Quick Options */}
          {selectedImage && (
            <div className="bg-white dark:bg-[#30312d] p-3 rounded-2xl shadow-lg border border-[#c1c9be] dark:border-[#414941] mb-2 flex flex-col gap-2 relative animate-fade-in-up">
              <div className="flex gap-3">
                <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden shadow-sm shrink-0">
                  <img src={selectedImage} alt="Preview" className="w-full h-full object-cover" />
                  <button
                    onClick={() => setSelectedImage(null)}
                    className="absolute top-0.5 right-0.5 bg-black/70 text-white p-0.5 rounded-full hover:bg-black"
                  >
                    <span className="material-symbols-outlined text-[14px]">close</span>
                  </button>
                </div>
                <div className="flex-1 flex flex-col justify-center">
                  <span className="text-xs font-bold text-[#414941] dark:text-[#c1c9be] mb-1">
                    {websiteLanguage === "marathi" ? "या फोटोमध्ये काय समस्या आहे?" : websiteLanguage === "hindi" ? "इस फोटो में क्या समस्या है?" : "What is the issue in this photo?"}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <button onClick={() => setInputText(websiteLanguage === "marathi" ? "माझ्या पिकाला कीड लागली आहे का?" : websiteLanguage === "hindi" ? "क्या मेरी फसल में कीड़े लगे हैं?" : "Are there pests on my crop?")} className="text-[10px] bg-[#f5f4ee] dark:bg-[#1b1c19] px-2 py-1 rounded-md border border-[#c1c9be]/50 hover:bg-[#e3e3dd]">
                      🐛 {websiteLanguage === "marathi" ? "कीड" : websiteLanguage === "hindi" ? "कीड़े" : "Pest"}
                    </button>
                    <button onClick={() => setInputText(websiteLanguage === "marathi" ? "पानांचा रंग बदलत आहे, काय करावे?" : websiteLanguage === "hindi" ? "पत्तियों का रंग बदल रहा है, क्या करें?" : "Leaf color is changing, what to do?")} className="text-[10px] bg-[#f5f4ee] dark:bg-[#1b1c19] px-2 py-1 rounded-md border border-[#c1c9be]/50 hover:bg-[#e3e3dd]">
                      🍂 {websiteLanguage === "marathi" ? "पानांचा रंग" : websiteLanguage === "hindi" ? "पत्तियों का रंग" : "Leaf Color"}
                    </button>
                    <button onClick={() => setInputText(websiteLanguage === "marathi" ? "मला माहित नाही, कृपया तपासा." : websiteLanguage === "hindi" ? "मुझे नहीं पता, कृपया जांचें।" : "I don't know, please check.")} className="text-[10px] bg-[#f5f4ee] dark:bg-[#1b1c19] px-2 py-1 rounded-md border border-[#c1c9be]/50 hover:bg-[#e3e3dd]">
                      ❓ {websiteLanguage === "marathi" ? "माहित नाही" : websiteLanguage === "hindi" ? "पता नहीं" : "Don't know"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* AI Response Language Selector (Subtle) */}
          <div className="flex justify-end mb-2 mr-2">
            <div className="flex items-center gap-2 bg-[#f5f4ee] dark:bg-[#30312d] px-3 py-1.5 rounded-full border border-[#e3e3dd] dark:border-[#414941] shadow-sm">
              <span className="text-[10px] font-bold text-[#414941] dark:text-[#c1c9be] uppercase">
                AI:
              </span>
              <select
                aria-label={t("aiResponseLanguage", websiteLanguage)}
                value={aiResponseLanguage}
                onChange={(e) => onAiLanguageChange(e.target.value as Language)}
                className="bg-transparent text-xs font-semibold text-[#1b1c19] dark:text-[#faf9f3] outline-none cursor-pointer"
              >
                <option value="marathi">मराठी</option>
                <option value="hindi">हिंदी</option>
                <option value="english">English</option>
              </select>
            </div>
          </div>

          {/* Input Area */}
          <div className="flex flex-col gap-3">
            {/* The Text Input */}
            <div className="bg-white dark:bg-[#30312d] border-2 border-[#c1c9be] dark:border-[#414941] focus-within:border-[#164525] dark:focus-within:border-[#a1d4a8] rounded-[24px] p-2 flex items-center gap-2 shadow-md transition-all">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={websiteLanguage === "marathi" ? "येथे टाईप करा..." : websiteLanguage === "hindi" ? "यहाँ टाइप करें..." : "Type here..."}
                className="flex-1 bg-transparent border-none outline-none font-sans text-base text-[#1b1c19] dark:text-[#faf9f3] placeholder-[#414941]/60 dark:placeholder-[#c1c9be]/60 py-3 px-3 min-w-0"
              />
              {(inputText.trim() || selectedImage) ? (
                <button
                  onClick={handleSend}
                  className="bg-[#164525] text-white p-3 rounded-[16px] hover:bg-[#164525]/90 transition-colors shrink-0 shadow-sm"
                >
                  <span className="material-symbols-outlined text-[24px]">send</span>
                </button>
              ) : null}
            </div>

            {/* Huge Primary Action Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={toggleListening}
                className={`p-4 rounded-[20px] shadow-sm flex flex-col items-center justify-center gap-2 border-2 transition-all ${
                  connectionStatus === "offline"
                    ? "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed dark:bg-gray-800 dark:border-gray-700"
                    : voiceState === 'listening'
                    ? "bg-red-50 border-red-500 text-red-600 animate-pulse"
                    : "bg-[#f5bd58]/20 border-[#f5bd58] text-[#513700] dark:text-[#f5bd58] hover:bg-[#f5bd58]/30"
                }`}
              >
                <span className="material-symbols-outlined text-[36px]">
                  {voiceState === 'listening' ? 'stop' : (connectionStatus === 'offline' ? 'mic_off' : 'mic')}
                </span>
                <span className="font-bold text-sm">
                  {voiceState === 'listening' 
                    ? (websiteLanguage === "marathi" ? "थांबवा" : websiteLanguage === "hindi" ? "रोकें" : "Stop") 
                    : (websiteLanguage === "marathi" ? "बोलण्यासाठी दाबा" : websiteLanguage === "hindi" ? "बोलने के लिए दबाएं" : "Tap to Speak")}
                </span>
              </button>
              
              <button
                onClick={() => fileInputRef.current?.click()}
                className="bg-sky-50 dark:bg-sky-900/20 border-2 border-sky-300 dark:border-sky-700 text-sky-800 dark:text-sky-300 p-4 rounded-[20px] shadow-sm flex flex-col items-center justify-center gap-2 hover:bg-sky-100 dark:hover:bg-sky-900/40 transition-all"
              >
                <span className="material-symbols-outlined text-[36px]">add_a_photo</span>
                <span className="font-bold text-sm">
                  {websiteLanguage === "marathi" ? "फोटो पाठवा" : websiteLanguage === "hindi" ? "फोटो भेजें" : "Send Photo"}
                </span>
              </button>
            </div>
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          {/* Footnote */}
          <div className="text-center mt-1">
            <span className="text-[11px] text-[#414941]/70 dark:text-[#c1c9be]/70">
              Krishi Setu can make mistakes. Verify important agricultural information locally.
            </span>
          </div>
        </div>
      </div>
    </div>


      {/* Right spacer for RightSidebar (conditional) */}
      <div className={`hidden md:block shrink-0 transition-all duration-300 ease-in-out ${isRightSidebarOpen ? 'w-1/5 max-w-[240px] xl:max-w-[280px]' : 'w-0'}`} />
    </main>
  );
};
