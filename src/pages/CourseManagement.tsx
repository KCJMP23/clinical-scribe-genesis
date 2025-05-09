
import React, { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Search, 
  Plus, 
  FilePlus, 
  FileEdit, 
  Trash2, 
  BarChart, 
  Upload, 
  Award, 
  CheckCircle 
} from "lucide-react";
import { Course } from "@/types/education";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

// Mock data for courses
const mockCourses: Course[] = [
  {
    id: "c1",
    title: "Updates in Hypertension Management",
    description: "Latest guidelines and treatment approaches for managing hypertension in various patient populations.",
    imageUrl: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=300",
    credits: 2,
    duration: 45,
    category: "Cardiology",
    instructors: ["Dr. Maria Johnson", "Dr. Robert Chen"],
    tags: ["hypertension", "guidelines", "pharmacology"],
    modules: [
      {
        id: "m1-1",
        title: "New Guidelines Overview",
        type: "video",
        duration: 15,
        content: "video-url-1",
        completed: true
      },
      {
        id: "m1-2",
        title: "Pharmacological Approaches",
        type: "video",
        duration: 20,
        content: "video-url-2"
      }
    ],
    accreditedBy: ["ACCME", "AMA"],
    completionRate: 35,
    createdAt: "2023-11-10T00:00:00Z",
    updatedAt: "2023-12-01T00:00:00Z"
  },
  {
    id: "c2",
    title: "Advances in Diabetes Care",
    description: "Comprehensive review of new medications and management strategies for Type 2 diabetes.",
    credits: 3,
    duration: 60,
    category: "Endocrinology",
    instructors: ["Dr. Sarah Williams"],
    tags: ["diabetes", "medications", "chronic care"],
    modules: [
      {
        id: "m2-1",
        title: "New Medications Review",
        type: "video",
        duration: 20,
        content: "video-url-3",
      }
    ],
    accreditedBy: ["ACCME", "ADA"],
    sponsoredBy: ["Healthcare Innovations Inc."],
    completionRate: 50,
    createdAt: "2023-10-15T00:00:00Z",
    updatedAt: "2023-11-20T00:00:00Z"
  }
];

// Analytics data
const analyticsData = {
  totalLearners: 342,
  totalCourses: 15,
  averageCompletionRate: 62,
  totalCreditsClaimed: 487,
  courseEngagement: [
    { name: "Updates in Hypertension Management", learners: 98, completionRate: 35 },
    { name: "Advances in Diabetes Care", learners: 72, completionRate: 50 },
    { name: "Pediatric Emergency Medicine", learners: 53, completionRate: 28 },
    { name: "Geriatric Care Best Practices", learners: 41, completionRate: 62 },
    { name: "Mental Health Assessment", learners: 78, completionRate: 44 }
  ]
};

// Accreditation status data
const accreditationStatus = [
  {
    courseId: "c1",
    title: "Updates in Hypertension Management",
    status: "Accredited",
    creditsApproved: 2,
    expirationDate: "2025-12-01",
    reviewedBy: ["ACCME", "AMA"],
    pendingUpdates: false
  },
  {
    courseId: "c2",
    title: "Advances in Diabetes Care",
    status: "Pending Review",
    creditsApproved: null,
    expirationDate: null,
    reviewedBy: ["ACCME"],
    pendingUpdates: true
  }
];

const CourseManagement = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [courses, setCourses] = useState(mockCourses);
  const [showAddCourseDialog, setShowAddCourseDialog] = useState(false);
  const [newCourse, setNewCourse] = useState({
    title: "",
    description: "",
    category: "Cardiology",
    credits: 1,
    duration: 30
  });
  
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    
    if (!term) {
      setCourses(mockCourses);
      return;
    }
    
    const filtered = mockCourses.filter(course => 
      course.title.toLowerCase().includes(term) || 
      course.description.toLowerCase().includes(term) ||
      course.tags?.some(tag => tag.toLowerCase().includes(term))
    );
    
    setCourses(filtered);
  };

  const handleAddCourse = () => {
    // In a real application, you'd send this to an API
    console.log("Adding new course:", newCourse);
    setShowAddCourseDialog(false);
    
    // Reset form
    setNewCourse({
      title: "",
      description: "",
      category: "Cardiology",
      credits: 1,
      duration: 30
    });
  };
  
  return (
    <Layout>
      <div className="container py-6 px-4 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Course Management</h1>
            <p className="text-muted-foreground mt-1">Create, manage, and track educational content</p>
          </div>
          
          <div className="flex items-center space-x-2">
            <Dialog open={showAddCourseDialog} onOpenChange={setShowAddCourseDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" /> Add Course
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[525px]">
                <DialogHeader>
                  <DialogTitle>Add New Course</DialogTitle>
                  <DialogDescription>
                    Create a new educational course for medical professionals.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="title">Course Title</Label>
                    <Input 
                      id="title" 
                      placeholder="e.g., Latest Advances in Cardiology" 
                      value={newCourse.title}
                      onChange={(e) => setNewCourse({...newCourse, title: e.target.value})}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea 
                      id="description" 
                      placeholder="Provide a detailed description of the course..."
                      value={newCourse.description}
                      onChange={(e) => setNewCourse({...newCourse, description: e.target.value})}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="category">Category</Label>
                      <Select 
                        value={newCourse.category}
                        onValueChange={(value) => setNewCourse({...newCourse, category: value})}
                      >
                        <SelectTrigger id="category">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Cardiology">Cardiology</SelectItem>
                          <SelectItem value="Endocrinology">Endocrinology</SelectItem>
                          <SelectItem value="Neurology">Neurology</SelectItem>
                          <SelectItem value="Pediatrics">Pediatrics</SelectItem>
                          <SelectItem value="Emergency Medicine">Emergency Medicine</SelectItem>
                          <SelectItem value="Internal Medicine">Internal Medicine</SelectItem>
                          <SelectItem value="Surgery">Surgery</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="credits">CME Credits</Label>
                      <Input 
                        id="credits" 
                        type="number"
                        min={0.5}
                        step={0.5}
                        value={newCourse.credits}
                        onChange={(e) => setNewCourse({...newCourse, credits: parseFloat(e.target.value)})}
                      />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="duration">Duration (minutes)</Label>
                    <Input 
                      id="duration" 
                      type="number"
                      min={5}
                      value={newCourse.duration}
                      onChange={(e) => setNewCourse({...newCourse, duration: parseInt(e.target.value)})}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowAddCourseDialog(false)}>Cancel</Button>
                  <Button onClick={handleAddCourse}>Create Course</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
        
        {/* Analytics Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Learners</p>
                  <p className="text-2xl font-bold">{analyticsData.totalLearners}</p>
                </div>
                <div className="bg-primary/10 p-3 rounded-full">
                  <Users className="h-5 w-5 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Active Courses</p>
                  <p className="text-2xl font-bold">{analyticsData.totalCourses}</p>
                </div>
                <div className="bg-primary/10 p-3 rounded-full">
                  <BookOpen className="h-5 w-5 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Avg. Completion Rate</p>
                  <p className="text-2xl font-bold">{analyticsData.averageCompletionRate}%</p>
                </div>
                <div className="bg-primary/10 p-3 rounded-full">
                  <BarChart className="h-5 w-5 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Credits Claimed</p>
                  <p className="text-2xl font-bold">{analyticsData.totalCreditsClaimed}</p>
                </div>
                <div className="bg-primary/10 p-3 rounded-full">
                  <Award className="h-5 w-5 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        <Tabs defaultValue="courses" className="space-y-6">
          <TabsList>
            <TabsTrigger value="courses">Courses</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="accreditation">Accreditation</TabsTrigger>
            <TabsTrigger value="uploads">Content Upload</TabsTrigger>
          </TabsList>
          
          <TabsContent value="courses">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle>Course Catalog</CardTitle>
                <CardDescription>Manage your educational courses</CardDescription>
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
                      <TableHead>Credits</TableHead>
                      <TableHead>Duration</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {courses.map((course) => (
                      <TableRow key={course.id}>
                        <TableCell className="font-medium">{course.title}</TableCell>
                        <TableCell>{course.category}</TableCell>
                        <TableCell>{course.credits}</TableCell>
                        <TableCell>{course.duration} min</TableCell>
                        <TableCell>
                          {course.accreditedBy && course.accreditedBy.length > 0 ? (
                            <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                              Accredited
                            </Badge>
                          ) : (
                            <Badge variant="outline">Draft</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button size="sm" variant="outline">
                              <FileEdit className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="outline" className="text-red-500">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="analytics">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle>Course Engagement</CardTitle>
                <CardDescription>Monitor learner participation and outcomes</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Course</TableHead>
                      <TableHead>Learners</TableHead>
                      <TableHead>Completion Rate</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {analyticsData.courseEngagement.map((course, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{course.name}</TableCell>
                        <TableCell>{course.learners}</TableCell>
                        <TableCell>{course.completionRate}%</TableCell>
                        <TableCell className="text-right">
                          <Button size="sm" variant="outline">
                            <BarChart className="h-4 w-4 mr-2" /> Detailed Report
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="accreditation">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle>Accreditation Status</CardTitle>
                <CardDescription>Track accreditation progress for all courses</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Course</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Credits</TableHead>
                      <TableHead>Expiration</TableHead>
                      <TableHead>Reviewed By</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {accreditationStatus.map((course) => (
                      <TableRow key={course.courseId}>
                        <TableCell className="font-medium">{course.title}</TableCell>
                        <TableCell>
                          {course.status === "Accredited" ? (
                            <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                              <CheckCircle className="h-3 w-3 mr-1" /> Accredited
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">
                              Pending Review
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>{course.creditsApproved ?? "Pending"}</TableCell>
                        <TableCell>{course.expirationDate ?? "N/A"}</TableCell>
                        <TableCell>{course.reviewedBy.join(", ")}</TableCell>
                        <TableCell className="text-right">
                          <Button size="sm" variant="outline">
                            {course.status === "Accredited" ? (
                              <>
                                <FileEdit className="h-4 w-4 mr-2" /> Update
                              </>
                            ) : (
                              <>
                                <FilePlus className="h-4 w-4 mr-2" /> Submit Documents
                              </>
                            )}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="uploads">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle>Content Upload</CardTitle>
                <CardDescription>Upload and manage course materials</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-10 text-center">
                    <Upload className="h-10 w-10 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-medium mb-1">Drag and drop files</h3>
                    <p className="text-muted-foreground mb-4">
                      Upload videos, documents, or presentations for your courses
                    </p>
                    <Button>
                      <Upload className="h-4 w-4 mr-2" /> Browse Files
                    </Button>
                  </div>
                  
                  {/* Recent Uploads */}
                  <div>
                    <h3 className="text-lg font-medium mb-3">Recent Uploads</h3>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>File Name</TableHead>
                          <TableHead>Size</TableHead>
                          <TableHead>Upload Date</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">hypertension-guidelines-2023.mp4</TableCell>
                          <TableCell>245 MB</TableCell>
                          <TableCell>Nov 10, 2023</TableCell>
                          <TableCell>
                            <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                              Processed
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button size="sm" variant="outline">
                              <FileEdit className="h-4 w-4 mr-2" /> Edit
                            </Button>
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">diabetes-medications-slides.pptx</TableCell>
                          <TableCell>12.4 MB</TableCell>
                          <TableCell>Nov 8, 2023</TableCell>
                          <TableCell>
                            <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                              Processed
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button size="sm" variant="outline">
                              <FileEdit className="h-4 w-4 mr-2" /> Edit
                            </Button>
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

// Adding icons that aren't in our import list
const Users = (props: any) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
};

const BookOpen = (props: any) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  );
};

export default CourseManagement;
