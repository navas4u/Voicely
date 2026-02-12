import type { RxJsonSchema } from 'rxdb';

export const menuSchema: RxJsonSchema<any> = {
    title: 'menu schema',
    version: 0,
    description: 'hotel menu items',
    primaryKey: 'id',
    type: 'object',
    properties: {
        id: { type: 'string', maxLength: 100 },
        name: { type: 'string' },
        keywords: {
            type: 'array',
            items: { type: 'string' }
        },
        price: { type: 'number' },
        category: { type: 'string' }
    },
    required: ['id', 'name', 'price', 'keywords']
};

export const transactionSchema: RxJsonSchema<any> = {
    title: 'transaction schema',
    version: 0,
    description: 'sales and expenses',
    primaryKey: 'id',
    type: 'object',
    properties: {
        id: { type: 'string', maxLength: 100 },
        items: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    itemId: { type: 'string' },
                    name: { type: 'string' },
                    qty: { type: 'number' },
                    price: { type: 'number' }
                }
            }
        },
        total: { type: 'number' },
        type: { type: 'string', enum: ['sale', 'expense'] },
        timestamp: { type: 'number' },
        note: { type: 'string' }
    },
    required: ['id', 'total', 'type', 'timestamp']
};
