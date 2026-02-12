import React, { createContext, useContext, useEffect, useState } from 'react';
import { initDB } from './index';

const DBContext = createContext<any>(null);

export const DBProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [db, setDb] = useState<any>(null);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        initDB()
            .then(setDb)
            .catch(setError);
    }, []);

    if (error) {
        return (
            <div style={{ padding: '2rem', color: 'var(--accent-danger)' }}>
                <h1>Database Error</h1>
                <p>{error.message}</p>
            </div>
        );
    }

    if (!db) {
        return (
            <div style={{
                height: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
                gap: '1rem'
            }}>
                <div className="animate-spin" style={{
                    width: '40px',
                    height: '40px',
                    border: '3px solid var(--accent-primary)',
                    borderTopColor: 'transparent',
                    borderRadius: '50%'
                }}></div>
                <p style={{ color: 'var(--text-secondary)' }}>Initializing Awaz Database...</p>
            </div>
        );
    }

    return (
        <DBContext.Provider value={db}>
            {children}
        </DBContext.Provider>
    );
};

export const useDB = () => {
    const context = useContext(DBContext);
    if (context === undefined) {
        throw new Error('useDB must be used within a DBProvider');
    }
    return context;
};
