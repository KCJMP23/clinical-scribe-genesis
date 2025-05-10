
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { AuthProvider } from './contexts/AuthContext'
import { Toaster } from "@/components/ui/toaster"
import { Layout } from './components/layout/Layout'

createRoot(document.getElementById("root")!).render(
  <AuthProvider>
    <Layout>
      <App />
    </Layout>
    <Toaster />
  </AuthProvider>
);
