// Alternative implementation using Web Speech API directly
export class WebSpeechRecognition {
    private recognition: any = null;
    private isListening = false;

    constructor() {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (SpeechRecognition) {
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = 'en-US';
            this.recognition.maxAlternatives = 1;
        }
    }

    isAvailable(): boolean {
        return this.recognition !== null;
    }

    async transcribe(): Promise<string> {
        if (!this.recognition) {
            throw new Error('Speech recognition not supported in this browser');
        }

        return new Promise((resolve, reject) => {
            let hasResult = false;

            this.recognition.onresult = (event: any) => {
                hasResult = true;
                const transcript = event.results[0][0].transcript;
                console.log('Speech recognized:', transcript);
                resolve(transcript);
            };

            this.recognition.onerror = (event: any) => {
                console.error('Speech recognition error:', event.error);

                // Provide user-friendly error messages
                let errorMessage = '';
                switch (event.error) {
                    case 'network':
                        errorMessage = 'Network error. Please check your internet connection and try again.';
                        break;
                    case 'no-speech':
                        errorMessage = 'No speech detected. Please speak more clearly and try again.';
                        break;
                    case 'audio-capture':
                        errorMessage = 'Microphone error. Please check your microphone and try again.';
                        break;
                    case 'not-allowed':
                        errorMessage = 'Microphone permission denied. Please allow microphone access.';
                        break;
                    case 'aborted':
                        errorMessage = 'Speech recognition was aborted. Please try again.';
                        break;
                    default:
                        errorMessage = `Speech recognition error: ${event.error}. Please try again.`;
                }

                reject(new Error(errorMessage));
            };

            this.recognition.onend = () => {
                this.isListening = false;

                // If no result was received, it might have timed out
                if (!hasResult) {
                    console.log('Speech recognition ended without result');
                }
            };

            try {
                this.recognition.start();
                this.isListening = true;
                console.log('Speech recognition started');
            } catch (error) {
                reject(error);
            }
        });
    }

    stop() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
        }
    }
}
