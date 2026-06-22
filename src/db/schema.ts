import { pgTable, serial, text, timestamp, boolean, integer, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// 1. Roles & Core Admin Users Table
export const userRoles = pgTable("user_roles", {
  id: serial("id").primaryKey(),
  uid: text("uid").notNull().unique(), // Firebase UID
  email: text("email").notNull().unique(),
  role: text("role").notNull().default("staff"), // 'super_admin', 'staff', 'faculty'
  name: text("name"),
  photoUrl: text("photo_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

// 2. Dynamic Courses Table
export const courses = pgTable("courses", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  shortDescription: text("short_description").notNull(),
  fullDescription: text("full_description").notNull(),
  duration: text("duration").notNull(), // e.g. "3 Months", "1 Year"
  fees: integer("fees").notNull(),
  discountedFees: integer("discounted_fees"),
  eligibility: text("eligibility").notNull(),
  courseType: text("course_type").notNull().default("Regular"), // "Regular", "Diploma", "Certification"
  isFeatured: boolean("is_featured").default(false).notNull(),
  thumbnail: text("thumbnail").notNull(),
  banner: text("banner").notNull(),
  // JSON array storage for ease of modification without complex join structures
  benefits: jsonb("benefits").$type<string[]>().default([]).notNull(),
  whatYouWillLearn: jsonb("what_you_will_learn").$type<string[]>().default([]).notNull(),
  careerOpportunities: jsonb("career_opportunities").$type<string[]>().default([]).notNull(),
  galleryImages: jsonb("gallery_images").$type<string[]>().default([]).notNull(),
  // Document paths
  syllabusUrl: text("syllabus_url"),
  brochureUrl: text("brochure_url"),
  certificateSampleUrl: text("certificate_sample_url"),
  // SEO variables
  metaTitle: text("meta_title"),
  metaDescription: text("meta_description"),
  metaKeywords: text("meta_keywords"),
  createdAt: timestamp("created_at").defaultNow(),
});

// 3. Course Modules Table
export const courseModules = pgTable("course_modules", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").references(() => courses.id, { onDelete: "cascade" }).notNull(),
  title: text("title").notNull(),
  topics: jsonb("topics").$type<string[]>().default([]).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
});

// Relationships for courseModules
export const coursesRelations = relations(courses, ({ many }) => ({
  modules: many(courseModules),
}));

export const courseModulesRelations = relations(courseModules, ({ one }) => ({
  course: one(courses, {
    fields: [courseModules.courseId],
    references: [courses.id],
  }),
}));

// 4. Admission Management Table (Student Enquiries)
export const admissions = pgTable("admissions", {
  id: serial("id").primaryKey(),
  studentName: text("student_name").notNull(),
  fatherName: text("father_name").notNull(),
  mobileNumber: text("mobile_number").notNull(),
  email: text("email").notNull(),
  address: text("address").notNull(),
  selectedCourseSlug: text("selected_course_slug").notNull(),
  selectedCourseName: text("selected_course_name").notNull(),
  status: text("status").notNull().default("pending"), // 'pending', 'approved', 'rejected'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 5. Website Settings (Single Row Config)
export const websiteSettings = pgTable("website_settings", {
  id: integer("id").primaryKey().default(1),
  instituteName: text("institute_name").notNull().default("EPIC Computer Institute"),
  tagline: text("tagline").default("Transforming Aspirations Into Careers").notNull(),
  logo: text("logo").notNull(),
  favicon: text("favicon").notNull(),
  address: text("address").notNull(),
  phone: text("phone").notNull(),
  whatsapp: text("whatsapp").notNull(),
  email: text("email").notNull(),
  phonesList: jsonb("phones_list").$type<{ id: string; number: string; isPrimary: boolean; label?: string }[]>().default([]).notNull(),
  whatsappsList: jsonb("whatsapps_list").$type<{ id: string; number: string; isPrimary: boolean; label?: string }[]>().default([]).notNull(),
  emailsList: jsonb("emails_list").$type<{ id: string; email: string; isPrimary: boolean; label?: string }[]>().default([]).notNull(),
  socialFacebook: text("social_facebook"),
  socialTwitter: text("social_twitter"),
  socialLinkedin: text("social_linkedin"),
  socialInstagram: text("social_instagram"),
  socialYoutube: text("social_youtube"),
  themeColors: jsonb("theme_colors").$type<{
    primary: string;
    secondary: string;
    dark: string;
  }>().default({
    primary: "#1e40af", // cobalt blue
    secondary: "#3b82f6", // soft blue
    dark: "#0f172a", // slate 900
  }).notNull(),

  // DYNAMIC HOMEPAGE FIELDS Added to avoid hardcoded content
  heroTitle: text("hero_title").default("Master In-Demand Computer Skills Today").notNull(),
  heroSubtitle: text("hero_subtitle").default("EPIC Computer Institute offers industry-recognized diploma certifications, advanced accounting, and software development clusters to shape your professional growth.").notNull(),
  heroImageUrl: text("hero_image_url").default("https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=1200&q=80").notNull(),
  heroButtons: jsonb("hero_buttons").$type<{ label: string; action: string }[]>().default([
    { label: "Explore Courses Catalog", action: "courses" },
    { label: "Apply Online", action: "contact" }
  ]).notNull(),
  statistics: jsonb("statistics").$type<{ label: string; value: string }[]>().default([
    { label: "Placement Rate", value: "98%" },
    { label: "Alumni Base", value: "12K+" },
    { label: "Specialized Labs", value: "15+" }
  ]).notNull(),
  features: jsonb("features").$type<{ title: string; description: string; iconName?: string }[]>().default([
    { title: "Advanced Certification Programs", description: "Dynamic credentials aligning with global industry standards." },
    { title: "100% Interactive Lab Models", description: "Work directly on real networks and active software stacks." }
  ]).notNull(),
  aboutTitle: text("about_title").default("Enabling Dynamic Professional Growth Under Qualified Mentors").notNull(),
  aboutDescription: text("about_description").default("Founded with a vision to restructure standard computer education, EPIC has grown to be a central academy supporting engineering and technical growth. We provide high-bandwidth laboratories, curated syllabus sheets matching global certifications, and hands-on laboratory models.").notNull(),
  aboutImageUrl: text("about_image_url").default("https://images.unsplash.com/photo-1531482615713-2afd69097998?w=600&q=80").notNull(),
  aboutPoints: jsonb("about_points").$type<string[]>().default([
    "Professional computer laboratory rooms equipped with core environments.",
    "Isolated Wi-Fi sandbox routers for cybersecurity practice.",
    "Comprehensive technical syllabus library sheets."
  ]).notNull(),
  footerContent: text("footer_content").default("EPIC Computer Institute © 2026. All rights reserved. ISO 9001:2015 Certified Educational Institute.").notNull(),
});

// 6. Testimonials Table
export const testimonials = pgTable("testimonials", {
  id: serial("id").primaryKey(),
  studentName: text("student_name").notNull(),
  photo: text("photo").notNull(),
  course: text("course").notNull(),
  review: text("review").notNull(),
  rating: integer("rating").default(5).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// 7. Secure Local Admin Account
export const adminAccounts = pgTable("admin_accounts", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  isPasswordChanged: boolean("is_password_changed").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// 8. Secure Admin Sessions (for local token parsing fallback)
export const adminSessions = pgTable("admin_sessions", {
  id: serial("id").primaryKey(),
  token: text("token").notNull().unique(),
  email: text("email").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  expiresAt: timestamp("expires_at").notNull(),
});

// 9. Students Table
export const students = pgTable("students", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  mobile: text("mobile").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  photoUrl: text("photo_url"),
  isBlocked: boolean("is_blocked").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 10. Student Enrollments
export const studentEnrollments = pgTable("student_enrollments", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").references(() => students.id, { onDelete: "cascade" }).notNull(),
  courseId: integer("course_id").references(() => courses.id, { onDelete: "cascade" }).notNull(),
  progress: integer("progress").default(0).notNull(),
  completedModules: jsonb("completed_modules").$type<number[]>().default([]).notNull(),
  enrolledAt: timestamp("enrolled_at").defaultNow().notNull(),
});

// 11. Student Sessions
export const studentSessions = pgTable("student_sessions", {
  id: serial("id").primaryKey(),
  token: text("token").notNull().unique(),
  studentId: integer("student_id").references(() => students.id, { onDelete: "cascade" }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at").notNull(),
});

// 12. Institutional Notices
export const notices = pgTable("notices", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

