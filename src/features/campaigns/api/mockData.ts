import type { Campaign } from '../types';

const generateMockCampaigns = (): Campaign[] => {
  const statuses: Campaign['status'][] = ['draft', 'active', 'paused', 'completed'];
  
  return Array.from({ length: 50 }, (_, i) => ({
    id: `cmp_${i + 1}`,
    name: `Campaign ${i + 1}`,
    status: statuses[Math.floor(Math.random() * statuses.length)],
    budget: Math.floor(Math.random() * 50000) + 1000,
    spent: Math.floor(Math.random() * 10000),
    startDate: new Date(Date.now() - Math.random() * 10000000000).toISOString(),
    endDate: new Date(Date.now() + Math.random() * 10000000000).toISOString(),
    createdAt: new Date().toISOString(),
  }));
};

let mockCampaigns = generateMockCampaigns();

// Reset for tests if needed
export const resetMockCampaigns = () => {
  mockCampaigns = generateMockCampaigns();
};

export const getStoredCampaigns = () => [...mockCampaigns];

// Simple in-memory mutation
export const updateStoredCampaign = (id: string, partial: Partial<Campaign>) => {
  const index = mockCampaigns.findIndex(c => c.id === id);
  if (index !== -1) {
    mockCampaigns[index] = { ...mockCampaigns[index], ...partial };
    return mockCampaigns[index];
  }
  throw new Error('Campaign not found');
};

export const deleteStoredCampaigns = (ids: string[]) => {
  mockCampaigns = mockCampaigns.filter(c => !ids.includes(c.id));
};
