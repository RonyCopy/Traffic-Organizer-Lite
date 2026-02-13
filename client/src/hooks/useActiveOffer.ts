
import { useState, useEffect } from 'react';
import { offersStorage, Offer } from '../utils/offersStorage';

export function useActiveOffer() {
  const [activeOffer, setActiveOffer] = useState<Offer | null>(offersStorage.getActiveOffer());

  useEffect(() => {
    const handleStorage = () => {
      setActiveOffer(offersStorage.getActiveOffer());
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  return activeOffer;
}
