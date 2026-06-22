export interface ContactPhone {
  id: string;
  number: string;
  isPrimary: boolean;
  label?: string;
}

export interface ContactWhatsapp {
  id: string;
  number: string;
  isPrimary: boolean;
  label?: string;
}

export interface ContactEmail {
  id: string;
  email: string;
  isPrimary: boolean;
  label?: string;
}

export interface WebsiteSettings {
  id: number;
  instituteName: string;
  tagline: string;
  logo: string;
  favicon: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  phonesList?: ContactPhone[];
  whatsappsList?: ContactWhatsapp[];
  emailsList?: ContactEmail[];
  socialFacebook?: string;
  socialTwitter?: string;
  socialLinkedin?: string;
  socialInstagram?: string;
  socialYoutube?: string;
  themeColors?: {
    primary: string;
    secondary: string;
    dark: string;
  };
  
  // DYNAMIC HOMEPAGE FIELDS
  heroTitle?: string;
  heroSubtitle?: string;
  heroImageUrl?: string;
  heroButtons?: Array<{ label: string; action: string }>;
  statistics?: Array<{ label: string; value: string }>;
  features?: Array<{ title: string; description: string; iconName?: string }>;
  aboutTitle?: string;
  aboutDescription?: string;
  aboutImageUrl?: string;
  aboutPoints?: string[];
  footerContent?: string;
}

export interface Course {
  id: number;
  slug: string;
  name: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  duration: string;
  fees: number;
  discountedFees?: number | null;
  eligibility: string;
  courseType: string;
  isFeatured: boolean;
  thumbnail: string;
  banner: string;
  benefits: string[];
  whatYouWillLearn: string[];
  careerOpportunities: string[];
  galleryImages: string[];
  syllabusUrl?: string | null;
  brochureUrl?: string | null;
  certificateSampleUrl?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  metaKeywords?: string | null;
  createdAt?: string;
  modules?: CourseModule[];
}

export interface CourseModule {
  id: number;
  courseId: number;
  title: string;
  topics: string[];
  sortOrder: number;
}

export interface Admission {
  id: number;
  studentName: string;
  fatherName: string;
  mobileNumber: string;
  email: string;
  address: string;
  selectedCourseSlug: string;
  selectedCourseName: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface Testimonial {
  id: number;
  studentName: string;
  photo: string;
  course: string;
  review: string;
  rating: number;
}

export interface DashboardStats {
  totalCourses: number;
  totalEnquiries: number;
  recentLeads: Admission[];
  quickActions: Array<{ title: string; href: string }>;
}

export interface AdminUser {
  email: string;
  name: string;
  role: 'super_admin' | 'staff';
}
