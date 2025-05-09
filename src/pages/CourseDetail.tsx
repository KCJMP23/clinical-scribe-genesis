
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  Clock, 
  Award, 
  Play, 
  CheckCircle,
  Download,
  Share,
  Heart,
  MessageCircle,
  ArrowLeft
} from "lucide-react";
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

const CourseDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    // Simulate API call
    setIsLoading(true);
    setTimeout(() => {
      const foundCourse = mockCourses.find(c => c.id === id);
      setCourse(foundCourse || null);
      
      if (foundCourse && foundCourse.modules.length > 0) {
        // Find first incomplete module or use the first one
        const incompleteModule = foundCourse.modules.find(m => !m.completed);
        setActiveModule(incompleteModule?.id || foundCourse.modules[0].id);
      }
      
      setIsLoading(false);
    }, 500);
  }, [id]);
  
  const calculateProgress = () => {
    if (!course) return 0;
    const completedCount = course.modules.filter(m => m.completed).length;
    return (completedCount / course.modules.length) * 100;
  };
  
  const handleModuleSelect = (moduleId: string) => {
    setActiveModule(moduleId);
  };
  
  const activeModuleData = course?.modules.find(m => m.id === activeModule);
  
  if (isLoading) {
    return (
      <Layout>
        <div className="container py-12 px-4 max-w-5xl mx-auto">
          <div className="flex justify-center items-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
              <p className="mt-4 text-muted-foreground">Loading course content...</p>
            </div>
          </div>
        </div>
      </Layout>
    );
  }
  
  if (!course) {
    return (
      <Layout>
        <div className="container py-12 px-4 max-w-5xl mx-auto">
          <div className="flex justify-center items-center h-64">
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-2">Course Not Found</h2>
              <p className="text-muted-foreground mb-6">The requested course could not be found.</p>
              <Button onClick={() => navigate('/education')}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Return to Courses
              </Button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }
  
  return (
    <Layout>
      <div className="container py-6 px-4 max-w-5xl mx-auto">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/education')}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Learning Dashboard
        </Button>
        
        {/* Course Header */}
        <div className="relative mb-6">
          {course.imageUrl && (
            <div className="w-full aspect-[3/1] overflow-hidden rounded-lg mb-4">
              <img 
                src={course.imageUrl} 
                alt={course.title} 
                className="object-cover w-full h-full"
              />
            </div>
          )}
          
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{course.title}</h1>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                  {course.credits} CME Credits
                </Badge>
                <Badge variant="secondary">{course.category}</Badge>
                {course.accreditedBy && course.accreditedBy.map(accreditor => (
                  <Badge key={accreditor} variant="outline">{accreditor}</Badge>
                ))}
              </div>
              
              <p className="text-muted-foreground mt-4">{course.description}</p>
              
              <div className="flex items-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{course.duration} minutes</span>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Certificate Available</span>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col gap-2 min-w-[200px]">
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Your Progress</span>
                        <span className="font-medium">{Math.round(calculateProgress())}%</span>
                      </div>
                      <Progress value={calculateProgress()} className="h-2" />
                    </div>
                    
                    {calculateProgress() === 100 ? (
                      <Button className="w-full">
                        <Award className="h-4 w-4 mr-2" /> Claim CME Credit
                      </Button>
                    ) : (
                      <Button className="w-full">
                        <Play className="h-4 w-4 mr-2" /> Continue Learning
                      </Button>
                    )}
                    
                    <div className="flex gap-2">
                      <Button variant="outline" size="icon" className="flex-1">
                        <Heart className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="icon" className="flex-1">
                        <Share className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="icon" className="flex-1">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
        
        {/* Course Content */}
        <Tabs defaultValue="modules" className="space-y-6">
          <TabsList>
            <TabsTrigger value="modules">Course Modules</TabsTrigger>
            <TabsTrigger value="resources">Resources</TabsTrigger>
            <TabsTrigger value="discussion">Discussion</TabsTrigger>
            <TabsTrigger value="instructors">Instructors</TabsTrigger>
          </TabsList>
          
          <TabsContent value="modules">
            <div className="grid md:grid-cols-3 gap-6">
              {/* Module List */}
              <Card className="md:col-span-1">
                <CardHeader>
                  <CardTitle>Course Modules</CardTitle>
                  <CardDescription>
                    {course.modules.length} modules • {course.duration} min total
                  </CardDescription>
                </CardHeader>
                <CardContent className="px-2">
                  <div className="space-y-1">
                    {course.modules.map((module, index) => (
                      <Button
                        key={module.id}
                        variant={activeModule === module.id ? "default" : "ghost"}
                        className={`w-full justify-start ${module.completed ? "text-green-600" : ""}`}
                        onClick={() => handleModuleSelect(module.id)}
                      >
                        <div className="flex items-center w-full">
                          <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center mr-2">
                            {module.completed ? (
                              <CheckCircle className="h-4 w-4" />
                            ) : (
                              <span>{index + 1}</span>
                            )}
                          </div>
                          <div className="flex-1 overflow-hidden">
                            <span className="block truncate">{module.title}</span>
                            <span className="text-xs text-muted-foreground flex items-center">
                              {module.type === 'video' && <Play className="h-3 w-3 mr-1" />}
                              {module.type} • {module.duration} min
                            </span>
                          </div>
                        </div>
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
              
              {/* Module Content */}
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle>{activeModuleData?.title || "Module Content"}</CardTitle>
                  <CardDescription>
                    {activeModuleData?.type === 'video' && `Video • ${activeModuleData.duration} min`}
                    {activeModuleData?.type === 'quiz' && `Quiz • ${activeModuleData.duration} min`}
                    {activeModuleData?.type === 'reading' && `Reading • ${activeModuleData.duration} min`}
                    {activeModuleData?.type === 'interactive' && `Interactive • ${activeModuleData.duration} min`}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {activeModuleData?.type === 'video' && (
                    <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                      <div className="text-center">
                        <Play className="h-10 w-10 text-muted-foreground/50 mx-auto mb-2" />
                        <p className="text-muted-foreground">Video content would play here</p>
                      </div>
                    </div>
                  )}
                  
                  {activeModuleData?.type === 'quiz' && (
                    <div className="space-y-8">
                      {activeModuleData.quizQuestions?.map((question, index) => (
                        <div key={question.id} className="space-y-4">
                          <h3 className="font-medium">Question {index + 1}: {question.question}</h3>
                          <div className="space-y-2">
                            {question.options.map((option, optIndex) => (
                              <div key={optIndex} className="flex items-center space-x-2">
                                <input 
                                  type="radio" 
                                  id={`q${index}-opt${optIndex}`} 
                                  name={`question-${index}`}
                                  className="h-4 w-4 border-gray-300"
                                />
                                <label htmlFor={`q${index}-opt${optIndex}`} className="text-sm">
                                  {option}
                                </label>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                      <Button>Submit Answers</Button>
                    </div>
                  )}
                  
                  {activeModuleData?.type === 'reading' && (
                    <div className="prose prose-sm max-w-none">
                      <p>
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec auctor, nisl eget ultricies tincidunt, 
                        nisl nisl aliquam nisl, eget ultricies nisl nisl eget nisl. Donec auctor, nisl eget ultricies tincidunt,
                        nisl nisl aliquam nisl, eget ultricies nisl nisl eget nisl.
                      </p>
                      <h3>Section 1</h3>
                      <p>
                        Donec auctor, nisl eget ultricies tincidunt, nisl nisl aliquam nisl, eget ultricies nisl nisl eget nisl.
                        Donec auctor, nisl eget ultricies tincidunt, nisl nisl aliquam nisl, eget ultricies nisl nisl eget nisl.
                      </p>
                      <p>
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec auctor, nisl eget ultricies tincidunt, 
                        nisl nisl aliquam nisl, eget ultricies nisl nisl eget nisl.
                      </p>
                    </div>
                  )}
                  
                  {activeModuleData?.type === 'interactive' && (
                    <div className="bg-muted rounded-lg p-6 text-center">
                      <p className="text-muted-foreground mb-4">Interactive content would be displayed here</p>
                      <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
                        <Button variant="outline">Option A</Button>
                        <Button variant="outline">Option B</Button>
                        <Button variant="outline">Option C</Button>
                        <Button variant="outline">Option D</Button>
                      </div>
                    </div>
                  )}
                </CardContent>
                <CardFooter className="border-t pt-4 flex justify-between">
                  <Button variant="outline">
                    Previous Module
                  </Button>
                  <Button>
                    Next Module
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </TabsContent>
          
          <TabsContent value="resources">
            <Card>
              <CardHeader>
                <CardTitle>Course Resources</CardTitle>
                <CardDescription>Download additional materials</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center">
                      <div className="bg-muted p-2 rounded mr-3">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-medium">Course Slides</p>
                        <p className="text-xs text-muted-foreground">PDF • 2.4MB</p>
                      </div>
                    </div>
                    <Button size="sm">
                      <Download className="h-4 w-4 mr-1" /> Download
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center">
                      <div className="bg-muted p-2 rounded mr-3">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-medium">Reference Guide</p>
                        <p className="text-xs text-muted-foreground">PDF • 1.8MB</p>
                      </div>
                    </div>
                    <Button size="sm">
                      <Download className="h-4 w-4 mr-1" /> Download
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center">
                      <div className="bg-muted p-2 rounded mr-3">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-medium">Case Studies</p>
                        <p className="text-xs text-muted-foreground">PDF • 3.1MB</p>
                      </div>
                    </div>
                    <Button size="sm">
                      <Download className="h-4 w-4 mr-1" /> Download
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="discussion">
            <Card>
              <CardHeader>
                <CardTitle>Course Discussion</CardTitle>
                <CardDescription>Engage with other healthcare professionals</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Sample discussion thread */}
                  <div className="space-y-4">
                    <div className="flex gap-4">
                      <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                        DR
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium">Dr. Rachel Stevens</p>
                          <span className="text-xs text-muted-foreground">2 days ago</span>
                        </div>
                        <p className="text-sm">
                          Has anyone had success implementing the new guidelines in a rural clinic setting? I'm finding challenges with access to some of the newer medications discussed.
                        </p>
                        <div className="flex items-center gap-4 text-sm">
                          <button className="text-muted-foreground hover:text-foreground flex items-center gap-1">
                            <Heart className="h-4 w-4" /> 12
                          </button>
                          <button className="text-muted-foreground hover:text-foreground flex items-center gap-1">
                            <MessageCircle className="h-4 w-4" /> Reply
                          </button>
                        </div>
                        
                        {/* Reply */}
                        <div className="pl-6 pt-4 border-l">
                          <div className="flex gap-4">
                            <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                              JW
                            </div>
                            <div className="flex-1 space-y-1">
                              <div className="flex items-center gap-2">
                                <p className="font-medium">Dr. James Wilson</p>
                                <span className="text-xs text-muted-foreground">1 day ago</span>
                              </div>
                              <p className="text-sm">
                                I've been using a tiered approach with the initial treatments being those more accessible in rural areas. Happy to share my protocol if it would help.
                              </p>
                              <div className="flex items-center gap-4 text-sm">
                                <button className="text-muted-foreground hover:text-foreground flex items-center gap-1">
                                  <Heart className="h-4 w-4" /> 8
                                </button>
                                <button className="text-muted-foreground hover:text-foreground flex items-center gap-1">
                                  <MessageCircle className="h-4 w-4" /> Reply
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  {/* New comment form */}
                  <div>
                    <h3 className="text-sm font-medium mb-2">Join the discussion</h3>
                    <textarea 
                      className="w-full border rounded-md p-2 min-h-[100px]"
                      placeholder="Share your thoughts or questions about this course..."
                    />
                    <div className="flex justify-end mt-2">
                      <Button>
                        <MessageCircle className="h-4 w-4 mr-2" /> Post Comment
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="instructors">
            <Card>
              <CardHeader>
                <CardTitle>Course Instructors</CardTitle>
                <CardDescription>Learn about your educators</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {course.instructors.map((instructor, index) => (
                    <div key={index} className="flex gap-4">
                      <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                        {instructor.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <h3 className="text-lg font-medium">{instructor}</h3>
                        <p className="text-muted-foreground">
                          {index === 0 
                            ? "Associate Professor of Medicine, Specializing in Cardiovascular Health"
                            : "Clinical Director, Hypertension Research Center"
                          }
                        </p>
                        <p className="text-sm mt-2">
                          {index === 0 
                            ? "Dr. Johnson has over 15 years of experience in clinical research and practice focused on hypertension management. She has published extensively on the topic and serves on multiple guideline committees."
                            : "Dr. Chen specializes in resistant hypertension and has developed innovative protocols for treatment optimization in complex cases. His research interests include personalized medicine approaches to blood pressure management."
                          }
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

// Additional icons that weren't already imported
const FileText = (props: any) => {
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
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <line x1="10" y1="9" x2="8" y2="9" />
    </svg>
  );
};

export default CourseDetail;
