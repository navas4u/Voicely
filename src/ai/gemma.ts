import * as webllm from "@mlc-ai/web-llm";

class ExtractionService {
    private engine: webllm.MLCEngine | null = null;
    private modelId = "gemma-2b-it-q4f16_1-MLC"; // Quantized Gemma 2B
    private isInitializing = false;

    async init(onProgress?: (report: webllm.InitProgressReport) => void) {
        if (this.engine) return;
        if (this.isInitializing) {
            // Wait for ongoing initialization
            while (this.isInitializing) {
                await new Promise(resolve => setTimeout(resolve, 100));
            }
            return;
        }

        try {
            this.isInitializing = true;
            this.engine = await webllm.CreateMLCEngine(this.modelId, {
                initProgressCallback: onProgress,
            });
        } finally {
            this.isInitializing = false;
        }
    }

    async extract(text: string): Promise<any[]> {
        if (!this.engine) await this.init();

        const systemPrompt = `You are a "Hotel Billing Agent." Extract data into JSON.
1. Identify Type: "Sale" (customer order) or "Expense" (buying supplies).
2. Entities: Extract item and quantity. If no quantity is mentioned, assume 1.
3. Languages: Understand English, Hindi, Tamil, Malayalam, and Arabic scripts/transliteration.
4. Constraint: Output ONLY a JSON array. No conversational text.

Example: "Rendu tea, one biryani" -> [{"item": "tea", "qty": 2, "type": "sale"}, {"item": "biryani", "qty": 1, "type": "sale"}]`;

        const messages: webllm.ChatCompletionMessageParam[] = [
            { role: "system", content: systemPrompt },
            { role: "user", content: text },
        ];

        const reply = await this.engine?.chat.completions.create({
            messages,
            temperature: 0, // Keep it deterministic
        });

        const content = reply?.choices[0].message.content || "[]";

        try {
            // Clean up potential markdown formatting if LLM ignores constraint
            const jsonStr = content.substring(content.indexOf('['), content.lastIndexOf(']') + 1);
            return JSON.parse(jsonStr);
        } catch (e) {
            console.error("Failed to parse JSON from LLM:", content);
            return [];
        }
    }
}

export const extractionService = new ExtractionService();
