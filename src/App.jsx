import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/Dashboard';
import PrintQRCodes from './pages/PrintQRCodes';
import PrinterManagement from './pages/PrinterManagement';
import PrintHistory from './pages/PrintHistory';
import RejectedCodes from './pages/RejectedCodes';
import SignIn from './pages/SignIn';
import ProtectedRoute from './routes/ProtectedRoute';
import CSVUpload from './pages/CSVUpload';
import Template from './pages/template';
import GenerateCodes from './pages/GenerateCodes';
import GenerateCSV from './pages/GenerateCSV';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/signin" replace />} />
      <Route path="/signin" element={<SignIn />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<DashboardLayout />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="upload" element={<CSVUpload />} />
          <Route path="print" element={<PrintQRCodes />} />
          <Route path="printers" element={<PrinterManagement />} />
          <Route path="history" element={<PrintHistory />} />
          <Route path="rejected" element={<RejectedCodes />} />
          <Route path="generateCodes" element={<GenerateCodes />} />
          <Route path="/master/template" element={<Template />} />
          <Route path="generateCSV" element={<GenerateCSV />} />

        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/signin" replace />} />
    </Routes>
  );
}

export default App;
