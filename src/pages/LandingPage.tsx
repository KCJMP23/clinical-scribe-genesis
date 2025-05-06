
import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { FileText, Database, BarChart3, Shield, Lock } from "lucide-react";

const LandingPage = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <section className="w-full py-12 md:py-24 lg:py-32 bg-gradient-to-b from-primary to-primary/80 text-white">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col items-center justify-center space-y-4 text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-full bg-white flex items-center justify-center">
                <span className="font-bold text-2xl sm:text-3xl text-primary">IC</span>
              </div>
            </div>
            <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
              INTELLIC
            </h1>
            <p className="text-xl md:text-2xl text-white/90 max-w-[700px]">
              Synthetic EHR Notes & Data Generator
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              {user ? (
                <Button asChild size="lg" className="bg-white text-primary hover:bg-white/90">
                  <Link to="/dashboard">Go to Dashboard</Link>
                </Button>
              ) : (
                <>
                  <Button asChild size="lg" className="bg-white text-primary hover:bg-white/90">
                    <Link to="/auth">Get Started</Link>
                  </Button>
                  <Button asChild size="lg" variant="outline" className="bg-transparent border-white text-white hover:bg-white/20">
                    <Link to="/auth">Log In</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="w-full py-12 md:py-24 bg-slate-50">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tighter md:text-4xl">
              Key Features
            </h2>
            <p className="text-muted-foreground md:text-xl max-w-[800px]">
              Generate realistic synthetic clinical data and notes for healthcare training and development
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center p-6 bg-white rounded-xl shadow-sm">
              <div className="p-3 rounded-full bg-primary/10 mb-4">
                <FileText className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-2">Synthetic EHR Notes</h3>
              <p className="text-muted-foreground">
                Generate realistic medical notes with patient history, treatments, and diagnostics.
              </p>
            </div>
            
            <div className="flex flex-col items-center text-center p-6 bg-white rounded-xl shadow-sm">
              <div className="p-3 rounded-full bg-primary/10 mb-4">
                <Database className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-2">Bulk Generation</h3>
              <p className="text-muted-foreground">
                Create large datasets of synthetic patient records for research and development.
              </p>
            </div>
            
            <div className="flex flex-col items-center text-center p-6 bg-white rounded-xl shadow-sm">
              <div className="p-3 rounded-full bg-primary/10 mb-4">
                <BarChart3 className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-2">Generation History</h3>
              <p className="text-muted-foreground">
                Track and revisit your data generation jobs with detailed history records.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="w-full py-12 md:py-24 bg-white">
        <div className="container px-4 md:px-6">
          <div className="grid gap-12 lg:grid-cols-2 items-center">
            <div className="flex flex-col justify-center space-y-4">
              <h2 className="text-3xl font-bold tracking-tighter md:text-4xl">
                Why Choose INTELLIC?
              </h2>
              <p className="text-muted-foreground md:text-xl max-w-[600px]">
                Our platform provides the most realistic synthetic clinical data while maintaining complete privacy and security.
              </p>
              <ul className="space-y-3">
                <li className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />
                  <span>HIPAA-compliant synthetic data generation</span>
                </li>
                <li className="flex items-center gap-2">
                  <Lock className="h-5 w-5 text-primary" />
                  <span>No real patient data used in the process</span>
                </li>
                <li className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  <span>Customizable note templates and patient cohorts</span>
                </li>
                <li className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-primary" />
                  <span>Comprehensive generation history and analytics</span>
                </li>
              </ul>
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                {!user && (
                  <Button asChild size="lg">
                    <Link to="/auth">Create an Account</Link>
                  </Button>
                )}
                <Button asChild size="lg" variant="outline">
                  <a href="#" target="_blank" rel="noopener noreferrer">
                    Learn More
                  </a>
                </Button>
              </div>
            </div>
            <div className="rounded-xl overflow-hidden bg-slate-50 p-6 shadow-sm">
              <div className="space-y-4">
                <h3 className="text-xl font-bold">What Our Users Say</h3>
                <div className="space-y-6">
                  <blockquote className="bg-white p-4 rounded-lg border">
                    <p className="italic">
                      "INTELLIC has revolutionized our medical training program. The synthetic data is incredibly realistic and has helped our students prepare for real-world scenarios."
                    </p>
                    <footer className="mt-2 text-sm font-medium">
                      - Dr. Sarah Johnson, Medical Education Director
                    </footer>
                  </blockquote>
                  <blockquote className="bg-white p-4 rounded-lg border">
                    <p className="italic">
                      "As a healthcare software developer, having access to realistic test data without privacy concerns has accelerated our development process immensely."
                    </p>
                    <footer className="mt-2 text-sm font-medium">
                      - Michael Chen, Healthcare Software Engineer
                    </footer>
                  </blockquote>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full py-6 bg-slate-900 text-slate-300 mt-auto">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center gap-2 mb-4 md:mb-0">
              <div className="h-8 w-8 rounded-full bg-white flex items-center justify-center">
                <span className="font-bold text-sm text-primary">IC</span>
              </div>
              <span className="font-bold">INTELLIC</span>
            </div>
            <div className="text-sm text-slate-400">
              © {new Date().getFullYear()} INTELLIC. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
