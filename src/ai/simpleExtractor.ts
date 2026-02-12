// Simple pattern-based extraction without AI models
export class SimpleExtractor {
    extract(text: string): any[] {
        const items: any[] = [];
        const lowerText = text.toLowerCase();

        // Common quantity words mapping
        const quantityMap: Record<string, number> = {
            'one': 1, 'a': 1, 'an': 1,
            'two': 2, 'couple': 2,
            'three': 3,
            'four': 4,
            'five': 5,
            'six': 6,
            'seven': 7,
            'eight': 8,
            'nine': 9,
            'ten': 10
        };

        // Split by common separators
        const segments = lowerText.split(/\s+and\s+|,\s*/);

        for (const segment of segments) {
            const trimmed = segment.trim();
            if (!trimmed) continue;

            // Try to extract quantity and item
            let qty = 1;
            let itemName = trimmed;

            // Check for number at start (e.g., "2 teas")
            const numberMatch = trimmed.match(/^(\d+)\s+(.+)/);
            if (numberMatch) {
                qty = parseInt(numberMatch[1]);
                itemName = numberMatch[2];
            } else {
                // Check for word quantities (e.g., "two teas")
                for (const [word, num] of Object.entries(quantityMap)) {
                    if (trimmed.startsWith(word + ' ')) {
                        qty = num;
                        itemName = trimmed.substring(word.length + 1);
                        break;
                    }
                }
            }

            items.push({
                item: itemName.trim(),
                qty,
                type: 'sale'
            });
        }

        return items;
    }
}

export const simpleExtractor = new SimpleExtractor();
