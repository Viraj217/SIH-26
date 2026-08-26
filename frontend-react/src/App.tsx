import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AppShell from './components/layout/AppShell';

import Dashboard from './pages/Dashboard';
import Applications from './pages/Applications';
import ApplicationDetail from './pages/ApplicationDetail';
import DocumentOCR from './pages/DocumentOCR';
import BlueprintScanner from './pages/BlueprintScanner';
import PhotoAnalyzer from './pages/PhotoAnalyzer';
import LabCompliance from './pages/LabCompliance';
import VideoInspector from './pages/VideoInspector';
import Evaluators from './pages/Evaluators';
import ComplianceCenter from './pages/ComplianceCenter';
import Analytics from './pages/Analytics';
import RagSearch from './pages/RagSearch';
import InstituteCompliance from './pages/InstituteCompliance';

function App() {
  return (
    <Router>
      <AppShell>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/applications" element={<Applications />} />
          <Route path="/applications/:id" element={<ApplicationDetail />} />
          <Route path="/documents" element={<DocumentOCR />} />
          <Route path="/blueprint" element={<BlueprintScanner />} />
          <Route path="/photo" element={<PhotoAnalyzer />} />
          <Route path="/compliance" element={<LabCompliance />} />
          <Route path="/video" element={<VideoInspector />} />
          <Route path="/evaluators" element={<Evaluators />} />
          <Route path="/compliance-center" element={<ComplianceCenter />} />
          <Route path="/rag-search" element={<RagSearch />} />
          <Route path="/institute-compliance" element={<InstituteCompliance />} />
          <Route path="/analytics" element={<Analytics />} />
        </Routes>
      </AppShell>
    </Router>
  );
}

export default App;
