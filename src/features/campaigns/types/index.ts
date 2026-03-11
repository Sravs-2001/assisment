export type CampaignStatus = 'draft' | 'active' | 'paused' | 'completed';

export interface Campaign {
  id: string;
  name: string;
  status: CampaignStatus;
  budget: number;
  spent: number;
  startDate: string;
  endDate: string;
  createdAt: string;
}

export interface CampaignFilterOptions {
  status?: CampaignStatus[];
  search?: string;
}
