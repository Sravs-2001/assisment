import type { Campaign, CampaignFilterOptions } from '../types';
import { getStoredCampaigns, updateStoredCampaign, deleteStoredCampaigns } from './mockData';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));



export const fetchCampaigns = async (
  options?: CampaignFilterOptions
): Promise<Campaign[]> => {
  await delay(800); // Simulate network latency

  let data = getStoredCampaigns();

  if (options?.status && options.status.length > 0) {
    data = data.filter((item) => options.status!.includes(item.status));
  }

  if (options?.search) {
    const q = options.search.toLowerCase();
    data = data.filter((item) => item.name.toLowerCase().includes(q));
  }

  return data;
};

export const fetchCampaignById = async (id: string): Promise<Campaign> => {
  await delay(600);

  const cmp = getStoredCampaigns().find((c) => c.id === id);
  if (!cmp) throw new Error('Campaign not found');
  return cmp;
};

export const updateCampaignStatus = async (
  ids: string[],
  status: Campaign['status']
): Promise<void> => {
  await delay(1200);

  ids.forEach((id) => updateStoredCampaign(id, { status }));
};

export const deleteCampaigns = async (ids: string[]): Promise<void> => {
  await delay(1000);
  deleteStoredCampaigns(ids);
};

export const updateCampaignDetail = async (
  id: string,
  updates: Partial<Campaign>
): Promise<Campaign> => {
  await delay(1000);
  return updateStoredCampaign(id, updates);
};
