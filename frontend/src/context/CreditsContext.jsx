import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const CreditsContext = createContext(null);

// Credit costs for different features - ALL FREE!
export const CREDIT_COSTS = {
  app_generation: 0,
  image_generation: 0,
  video_generation: 0,
  template_use: 0,
};

export const CreditsProvider = ({ children }) => {
  const [credits, setCredits] = useState(1000);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch credits from backend
  const fetchCredits = useCallback(async () => {
    try {
      const response = await fetch(`${API}/credits`, {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setCredits(data.credits);
      }
    } catch (error) {
      console.error('Failed to fetch credits:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Use credits for a feature
  const useCredits = useCallback(async (feature, customAmount = null) => {
    const amount = customAmount || CREDIT_COSTS[feature] || 1;
    
    if (credits < amount) {
      toast.error(`Insufficient credits. You need ${amount} credits for this action.`);
      return false;
    }

    try {
      const response = await fetch(`${API}/credits/use`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ amount, feature }),
      });

      if (response.ok) {
        const data = await response.json();
        setCredits(data.credits);
        return true;
      } else if (response.status === 402) {
        toast.error('Insufficient credits. Please upgrade your plan.');
        return false;
      } else {
        toast.error('Failed to process credits');
        return false;
      }
    } catch (error) {
      console.error('Failed to use credits:', error);
      toast.error('Failed to process credits');
      return false;
    }
  }, [credits]);

  // Check if user has enough credits
  const hasEnoughCredits = useCallback((feature, customAmount = null) => {
    const amount = customAmount || CREDIT_COSTS[feature] || 1;
    return credits >= amount;
  }, [credits]);

  // Update credits (for local state management)
  const updateCredits = useCallback((newCredits) => {
    setCredits(newCredits);
  }, []);

  // Refresh credits from server
  const refreshCredits = useCallback(() => {
    fetchCredits();
  }, [fetchCredits]);

  useEffect(() => {
    fetchCredits();
  }, [fetchCredits]);

  return (
    <CreditsContext.Provider
      value={{
        credits,
        isLoading,
        useCredits,
        hasEnoughCredits,
        updateCredits,
        refreshCredits,
        CREDIT_COSTS,
      }}
    >
      {children}
    </CreditsContext.Provider>
  );
};

export const useCredits = () => {
  const context = useContext(CreditsContext);
  if (!context) {
    throw new Error('useCredits must be used within a CreditsProvider');
  }
  return context;
};

export default CreditsContext;
