import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Loader2, AlertCircle } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { useCampaignMetrics } from '../hooks/useCampaignMetrics';
import { Button } from '../../../components/ui/Button';

export const CampaignPerformance: React.FC<{ campaignId: string }> = ({ campaignId }) => {
  const { data, loading, error } = useCampaignMetrics(campaignId);

  if (loading) {
    return (
      <Card className="flex flex-col items-center justify-center p-12 text-slate-600 dark:text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary-500" />
        <p>Loading performance metrics...</p>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="flex flex-col items-center justify-center p-12 text-slate-600 dark:text-slate-400">
        <AlertCircle className="w-8 h-8 text-red-500 mb-4" />
        <p className="text-red-400 mb-4">Error loading data: {error}</p>
        <Button variant="secondary" onClick={() => window.location.reload()}>Retry</Button>
      </Card>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center p-12 text-slate-600 dark:text-slate-400">
        <p>No performance data available for this timeframe.</p>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6">
      <Card>
        <h4 className="text-lg font-semibold mb-6">Impressions vs Clicks (Last 7 Days)</h4>
        <div className="h-64 sm:h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorImpressions" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="date" stroke="#64748b" tick={{fill: '#64748b'}} tickLine={false} axisLine={false} dy={10} />
              <YAxis stroke="#64748b" tick={{fill: '#64748b'}} tickLine={false} axisLine={false} dx={-10} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', color: '#f1f5f9' }}
                itemStyle={{ color: '#f1f5f9' }}
              />
              <Area type="monotone" dataKey="impressions" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorImpressions)" />
              <Area type="monotone" dataKey="clicks" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorClicks)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
};
