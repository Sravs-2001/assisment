import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { CampaignProvider } from './store/CampaignContext';
import { JobProvider } from './store/JobContext';
import { CampaignList } from './features/campaigns/components/CampaignList';
import { CampaignDetail } from './features/campaigns/components/CampaignDetail';
import { Layout } from './components/layout/Layout';

function App() {
  return (
    <JobProvider>
      <CampaignProvider>
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<CampaignList />} />
              <Route path="/campaigns/:id" element={<CampaignDetail />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </CampaignProvider>
    </JobProvider>
  );
}

export default App;
