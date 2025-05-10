
import { RouterProvider, createBrowserRouter } from "react-router-dom";
import Index from "./pages/Index";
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
import { Layout } from './components/layout/Layout';

const router = createBrowserRouter([
  {
    path: "/",
    element: <Dashboard />,
    errorElement: <NotFound />,
  },
  {
    path: "/dashboard",
    element: <Dashboard />,
  },
  {
    path: "/patients",
    element: <Patients />,
  },
  {
    path: "/patient/:id",
    element: <PatientDetail />,
  },
  {
    path: "/patient-enhanced/:id",
    element: <PatientEnhanced />,
  },
  {
    path: "/generate",
    element: <Generate />,
  },
  {
    path: "/generator",
    element: <NoteGeneration />,
  },
  {
    path: "/fhir-browser",
    element: <FhirBrowser />,
  },
  {
    path: "/healthcare-api",
    element: <HealthcareAPI />,
  },
  {
    path: "/settings",
    element: <Settings />,
  },
  {
    path: "/profile",
    element: <Profile />,
  },
  {
    path: "/history",
    element: <History />,
  },
  {
    path: "/job/:id",
    element: <JobDetails />,
  },
  {
    path: "/database-seed",
    element: <DatabaseSeed />,
  },
  {
    path: "/auth",
    element: <Auth />,
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);

function App() {
  return (
    <RouterProvider router={router} />
  );
}

export default App;
