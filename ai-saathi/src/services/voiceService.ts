import { Language } from "../types";

export type VoiceState = 'idle' | 'listening' | 'processing' | 'error' | 'unsupported' | 'permission-denied';

export interface SpeechRecognitionOptions {
  language: Language;
  onInterimResult: (text: string) => void;
  onFinalResult: (text: string) => void;
  onError: (error: string) => void;
  onEnd: () => void;
}

export const getLocaleForLanguage = (language: Language): string => {
  switch (language) {
    case 'marathi': return 'mr-IN';
    case 'hindi': return 'hi-IN';
    case 'english':
    default:
      return 'en-IN';
  }
};

class VoiceService {
  private recognition: any = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private currentAudio: HTMLAudioElement | null = null;

  // =========================================================
  // FEATURE DETECTION
  // =========================================================

  public isSpeechRecognitionSupported(): boolean {
    return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
  }

  public isSpeechSynthesisSupported(): boolean {
    return 'speechSynthesis' in window;
  }

  public isMediaRecorderSupported(): boolean {
    return 'MediaRecorder' in window && 'mediaDevices' in navigator;
  }

  // =========================================================
  // SPEECH-TO-TEXT — Groq Whisper Primary, Browser Fallback
  // =========================================================

  public startListening(options: SpeechRecognitionOptions): void {
    // Try Groq Whisper via server-side recording
    if (this.isMediaRecorderSupported()) {
      this.startGroqListening(options);
      return;
    }

    // Fallback to browser Web Speech API
    if (this.isSpeechRecognitionSupported()) {
      this.startBrowserListening(options);
      return;
    }

    options.onError('unsupported');
  }

  /**
   * Groq Whisper STT — Records audio via MediaRecorder, sends to server
   * for high-quality Whisper transcription.
   */
  private async startGroqListening(options: SpeechRecognitionOptions): Promise<void> {
    this.stopListening();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      this.audioChunks = [];
      this.mediaRecorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/ogg',
      });

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };

      this.mediaRecorder.onstop = async () => {
        // Stop all tracks to release the microphone
        stream.getTracks().forEach(track => track.stop());

        if (this.audioChunks.length === 0) {
          options.onError('no-speech');
          options.onEnd();
          return;
        }

        const audioBlob = new Blob(this.audioChunks, {
          type: this.mediaRecorder?.mimeType || 'audio/webm',
        });

        // Convert blob to base64
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64 = reader.result as string;

          try {
            options.onInterimResult('Transcribing...');

            const response = await fetch('/api/voice/transcribe', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                audioData: base64,
                mimeType: audioBlob.type,
              }),
            });

            const result = await response.json();

            if (result.success && result.data?.text) {
              options.onFinalResult(result.data.text);
            } else {
              // Fallback to browser STT if server fails
              console.warn('[Voice] Groq STT failed, trying browser fallback');
              options.onError(result.error?.message || 'transcription-failed');
            }
          } catch (err) {
            console.error('[Voice] Groq STT request failed:', err);
            options.onError('network-error');
          }

          options.onEnd();
        };

        reader.readAsDataURL(audioBlob);
      };

      this.mediaRecorder.onerror = (event: any) => {
        console.error('[Voice] MediaRecorder error:', event.error);
        stream.getTracks().forEach(track => track.stop());
        options.onError('recording-failed');
        options.onEnd();
      };

      this.mediaRecorder.start();
    } catch (err: any) {
      console.error('[Voice] Failed to start recording:', err);
      if (err.name === 'NotAllowedError') {
        options.onError('permission-denied');
      } else {
        // Fallback to browser Web Speech API
        if (this.isSpeechRecognitionSupported()) {
          console.log('[Voice] Falling back to browser Speech Recognition');
          this.startBrowserListening(options);
          return;
        }
        options.onError('recording-failed');
      }
      options.onEnd();
    }
  }

  /**
   * Browser Web Speech API — Fallback STT with interim results.
   */
  private startBrowserListening(options: SpeechRecognitionOptions): void {
    this.stopListening();

    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      this.recognition = new SpeechRecognition();

      this.recognition.lang = getLocaleForLanguage(options.language);
      this.recognition.continuous = true;
      this.recognition.interimResults = true;

      this.recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        if (interimTranscript) {
          options.onInterimResult(interimTranscript);
        }
        if (finalTranscript) {
          options.onFinalResult(finalTranscript);
        }
      };

      this.recognition.onerror = (event: any) => {
        console.error("Speech recognition error:", event.error);
        if (event.error === 'not-allowed') {
          options.onError('permission-denied');
        } else if (event.error === 'no-speech') {
          options.onError('no-speech');
        } else {
          options.onError(event.error);
        }
      };

      this.recognition.onend = () => {
        options.onEnd();
      };

      this.recognition.start();
    } catch (err) {
      console.error("Failed to start speech recognition:", err);
      options.onError('initialization-failed');
    }
  }

  public stopListening(): void {
    // Stop MediaRecorder (Groq path)
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      try {
        this.mediaRecorder.stop();
      } catch (e) {
        // ignore
      }
      this.mediaRecorder = null;
    }

    // Stop browser Speech Recognition
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {
        // ignore
      }
      this.recognition = null;
    }
  }

  // =========================================================
  // TEXT-TO-SPEECH — Groq Orpheus Primary, Browser Fallback
  // =========================================================

  /**
   * Speak text using Groq TTS (primary) with browser SpeechSynthesis fallback.
   */
  public speak(text: string, language: Language, onEnd: () => void): void {
    this.stopSpeaking();

    // Try Groq TTS first (server-side, higher quality)
    this.speakWithGroq(text, language, onEnd).catch((err) => {
      console.warn('[Voice] Groq TTS failed, falling back to browser:', err?.message || err);
      this.speakWithBrowser(text, language, onEnd);
    });
  }

  /**
   * Groq Orpheus TTS — Server-side synthesis, returns audio for playback.
   */
  private async speakWithGroq(text: string, _language: Language, onEnd: () => void): Promise<void> {
    const response = await fetch('/api/voice/synthesize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });

    const result = await response.json();

    if (!result.success || !result.data?.audioData) {
      throw new Error(result.error?.message || 'TTS failed');
    }

    // Play the audio
    const audio = new Audio(result.data.audioData);
    this.currentAudio = audio;

    audio.onended = () => {
      this.currentAudio = null;
      onEnd();
    };

    audio.onerror = () => {
      this.currentAudio = null;
      onEnd();
    };

    await audio.play();
  }

  /**
   * Browser SpeechSynthesis — Fallback TTS.
   */
  private speakWithBrowser(text: string, language: Language, onEnd: () => void): void {
    if (!this.isSpeechSynthesisSupported()) {
      onEnd();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = getLocaleForLanguage(language);

    // Slight adjustments to make it sound a bit more natural if possible
    utterance.rate = 0.95;

    utterance.onend = () => {
      this.currentUtterance = null;
      onEnd();
    };
    utterance.onerror = (e) => {
      console.error("Speech synthesis error", e);
      this.currentUtterance = null;
      onEnd();
    };

    this.currentUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  }

  public stopSpeaking(): void {
    // Stop Groq audio playback
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }

    // Stop browser speech synthesis
    if (this.isSpeechSynthesisSupported()) {
      window.speechSynthesis.cancel();
      this.currentUtterance = null;
    }
  }
}

export const voiceService = new VoiceService();
