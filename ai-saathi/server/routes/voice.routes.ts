/**
 * Voice Routes — Groq Whisper STT + Orpheus TTS
 *
 * Server-side voice endpoints using Groq's high-quality speech models:
 * - POST /api/voice/transcribe — Speech-to-Text (Whisper)
 * - POST /api/voice/synthesize — Text-to-Speech (Orpheus)
 */

import { Router, Request, Response } from 'express';
import { optionalAuth } from '../middleware/auth';

const router = Router();

/**
 * POST /api/voice/transcribe
 * Accepts audio blob (webm/wav/mp3/ogg), returns transcribed text.
 *
 * Body: multipart/form-data with 'audio' file field
 * Returns: { success: true, data: { text: string } }
 */
router.post('/transcribe', optionalAuth, async (req: Request, res: Response, next: any): Promise<void> => {
  try {
    const Groq = (await import('groq-sdk')).default;
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      res.status(500).json({
        success: false,
        error: { code: 'CONFIG_ERROR', message: 'GROQ_API_KEY is not configured' },
      });
      return;
    }

    // Express doesn't parse multipart by default — we read the raw body
    // The frontend will send the audio as a base64 JSON payload for simplicity
    const { audioData, mimeType } = req.body;

    if (!audioData) {
      res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'audioData field is required' },
      });
      return;
    }

    // Convert base64 to buffer
    const cleanBase64 = audioData.replace(/^data:audio\/\w+;base64,/, '');
    const audioBuffer = Buffer.from(cleanBase64, 'base64');

    // Create a File-like object for the Groq SDK
    const ext = (mimeType || 'audio/webm').split('/')[1] || 'webm';
    const file = new File([audioBuffer], `recording.${ext}`, {
      type: mimeType || 'audio/webm',
    });

    const client = new Groq({ apiKey });
    const sttModel = process.env.GROQ_STT_MODEL || 'whisper-large-v3-turbo';

    const transcription = await client.audio.transcriptions.create({
      file,
      model: sttModel,
      response_format: 'json',
    });

    const text = transcription.text || '';

    console.log(`[Voice/STT] Transcribed ${audioBuffer.length} bytes → "${text.substring(0, 80)}..."`);

    res.json({
      success: true,
      data: { text },
    });
  } catch (error: any) {
    console.error('[Voice/STT] Transcription failed:', error?.message || error);
    res.status(500).json({
      success: false,
      error: { code: 'STT_ERROR', message: 'Speech-to-text transcription failed. Please try again.' },
    });
  }
});

/**
 * POST /api/voice/synthesize
 * Accepts text, returns audio data as base64.
 *
 * Body: { text: string }
 * Returns: { success: true, data: { audioData: string, mimeType: string } }
 */
router.post('/synthesize', optionalAuth, async (req: Request, res: Response, next: any): Promise<void> => {
  try {
    const Groq = (await import('groq-sdk')).default;
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      res.status(500).json({
        success: false,
        error: { code: 'CONFIG_ERROR', message: 'GROQ_API_KEY is not configured' },
      });
      return;
    }

    const { text } = req.body;

    if (!text || !text.trim()) {
      res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'text field is required' },
      });
      return;
    }

    const client = new Groq({ apiKey });
    const ttsModel = process.env.GROQ_TTS_MODEL || 'playai-tts';
    const ttsVoice = process.env.GROQ_TTS_VOICE || 'Arista-PlayAI';

    const response = await client.audio.speech.create({
      model: ttsModel,
      voice: ttsVoice,
      input: text.trim(),
      response_format: 'wav',
    });

    // Get audio data as ArrayBuffer → base64
    const arrayBuffer = await response.arrayBuffer();
    const audioBase64 = Buffer.from(arrayBuffer).toString('base64');

    console.log(`[Voice/TTS] Synthesized ${text.length} chars → ${arrayBuffer.byteLength} bytes audio`);

    res.json({
      success: true,
      data: {
        audioData: `data:audio/wav;base64,${audioBase64}`,
        mimeType: 'audio/wav',
      },
    });
  } catch (error: any) {
    console.error('[Voice/TTS] Synthesis failed:', error?.message || error);
    res.status(500).json({
      success: false,
      error: { code: 'TTS_ERROR', message: 'Text-to-speech synthesis failed. Please try again.' },
    });
  }
});

export default router;
