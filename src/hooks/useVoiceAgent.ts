import { useState, useCallback } from 'react';
import { WebSpeechRecognition } from '../utils/webSpeech';
import { simpleExtractor } from '../ai/simpleExtractor';
import { useDB } from '../db/provider';

export type AgentStatus = 'idle' | 'initializing' | 'recording' | 'processing' | 'error' | 'success';

export const useVoiceAgent = () => {
    const [status, setStatus] = useState<AgentStatus>('idle');
    const [message, setMessage] = useState('');
    const [results, setResults] = useState<any[]>([]);
    const [recognition] = useState(() => new WebSpeechRecognition());
    const db = useDB();

    const processText = useCallback(async (text: string) => {
        setStatus('processing');
        setMessage('Extracting items...');

        // 1. Extract intent from text using simple pattern matching
        const extractedItems = simpleExtractor.extract(text);

        if (extractedItems.length === 0) {
            setStatus('idle');
            setMessage('No items found. Try again.');
            return;
        }

        // 2. Enrich with menu data
        const finalizedItems = [];
        let grandTotal = 0;

        for (const item of extractedItems) {
            if (item.type === 'sale') {
                // Find item in menu by keyword
                const menuItems = await db.menu.find().exec();
                const match = menuItems.find((m: any) =>
                    m.keywords.some((k: string) => item.item.toLowerCase().includes(k.toLowerCase()) || k.toLowerCase().includes(item.item.toLowerCase()))
                );

                if (match) {
                    const qty = item.qty || 1;
                    const price = match.price;
                    finalizedItems.push({
                        itemId: match.id,
                        name: match.name,
                        qty,
                        price,
                        subtotal: qty * price
                    });
                    grandTotal += qty * price;
                } else {
                    // Placeholder for unknown items
                    finalizedItems.push({
                        itemId: 'unknown',
                        name: item.item,
                        qty: item.qty || 1,
                        price: 0,
                        subtotal: 0,
                        unknown: true
                    });
                }
            } else if (item.type === 'expense') {
                // Expenses don't usually need menu lookup, but we can store them
                finalizedItems.push({
                    name: item.item,
                    qty: item.qty || 1,
                    type: 'expense',
                    price: 0
                });
            }
        }

        setResults(finalizedItems);
        setStatus('success');
        setMessage(`Found ${finalizedItems.length} items. Total: ₹${grandTotal}`);

        return { items: finalizedItems, total: grandTotal };
    }, [db]);

    const startRecording = async () => {
        try {
            if (!recognition.isAvailable()) {
                throw new Error('Speech recognition not supported in this browser. Please use Chrome, Edge, or Safari.');
            }

            setStatus('recording');
            setMessage('Listening... Speak clearly!');

            // Start Web Speech Recognition
            const text = await recognition.transcribe();
            console.log('Transcription result:', text);

            if (!text || text.trim() === '') {
                setStatus('idle');
                setMessage('No speech detected. Click to try again.');
                return;
            }

            setMessage(`Heard: "${text}"`);

            await processText(text);
        } catch (e: any) {
            setStatus('error');

            // Show user-friendly error message
            const errorMsg = e.message || 'Unknown error occurred';
            setMessage(errorMsg);
            console.error('Recording error:', e);

            // Auto-reset to idle after 3 seconds so user can try again
            setTimeout(() => {
                if (status === 'error') {
                    setStatus('idle');
                    setMessage('');
                }
            }, 3000);
        }
    };

    const stopRecording = async () => {
        // With Web Speech API, stopping is handled automatically
        // This function is kept for compatibility with the button interface
        recognition.stop();
    };

    return {
        status,
        message,
        results,
        startRecording,
        stopRecording,
        processText
    };
};
