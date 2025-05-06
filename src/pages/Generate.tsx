
import { Layout } from "@/components/layout/Layout";
import { GenerateForm } from "@/components/generate/GenerateForm";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info, Lock } from "lucide-react";
import { CodeBlock } from "@/components/CodeBlock";
import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import { ScrollArea } from "@/components/ui/scroll-area";
import MobileOptimized from "./MobileOptimized";

export default function Generate() {
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const apiEndpoint = `https://bixrhplprtjjhivcgvfs.supabase.co/functions/v1/generate-clinical-note`;
  
  const apiExampleCode = `// Example: Generate a clinical note via API
fetch('${apiEndpoint}', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_SUPABASE_ANON_KEY' // or user JWT token
  },
  body: JSON.stringify({
    patientId: '123e4567-e89b-12d3-a456-426614174000',
    noteType: 'SOAP Note',
    saveToDatabase: false // Optional, defaults to true
  })
})
.then(response => response.json())
.then(data => {
  console.log('Generated note:', data.note);
})
.catch(error => console.error('Error:', error));
`;

  const fhirExampleCode = `// Example: Generate a note from FHIR data
fetch('${apiEndpoint}', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_SUPABASE_ANON_KEY' // or user JWT token
  },
  body: JSON.stringify({
    fhirBundle: {
      resourceType: 'Bundle',
      type: 'collection',
      entry: [
        {
          resource: {
            resourceType: 'Patient',
            id: 'example-patient-id',
            name: [{ given: ['John'], family: 'Doe' }],
            gender: 'male',
            birthDate: '1970-01-01'
          }
        },
        // Add condition, medication, and other resources...
      ]
    },
    noteType: 'SOAP Note',
    saveToDatabase: false
  })
})
.then(response => response.json())
.then(data => {
  console.log('Generated note:', data.note);
})
.catch(error => console.error('Error:', error));
`;

  const batchExampleCode = `// Example: Generate notes for multiple patients at once
fetch('${apiEndpoint}', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_SUPABASE_ANON_KEY' // or user JWT token
  },
  body: JSON.stringify({
    patientIds: [
      '123e4567-e89b-12d3-a456-426614174000',
      '223e4567-e89b-12d3-a456-426614174001',
      '323e4567-e89b-12d3-a456-426614174002'
    ],
    noteType: 'Progress Note',
    batch: true,
    saveToDatabase: true
  })
})
.then(response => response.json())
.then(data => {
  console.log('Generated notes:', data.results);
  console.log('Total successful:', data.successfulNotes);
})
.catch(error => console.error('Error:', error));
`;

  // Authentication check for protected features
  if (!user && window.location.hash === '#ui-generator') {
    return (
      <Layout>
        <div className="page-container">
          <div className="page-header">
            <h1 className="page-title">Authentication Required</h1>
            <p className="page-description">
              Please sign in to access the note generation features
            </p>
          </div>
          
          <div className="mt-8">
            <Alert variant="warning">
              <Lock className="h-4 w-4" />
              <AlertTitle>Authentication Required</AlertTitle>
              <AlertDescription>
                You need to be signed in to generate and store clinical notes. This ensures proper data attribution and security.
              </AlertDescription>
            </Alert>
            
            <div className="mt-4 flex justify-center">
              <Button onClick={() => window.location.href = '/auth'}>
                Sign In / Register
              </Button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="page-container">
        <div className="page-header">
          <h1 className="page-title">Generate Clinical Data</h1>
          <p className="page-description">
            Configure and generate synthetic patient data and clinical notes. Save templates for reuse!
          </p>
        </div>
        
        <Tabs defaultValue="ui-generator">
          <TabsList className={`mb-4 ${isMobile ? 'w-full' : ''}`}>
            <TabsTrigger value="ui-generator" className={isMobile ? "flex-1" : ""}>UI Generator</TabsTrigger>
            <TabsTrigger value="api-docs" className={isMobile ? "flex-1" : ""}>API Documentation</TabsTrigger>
          </TabsList>
          
          <TabsContent value="ui-generator">
            {!user ? (
              <Alert variant="warning">
                <Info className="h-4 w-4" />
                <AlertTitle>Limited Functionality</AlertTitle>
                <AlertDescription>
                  Sign in to save generated notes to your account, create reusable templates, and access all features.
                </AlertDescription>
              </Alert>
            ) : null}
            <GenerateForm />
          </TabsContent>
          
          <TabsContent value="api-docs">
            <div className="space-y-6">
              <Card>
                <CardHeader className={isMobile ? 'pb-3' : ''}>
                  <CardTitle className={isMobile ? 'text-lg' : ''}>Programmatic Access (RESTful API)</CardTitle>
                  <CardDescription>
                    Access the clinical note generation functionality via REST API
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertTitle>API Authentication</AlertTitle>
                    <AlertDescription>
                      API requests must include a valid Supabase authentication token in the Authorization header.
                    </AlertDescription>
                  </Alert>
                  
                  <div className="space-y-2">
                    <h3 className={`${isMobile ? 'text-base' : 'text-lg'} font-medium`}>Endpoint</h3>
                    <ScrollArea className={isMobile ? 'h-12' : ''}>
                      <p className="font-mono bg-muted p-2 rounded-md overflow-x-auto whitespace-nowrap">
                        POST {apiEndpoint}
                      </p>
                    </ScrollArea>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className={`${isMobile ? 'text-base' : 'text-lg'} font-medium`}>Method 1: Generate note using patient ID</h3>
                    <p className={isMobile ? 'text-sm' : ''}>Generate a clinical note for an existing patient in the database.</p>
                    <div className={isMobile ? 'max-h-[200px]' : ''}>
                      <CodeBlock code={apiExampleCode} language="javascript" />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className={`${isMobile ? 'text-base' : 'text-lg'} font-medium`}>Method 2: Generate note using FHIR data</h3>
                    <p className={isMobile ? 'text-sm' : ''}>Generate a clinical note from a FHIR bundle without requiring the patient to exist in the database.</p>
                    <div className={isMobile ? 'max-h-[200px]' : ''}>
                      <CodeBlock code={fhirExampleCode} language="javascript" />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className={`${isMobile ? 'text-base' : 'text-lg'} font-medium`}>Method 3: Batch generate notes for multiple patients</h3>
                    <p className={isMobile ? 'text-sm' : ''}>Generate the same type of note for multiple patients at once.</p>
                    <div className={isMobile ? 'max-h-[200px]' : ''}>
                      <CodeBlock code={batchExampleCode} language="javascript" />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className={`${isMobile ? 'text-base' : 'text-lg'} font-medium`}>Request Parameters</h3>
                    <ScrollArea className={isMobile ? 'h-[300px]' : ''}>
                      <div className="border rounded-md">
                        <table className="min-w-full divide-y">
                          <thead>
                            <tr className="bg-muted">
                              <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Parameter</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Type</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Description</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y">
                            <tr>
                              <td className="px-4 py-2 font-mono text-sm">patientId</td>
                              <td className="px-4 py-2 text-sm">string</td>
                              <td className="px-4 py-2 text-sm">ID of the patient in the database (required for Method 1)</td>
                            </tr>
                            <tr>
                              <td className="px-4 py-2 font-mono text-sm">patientIds</td>
                              <td className="px-4 py-2 text-sm">string[]</td>
                              <td className="px-4 py-2 text-sm">Array of patient IDs for batch generation (required for Method 3)</td>
                            </tr>
                            <tr>
                              <td className="px-4 py-2 font-mono text-sm">batch</td>
                              <td className="px-4 py-2 text-sm">boolean</td>
                              <td className="px-4 py-2 text-sm">Whether to process as a batch request (set to true for Method 3)</td>
                            </tr>
                            <tr>
                              <td className="px-4 py-2 font-mono text-sm">noteType</td>
                              <td className="px-4 py-2 text-sm">string</td>
                              <td className="px-4 py-2 text-sm">Type of clinical note to generate (SOAP Note, Progress Note, etc.)</td>
                            </tr>
                            <tr>
                              <td className="px-4 py-2 font-mono text-sm">templateData</td>
                              <td className="px-4 py-2 text-sm">object</td>
                              <td className="px-4 py-2 text-sm">Optional template data to override database values</td>
                            </tr>
                            <tr>
                              <td className="px-4 py-2 font-mono text-sm">saveToDatabase</td>
                              <td className="px-4 py-2 text-sm">boolean</td>
                              <td className="px-4 py-2 text-sm">Whether to save the generated note to the database (default: true)</td>
                            </tr>
                            <tr>
                              <td className="px-4 py-2 font-mono text-sm">fhirBundle</td>
                              <td className="px-4 py-2 text-sm">object</td>
                              <td className="px-4 py-2 text-sm">FHIR bundle containing patient data (required for Method 2)</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </ScrollArea>
                  </div>
                  
                  <MobileOptimized
                    className="space-y-2"
                    mobileClassName="space-y-4"
                  >
                    <h3 className={`${isMobile ? 'text-base' : 'text-lg'} font-medium`}>Response Format</h3>
                    
                    {isMobile ? (
                      <>
                        <div className="space-y-2">
                          <p className="mb-1 text-sm">For single note generation:</p>
                          <ScrollArea className="h-[200px]">
                            <pre className="bg-muted p-3 rounded-md overflow-x-auto text-xs">
                              {JSON.stringify({
                                "success": true,
                                "note": {
                                  "id": "123e4567-e89b-12d3-a456-426614174000",
                                  "patient_id": "123e4567-e89b-12d3-a456-426614174000",
                                  "type": "SOAP Note",
                                  "title": "SOAP Note - 5/6/2025",
                                  "content": "S: Patient reports...",
                                  "created_at": "2025-05-06T12:00:00.000Z"
                                }
                              }, null, 2)}
                            </pre>
                          </ScrollArea>
                        </div>
                        
                        <div className="space-y-2">
                          <p className="mb-1 text-sm">For batch note generation:</p>
                          <ScrollArea className="h-[200px]">
                            <pre className="bg-muted p-3 rounded-md overflow-x-auto text-xs">
                              {JSON.stringify({
                                "success": true,
                                "results": [
                                  {
                                    "patientId": "123e4567-e89b-12d3-a456-426614174000",
                                    "success": true,
                                    "noteId": "abc-123-456",
                                    "error": null
                                  },
                                  {
                                    "patientId": "223e4567-e89b-12d3-a456-426614174001",
                                    "success": true,
                                    "noteId": "def-456-789",
                                    "error": null
                                  },
                                  {
                                    "patientId": "323e4567-e89b-12d3-a456-426614174002",
                                    "success": false,
                                    "noteId": null,
                                    "error": "Patient data incomplete"
                                  }
                                ],
                                "totalProcessed": 3,
                                "successfulNotes": 2
                              }, null, 2)}
                            </pre>
                          </ScrollArea>
                        </div>
                      </>
                    ) : (
                      <>
                        <p className="mb-2">For single note generation:</p>
                        <pre className="bg-muted p-3 rounded-md overflow-x-auto">
                          {JSON.stringify({
                            "success": true,
                            "note": {
                              "id": "123e4567-e89b-12d3-a456-426614174000",
                              "patient_id": "123e4567-e89b-12d3-a456-426614174000",
                              "type": "SOAP Note",
                              "title": "SOAP Note - 5/6/2025",
                              "content": "S: Patient reports...",
                              "created_at": "2025-05-06T12:00:00.000Z"
                            }
                          }, null, 2)}
                        </pre>
                        
                        <p className="mt-4 mb-2">For batch note generation:</p>
                        <pre className="bg-muted p-3 rounded-md overflow-x-auto">
                          {JSON.stringify({
                            "success": true,
                            "results": [
                              {
                                "patientId": "123e4567-e89b-12d3-a456-426614174000",
                                "success": true,
                                "noteId": "abc-123-456",
                                "error": null
                              },
                              {
                                "patientId": "223e4567-e89b-12d3-a456-426614174001",
                                "success": true,
                                "noteId": "def-456-789",
                                "error": null
                              },
                              {
                                "patientId": "323e4567-e89b-12d3-a456-426614174002",
                                "success": false,
                                "noteId": null,
                                "error": "Patient data incomplete"
                              }
                            ],
                            "totalProcessed": 3,
                            "successfulNotes": 2
                          }, null, 2)}
                        </pre>
                      </>
                    )}
                  </MobileOptimized>

                  <div className="p-3 border border-yellow-200 bg-yellow-50 rounded-md mt-4">
                    <h3 className={`${isMobile ? 'text-base' : ''} font-medium text-yellow-800`}>Security Measures</h3>
                    <ul className="mt-2 space-y-1 text-sm text-yellow-700 list-disc list-inside">
                      <li>All requests require authentication via Supabase auth tokens</li>
                      <li>Input validation is performed on both client and server</li>
                      <li>Content sanitization is applied to prevent XSS attacks</li>
                      <li>Rate limiting is enforced to prevent abuse</li>
                      <li>All database operations use prepared statements to prevent SQL injection</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
