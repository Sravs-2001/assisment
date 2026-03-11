import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Save, AlertTriangle } from 'lucide-react';
import { fetchCampaignById, updateCampaignDetail } from '../api';
import type { Campaign } from '../types';
import { useCampaignContext } from '../../../store/CampaignContext';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../../components/ui/Tabs';
import { CampaignAssets } from './CampaignAssets';
import { CampaignPerformance } from './CampaignPerformance';

export const CampaignDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { refresh } = useCampaignContext();

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Campaign>>({});
  const [isSaving, setIsSaving] = useState(false);
  
  // Validation state
  const [nameError, setNameError] = useState('');

  const isDirty = Object.keys(formData).some(
    (k) => formData[k as keyof Campaign] !== campaign?.[k as keyof Campaign]
  );

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const data = await fetchCampaignById(id);
        setCampaign(data);
      } catch (err: any) {
        setError(err.message || 'Error fetching campaign');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  useEffect(() => {
    const onUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes!';
      }
    };
    window.addEventListener('beforeunload', onUnload);
    return () => window.removeEventListener('beforeunload', onUnload);
  }, [isDirty]);

  const handleChange = (field: keyof Campaign, val: any) => {
    if (field === 'name') {
      if (typeof val === 'string' && !val.trim()) {
        setNameError('Name is required');
      } else {
        setNameError('');
      }
    }
    setFormData(prev => ({ ...prev, [field]: val }));
  };

  const handleSave = async () => {
    if (!id || !campaign) return;
    if (nameError) return;
    
    setIsSaving(true);
    try {
      const updated = await updateCampaignDetail(id, formData);
      setCampaign(updated);
      setFormData({});
      refresh(); // Sync global store
    } catch (err: any) {
      alert(`Save failed: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) return <div className="p-8 flex items-center justify-center text-slate-600 dark:text-slate-400"><Loader2 className="animate-spin w-8 h-8 mr-2" /></div>;
  if (error || !campaign) return <div className="p-8 text-red-500">Error: {error}</div>;

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">{campaign.name}</h1>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="assets">Assets</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <Card>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-semibold">Campaign Details</h3>
              {isDirty && (
                <div className="flex items-center gap-4 text-amber-500 text-sm animate-in fade-in slide-in-from-top-1">
                  <AlertTriangle className="w-4 h-4" /> Unsaved changes
                  <Button size="sm" onClick={handleSave} isLoading={isSaving} disabled={!!nameError}>
                    <Save className="w-4 h-4 mr-2" /> Save Changes
                  </Button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Campaign Name</label>
                  <Input 
                    value={formData.name ?? campaign.name} 
                    onChange={e => handleChange('name', e.target.value)}
                    error={nameError}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Status</label>
                  <select 
                    className="flex h-10 w-full rounded-md border border-slate-400 dark:border-slate-700 bg-slate-200/50 dark:bg-slate-800/50 px-3 py-2 text-sm text-slate-800 dark:text-slate-200 outline-none focus:ring-2 focus:ring-primary-500"
                    value={formData.status ?? campaign.status}
                    onChange={(e) => handleChange('status', e.target.value as Campaign['status'])}
                  >
                    <option value="draft">Draft</option>
                    <option value="active">Active</option>
                    <option value="paused">Paused</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Budget ($)</label>
                  <Input 
                    type="number"
                    value={formData.budget ?? campaign.budget} 
                    onChange={e => handleChange('budget', parseFloat(e.target.value))}
                  />
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="assets">
          <CampaignAssets campaignId={campaign.id} />
        </TabsContent>

        <TabsContent value="performance">
          <CampaignPerformance campaignId={campaign.id} />
        </TabsContent>

      </Tabs>
    </div>
  );
};
