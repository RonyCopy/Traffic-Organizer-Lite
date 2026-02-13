
const OFFERS_KEY = 'operator_system_offers';
const ACTIVE_OFFER_ID_KEY = 'operator_system_active_offer_id';

export type OfferStatus = 'creating' | 'testing' | 'validated' | 'pre_scale' | 'scaling' | 'paused' | 'not_validated';

export interface Offer {
  id: string;
  name: string;
  status: OfferStatus;
  created_at: string;
  logs: any[];
  planner: any;
  metrics: any;
}

export const offersStorage = {
  getOffers: (): Record<string, Offer> => {
    try {
      const stored = localStorage.getItem(OFFERS_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch (e) {
      console.error("Failed to load offers", e);
      return {};
    }
  },

  getActiveOfferId: (): string | null => {
    return localStorage.getItem(ACTIVE_OFFER_ID_KEY);
  },

  setActiveOfferId: (id: string) => {
    localStorage.setItem(ACTIVE_OFFER_ID_KEY, id);
    window.dispatchEvent(new Event('storage'));
  },

  saveOffer: (offer: Offer) => {
    const offers = offersStorage.getOffers();
    offers[offer.id] = offer;
    localStorage.setItem(OFFERS_KEY, JSON.stringify(offers));
    window.dispatchEvent(new Event('storage'));
  },

  createOffer: (name: string): Offer => {
    const id = `offer_${Date.now()}`;
    const newOffer: Offer = {
      id,
      name,
      status: 'testing',
      created_at: new Date().toISOString().split('T')[0],
      logs: [],
      planner: {},
      metrics: { roi: 0 }
    };
    offersStorage.saveOffer(newOffer);
    offersStorage.setActiveOfferId(id);
    return newOffer;
  },

  updateOfferStatus: (id: string, status: OfferStatus) => {
    const offers = offersStorage.getOffers();
    if (offers[id]) {
      offers[id].status = status;
      localStorage.setItem(OFFERS_KEY, JSON.stringify(offers));
      window.dispatchEvent(new Event('storage'));
    }
  },

  getActiveOffer: (): Offer | null => {
    const activeId = offersStorage.getActiveOfferId();
    if (!activeId) return null;
    return offersStorage.getOffers()[activeId] || null;
  }
};
