
import React, { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Search, Clock, Award, BookOpen, Play } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Course } from "@/types/education";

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
      },
      {
        id: "m1-3",
        title: "Case Studies",
        type: "interactive",
        duration: 10,
        content: "interactive-content-1"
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
    imageUrl: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=300",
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
        completed: true
      },
      {
        id: "m2-2",
        title: "Lifestyle Interventions",
        type: "reading",
        duration: 15,
        content: "reading-content-1",
        completed: true
      },
      {
        id: "m2-3",
        title: "Knowledge Assessment",
        type: "quiz",
        duration: 10,
        content: "quiz-content-1",
        quizQuestions: [
          {
            id: "q1",
            question: "Which medication is most appropriate for patients with renal insufficiency?",
            options: ["Medication A", "Medication B", "Medication C", "Medication D"],
            correctAnswer: 2
          }
        ]
      },
      {
        id: "m2-4",
        title: "Patient Communication Strategies",
        type: "video",
        duration: 15,
        content: "video-url-4"
      }
    ],
    accreditedBy: ["ACCME", "ADA"],
    sponsoredBy: ["Healthcare Innovations Inc."],
    completionRate: 50,
    createdAt: "2023-10-15T00:00:00Z",
    updatedAt: "2023-11-20T00:00:00Z"
  }
];

const Education = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();
  const [filteredCourses, setFilteredCourses] = useState(mockCourses);
  
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    
    if (!term) {
      setFilteredCourses(mockCourses);
      return;
    }
    
    const filtered = mockCourses.filter(course => 
      course.title.toLowerCase().includes(term) || 
      course.description.toLowerCase().includes(term) ||
      course.tags.some(tag => tag.toLowerCase().includes(term))
    );
    
    setFilteredCourses(filtered);
  };
  
  const calculateProgress = (course: Course) => {
    const completed = course.modules.filter(m => m.completed).length;
    const total = course.modules.length;
    return (completed / total) * 100;
  };
  
  return (
    <Layout>
      <div className="container py-6 px-4 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">My Learning Dashboard</h1>
            <p className="text-muted-foreground mt-1">Track your progress and discover new courses</p>
          </div>
          
          <div className="flex items-center w-full md:w-auto space-x-2">
            <div className="relative w-full md:w-80">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search courses..."
                className="pl-9 w-full"
                value={searchTerm}
                onChange={handleSearch}
              />
            </div>
            <Button variant="default">Filters</Button>
          </div>
        </div>
        
        {/* Credits Summary Card */}
        <Card className="mb-6 bg-primary/5 border-primary/20">
          <CardContent className="pt-6">
            <div className="grid gap-6 md:grid-cols-3">
              <div className="flex items-center gap-3">
                <div className="bg-primary/10 p-3 rounded-full">
                  <Award className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">CME Credits Earned</p>
                  <p className="text-2xl font-bold">8 / 30</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-primary/10 p-3 rounded-full">
                  <BookOpen className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Courses In Progress</p>
                  <p className="text-2xl font-bold">3</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-primary/10 p-3 rounded-full">
                  <Clock className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Learning Hours</p>
                  <p className="text-2xl font-bold">12.5</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Tabs defaultValue="inProgress" className="space-y-6">
          <TabsList>
            <TabsTrigger value="inProgress">In Progress</TabsTrigger>
            <TabsTrigger value="available">Available Courses</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
            <TabsTrigger value="certificates">My Certificates</TabsTrigger>
          </TabsList>
          
          <TabsContent value="inProgress">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredCourses.map(course => {
                const progress = calculateProgress(course);
                return progress > 0 && progress < 100 ? (
                  <Card key={course.id} className="overflow-hidden">
                    {course.imageUrl && (
                      <div className="aspect-video w-full relative overflow-hidden">
                        <img 
                          src={course.imageUrl} 
                          alt={course.title} 
                          className="object-cover w-full h-full"
                        />
                      </div>
                    )}
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-lg">{course.title}</CardTitle>
                        <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                          {course.credits} Credits
                        </Badge>
                      </div>
                      <CardDescription className="line-clamp-2">{course.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="pb-2">
                      <div className="flex justify-between text-sm mb-1">
                        <span>Progress</span>
                        <span className="font-medium">{Math.round(progress)}%</span>
                      </div>
                      <Progress value={progress} className="h-2" />
                      
                      <div className="flex mt-3 text-sm text-muted-foreground">
                        <div className="flex items-center mr-4">
                          <Clock className="h-3 w-3 mr-1" />
                          <span>{course.duration} min</span>
                        </div>
                        <div>
                          <Badge variant="secondary" className="mr-1 text-xs">{course.category}</Badge>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button 
                        className="w-full" 
                        onClick={() => navigate(`/education/course/${course.id}`)}
                      >
                        <Play className="h-4 w-4 mr-2" /> Continue Learning
                      </Button>
                    </CardFooter>
                  </Card>
                ) : null;
              })}
              
              {filteredCourses.filter(course => {
                const progress = calculateProgress(course);
                return progress > 0 && progress < 100;
              }).length === 0 && (
                <div className="col-span-full flex flex-col items-center justify-center py-12 text-center">
                  <BookOpen className="h-12 w-12 text-muted-foreground/40 mb-4" />
                  <h3 className="text-lg font-medium">No courses in progress</h3>
                  <p className="text-muted-foreground max-w-md mt-2">
                    Start a new course from the available courses tab to begin your learning journey.
                  </p>
                </div>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="available">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredCourses.map(course => (
                <Card key={course.id} className="overflow-hidden">
                  {course.imageUrl && (
                    <div className="aspect-video w-full relative overflow-hidden">
                      <img 
                        src={course.imageUrl} 
                        alt={course.title} 
                        className="object-cover w-full h-full"
                      />
                    </div>
                  )}
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg">{course.title}</CardTitle>
                      <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                        {course.credits} Credits
                      </Badge>
                    </div>
                    <CardDescription className="line-clamp-2">{course.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="pb-2">
                    <div className="flex mt-1 text-sm text-muted-foreground">
                      <div className="flex items-center mr-4">
                        <Clock className="h-3 w-3 mr-1" />
                        <span>{course.duration} min</span>
                      </div>
                      <div>
                        <Badge variant="secondary" className="mr-1 text-xs">{course.category}</Badge>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button 
                      className="w-full" 
                      onClick={() => navigate(`/education/course/${course.id}`)}
                    >
                      Start Course
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="completed">
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Award className="h-12 w-12 text-muted-foreground/40 mb-4" />
              <h3 className="text-lg font-medium">No completed courses yet</h3>
              <p className="text-muted-foreground max-w-md mt-2">
                Complete courses to earn CME credits and track your professional development.
              </p>
            </div>
          </TabsContent>
          
          <TabsContent value="certificates">
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Award className="h-12 w-12 text-muted-foreground/40 mb-4" />
              <h3 className="text-lg font-medium">No certificates yet</h3>
              <p className="text-muted-foreground max-w-md mt-2">
                Complete courses to earn certificates that will appear here.
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default Education;
