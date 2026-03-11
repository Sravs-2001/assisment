import { useState, useEffect } from 'react';

export interface MetricPoint {
  date: string;
  impressions: number;
  clicks: number;
}

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export const useCampaignMetrics = (campaignId: string) => {
  const [data, setData] = useState<MetricPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const fetchMetrics = async () => {
      setLoading(true);
      setError(null);
      await delay(1500); // Simulate network

      // Random error handle
      if (Math.random() < 0.1) {
        if (mounted) setError('Simulated failure while fetching metrics.');
        if (mounted) setLoading(false);
        return;
      }

      // Empty state sim
      if (Math.random() < 0.1) {
        if (mounted) setData([]);
        if (mounted) setLoading(false);
        return;
      }

      // Generate random data
      const simData: MetricPoint[] = Array.from({ length: 7 }, (_, i) => ({
        date: new Date(Date.now() - (6 - i) * 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        impressions: Math.floor(Math.random() * 10000) + 5000,
        clicks: Math.floor(Math.random() * 1000) + 100,
      }));

      if (mounted) {
        setData(simData);
        setLoading(false);
      }
    };
    
    fetchMetrics();
    return () => { mounted = false; };
  }, [campaignId]);

  return { data, loading, error };
};
