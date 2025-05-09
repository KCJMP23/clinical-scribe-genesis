
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Dashboard from '@/pages/Dashboard';
import PatientDetail from '@/pages/PatientDetail';
import PatientEnhanced from '@/pages/PatientEnhanced';
import Patients from '@/pages/Patients';
import Generate from '@/pages/Generate';
import History from '@/pages/History';
import NewPatient from '@/pages/NewPatient';
import Settings from '@/pages/Settings';
import Profile from '@/pages/Profile';
import JobDetails from '@/pages/JobDetails';
import NotFound from '@/pages/NotFound';
import Auth from '@/pages/Auth';
import NoteGeneration from '@/pages/NoteGeneration';
import DatabaseSeed from '@/pages/DatabaseSeed';
import HealthcareAPI from '@/pages/HealthcareAPI';
import LandingPage from '@/pages/LandingPage';
import { AuthProvider } from '@/contexts/AuthContext';
import Education from '@/pages/Education';
import CourseDetail from '@/pages/CourseDetail';
import CourseManagement from '@/pages/CourseManagement';
import SponsorDashboard from '@/pages/SponsorDashboard';
import AccreditationCenter from '@/pages/AccreditationCenter';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/patients" element={<Patients />} />
          <Route path="/patients/new" element={<NewPatient />} />
          <Route path="/patients/:id" element={<PatientDetail />} />
          <Route path="/patients/:id/enhanced" element={<PatientEnhanced />} />
          <Route path="/generate" element={<Generate />} />
          <Route path="/history" element={<History />} />
          <Route path="/history/job/:id" element={<JobDetails />} />
          <Route path="/note-generation" element={<NoteGeneration />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/database-seed" element={<DatabaseSeed />} />
          <Route path="/healthcare-api" element={<HealthcareAPI />} />
          {/* Education & CME Routes */}
          <Route path="/education" element={<Education />} />
          <Route path="/education/course/:id" element={<CourseDetail />} />
          <Route path="/course-management" element={<CourseManagement />} />
          <Route path="/sponsor-dashboard" element={<SponsorDashboard />} />
          <Route path="/accreditation" element={<AccreditationCenter />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
