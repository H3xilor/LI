import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { initDatabase } from '../services/DatabaseService';

interface DatabaseContextType {
  isInitialized: boolean;
  initializing: boolean;
  error: string | null;
}

const DatabaseContext = createContext<DatabaseContextType | undefined>(undefined);

export function DatabaseProvider({ children }: { children: ReactNode }) {
  const [isInitialized, setIsInitialized] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        setInitializing(true);
        setError(null);
        const success = await initDatabase();
        setIsInitialized(success);
        if (!success) {
          setError('Nu am putut inițializa baza de date');
        }
      } catch (err) {
        console.error('Eroare la inițializare:', err);
        setError('A apărut o eroare la inițializare');
        setIsInitialized(false);
      } finally {
        setInitializing(false);
      }
    };

    initializeApp();
  }, []);

  const value: DatabaseContextType = {
    isInitialized,
    initializing,
    error,
  };

  return (
    <DatabaseContext.Provider value={value}>
      {children}
    </DatabaseContext.Provider>
  );
}

export function useDatabase() {
  const context = useContext(DatabaseContext);
  if (context === undefined) {
    throw new Error('useDatabase must be used within a DatabaseProvider');
  }
  return context;
}
