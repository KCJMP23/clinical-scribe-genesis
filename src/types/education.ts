
export interface Course {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  credits: number;
  duration: number; // in minutes
  category: string;
  instructors: string[];
  tags: string[];
  modules: CourseModule[];
  accreditedBy: string[];
  sponsoredBy?: string[];
  completionRate?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CourseModule {
  id: string;
  title: string;
  type: 'video' | 'quiz' | 'reading' | 'interactive';
  duration: number; // in minutes
  content: string;
  completed?: boolean;
  quizQuestions?: QuizQuestion[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number; // index of the correct answer
}

export interface UserProgress {
  userId: string;
  courseId: string;
  completedModules: string[];
  quizScores: Record<string, number>; // moduleId: score
  certificateIssued: boolean;
  lastAccessed: string;
  creditsClaimed: number;
  completedAt?: string;
}

export interface AccreditationReport {
  courseId: string;
  title: string;
  learnerCount: number;
  completionRate: number;
  averageQuizScore: number;
  creditsAwarded: number;
  feedbackSummary: string;
  complianceStatus: 'compliant' | 'pending' | 'non-compliant';
  lastReviewed?: string;
}

export interface SponsorData {
  sponsorId: string;
  name: string;
  logoUrl: string;
  sponsoredCourses: string[];
  engagementStats: {
    totalLearners: number;
    completionRate: number;
    averageFeedbackScore: number;
  };
  complianceDocuments: ComplianceDocument[];
}

export interface ComplianceDocument {
  id: string;
  title: string;
  url: string;
  uploadDate: string;
  status: 'approved' | 'pending' | 'expired';
}

export type UserRole = 'learner' | 'provider' | 'sponsor' | 'accreditor' | 'admin';
