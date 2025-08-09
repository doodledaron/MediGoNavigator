// Audio utilities for voice synthesis and feedback

export class AudioUtils {
  private static speechSynthesis = window.speechSynthesis;
  private static voices: SpeechSynthesisVoice[] = [];

  static async initializeVoices(): Promise<void> {
    return new Promise((resolve) => {
      if (this.speechSynthesis.getVoices().length > 0) {
        this.voices = this.speechSynthesis.getVoices();
        resolve();
      } else {
        this.speechSynthesis.addEventListener('voiceschanged', () => {
          this.voices = this.speechSynthesis.getVoices();
          resolve();
        });
      }
    });
  }

  static speak(text: string, options: {
    rate?: number;
    pitch?: number;
    volume?: number;
    voice?: string;
    lang?: string;
  } = {}): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!('speechSynthesis' in window)) {
        reject(new Error('Speech synthesis not supported'));
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      
      // Set options
      utterance.rate = options.rate || 0.8;
      utterance.pitch = options.pitch || 1;
      utterance.volume = options.volume || 1;
      utterance.lang = options.lang || 'en-US';

      // Select voice
      if (options.voice && this.voices.length > 0) {
        const selectedVoice = this.voices.find(voice => 
          voice.name.toLowerCase().includes(options.voice!.toLowerCase())
        );
        if (selectedVoice) {
          utterance.voice = selectedVoice;
        }
      }

      utterance.onend = () => resolve();
      utterance.onerror = (event) => reject(new Error(`Speech synthesis error: ${event.error}`));

      this.speechSynthesis.speak(utterance);
    });
  }

  static stop(): void {
    if (this.speechSynthesis.speaking) {
      this.speechSynthesis.cancel();
    }
  }

  static pause(): void {
    if (this.speechSynthesis.speaking) {
      this.speechSynthesis.pause();
    }
  }

  static resume(): void {
    if (this.speechSynthesis.paused) {
      this.speechSynthesis.resume();
    }
  }

  static getAvailableVoices(): SpeechSynthesisVoice[] {
    return this.voices;
  }

  static isSupported(): boolean {
    return 'speechSynthesis' in window;
  }

  // Elder-friendly announcements
  static announceNavigation(instruction: string): Promise<void> {
    return this.speak(instruction, {
      rate: 0.7,
      pitch: 1,
      volume: 1
    });
  }

  static announceQueueUpdate(position: number, estimatedTime: number): Promise<void> {
    const message = `You are number ${position} in the queue. Estimated waiting time is ${estimatedTime} minutes.`;
    return this.speak(message, {
      rate: 0.7,
      pitch: 1,
      volume: 1
    });
  }

  static announceUrgentNotification(message: string): Promise<void> {
    return this.speak(message, {
      rate: 0.9,
      pitch: 1.1,
      volume: 1
    });
  }

  // Play notification sounds
  static playNotificationSound(type: 'success' | 'warning' | 'error' | 'info' = 'info'): void {
    if (!('AudioContext' in window)) return;

    const audioContext = new AudioContext();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // Different frequencies for different notification types
    const frequencies = {
      success: [523.25, 659.25, 783.99], // C, E, G
      warning: [440, 440], // A, A (repeated)
      error: [392, 349.23], // G, F (descending)
      info: [523.25, 523.25] // C, C (repeated)
    };

    const freq = frequencies[type];
    let currentTime = audioContext.currentTime;

    freq.forEach((frequency, index) => {
      oscillator.frequency.setValueAtTime(frequency, currentTime + index * 0.2);
    });

    gainNode.gain.setValueAtTime(0.3, currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, currentTime + 0.6);

    oscillator.start(currentTime);
    oscillator.stop(currentTime + 0.6);
  }

  // Voice guidance for accessibility
  static enableContinuousGuidance(): void {
    // This would implement continuous voice guidance for users with visual impairments
    // For now, we'll just ensure all interactive elements are announced
    document.addEventListener('focus', (event) => {
      const target = event.target as HTMLElement;
      if (target.dataset.voiceLabel) {
        this.speak(target.dataset.voiceLabel, { rate: 0.8 });
      }
    });
  }

  // Emergency announcement
  static announceEmergency(message: string): Promise<void> {
    // Cancel any ongoing speech
    this.stop();
    
    return this.speak(`ATTENTION: ${message}`, {
      rate: 1,
      pitch: 1.2,
      volume: 1
    });
  }
}

// Initialize voices when the module loads
if (typeof window !== 'undefined') {
  AudioUtils.initializeVoices();
}

export default AudioUtils;
