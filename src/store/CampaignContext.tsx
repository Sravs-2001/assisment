import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import type { Campaign, CampaignFilterOptions } from '../features/campaigns/types';
import { fetchCampaigns, updateCampaignStatus, deleteCampaigns } from '../features/campaigns/api';

interface CampaignContextValue {
  campaigns: Campaign[];
  loading: boolean;
  error: string | null;
  filters: CampaignFilterOptions;
  setFilters: (f: CampaignFilterOptions) => void;
  refresh: () => Promise<void>;
  updateStatusOptimistic: (ids: string[], status: Campaign['status']) => Promise<void>;
  deleteOptimistic: (ids: string[]) => Promise<void>;
}

const CampaignContext = createContext<CampaignContextValue | undefined>(undefined);

export const CampaignProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [filters, setFilters] = useState<CampaignFilterOptions>({
    status: [],
    search: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchCampaigns(filters);
      setCampaigns(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch campaigns');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateStatusOptimistic = async (ids: string[], status: Campaign['status']) => {
    // Snapshot
    const previous = [...campaigns];
    // Optimistic UI updates
    setCampaigns(prev => prev.map(c => ids.includes(c.id) ? { ...c, status } : c));
    try {
      // Simulate backend delay/fail
      await updateCampaignStatus(ids, status);
    } catch (err: any) {
      // Revert if failed
      setCampaigns(previous);
      throw err; // Give consumer chance to show error
    }
  };

  const deleteOptimistic = async (ids: string[]) => {
    const previous = [...campaigns];
    setCampaigns(prev => prev.filter(c => !ids.includes(c.id)));
    try {
      await deleteCampaigns(ids);
    } catch (err: any) {
      setCampaigns(previous);
      throw err;
    }
  };

  return (
    <CampaignContext.Provider value={{
      campaigns,
      loading,
      error,
      filters,
      setFilters,
      refresh: loadData,
      updateStatusOptimistic,
      deleteOptimistic,
    }}>
      {children}
    </CampaignContext.Provider>
  );
};

export const useCampaignContext = () => {
  const ctx = useContext(CampaignContext);
  if (!ctx) throw new Error("useCampaignContext within CampaignProvider");
  return ctx;
};
