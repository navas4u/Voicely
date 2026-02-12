export class AudioRecorder {
    private mediaRecorder: MediaRecorder | null = null;
    private audioChunks: Blob[] = [];

    async start() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

            // Use a more compatible format
            const mimeType = MediaRecorder.isTypeSupported('audio/webm')
                ? 'audio/webm'
                : 'audio/ogg';

            this.mediaRecorder = new MediaRecorder(stream, { mimeType });
            this.audioChunks = [];

            this.mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    this.audioChunks.push(event.data);
                }
            };

            this.mediaRecorder.start();
            console.log('Recording started with format:', mimeType);
        } catch (error) {
            console.error('Failed to start recording:', error);
            throw error;
        }
    }

    async stop(): Promise<Blob> {
        return new Promise((resolve, reject) => {
            if (!this.mediaRecorder) {
                reject(new Error('MediaRecorder not initialized'));
                return;
            }

            this.mediaRecorder.onstop = () => {
                if (this.audioChunks.length === 0) {
                    console.warn('No audio chunks recorded');
                }

                const audioBlob = new Blob(this.audioChunks, { type: this.mediaRecorder!.mimeType });
                console.log('Audio blob created:', audioBlob.size, 'bytes, type:', audioBlob.type);
                resolve(audioBlob);

                // Stop all tracks to release the microphone
                this.mediaRecorder?.stream.getTracks().forEach(track => track.stop());
            };

            this.mediaRecorder.stop();
        });
    }

    static async decodeAudio(blob: Blob): Promise<Float32Array> {
        try {
            console.log('Decoding audio blob:', blob.size, 'bytes');

            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            const arrayBuffer = await blob.arrayBuffer();

            console.log('Array buffer size:', arrayBuffer.byteLength);

            if (arrayBuffer.byteLength === 0) {
                throw new Error('Empty audio buffer');
            }

            const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
            console.log('Audio decoded successfully:', audioBuffer.duration, 'seconds');

            // Get mono channel
            const channelData = audioBuffer.getChannelData(0);
            return channelData;
        } catch (error) {
            console.error('Audio decoding failed:', error);
            throw new Error(`Failed to decode audio: ${error}`);
        }
    }
}
