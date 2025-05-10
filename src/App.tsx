
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Layout } from './components/layout/Layout';
import Dashboard from "./pages/Dashboard";
import Patients from "./pages/Patients";
import PatientDetail from "./pages/PatientDetail";
import PatientEnhanced from "./pages/PatientEnhanced";
import Generate from "./pages/Generate";
import NoteGeneration from "./pages/NoteGeneration";
import HealthcareAPI from "./pages/HealthcareAPI";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";
import History from "./pages/History";
import JobDetails from "./pages/JobDetails";
import NotFound from "./pages/NotFound";
import DatabaseSeed from "./pages/DatabaseSeed";
import Auth from "./pages/Auth";
import FhirBrowser from "./pages/FhirBrowser";
import Index from "./pages/Index";
import SearchResults from "./pages/SearchResults";

// Create router with layout wrapper for each route
const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <Layout>
        <Index />
      </Layout>
    ),
    errorElement: (
      <Layout>
        <NotFound />
      </Layout>
    ),
  },
  {
    path: "/dashboard",
    element: (
      <Layout>
        <Dashboard />
      </Layout>
    ),
  },
  {
    path: "/patients",
    element: (
      <Layout>
        <Patients />
      </Layout>
    ),
  },
  {
    path: "/patient/:id",
    element: (
      <Layout>
        <PatientDetail />
      </Layout>
    ),
  },
  {
    path: "/patient-enhanced/:id",
    element: (
      <Layout>
        <PatientEnhanced />
      </Layout>
    ),
  },
  {
    path: "/generate",
    element: (
      <Layout>
        <Generate />
      </Layout>
    ),
  },
  {
    path: "/generator",
    element: (
      <Layout>
        <NoteGeneration />
      </Layout>
    ),
  },
  {
    path: "/fhir-browser",
    element: (
      <Layout>
        <FhirBrowser />
      </Layout>
    ),
  },
  {
    path: "/healthcare-api",
    element: (
      <Layout>
        <HealthcareAPI />
      </Layout>
    ),
  },
  {
    path: "/settings",
    element: (
      <Layout>
        <Settings />
      </Layout>
    ),
  },
  {
    path: "/profile",
    element: (
      <Layout>
        <Profile />
      </Layout>
    ),
  },
  {
    path: "/history",
    element: (
      <Layout>
        <History />
      </Layout>
    ),
  },
  {
    path: "/job/:id",
    element: (
      <Layout>
        <JobDetails />
      </Layout>
    ),
  },
  {
    path: "/database-seed",
    element: (
      <Layout>
        <DatabaseSeed />
      </Layout>
    ),
  },
  {
    path: "/search",
    element: (
      <Layout>
        <SearchResults />
      </Layout>
    ),
  },
  {
    path: "/patients/new",
    element: (
      <Layout>
        <div className="space-y-6">
          <h1 className="text-2xl font-bold">Add New Patient</h1>
          <p className="text-muted-foreground">Create a new patient record</p>
          {/* This is a placeholder. The actual component would be implemented separately */}
          <div className="border rounded-lg p-6">
            <p className="text-center text-muted-foreground">Patient form would go here</p>
          </div>
        </div>
      </Layout>
    ),
  },
  {
    path: "/auth",
    element: <Auth />,
  },
  {
    path: "*",
    element: (
      <Layout>
        <NotFound />
      </Layout>
    ),
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
