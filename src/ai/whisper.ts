import { pipeline } from '@xenova/transformers';

class TranscriptionService {
    private transcriber: any = null;
    private modelName = 'Xenova/whisper-tiny.en';
    private isInitializing = false;
    private useWebSpeechAPI = false;
    private initError: string | null = null;

    async init(onProgress?: (progress: any) => void) {
        if (this.transcriber || this.useWebSpeechAPI) return;
        if (this.isInitializing) {
            // Wait for ongoing initialization
            while (this.isInitializing) {
                await new Promise(resolve => setTimeout(resolve, 100));
            }
            return;
        }

        try {
            this.isInitializing = true;
            console.log('Loading Whisper model from Hugging Face...');

            this.transcriber = await pipeline('automatic-speech-recognition', this.modelName, {
                progress_callback: onProgress,
                // Add cache configuration
                cache_dir: './.cache',
            });

            console.log('Whisper model loaded successfully');
        } catch (error: any) {
            console.error('Failed to load Whisper model:', error);
            this.initError = error.message;

            // Fallback to Web Speech API
            if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
                console.log('Falling back to Web Speech API');
                this.useWebSpeechAPI = true;
            } else {
                throw new Error('Speech recognition not available. Please check your internet connection and try again.');
            }
        } finally {
            this.isInitializing = false;
        }
    }

    async transcribe(audioData: Float32Array): Promise<string> {
        try {
            if (!this.transcriber && !this.useWebSpeechAPI) {
                await this.init();
            }

            // Use Web Speech API fallback if Whisper failed
            if (this.useWebSpeechAPI) {
                console.log('Using Web Speech API for transcription');
                return await this.transcribeWithWebSpeech(audioData);
            }

            console.log('Starting Whisper transcription with audio data length:', audioData.length);

            const result = await this.transcriber(audioData, {
                chunk_length_s: 30,
                stride_length_s: 5,
                language: 'english',
                task: 'transcribe',
            });

            console.log('Transcription complete:', result);
            return result.text.trim();
        } catch (error) {
            console.error('Whisper transcription error:', error);
            throw new Error(`Transcription failed: ${error}`);
        }
    }

    private async transcribeWithWebSpeech(audioData: Float32Array): Promise<string> {
        // Note: Web Speech API works with live audio streams, not pre-recorded audio
        // This is a limitation - we'll return a helpful message
        throw new Error('Web Speech API requires live recording. Please use browser\'s built-in speech recognition or fix network connection for Whisper model.');
    }
}

export const transcriptionService = new TranscriptionService();
