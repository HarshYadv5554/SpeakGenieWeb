export interface SpeechTranscriptionResult {
  transcript: string;
  startedAt: number;
  endedAt: number;
}

export type SegmentCallback = (segment: string) => void;

// Web Speech API types (not fully standardized, so define locally)
interface SpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  readonly transcript: string;
  readonly confidence: number;
}

interface SpeechRecognitionResultList {
  readonly length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionEvent extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
  readonly error: string;
  readonly message: string;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

/**
 * Wrapper around the browser SpeechRecognition API to collect a continuous
 * transcript while a call is in progress. Falls back gracefully when the API
 * is unavailable so the rest of the call workflow can continue.
 */
export class SpeechTranscriber {
  private recognition: SpeechRecognitionInstance | null = null;
  private transcriptParts: string[] = [];
  private isActive = false;
  private startedAt = 0;
  private onSegmentCallback: SegmentCallback | null = null;
  private lastInterimSegment: string | null = null;
  private stopResolver: ((result: SpeechTranscriptionResult) => void) | null = null;
  private stopTimeout: number | null = null;

  constructor(language: string = 'en-US') {
    const windowWithSpeech = window as Window & {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRecognitionCtor = windowWithSpeech.SpeechRecognition || windowWithSpeech.webkitSpeechRecognition;

    if (SpeechRecognitionCtor) {
      const recognition = new SpeechRecognitionCtor();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = language;

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];

          if (result.isFinal) {
            const transcript = result[0]?.transcript?.trim?.();
            if (transcript) {
              console.debug('[SpeechTranscriber] Final segment:', transcript);
              this.transcriptParts.push(transcript);
              this.onSegmentCallback?.(transcript);
            }
            this.lastInterimSegment = null;
          } else {
            const interim = result[0]?.transcript?.trim?.();
            if (interim && interim !== this.lastInterimSegment) {
              console.debug('[SpeechTranscriber] Interim transcript:', interim);
              this.lastInterimSegment = interim;
            }
          }
        }
      };

      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        console.warn('[SpeechTranscriber] Speech recognition error:', event.error);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          this.stop();
        }
      };

      recognition.onend = () => {
        this.isActive = false;
        this.resolveStop();
      };

      this.recognition = recognition;
    } else {
      console.warn('[SpeechTranscriber] SpeechRecognition API is not supported in this browser.');
    }
  }

  public start(onSegment?: SegmentCallback) {
    if (!this.recognition) {
      return false;
    }

    this.transcriptParts = [];
    this.startedAt = Date.now();
    this.onSegmentCallback = onSegment ?? null;
    this.lastInterimSegment = null;
    this.clearStopWait();

    try {
      console.info('[SpeechTranscriber] Starting speech recognition');
      this.recognition.start();
      this.isActive = true;
      return true;
    } catch (error) {
      console.error('[SpeechTranscriber] Failed to start recognition:', error);
      return false;
    }
  }

  private composeResult(): SpeechTranscriptionResult {
    let transcript = this.transcriptParts.join(' ').trim();
    if (!transcript && this.lastInterimSegment) {
      transcript = this.lastInterimSegment.trim();
    }

    if (transcript) {
      console.info('[SpeechTranscriber] Final transcript collected:', transcript);
    } else {
      console.warn('[SpeechTranscriber] No transcript collected during session.');
    }

    return {
      transcript,
      startedAt: this.startedAt,
      endedAt: Date.now(),
    };
  }

  private clearStopWait() {
    if (this.stopTimeout !== null) {
      window.clearTimeout(this.stopTimeout);
      this.stopTimeout = null;
    }
    this.stopResolver = null;
  }

  private resolveStop() {
    if (this.stopResolver) {
      const resolver = this.stopResolver;
      this.clearStopWait();
      this.isActive = false;
      resolver(this.composeResult());
    }
  }

  public stop(): Promise<SpeechTranscriptionResult> {
    if (!this.recognition) {
      return Promise.resolve(this.composeResult());
    }

    if (!this.isActive) {
      return Promise.resolve(this.composeResult());
    }

    // Store reference to recognition for use in Promise
    const recognition = this.recognition;

    return new Promise((resolve) => {
      this.stopResolver = resolve;
      try {
        recognition.stop();
      } catch (error) {
        console.warn('[SpeechTranscriber] Error stopping recognition:', error);
        this.resolveStop();
        return;
      }

      // Safeguard: resolve even if onend never fires.
      this.stopTimeout = window.setTimeout(() => {
        console.warn('[SpeechTranscriber] Stop timeout elapsed without onend event.');
        this.resolveStop();
      }, 1500);
    });
  }

  public isSupported(): boolean {
    return Boolean(this.recognition);
  }

  public getTranscript(): string {
    return this.transcriptParts.join(' ').trim();
  }
}
