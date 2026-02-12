import { createRxDatabase, addRxPlugin } from 'rxdb';
import { getRxStorageDexie } from 'rxdb/plugins/storage-dexie';
import { wrappedValidateAjvStorage } from 'rxdb/plugins/validate-ajv';
import { menuSchema, transactionSchema } from './schemas';
import { RxDBDevModePlugin } from 'rxdb/plugins/dev-mode';

// Add dev mode plugin in development
if (import.meta.env.DEV) {
    addRxPlugin(RxDBDevModePlugin);
}

let dbPromise: Promise<any> | null = null;

export const initDB = async () => {
    if (dbPromise) return dbPromise;

    dbPromise = (async () => {
        const db = await createRxDatabase({
            name: 'awazdb',
            storage: wrappedValidateAjvStorage({
                storage: getRxStorageDexie()
            }),
            multiInstance: false, // Prevent cross-device conflicts
            eventReduce: true,
            ignoreDuplicate: true
        });

        await db.addCollections({
            menu: {
                schema: menuSchema
            },
            transactions: {
                schema: transactionSchema
            }
        });

        // Seed initial data if empty
        try {
            const menuCount = await db.menu.find().exec();
            if (menuCount.length === 0) {
                await db.menu.bulkInsert([
                    { id: 'item_001', name: 'Chicken Biryani', keywords: ['biryani', 'briyani', 'rice', 'chicken rice'], price: 150, category: 'Food' },
                    { id: 'item_002', name: 'Masala Tea', keywords: ['tea', 'chai', 'chaya', 'cha', 'masala tea'], price: 15, category: 'Drinks' },
                    { id: 'item_003', name: 'Black Coffee', keywords: ['coffee', 'kapi', 'black coffee'], price: 20, category: 'Drinks' },
                    { id: 'item_004', name: 'Ginger Tea', keywords: ['ginger tea', 'inchi tea', 'ginger'], price: 18, category: 'Drinks' },
                    { id: 'item_005', name: 'Parotta', keywords: ['parotta', 'porotta', 'bread'], price: 12, category: 'Food' }
                ]);
            }
        } catch (error) {
            console.error('Error seeding menu data:', error);
        }

        return db;
    })();

    return dbPromise;
};
