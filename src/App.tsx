
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AuthProvider } from "@/contexts/AuthContext";

// Pages
import Auth from "@/pages/Auth";
import Dashboard from "@/pages/Dashboard";
import NotFound from "@/pages/NotFound";
import Patients from "@/pages/Patients";
import PatientDetail from "@/pages/PatientDetail";
import PatientEnhanced from "@/pages/PatientEnhanced";
import NewPatient from "@/pages/NewPatient";
import LandingPage from "@/pages/LandingPage";
import Profile from "@/pages/Profile";
import Settings from "@/pages/Settings";
import Education from "@/pages/Education";
import CourseDetail from "@/pages/CourseDetail";
import CourseManagement from "@/pages/CourseManagement";
import AccreditationCenter from "@/pages/AccreditationCenter";
import MobileOptimized from "@/pages/MobileOptimized";
import DatabaseSeed from "@/pages/DatabaseSeed";
import NoteGeneration from "@/pages/NoteGeneration";
import HealthcareAPI from "@/pages/HealthcareAPI";
import History from "@/pages/History";
import JobDetails from "@/pages/JobDetails";
import Generate from "@/pages/Generate";
import SponsorDashboard from "@/pages/SponsorDashboard";
import Index from "@/pages/Index";

// Video platform pages
import VideosPage from "@/pages/VideosPage";
import VideoPlayerPage from "@/pages/VideoPlayerPage";
import ChannelPage from "@/pages/ChannelPage";

function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/" element={<Navigate to="/videos" />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/patients" element={<Patients />} />
            <Route path="/patients/:id" element={<PatientDetail />} />
            <Route path="/enhanced/:id" element={<PatientEnhanced />} />
            <Route path="/patients/new" element={<NewPatient />} />
            <Route path="/landing" element={<LandingPage />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/education" element={<Education />} />
            <Route path="/course/:id" element={<CourseDetail />} />
            <Route path="/course-management" element={<CourseManagement />} />
            <Route path="/accreditation" element={<AccreditationCenter />} />
            <Route path="/mobile" element={<MobileOptimized />} />
            <Route path="/database-seed" element={<DatabaseSeed />} />
            <Route path="/note-generation" element={<NoteGeneration />} />
            <Route path="/healthcare-api" element={<HealthcareAPI />} />
            <Route path="/history" element={<History />} />
            <Route path="/jobs/:id" element={<JobDetails />} />
            <Route path="/generate" element={<Generate />} />
            <Route path="/sponsor-dashboard" element={<SponsorDashboard />} />
            <Route path="/index" element={<Index />} />
            
            {/* Video Platform Routes */}
            <Route path="/videos" element={<VideosPage />} />
            <Route path="/videos/:videoId" element={<VideoPlayerPage />} />
            <Route path="/channels/:channelId" element={<ChannelPage />} />
            
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
        <Toaster />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
