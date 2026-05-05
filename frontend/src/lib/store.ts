import { create } from 'zustand';

interface AppState {
  activeCaseId: string | null;
  setActiveCaseId: (id: string | null) => void;
  language: 'en' | 'hi' | 'gu';
  setLanguage: (lang: 'en' | 'hi' | 'gu') => void;
  filters: {
    crop: string | null;
    disease: string | null;
    district: string | null;
    status: string | null;
  };
  setFilter: (key: string, value: string | null) => void;
  resetFilters: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  activeCaseId: null,
  setActiveCaseId: (id) => set({ activeCaseId: id }),
  language: 'en',
  setLanguage: (lang) => set({ language: lang }),
  filters: {
    crop: null,
    disease: null,
    district: null,
    status: null,
  },
  setFilter: (key, value) =>
    set((state) => ({
      filters: { ...state.filters, [key]: value },
    })),
  resetFilters: () =>
    set({
      filters: { crop: null, disease: null, district: null, status: null },
    }),
}));
