
import React, { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Search, 
  ClipboardCheck, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  FileText, 
  Calendar, 
  BarChart,
  Filter,
  Download,
  ArrowRight,
  Shield
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

// Mock data for accreditation reports
const accreditationRequests = [
  {
    id: "ar1",
    providerName: "Medical University of Chicago",
    courseTitle: "Updates in Hypertension Management",
    courseId: "c1",
    submissionDate: "2023-11-15",
    status: "pending",
    priorityLevel: "standard",
    creditsRequested: 2,
    sponsorType: "commercial",
    completeness: 85
  },
  {
    id: "ar2",
    providerName: "Health Education Partners",
    courseTitle: "Advanced Cardiac Imaging Techniques",
    courseId: "c5",
    submissionDate: "2023-11-02",
    status: "in_review",
    priorityLevel: "high",
    creditsRequested: 3,
    sponsorType: "commercial",
    completeness: 100
  },
  {
    id: "ar3",
    providerName: "Medical University of Chicago",
    courseTitle: "Advances in Diabetes Care",
    courseId: "c2",
    submissionDate: "2023-10-28",
    status: "approved",
    priorityLevel: "standard",
    creditsRequested: 3,
    sponsorType: "academic",
    completeness: 100
  },
  {
    id: "ar4",
    providerName: "Continuing Medical Network",
    courseTitle: "Geriatric Care Best Practices",
    courseId: "c4",
    submissionDate: "2023-10-15",
    status: "needs_revision",
    priorityLevel: "standard",
    creditsRequested: 2.5,
    sponsorType: "non_profit",
    completeness: 92
  },
  {
    id: "ar5",
    providerName: "Health Education Partners",
    courseTitle: "Mental Health Assessment",
    courseId: "c7",
    submissionDate: "2023-09-30",
    status: "rejected",
    priorityLevel: "standard",
    creditsRequested: 2,
    sponsorType: "commercial",
    completeness: 100
  }
];

// Compliance audit data
const complianceAudits = [
  {
    id: "ca1",
    providerName: "Medical University of Chicago",
    auditDate: "2023-12-01",
    status: "compliant",
    issues: 0,
    recommendations: 2,
    coursesReviewed: 12,
    auditType: "routine"
  },
  {
    id: "ca2",
    providerName: "Health Education Partners",
    auditDate: "2023-11-15",
    status: "minor_issues",
    issues: 3,
    recommendations: 5,
    coursesReviewed: 8,
    auditType: "routine"
  },
  {
    id: "ca3",
    providerName: "Continuing Medical Network",
    auditDate: "2023-10-22",
    status: "non_compliant",
    issues: 7,
    recommendations: 9,
    coursesReviewed: 10,
    auditType: "for_cause"
  }
];

// Course requirements data
const courseRequirements = [
  { id: "req1", name: "Learning Objectives", description: "Clear, measurable objectives aligned with activity" },
  { id: "req2", name: "Needs Assessment", description: "Evidence-based identification of knowledge/practice gaps" },
  { id: "req3", name: "Content Validity", description: "Scientifically accurate, evidence-based content" },
  { id: "req4", name: "Faculty Disclosures", description: "Transparent disclosure of relevant financial relationships" },
  { id: "req5", name: "Commercial Bias", description: "Content free from commercial bias and influence" },
  { id: "req6", name: "Outcomes Measurement", description: "Assessment of changes in competence/performance" },
  { id: "req7", name: "Independence", description: "Clear separation between education and promotion" },
  { id: "req8", name: "Format Appropriateness", description: "Educational format supports learning objectives" }
];

// Course review details mock data
const courseReviewDetails = {
  id: "ar2",
  providerName: "Health Education Partners",
  courseTitle: "Advanced Cardiac Imaging Techniques",
  courseId: "c5",
  submissionDate: "2023-11-02",
  status: "in_review",
  priorityLevel: "high",
  creditsRequested: 3,
  sponsorType: "commercial",
  completeness: 100,
  reviewDate: "2023-11-10",
  reviewer: "Dr. James Wilson",
  requirementAssessments: [
    { requirementId: "req1", status: "met", notes: "Well-defined objectives covering key competencies" },
    { requirementId: "req2", status: "met", notes: "Thorough needs assessment with current literature review" },
    { requirementId: "req3", status: "met", notes: "Content reflects current guidelines and evidence-based practice" },
    { requirementId: "req4", status: "met", notes: "All faculty disclosures are complete and appropriate" },
    { requirementId: "req5", status: "partial", notes: "Minor concerns about product mentions in slide 24-26" },
    { requirementId: "req6", status: "met", notes: "Strong pre/post assessment methodology" },
    { requirementId: "req7", status: "met", notes: "Clear separation maintained throughout materials" },
    { requirementId: "req8", status: "met", notes: "Interactive format supports clinical decision-making objectives" }
  ],
  comments: [
    {
      author: "Dr. James Wilson",
      date: "2023-11-12",
      text: "Overall, this is a well-designed course with strong educational content. Please address the minor issues with commercial mentions in the slides noted above."
    },
    {
      author: "Dr. Sarah Johnson",
      date: "2023-11-14",
      text: "I concur with Dr. Wilson's assessment. The course meets our standards with minor revisions needed."
    }
  ]
};

const AccreditationCenter = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [filteredRequests, setFilteredRequests] = useState(accreditationRequests);
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    filterRequests(term, statusFilter);
  };
  
  const handleStatusFilterChange = (status: string) => {
    setStatusFilter(status);
    filterRequests(searchTerm, status);
  };
  
  const filterRequests = (term: string, status: string) => {
    let filtered = [...accreditationRequests];
    
    if (term) {
      filtered = filtered.filter(req => 
        req.courseTitle.toLowerCase().includes(term) || 
        req.providerName.toLowerCase().includes(term)
      );
    }
    
    if (status !== "all") {
      filtered = filtered.filter(req => req.status === status);
    }
    
    setFilteredRequests(filtered);
  };
  
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge className="bg-blue-100 text-blue-800">Pending</Badge>;
      case "in_review":
        return <Badge className="bg-purple-100 text-purple-800">In Review</Badge>;
      case "approved":
        return <Badge className="bg-green-100 text-green-800">Approved</Badge>;
      case "needs_revision":
        return <Badge className="bg-amber-100 text-amber-800">Needs Revision</Badge>;
      case "rejected":
        return <Badge className="bg-red-100 text-red-800">Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };
  
  const getComplianceStatusBadge = (status: string) => {
    switch (status) {
      case "compliant":
        return <Badge className="bg-green-100 text-green-800">Compliant</Badge>;
      case "minor_issues":
        return <Badge className="bg-amber-100 text-amber-800">Minor Issues</Badge>;
      case "non_compliant":
        return <Badge className="bg-red-100 text-red-800">Non-Compliant</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };
  
  const handleReviewClick = (requestId: string) => {
    setSelectedRequestId(requestId);
    setIsReviewDialogOpen(true);
  };
  
  const getRequirementStatusBadge = (status: string) => {
    switch (status) {
      case "met":
        return <Badge className="bg-green-100 text-green-800">Met</Badge>;
      case "partial":
        return <Badge className="bg-amber-100 text-amber-800">Partial</Badge>;
      case "not_met":
        return <Badge className="bg-red-100 text-red-800">Not Met</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };
  
  return (
    <Layout>
      <div className="container py-6 px-4 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Accreditation Center</h1>
            <p className="text-muted-foreground mt-1">Review and manage educational content accreditation</p>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button>
              <Calendar className="h-4 w-4 mr-2" /> Calendar
            </Button>
            <Button variant="outline">
              <BarChart className="h-4 w-4 mr-2" /> Reports
            </Button>
          </div>
        </div>
        
        {/* Accreditation Status Summary */}
        <Card className="mb-6">
          <CardContent className="pt-6 pb-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="flex items-center gap-4">
                <div className="bg-blue-100 p-3 rounded-full">
                  <ClipboardCheck className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Pending Review</p>
                  <p className="text-2xl font-bold">7</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="bg-purple-100 p-3 rounded-full">
                  <Search className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">In Progress</p>
                  <p className="text-2xl font-bold">3</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="bg-green-100 p-3 rounded-full">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Approved</p>
                  <p className="text-2xl font-bold">24</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="bg-amber-100 p-3 rounded-full">
                  <AlertTriangle className="h-6 w-6 text-amber-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Requires Attention</p>
                  <p className="text-2xl font-bold">5</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Tabs defaultValue="requests" className="space-y-6">
          <TabsList>
            <TabsTrigger value="requests">Accreditation Requests</TabsTrigger>
            <TabsTrigger value="compliance">Compliance Audits</TabsTrigger>
            <TabsTrigger value="standards">Standards & Requirements</TabsTrigger>
            <TabsTrigger value="reports">Analytics & Reports</TabsTrigger>
          </TabsList>
          
          <TabsContent value="requests">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle>Accreditation Requests</CardTitle>
                <CardDescription>Review and manage pending accreditation requests</CardDescription>
                <div className="flex w-full pt-2 flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search requests..."
                      className="pl-9 w-full"
                      value={searchTerm}
                      onChange={handleSearch}
                    />
                  </div>
                  <Select 
                    value={statusFilter} 
                    onValueChange={handleStatusFilterChange}
                  >
                    <SelectTrigger className="w-[180px]">
                      <span className="flex items-center">
                        <Filter className="h-4 w-4 mr-2" />
                        <SelectValue placeholder="Filter by status" />
                      </span>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="in_review">In Review</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="needs_revision">Needs Revision</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Course</TableHead>
                      <TableHead>Provider</TableHead>
                      <TableHead>Submitted</TableHead>
                      <TableHead>Credits</TableHead>
                      <TableHead>Completeness</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRequests.map((request) => (
                      <TableRow key={request.id}>
                        <TableCell className="font-medium">{request.courseTitle}</TableCell>
                        <TableCell>{request.providerName}</TableCell>
                        <TableCell>{request.submissionDate}</TableCell>
                        <TableCell>{request.creditsRequested}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Progress value={request.completeness} className="h-2 w-20" />
                            <span className="text-sm">{request.completeness}%</span>
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(request.status)}</TableCell>
                        <TableCell className="text-right">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleReviewClick(request.id)}
                          >
                            <ClipboardCheck className="h-4 w-4 mr-2" /> Review
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    
                    {filteredRequests.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-6">
                          <div className="flex flex-col items-center">
                            <Search className="h-8 w-8 text-muted-foreground/40 mb-2" />
                            <p className="text-muted-foreground">No matching requests found</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="compliance">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle>Compliance Audit History</CardTitle>
                <CardDescription>Track and manage provider compliance audits</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Provider</TableHead>
                      <TableHead>Audit Date</TableHead>
                      <TableHead>Audit Type</TableHead>
                      <TableHead>Courses Reviewed</TableHead>
                      <TableHead>Issues</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {complianceAudits.map((audit) => (
                      <TableRow key={audit.id}>
                        <TableCell className="font-medium">{audit.providerName}</TableCell>
                        <TableCell>{audit.auditDate}</TableCell>
                        <TableCell>
                          {audit.auditType === "routine" ? (
                            <Badge variant="outline">Routine</Badge>
                          ) : (
                            <Badge className="bg-amber-100 text-amber-800">For Cause</Badge>
                          )}
                        </TableCell>
                        <TableCell>{audit.coursesReviewed}</TableCell>
                        <TableCell>
                          {audit.issues === 0 ? (
                            <Badge className="bg-green-100 text-green-800">None</Badge>
                          ) : audit.issues < 5 ? (
                            <Badge className="bg-amber-100 text-amber-800">{audit.issues} Issues</Badge>
                          ) : (
                            <Badge className="bg-red-100 text-red-800">{audit.issues} Issues</Badge>
                          )}
                        </TableCell>
                        <TableCell>{getComplianceStatusBadge(audit.status)}</TableCell>
                        <TableCell className="text-right">
                          <Button size="sm" variant="outline">
                            <FileText className="h-4 w-4 mr-2" /> View Report
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline">Schedule Audit</Button>
                <Button>
                  <Download className="h-4 w-4 mr-2" /> Export Audit History
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
          
          <TabsContent value="standards">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="md:col-span-3 bg-primary/5 border-primary/20">
                <CardHeader className="pb-2">
                  <div className="flex items-center">
                    <Shield className="h-5 w-5 mr-2 text-primary" />
                    <CardTitle>ACCME Standards Overview</CardTitle>
                  </div>
                  <CardDescription>
                    The Accreditation Council for Continuing Medical Education (ACCME) sets standards for accredited continuing medical education to ensure high quality, independent, and effective education for healthcare professionals.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none">
                    <p>
                      All accredited CME activities must comply with the ACCME criteria, which are designed to ensure that CME activities are planned, implemented, and evaluated according to essential requirements for educational quality and independence from commercial interests.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                      <div className="p-3 bg-white rounded-md border">
                        <h4 className="text-sm font-semibold mb-1">Purpose & Mission</h4>
                        <p className="text-xs text-muted-foreground">CME activities must address professional practice gaps and be designed to change competence, performance, or patient outcomes.</p>
                      </div>
                      <div className="p-3 bg-white rounded-md border">
                        <h4 className="text-sm font-semibold mb-1">Educational Planning</h4>
                        <p className="text-xs text-muted-foreground">Providers must use needs assessment data to identify professional practice gaps and design activities to address them.</p>
                      </div>
                      <div className="p-3 bg-white rounded-md border">
                        <h4 className="text-sm font-semibold mb-1">Independence & Transparency</h4>
                        <p className="text-xs text-muted-foreground">All decisions related to CME content must be made free of commercial influence, with appropriate disclosure of relevant financial relationships.</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="md:col-span-3">
                <CardHeader>
                  <CardTitle>Accreditation Requirements</CardTitle>
                  <CardDescription>Core standards for continuing medical education activities</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Requirement</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead className="w-[100px] text-right">Guidelines</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {courseRequirements.map((requirement) => (
                        <TableRow key={requirement.id}>
                          <TableCell className="font-medium">{requirement.name}</TableCell>
                          <TableCell>{requirement.description}</TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <FileText className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
                <CardFooter>
                  <Button variant="outline">
                    Download Complete Guidelines
                  </Button>
                </CardFooter>
              </Card>
              
              <Card className="md:col-span-3">
                <CardHeader className="pb-2">
                  <CardTitle>Review Process Timeline</CardTitle>
                  <CardDescription>Standard timeline for accreditation reviews</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="relative">
                    {/* Timeline */}
                    <div className="absolute left-9 top-0 bottom-0 w-px bg-border"></div>
                    
                    <div className="space-y-8">
                      <div className="relative pl-12">
                        <div className="absolute left-0 top-0 flex h-7 w-7 items-center justify-center rounded-full border bg-background">
                          <span className="h-2 w-2 rounded-full bg-primary"></span>
                        </div>
                        <div>
                          <h3 className="font-semibold">Submission</h3>
                          <p className="text-sm text-muted-foreground">Provider submits complete application with all required documentation</p>
                        </div>
                      </div>
                      
                      <div className="relative pl-12">
                        <div className="absolute left-0 top-0 flex h-7 w-7 items-center justify-center rounded-full border bg-background">
                          <span className="h-2 w-2 rounded-full bg-primary"></span>
                        </div>
                        <div>
                          <h3 className="font-semibold">Initial Review</h3>
                          <p className="text-sm text-muted-foreground">Accreditation staff conducts preliminary completeness review within 5 business days</p>
                        </div>
                      </div>
                      
                      <div className="relative pl-12">
                        <div className="absolute left-0 top-0 flex h-7 w-7 items-center justify-center rounded-full border bg-background">
                          <span className="h-2 w-2 rounded-full bg-primary"></span>
                        </div>
                        <div>
                          <h3 className="font-semibold">Full Evaluation</h3>
                          <p className="text-sm text-muted-foreground">Assigned reviewers conduct thorough assessment within 15 business days</p>
                        </div>
                      </div>
                      
                      <div className="relative pl-12">
                        <div className="absolute left-0 top-0 flex h-7 w-7 items-center justify-center rounded-full border bg-background">
                          <span className="h-2 w-2 rounded-full bg-primary"></span>
                        </div>
                        <div>
                          <h3 className="font-semibold">Committee Decision</h3>
                          <p className="text-sm text-muted-foreground">Accreditation committee reviews findings and makes determination</p>
                        </div>
                      </div>
                      
                      <div className="relative pl-12">
                        <div className="absolute left-0 top-0 flex h-7 w-7 items-center justify-center rounded-full border bg-background">
                          <span className="h-2 w-2 rounded-full bg-primary"></span>
                        </div>
                        <div>
                          <h3 className="font-semibold">Notification</h3>
                          <p className="text-sm text-muted-foreground">Provider notified of decision within 30 business days of complete submission</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          
          <TabsContent value="reports">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle>Accreditation Activity Overview</CardTitle>
                  <CardDescription>Summary of accreditation activities and outcomes</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80 flex items-center justify-center bg-muted/30 rounded-md">
                    <div className="text-center">
                      <BarChart className="h-10 w-10 text-muted-foreground/50 mx-auto mb-2" />
                      <p className="text-muted-foreground">Activity trends visualization</p>
                      <p className="text-xs text-muted-foreground">(Analytics data visualization would appear here)</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Provider Performance</CardTitle>
                  <CardDescription>Quality metrics by provider</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Provider</TableHead>
                        <TableHead>Courses</TableHead>
                        <TableHead>Avg. Quality</TableHead>
                        <TableHead>Compliance</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell className="font-medium">Medical University of Chicago</TableCell>
                        <TableCell>42</TableCell>
                        <TableCell>4.6/5</TableCell>
                        <TableCell>
                          <Badge className="bg-green-100 text-green-800">High</Badge>
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">Health Education Partners</TableCell>
                        <TableCell>28</TableCell>
                        <TableCell>4.2/5</TableCell>
                        <TableCell>
                          <Badge className="bg-amber-100 text-amber-800">Medium</Badge>
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">Continuing Medical Network</TableCell>
                        <TableCell>17</TableCell>
                        <TableCell>3.8/5</TableCell>
                        <TableCell>
                          <Badge className="bg-red-100 text-red-800">At Risk</Badge>
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </CardContent>
                <CardFooter>
                  <Button variant="outline" size="sm">
                    <ArrowRight className="h-4 w-4 mr-1" /> View All Providers
                  </Button>
                </CardFooter>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Commercial Support Analysis</CardTitle>
                  <CardDescription>Funding sources and compliance</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                      <div className="bg-muted/30 p-4 rounded-md text-center">
                        <p className="text-2xl font-bold">68%</p>
                        <p className="text-xs text-muted-foreground">Non-Commercial</p>
                      </div>
                      <div className="bg-muted/30 p-4 rounded-md text-center">
                        <p className="text-2xl font-bold">24%</p>
                        <p className="text-xs text-muted-foreground">Commercial</p>
                      </div>
                      <div className="bg-muted/30 p-4 rounded-md text-center">
                        <p className="text-2xl font-bold">8%</p>
                        <p className="text-xs text-muted-foreground">Mixed</p>
                      </div>
                    </div>
                    
                    <div className="pt-4 border-t">
                      <h4 className="text-sm font-medium mb-2">Top Commercial Supporters</h4>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Supporter</TableHead>
                            <TableHead>Activities</TableHead>
                            <TableHead>Compliance</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          <TableRow>
                            <TableCell className="font-medium">MediPharm Innovations</TableCell>
                            <TableCell>12</TableCell>
                            <TableCell>
                              <Badge className="bg-green-100 text-green-800">Compliant</Badge>
                            </TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium">NeuroCare Solutions</TableCell>
                            <TableCell>8</TableCell>
                            <TableCell>
                              <Badge className="bg-green-100 text-green-800">Compliant</Badge>
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle>Educational Impact</CardTitle>
                  <CardDescription>Outcomes data for accredited activities</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Category</TableHead>
                        <TableHead>Activities</TableHead>
                        <TableHead>Learners</TableHead>
                        <TableHead>Avg. Knowledge Gain</TableHead>
                        <TableHead>Practice Change Intent</TableHead>
                        <TableHead>Follow-up Completion</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell className="font-medium">Cardiology</TableCell>
                        <TableCell>24</TableCell>
                        <TableCell>1,452</TableCell>
                        <TableCell>32%</TableCell>
                        <TableCell>78%</TableCell>
                        <TableCell>41%</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">Endocrinology</TableCell>
                        <TableCell>18</TableCell>
                        <TableCell>965</TableCell>
                        <TableCell>27%</TableCell>
                        <TableCell>65%</TableCell>
                        <TableCell>38%</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">Emergency Medicine</TableCell>
                        <TableCell>15</TableCell>
                        <TableCell>1,208</TableCell>
                        <TableCell>35%</TableCell>
                        <TableCell>82%</TableCell>
                        <TableCell>45%</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">Internal Medicine</TableCell>
                        <TableCell>31</TableCell>
                        <TableCell>2,145</TableCell>
                        <TableCell>29%</TableCell>
                        <TableCell>74%</TableCell>
                        <TableCell>43%</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </CardContent>
                <CardFooter className="flex justify-end">
                  <Button>
                    <Download className="h-4 w-4 mr-2" /> Download Complete Report
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
      
      {/* Course Review Dialog */}
      <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Course Review: {courseReviewDetails.courseTitle}</DialogTitle>
            <DialogDescription>
              Submitted by {courseReviewDetails.providerName} on {courseReviewDetails.submissionDate}
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-6">
            {/* Course Information */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Status</p>
                <p className="font-medium">{getStatusBadge(courseReviewDetails.status)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Credits Requested</p>
                <p className="font-medium">{courseReviewDetails.creditsRequested}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Priority</p>
                <p className="font-medium capitalize">{courseReviewDetails.priorityLevel}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Sponsor Type</p>
                <p className="font-medium capitalize">{courseReviewDetails.sponsorType.replace('_', ' ')}</p>
              </div>
            </div>
            
            {/* Requirements Assessment */}
            <div>
              <h3 className="text-lg font-medium mb-3">Requirements Assessment</h3>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Requirement</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {courseReviewDetails.requirementAssessments.map((assessment) => {
                    const requirement = courseRequirements.find(req => req.id === assessment.requirementId);
                    return (
                      <TableRow key={assessment.requirementId}>
                        <TableCell className="font-medium">{requirement?.name || assessment.requirementId}</TableCell>
                        <TableCell>{getRequirementStatusBadge(assessment.status)}</TableCell>
                        <TableCell>{assessment.notes}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
            
            {/* Reviewer Comments */}
            <div>
              <h3 className="text-lg font-medium mb-3">Reviewer Comments</h3>
              <div className="space-y-3">
                {courseReviewDetails.comments.map((comment, index) => (
                  <div key={index} className="p-3 bg-muted rounded-md">
                    <p className="italic text-sm mb-2">{comment.text}</p>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{comment.author}</span>
                      <span>{comment.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <DialogFooter className="gap-2 sm:gap-0">
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-row sm:items-center sm:space-x-2">
              <Button variant="outline">Request Revisions</Button>
              <Button variant="destructive">
                <XCircle className="h-4 w-4 mr-2" /> Reject
              </Button>
              <Button variant="outline">
                <FileText className="h-4 w-4 mr-2" /> Full Report
              </Button>
              <Button className="col-span-2">
                <CheckCircle className="h-4 w-4 mr-2" /> Approve
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default AccreditationCenter;
