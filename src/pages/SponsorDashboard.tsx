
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
  Building, 
  BarChart, 
  Users, 
  Award, 
  Upload, 
  Download, 
  CheckCircle,
  FileText,
  AlertCircle,
  Activity
} from "lucide-react";
import { SponsorData, ComplianceDocument } from "@/types/education";

// Mock data for sponsor
const sponsorData: SponsorData = {
  sponsorId: "s1",
  name: "MediPharm Innovations",
  logoUrl: "https://via.placeholder.com/150",
  sponsoredCourses: ["c1", "c5", "c8"],
  engagementStats: {
    totalLearners: 219,
    completionRate: 58,
    averageFeedbackScore: 4.3
  },
  complianceDocuments: [
    {
      id: "doc1",
      title: "ACCME Compliance Declaration 2023",
      url: "https://example.com/doc1",
      uploadDate: "2023-01-15",
      status: "approved"
    },
    {
      id: "doc2",
      title: "Independent Content Verification",
      url: "https://example.com/doc2",
      uploadDate: "2023-03-22",
      status: "approved"
    },
    {
      id: "doc3",
      title: "Annual Sponsorship Agreement",
      url: "https://example.com/doc3",
      uploadDate: "2023-12-05",
      status: "pending"
    }
  ]
};

// Sponsored courses data
const sponsoredCourses = [
  {
    id: "c1",
    title: "Updates in Hypertension Management",
    category: "Cardiology",
    learners: 98,
    completionRate: 64,
    credits: 2,
    launchDate: "2023-09-15",
    status: "active"
  },
  {
    id: "c5",
    title: "Advanced Cardiac Imaging Techniques",
    category: "Cardiology",
    learners: 76,
    completionRate: 45,
    credits: 3,
    launchDate: "2023-10-22",
    status: "active"
  },
  {
    id: "c8",
    title: "Anticoagulation Therapy: Current Guidelines",
    category: "Cardiology",
    learners: 45,
    completionRate: 32,
    credits: 1.5,
    launchDate: "2023-12-01",
    status: "active"
  }
];

// Learner demographics data
const demographicsData = {
  byRole: [
    { role: "Physicians", count: 112, percentage: 51 },
    { role: "Nurse Practitioners", count: 54, percentage: 25 },
    { role: "Physician Assistants", count: 28, percentage: 13 },
    { role: "Nurses", count: 16, percentage: 7 },
    { role: "Other Healthcare Professionals", count: 9, percentage: 4 }
  ],
  bySpecialty: [
    { specialty: "Cardiology", count: 87, percentage: 40 },
    { specialty: "Internal Medicine", count: 65, percentage: 30 },
    { specialty: "Family Medicine", count: 32, percentage: 15 },
    { specialty: "Emergency Medicine", count: 22, percentage: 10 },
    { specialty: "Other", count: 13, percentage: 5 }
  ],
  byLocation: [
    { location: "Northeast", count: 54, percentage: 25 },
    { location: "Southeast", count: 43, percentage: 20 },
    { location: "Midwest", count: 65, percentage: 30 },
    { location: "West", count: 48, percentage: 22 },
    { location: "International", count: 9, percentage: 3 }
  ]
};

// Feedback and outcomes data
const feedbackData = {
  courses: [
    { 
      id: "c1", 
      title: "Updates in Hypertension Management",
      overallRating: 4.5,
      contentRelevance: 4.7,
      qualityOfPresentation: 4.3,
      clinicalImpact: 4.6,
      comments: [
        "Very informative and applicable to my daily practice.",
        "Great practical tips on managing resistant hypertension.",
        "Would have liked more case studies."
      ]
    },
    { 
      id: "c5", 
      title: "Advanced Cardiac Imaging Techniques",
      overallRating: 4.1,
      contentRelevance: 4.3,
      qualityOfPresentation: 3.9,
      clinicalImpact: 4.2,
      comments: [
        "Technical details were explained clearly.",
        "Some techniques weren't relevant to my practice setting.",
        "More comparison between different modalities would be helpful."
      ]
    }
  ],
  outcomes: [
    {
      courseId: "c1",
      title: "Updates in Hypertension Management",
      preTestScore: 68,
      postTestScore: 92,
      knowledgeGain: 35,
      practiceChangeIntent: 87,
      followUpCompletion: 42
    },
    {
      courseId: "c5",
      title: "Advanced Cardiac Imaging Techniques",
      preTestScore: 72,
      postTestScore: 89,
      knowledgeGain: 24,
      practiceChangeIntent: 74,
      followUpCompletion: 38
    }
  ]
};

const SponsorDashboard = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredCourses, setFilteredCourses] = useState(sponsoredCourses);
  
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    
    if (!term) {
      setFilteredCourses(sponsoredCourses);
      return;
    }
    
    const filtered = sponsoredCourses.filter(course => 
      course.title.toLowerCase().includes(term) || 
      course.category.toLowerCase().includes(term)
    );
    
    setFilteredCourses(filtered);
  };
  
  return (
    <Layout>
      <div className="container py-6 px-4 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Sponsor Dashboard</h1>
            <p className="text-muted-foreground mt-1">Monitor engagement and compliance for sponsored educational content</p>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button>
              <Download className="h-4 w-4 mr-2" /> Export Report
            </Button>
          </div>
        </div>
        
        {/* Sponsor Profile Card */}
        <Card className="mb-6">
          <CardContent className="py-6">
            <div className="flex flex-col md:flex-row items-center justify-between">
              <div className="flex items-center mb-4 md:mb-0">
                <div className="flex-shrink-0 mr-4">
                  <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center">
                    <Building className="h-8 w-8 text-primary" />
                  </div>
                </div>
                <div>
                  <h2 className="text-xl font-bold">{sponsorData.name}</h2>
                  <p className="text-sm text-muted-foreground">Sponsor ID: {sponsorData.sponsorId}</p>
                  <div className="flex items-center mt-1">
                    <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                      <CheckCircle className="h-3 w-3 mr-1" /> Verified Sponsor
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-8 text-center">
                <div>
                  <p className="text-2xl font-bold">{sponsorData.engagementStats.totalLearners}</p>
                  <p className="text-sm text-muted-foreground">Total Learners</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{sponsorData.engagementStats.completionRate}%</p>
                  <p className="text-sm text-muted-foreground">Completion Rate</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{sponsorData.engagementStats.averageFeedbackScore}/5</p>
                  <p className="text-sm text-muted-foreground">Feedback Score</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="courses">Sponsored Courses</TabsTrigger>
            <TabsTrigger value="demographics">Learner Demographics</TabsTrigger>
            <TabsTrigger value="outcomes">Outcomes & Feedback</TabsTrigger>
            <TabsTrigger value="compliance">Compliance</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Recent Engagement */}
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle>Recent Engagement</CardTitle>
                  <CardDescription>Learner activity over the past 30 days</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-72 flex items-center justify-center bg-muted/30 rounded-md">
                    <div className="text-center">
                      <Activity className="h-10 w-10 text-muted-foreground/50 mx-auto mb-2" />
                      <p className="text-muted-foreground">Engagement chart visualization</p>
                      <p className="text-xs text-muted-foreground">(Analytics data visualization would appear here)</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {/* Top Performing Course */}
              <Card>
                <CardHeader>
                  <CardTitle>Top Performing Course</CardTitle>
                  <CardDescription>Based on learner engagement</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-medium">Updates in Hypertension Management</h3>
                      <p className="text-sm text-muted-foreground">Cardiology | 2 CME Credits</p>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Learners</span>
                        <span className="font-medium">98</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Completion Rate</span>
                        <span className="font-medium">64%</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Feedback Score</span>
                        <span className="font-medium">4.5/5</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Knowledge Gain</span>
                        <span className="font-medium">35%</span>
                      </div>
                    </div>
                    
                    <Button className="w-full" variant="outline">
                      View Detailed Report
                    </Button>
                  </div>
                </CardContent>
              </Card>
              
              {/* Compliance Status */}
              <Card>
                <CardHeader>
                  <CardTitle>Compliance Status</CardTitle>
                  <CardDescription>Required documentation status</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                        <span>Annual Declaration</span>
                      </div>
                      <Badge className="bg-green-100 text-green-800">Approved</Badge>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                        <span>Content Independence</span>
                      </div>
                      <Badge className="bg-green-100 text-green-800">Approved</Badge>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <AlertCircle className="h-5 w-5 text-amber-600 mr-2" />
                        <span>Sponsorship Agreement</span>
                      </div>
                      <Badge className="bg-amber-100 text-amber-800">Pending</Badge>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                        <span>Disclosure Forms</span>
                      </div>
                      <Badge className="bg-green-100 text-green-800">Approved</Badge>
                    </div>
                    
                    <Button className="w-full" variant="outline">
                      View All Documents
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          
          <TabsContent value="courses">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle>Sponsored Course Catalog</CardTitle>
                <CardDescription>Monitor all your sponsored educational content</CardDescription>
                <div className="flex w-full pt-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search courses..."
                      className="pl-9 w-full"
                      value={searchTerm}
                      onChange={handleSearch}
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Course</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Learners</TableHead>
                      <TableHead>Completion</TableHead>
                      <TableHead>Launch Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCourses.map((course) => (
                      <TableRow key={course.id}>
                        <TableCell className="font-medium">{course.title}</TableCell>
                        <TableCell>{course.category}</TableCell>
                        <TableCell>{course.learners}</TableCell>
                        <TableCell>{course.completionRate}%</TableCell>
                        <TableCell>{course.launchDate}</TableCell>
                        <TableCell>
                          <Badge className="bg-green-100 text-green-800">
                            Active
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button size="sm" variant="outline">
                            <BarChart className="h-4 w-4 mr-2" /> View Report
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="demographics">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle>Learner Demographics Overview</CardTitle>
                  <CardDescription>Profile of healthcare professionals engaging with your content</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-72 flex items-center justify-center bg-muted/30 rounded-md">
                    <div className="text-center">
                      <Users className="h-10 w-10 text-muted-foreground/50 mx-auto mb-2" />
                      <p className="text-muted-foreground">Demographics visualization</p>
                      <p className="text-xs text-muted-foreground">(Demographics chart would appear here)</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {/* Demographics By Role */}
              <Card>
                <CardHeader>
                  <CardTitle>Learners by Role</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Role</TableHead>
                        <TableHead>Count</TableHead>
                        <TableHead>Percentage</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {demographicsData.byRole.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">{item.role}</TableCell>
                          <TableCell>{item.count}</TableCell>
                          <TableCell>{item.percentage}%</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
              
              {/* Demographics By Specialty */}
              <Card>
                <CardHeader>
                  <CardTitle>Learners by Specialty</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Specialty</TableHead>
                        <TableHead>Count</TableHead>
                        <TableHead>Percentage</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {demographicsData.bySpecialty.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">{item.specialty}</TableCell>
                          <TableCell>{item.count}</TableCell>
                          <TableCell>{item.percentage}%</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
              
              {/* Demographics By Location */}
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle>Learners by Geographic Region</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Region</TableHead>
                        <TableHead>Count</TableHead>
                        <TableHead>Percentage</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {demographicsData.byLocation.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">{item.location}</TableCell>
                          <TableCell>{item.count}</TableCell>
                          <TableCell>{item.percentage}%</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          
          <TabsContent value="outcomes">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Learning Outcomes */}
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle>Learning Outcomes</CardTitle>
                  <CardDescription>Measuring the impact of educational activities</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Course</TableHead>
                        <TableHead>Pre-Test</TableHead>
                        <TableHead>Post-Test</TableHead>
                        <TableHead>Knowledge Gain</TableHead>
                        <TableHead>Practice Change Intent</TableHead>
                        <TableHead>Follow-up Completion</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {feedbackData.outcomes.map((outcome, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">{outcome.title}</TableCell>
                          <TableCell>{outcome.preTestScore}%</TableCell>
                          <TableCell>{outcome.postTestScore}%</TableCell>
                          <TableCell>+{outcome.knowledgeGain}%</TableCell>
                          <TableCell>{outcome.practiceChangeIntent}%</TableCell>
                          <TableCell>{outcome.followUpCompletion}%</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
              
              {/* Feedback Ratings */}
              <Card>
                <CardHeader>
                  <CardTitle>Participant Feedback</CardTitle>
                  <CardDescription>Average ratings for sponsored courses</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Course</TableHead>
                        <TableHead>Overall</TableHead>
                        <TableHead>Content</TableHead>
                        <TableHead>Presentation</TableHead>
                        <TableHead>Impact</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {feedbackData.courses.map((course, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium truncate max-w-[150px]">{course.title}</TableCell>
                          <TableCell>{course.overallRating}/5</TableCell>
                          <TableCell>{course.contentRelevance}/5</TableCell>
                          <TableCell>{course.qualityOfPresentation}/5</TableCell>
                          <TableCell>{course.clinicalImpact}/5</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
              
              {/* Participant Comments */}
              <Card>
                <CardHeader>
                  <CardTitle>Participant Comments</CardTitle>
                  <CardDescription>Selected feedback from learners</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {feedbackData.courses[0].comments.map((comment, index) => (
                      <div key={index} className="p-3 bg-muted rounded-md">
                        <p className="text-sm italic">"{comment}"</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          - Learner feedback on "{feedbackData.courses[0].title}"
                        </p>
                      </div>
                    ))}
                    
                    <Button variant="outline" className="w-full">
                      View All Comments
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          
          <TabsContent value="compliance">
            <Card>
              <CardHeader>
                <CardTitle>Compliance Documentation</CardTitle>
                <CardDescription>Manage and monitor regulatory compliance for all sponsored content</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Document Upload */}
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <Upload className="h-8 w-8 mx-auto mb-3 text-muted-foreground" />
                    <h3 className="text-lg font-medium mb-1">Upload Compliance Documents</h3>
                    <p className="text-muted-foreground mb-4 text-sm">
                      Upload compliance declarations, disclosure forms, and agreements
                    </p>
                    <Button>
                      <Upload className="h-4 w-4 mr-2" /> Upload Document
                    </Button>
                  </div>
                  
                  {/* Document List */}
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Document</TableHead>
                        <TableHead>Upload Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sponsorData.complianceDocuments.map((document) => (
                        <TableRow key={document.id}>
                          <TableCell className="font-medium">{document.title}</TableCell>
                          <TableCell>{document.uploadDate}</TableCell>
                          <TableCell>
                            {document.status === 'approved' ? (
                              <Badge className="bg-green-100 text-green-800">
                                <CheckCircle className="h-3 w-3 mr-1" /> Approved
                              </Badge>
                            ) : (
                              <Badge className="bg-amber-100 text-amber-800">
                                Pending Review
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end space-x-2">
                              <Button size="sm" variant="outline">
                                <FileText className="h-4 w-4" />
                              </Button>
                              <Button size="sm" variant="outline">
                                <Download className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  
                  {/* Compliance Guidelines */}
                  <Card className="bg-primary/5 border-primary/20">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center">
                        <AlertCircle className="h-5 w-5 mr-2" />
                        Compliance Requirements
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-1 text-sm list-disc pl-5">
                        <li>All sponsored content must maintain clear separation between education and promotion</li>
                        <li>Content must be free from commercial bias and developed independently</li>
                        <li>All faculty and planners must disclose financial relationships</li>
                        <li>Annual compliance documentation must be updated and submitted by December 31st</li>
                        <li>Course materials must acknowledge sponsorship in the format specified by ACCME guidelines</li>
                      </ul>
                      <Button variant="link" className="mt-2 h-auto p-0">
                        View Complete ACCME Guidelines
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default SponsorDashboard;
