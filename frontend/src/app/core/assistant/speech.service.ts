import { Injectable, inject, signal } from '@angular/core';
import { LanguageService } from '../i18n/language.service';

interface SpeechRecognitionEventLike extends Event {
  results: {
    [index: number]: {
      [index: number]: { transcript: string };
      isFinal: boolean;
    };
  };
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
}

@Injectable({ providedIn: 'root' })
export class SpeechService {
  private readonly language = inject(LanguageService);
  private recognition: SpeechRecognitionLike | null = null;
  private queueSentences: string[] = [];
  private queueId = 0;

  readonly isSpeaking = signal(false);
  readonly isPaused = signal(false);
  readonly activeSentenceIndex = signal(-1);
  readonly activeTrackId = signal('');

  start(onText: (text: string) => void, onError: (message: string) => void, onEnd: () => void): void {
    const speechWindow = window as typeof window & {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Recognition = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!Recognition) {
      onError(this.unsupportedMessage());
      return;
    }

    this.recognition = new Recognition();
    this.recognition.lang = this.language.locale();
    this.recognition.continuous = false;
    this.recognition.interimResults = false;
    this.recognition.onresult = event => {
      const text = event.results[0]?.[0]?.transcript?.trim();
      if (text) onText(text);
    };
    this.recognition.onerror = event => onError(this.errorMessage(event.error));
    this.recognition.onend = onEnd;

    try {
      this.recognition.start();
    } catch {
      onError(this.errorMessage('not-allowed'));
    }
  }

  stop(): void {
    this.recognition?.stop();
  }

  speak(text: string, onEnd?: () => void): void {
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      onEnd?.();
      return;
    }
    this.queueId++;
    this.queueSentences = [];
    this.activeTrackId.set('');
    this.activeSentenceIndex.set(-1);
    window.speechSynthesis.cancel();
    const utterance = this.createUtterance(text);
    this.isSpeaking.set(true);
    this.isPaused.set(false);
    utterance.onend = () => {
      this.isSpeaking.set(false);
      this.isPaused.set(false);
      onEnd?.();
    };
    utterance.onerror = () => {
      this.isSpeaking.set(false);
      this.isPaused.set(false);
      onEnd?.();
    };
    window.speechSynthesis.speak(utterance);
  }

  speakQueue(sentences: string[], trackId: string, startIndex = 0): void {
    const clean = sentences.map(s => s.trim()).filter(Boolean);
    if (clean.length === 0 || !('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      this.stopSpeaking();
      return;
    }
    const runId = ++this.queueId;
    this.queueSentences = clean;
    this.activeTrackId.set(trackId);
    window.speechSynthesis.cancel();
    this.isSpeaking.set(true);
    this.isPaused.set(false);
    this.playQueueAt(Math.max(0, startIndex), runId);
  }

  playSingleStep(sentence: string, index: number, trackId: string): void {
    const clean = sentence.trim();
    if (!clean || !('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) return;
    const runId = ++this.queueId;
    this.queueSentences = [clean];
    this.activeTrackId.set(trackId);
    this.activeSentenceIndex.set(index);
    window.speechSynthesis.cancel();
    this.isSpeaking.set(true);
    this.isPaused.set(false);
    const utterance = this.createUtterance(clean);
    const done = () => {
      if (this.queueId !== runId) return;
      this.isSpeaking.set(false);
      this.isPaused.set(false);
      this.activeSentenceIndex.set(-1);
    };
    utterance.onend = done;
    utterance.onerror = done;
    window.speechSynthesis.speak(utterance);
  }

  pause(): void {
    if ('speechSynthesis' in window && this.isSpeaking()) {
      window.speechSynthesis.pause();
      this.isPaused.set(true);
    }
  }

  resume(): void {
    if ('speechSynthesis' in window && this.isPaused()) {
      window.speechSynthesis.resume();
      this.isPaused.set(false);
    }
  }

  stopSpeaking(): void {
    this.queueId++;
    this.queueSentences = [];
    this.isSpeaking.set(false);
    this.isPaused.set(false);
    this.activeSentenceIndex.set(-1);
    this.activeTrackId.set('');
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }

  private playQueueAt(index: number, runId: number): void {
    if (this.queueId !== runId || index >= this.queueSentences.length) {
      if (this.queueId === runId) {
        this.isSpeaking.set(false);
        this.isPaused.set(false);
        this.activeSentenceIndex.set(-1);
      }
      return;
    }
    this.activeSentenceIndex.set(index);
    const utterance = this.createUtterance(this.queueSentences[index]);
    utterance.onend = () => this.playQueueAt(index + 1, runId);
    utterance.onerror = () => this.playQueueAt(index + 1, runId);
    window.speechSynthesis.speak(utterance);
  }

  private createUtterance(text: string): SpeechSynthesisUtterance {
    const utterance = new SpeechSynthesisUtterance(text);
    const langCode = this.language.language();
    utterance.lang = this.language.locale();
    utterance.rate = 0.94;
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(candidate =>
      candidate.lang.toLowerCase().startsWith(langCode)
    ) ?? voices.find(candidate =>
      candidate.lang.toLowerCase().includes('-in')
    );
    if (preferred) utterance.voice = preferred;
    return utterance;
  }

  private unsupportedMessage(): string {
    switch (this.language.language()) {
      case 'hi': return 'इस डिवाइस पर आवाज़ पहचान उपलब्ध नहीं है। कृपया टेक्स्ट से प्रश्न लिखें।';
      case 'en': return 'Voice recognition is unavailable on this device. Please type your question.';
      default: return 'આ ઉપકરણ પર વૉઇસ ઓળખ ઉપલબ્ધ નથી. કૃપા કરીને ટેક્સ્ટ લખો.';
    }
  }

  private errorMessage(error: string): string {
    const permissionDenied = error === 'not-allowed' || error === 'service-not-allowed';
    if (permissionDenied) {
      switch (this.language.language()) {
        case 'hi': return 'माइक्रोफोन की अनुमति नहीं मिली। कृपया ब्राउज़र सेटिंग में अनुमति दें।';
        case 'en': return 'Microphone permission was denied. Please enable it in browser settings.';
        default: return 'માઇક્રોફોનની મંજૂરી મળી નથી. બ્રાઉઝર સેટિંગમાં મંજૂરી આપો.';
      }
    }
    switch (this.language.language()) {
      case 'hi': return 'आवाज़ सुनने में समस्या हुई। फिर प्रयास करें या टेक्स्ट लिखें।';
      case 'en': return 'Voice recognition could not complete. Try again or type the question.';
      default: return 'વૉઇસ ઓળખમાં સમસ્યા આવી. ફરી પ્રયાસ કરો અથવા ટેક્સ્ટ લખો.';
    }
  }
}
