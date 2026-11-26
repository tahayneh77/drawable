import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { fetchPublicData, type PublicData } from './storage';
import { defaultSiteConfig } from '../data/seedData';

interface SiteDataState extends PublicData {
  loading: boolean;
  refresh: () => Promise<void>;
}

const SiteDataContext = createContext<SiteDataState | null>(null);

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PublicData>({ config: defaultSiteConfig, items: [], source: 'seed' });
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setData(await fetchPublicData());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (data.config.brand.name) document.title = `${data.config.brand.name} — ${data.config.brand.tagline}`;
  }, [data.config.brand.name, data.config.brand.tagline]);

  return <SiteDataContext.Provider value={{ ...data, loading, refresh }}>{children}</SiteDataContext.Provider>;
}

export function useSiteData(): SiteDataState {
  const ctx = useContext(SiteDataContext);
  if (!ctx) throw new Error('useSiteData must be used inside <SiteDataProvider>');
  return ctx;
}
