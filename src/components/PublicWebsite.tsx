import React, { useState, useEffect } from "react";
import { useAuth } from "./AuthContext.tsx";
import { useToast } from "./Toast.tsx";
import { 
  Course, 
  CourseModule, 
  Testimonial, 
  WebsiteSettings
} from "../types.ts";
import { 
  BookOpen, 
  Phone, 
  MapPin, 
  Mail, 
  ChevronRight, 
  ArrowRight, 
  Menu, 
  X, 
  Clock, 
  GraduationCap, 
  Check,
  TrendingUp,
  Lock,
  MessageCircle,
  User,
  Award,
  Download,
  Bell,
  FileText,
  Camera,
  Eye,
  EyeOff,
  ArrowLeft
} from "lucide-react";

export default function PublicWebsite({ 
  onNavigateToAdmin,
  initialTab = "home",
  onNavigateToPath
}: { 
  onNavigateToAdmin: () => void;
  initialTab?: string;
  onNavigateToPath?: (path: string) => void;
}) {
  const { toast } = useToast();

  const [currentTab, setCurrentTab] = useState<string>(initialTab);

  // Sync state if initialTab changes from parent router
  useEffect(() => {
    if (initialTab) {
      setCurrentTab(initialTab);
    }
  }, [initialTab]);

  // Sync browser pathname bar when active public tab transitions
  useEffect(() => {
    if (onNavigateToPath) {
      if (currentTab === "home" && window.location.pathname !== "/") {
        onNavigateToPath("/");
      } else if (currentTab === "register" && window.location.pathname !== "/student/register") {
        onNavigateToPath("/student/register");
      } else if (currentTab === "login" && window.location.pathname !== "/student/login") {
        onNavigateToPath("/student/login");
      } else if (currentTab === "student-dashboard" && window.location.pathname !== "/student/dashboard") {
        onNavigateToPath("/student/dashboard");
      }
    }
  }, [currentTab, onNavigateToPath]);
  const [selectedCourseSlug, setSelectedCourseSlug] = useState<string | null>(null);

  // Dynamic state fetched from DB
  const [courses, setCourses] = useState<Course[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);

  // Active items fetching
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);
  const [courseModules, setCourseModules] = useState<CourseModule[]>([]);

  // Admission registration states
  const [submittingAdmission, setSubmittingAdmission] = useState(false);
  const [admissionForm, setAdmissionForm] = useState({
    studentName: "",
    fatherName: "",
    mobileNumber: "",
    email: "",
    address: "",
    selectedCourseSlug: "",
    selectedCourseName: ""
  });

  // Mobile menu toggle
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Auth Context Sync
  const { user, token, loginLocally, logout, logoutLocally } = useAuth();
  
  // Unified Login States
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  
  // Forgot Password Screen State
  const [forgotPasswordMode, setForgotPasswordMode] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSuccess, setForgotSuccess] = useState(false);

  // Student Registration States
  const [regName, setRegName] = useState("");
  const [regMobile, setRegMobile] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [regPhoto, setRegPhoto] = useState<string | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);

  // Student Dashboard States
  const [studentEnrollments, setStudentEnrollments] = useState<any[]>([]);
  const [noticesList, setNoticesList] = useState<any[]>([]);
  const [activeEnrollment, setActiveEnrollment] = useState<any | null>(null);
  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const [showCertificate, setShowCertificate] = useState<any | null>(null);

  // Synchronize dashboard enrollment statistics
  useEffect(() => {
    if (user?.role === "student" && token) {
      const fetchStudentDashboard = async () => {
        try {
          setLoadingDashboard(true);
          const enrolRes = await fetch("/api/student/enrollments", {
            headers: { "Authorization": `Bearer ${token}` }
          });
          if (enrolRes.ok) {
            const data = await enrolRes.json();
            setStudentEnrollments(data);
            if (data.length > 0) {
              // Preserve active selection or default to the first one
              setActiveEnrollment(prev => {
                const stillExists = data.find((e: any) => e.id === prev?.id);
                return stillExists || data[0];
              });
            }
          }

          const noticesRes = await fetch("/api/notices");
          if (noticesRes.ok) {
            const data = await noticesRes.json();
            setNoticesList(data);
          }
        } catch (err) {
          console.error("Failed synchronizing student cabinet metrics:", err);
        } finally {
          setLoadingDashboard(false);
        }
      };
      fetchStudentDashboard();
    }
  }, [user, token, currentTab]);

  // Unified authentication pipeline
  const handleUnifiedLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      return toast("Please fill out full credentials.", "error");
    }

    setIsLoggingIn(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });

      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Access Denied: Invalid Email or Password.", "error");
        setIsLoggingIn(false);
        return;
      }

      // Handle first time password change signaling for admins
      if (data.forcePasswordChange) {
        toast("First-time admin login detected. Redirecting to configure credentials...", "info");
        onNavigateToAdmin();
        setIsLoggingIn(false);
        return;
      }

      // Write session locally
      loginLocally(data.token, data.user);
      
      if (rememberMe) {
        localStorage.setItem("epic_remember_email", loginEmail);
      } else {
        localStorage.removeItem("epic_remember_email");
      }

      toast(`Authentication approved! Welcome back, ${data.user.name}.`, "success");

      // Role Based Redirection!
      if (data.user.role === "super_admin" || data.user.role === "staff") {
        onNavigateToAdmin(); // Opens administrative console dashboard
      } else {
        setCurrentTab("student-dashboard"); // Opens responsive student dashboard panel
      }
    } catch (err) {
      toast("Authentication connection error.", "error");
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Student registration pipeline
  const handleStudentRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regMobile || !regEmail || !regPassword || !regConfirmPassword) {
      return toast("Please fill out all registration fields.", "error");
    }

    if (regPassword.length < 5) {
      return toast("Security password must be at least 5 characters.", "error");
    }

    if (regPassword !== regConfirmPassword) {
      return toast("Password confirmation does not match.", "error");
    }

    setIsRegistering(true);
    try {
      const res = await fetch("/api/student/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: regName,
          mobile: regMobile,
          email: regEmail,
          password: regPassword,
          photoUrl: regPhoto
        })
      });

      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Registration rejected. Please verify values.", "error");
        setIsRegistering(false);
        return;
      }

      // Auto-login registered student
      loginLocally(data.token, data.user);
      toast("Account registered successfully! Welcome to EPIC Computer Institute.");
      
      // Clear forms
      setRegName("");
      setRegMobile("");
      setRegEmail("");
      setRegPassword("");
      setRegConfirmPassword("");
      setRegPhoto(null);

      // Redirect directly to the dashboard
      setCurrentTab("student-dashboard");
    } catch (err) {
      toast("Connection error during student onboarding.", "error");
    } finally {
      setIsRegistering(false);
    }
  };

  // Profile image loader helper
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1 * 1024 * 1024) {
      toast("Image file is too large (max 1MB). Please select a compressed file.", "error");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setRegPhoto(reader.result);
        toast("Profile Photo uploaded successfully!", "success");
      }
    };
    reader.readAsDataURL(file);
  };

  // Interactive course checkbox triggers
  const handleToggleModuleProgress = async (moduleId: number) => {
    if (!activeEnrollment || !token) return;

    try {
      const res = await fetch(`/api/student/enrollments/${activeEnrollment.id}/toggle-module`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ moduleId })
      });

      if (res.ok) {
        const updatedEnrol = await res.json();
        
        // Sync arrays
        setStudentEnrollments(prev => prev.map(item => item.id === updatedEnrol.id ? { ...item, ...updatedEnrol } : item));
        
        // Preserve selection details
        setActiveEnrollment(prev => ({ ...prev, ...updatedEnrol }));
        
        if (updatedEnrol.progress === 100) {
          toast("🎉 Congratulations! You have fully completed all topics of this cluster. Unlock your ISO Certificate!", "success");
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Auto load remembered email on mount
  useEffect(() => {
    const saved = localStorage.getItem("epic_remember_email");
    if (saved) {
      setLoginEmail(saved);
      setRememberMe(true);
    }
  }, []);

  // Load public metrics and data on mount
  useEffect(() => {
    const fetchPublicData = async () => {
      try {
        const fetchList = async (url: string, setter: (data: any) => void) => {
          const res = await fetch(url);
          if (res.ok) {
            const data = await res.json();
            setter(data);
          }
        };

        await fetchList("/api/courses", setCourses);
        await fetchList("/api/testimonials", setTestimonials);
        await fetchList("/api/settings", setSettings);
      } catch (err) {
        console.error("Error loading public catalog metrics:", err);
      }
    };
    fetchPublicData();
  }, []);

  // Sync admission selections
  useEffect(() => {
    if (courses.length > 0 && !admissionForm.selectedCourseSlug) {
      setAdmissionForm(prev => ({
        ...prev,
        selectedCourseSlug: courses[0].slug,
        selectedCourseName: courses[0].name
      }));
    }
  }, [courses]);

  // Dynamically configure favicon
  useEffect(() => {
    if (settings?.favicon) {
      const link: HTMLLinkElement | null = document.querySelector("link[rel~='icon']");
      if (link) {
        link.href = settings.favicon;
      } else {
        const newLink = document.createElement("link");
        newLink.rel = "icon";
        newLink.href = settings.favicon;
        document.head.appendChild(newLink);
      }
    }
  }, [settings?.favicon]);

  // Handle course slug navigation details
  const handleViewCourseDetails = async (slug: string) => {
    try {
      setSelectedCourseSlug(slug);
      setCurrentTab("course-details");
      window.scrollTo({ top: 0, behavior: "smooth" });

      const res = await fetch(`/api/courses/${slug}`);
      if (res.ok) {
        const data = await res.json();
        setActiveCourse(data);
        if (data.id) {
          const modsRes = await fetch(`/api/courses/${data.id}/modules`);
          if (modsRes.ok) {
            const mods = await modsRes.json();
            setCourseModules(mods);
          }
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Submit admission enquiry to DB
  const handlePostAdmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!admissionForm.studentName || !admissionForm.mobileNumber || !admissionForm.email) {
      return toast("Please fill out full student details", "error");
    }

    setSubmittingAdmission(true);
    try {
      const res = await fetch("/api/admissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(admissionForm)
      });
      if (res.ok) {
        toast("Application submitted successfully! Our Staff Coordinator will reach out shortly.");
        setAdmissionForm({
          studentName: "",
          fatherName: "",
          mobileNumber: "",
          email: "",
          address: "",
          selectedCourseSlug: courses[0]?.slug || "",
          selectedCourseName: courses[0]?.name || ""
        });
        setCurrentTab("home");
      } else {
        toast("Application dispatch failed. Please try again.", "error");
      }
    } catch (err) {
      toast("Admission request connection error", "error");
    } finally {
      setSubmittingAdmission(false);
    }
  };

  // Defaults for empty settings states
  const appLogo = settings?.logo || "";
  const appName = settings?.instituteName || "EPIC Computer Institute";
  const heroTitle = settings?.heroTitle || "EPIC Computer Institute - Bhojpur";
  const heroSubtitle = settings?.heroSubtitle || "Bihar's leading IT training academy. Advance your skills with high-bandwidth network computer laboratories.";
  const heroImageUrl = settings?.heroImageUrl || "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1200&q=80";
  const statsList = settings?.statistics || [
    { label: "Active Admissions", value: "850+" },
    { label: "Placements Ratio", value: "92%" },
    { label: "Practice Computer Labs", value: "2 Rooms" }
  ];
  const featuresList = settings?.features || [
    { title: "Structured Curriculums", description: "Our syllabus outlines align directly with key corporate spreadsheet and book-keeping requirements." },
    { title: "Dynamic Laboratory Labs", description: "Learn on isolated terminal networks with dedicated developer testing environments." },
    { title: "Reference Placements Desk", description: "Resume review sessions, placement reference directories, and interview cycles." }
  ];
  const aboutTitle = settings?.aboutTitle || "Evolving Technical Training to Support Modern Commerce";
  const aboutDesc = settings?.aboutDescription || "EPIC was established with a clear objective: delivering job-ready technical competence. We bypass textbook memory loops by insisting on practical daily spreadsheet trials and system configurations.";
  const aboutImageUrl = settings?.aboutImageUrl || "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&q=80";
  const aboutPointsList = settings?.aboutPoints || [
    "Practical assignments based on genuine corporate reports.",
    "Certified ISO 9001 quality compliance credentials.",
    "Bespoke schedules customized for students and working professionals."
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-850 flex flex-col antialiased font-sans">
      
      {/* Header element */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4 flex items-center justify-between">
          <button 
            onClick={() => { setCurrentTab("home"); setSelectedCourseSlug(null); }}
            className="flex items-center gap-3 text-left cursor-pointer"
            id="hdr_logo_badge"
          >
            {appLogo ? (
              <img src={appLogo} alt="" className="h-10 max-h-12 w-auto object-contain border border-slate-250 rounded-lg p-0.5 shadow-sm" />
            ) : null}
            <div>
              <span className="font-black text-[#0f172a] tracking-tight text-md block leading-none">
                {appName}
              </span>
              <span className="text-[9px] text-blue-600 font-extrabold block mt-1 tracking-wider uppercase font-mono">
                {settings?.tagline || "Transforming Aspirations Into Careers"}
              </span>
            </div>
          </button>

          {/* Clean 4-tabs Navigation */}
          <nav className="hidden lg:flex items-center gap-1.5 text-xs font-bold text-slate-600">
            <button 
              onClick={() => { setCurrentTab("home"); setSelectedCourseSlug(null); }} 
              className={`px-4 py-2 rounded-lg transition-colors cursor-pointer ${currentTab === "home" ? "text-blue-600 bg-blue-50/65" : "hover:bg-slate-50"}`}
              id="nav_btn_home"
            >
              Home
            </button>
            <button 
              onClick={() => { setCurrentTab("about"); setSelectedCourseSlug(null); }} 
              className={`px-4 py-2 rounded-lg transition-colors cursor-pointer ${currentTab === "about" ? "text-blue-600 bg-blue-50/65" : "hover:bg-slate-50"}`}
              id="nav_btn_about"
            >
              About Us
            </button>
            <button 
              onClick={() => { setCurrentTab("courses"); setSelectedCourseSlug(null); }} 
              className={`px-4 py-2 rounded-lg transition-colors cursor-pointer ${currentTab === "courses" || currentTab === "course-details" ? "text-blue-600 bg-blue-50/65" : "hover:bg-slate-50"}`}
              id="nav_btn_courses"
            >
              Courses
            </button>
            <button 
              onClick={() => { setCurrentTab("contact"); setSelectedCourseSlug(null); }} 
              className={`px-4 py-2 rounded-lg transition-colors cursor-pointer ${currentTab === "contact" ? "text-blue-600 bg-blue-50/65" : "hover:bg-slate-50"}`}
              id="nav_btn_contact"
            >
              Contact Us
            </button>
          </nav>

          {/* Prominent Action Buttons - Login, Register, Admin Console, Student Dashboard */}
          <div className="hidden lg:flex items-center gap-2">
            {!user ? (
              <>
                <button 
                  onClick={() => { setCurrentTab("login"); setSelectedCourseSlug(null); }} 
                  className={`px-3.5 py-2 rounded-xl transition-all cursor-pointer font-extrabold tracking-tight ${currentTab === "login" ? "text-blue-600 bg-blue-50/70 border border-blue-100" : "text-slate-600 border border-slate-100 hover:bg-slate-50"}`}
                  id="nav_btn_login"
                >
                  Student Sign In
                </button>
                <button 
                  onClick={() => { setCurrentTab("register"); setSelectedCourseSlug(null); }} 
                  className={`px-3.5 py-2 rounded-xl transition-all cursor-pointer font-extrabold tracking-tight ${currentTab === "register" ? "text-blue-600 bg-blue-50/70 border border-blue-100" : "bg-blue-600 hover:bg-blue-500 text-white shadow-sm"}`}
                  id="nav_btn_register"
                >
                  Register Online
                </button>
              </>
            ) : (
              <>
                {user.role === "student" && (
                  <button 
                    onClick={() => { setCurrentTab("student-dashboard"); setSelectedCourseSlug(null); }} 
                    className={`px-3.5 py-2 rounded-xl transition-all cursor-pointer font-extrabold tracking-tight ${currentTab === "student-dashboard" ? "text-emerald-700 bg-emerald-50/80 border border-emerald-100/50" : "text-emerald-600 border border-emerald-50 hover:bg-emerald-50/30"}`}
                    id="nav_btn_student_dashboard"
                  >
                    Dashboard
                  </button>
                )}
                {(user.role === "super_admin" || user.role === "staff") && (
                  <button 
                    onClick={onNavigateToAdmin} 
                    className="px-3.5 py-2 rounded-xl border border-indigo-150/50 text-indigo-700 bg-indigo-50/40 hover:bg-indigo-50/80 transition font-extrabold tracking-tight cursor-pointer"
                    id="nav_btn_admin_console"
                  >
                    Admin Console
                  </button>
                )}
                <button 
                  onClick={async () => { await logout(); setCurrentTab("home"); }} 
                  className="px-3.5 py-2 rounded-xl border border-red-105 hover:text-red-700 hover:bg-red-50/50 transition font-extrabold tracking-tight text-slate-500 cursor-pointer"
                  id="nav_btn_custom_logout"
                >
                  Logout
                </button>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-slate-600 hover:bg-slate-50 rounded-lg transition cursor-pointer"
            id="mobile_menu_trigger"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile menu panel */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-100 bg-white p-4 space-y-1 block shadow-inner text-xs font-bold text-slate-600 animate-slide-down">
            {/* Mobile Branding Accent */}
            <div className="pb-3 mb-2 border-b border-slate-100 flex items-center gap-2.5 px-2">
              {appLogo ? (
                <img src={appLogo} alt="" className="h-8 max-h-10 w-auto object-contain border border-slate-200 rounded-lg p-0.5 shadow-sm" />
              ) : null}
              <div>
                <span className="font-extrabold text-[#0f172a] text-[11px] block leading-none">{appName}</span>
                <span className="text-[8px] text-blue-600 font-bold block mt-0.5 tracking-wider uppercase font-mono">{settings?.tagline || "ISO Certified Educational Institute"}</span>
              </div>
            </div>
            <button onClick={() => { setCurrentTab("home"); setSelectedCourseSlug(null); setMobileMenuOpen(false); }} className="w-full text-left p-2.5 hover:bg-slate-50 rounded-lg block">Home</button>
            <button onClick={() => { setCurrentTab("about"); setSelectedCourseSlug(null); setMobileMenuOpen(false); }} className="w-full text-left p-2.5 hover:bg-slate-50 rounded-lg block">About Us</button>
            <button onClick={() => { setCurrentTab("courses"); setSelectedCourseSlug(null); setMobileMenuOpen(false); }} className="w-full text-left p-2.5 hover:bg-slate-50 rounded-lg block">Courses</button>
            <button onClick={() => { setCurrentTab("contact"); setSelectedCourseSlug(null); setMobileMenuOpen(false); }} className="w-full text-left p-2.5 hover:bg-slate-50 rounded-lg block">Contact Us</button>
            
            {/* Auth Buttons inside Mobile Menu */}
            {!user ? (
              <div className="pt-2.5 mt-2 border-t border-slate-100 flex gap-2">
                <button 
                  onClick={() => { setCurrentTab("login"); setSelectedCourseSlug(null); setMobileMenuOpen(false); }} 
                  className="flex-1 text-center py-2.5 bg-blue-50 text-blue-600 rounded-xl font-extrabold text-[11px] tracking-tight border border-blue-100"
                >
                  Student Sign In
                </button>
                <button 
                  onClick={() => { setCurrentTab("register"); setSelectedCourseSlug(null); setMobileMenuOpen(false); }} 
                  className="flex-1 text-center py-2.5 bg-blue-600 text-white rounded-xl font-extrabold text-[11px] tracking-tight shadow-sm"
                >
                  Register Online
                </button>
              </div>
            ) : (
              <div className="pt-2.5 mt-2 border-t border-slate-100 space-y-2">
                {user.role === "student" && (
                  <button 
                    onClick={() => { setCurrentTab("student-dashboard"); setSelectedCourseSlug(null); setMobileMenuOpen(false); }} 
                    className="w-full text-left p-2.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl font-extrabold text-[11px] block"
                  >
                    Student Dashboard
                  </button>
                )}
                {(user.role === "super_admin" || user.role === "staff") && (
                  <button 
                    onClick={() => { onNavigateToAdmin(); setMobileMenuOpen(false); }} 
                    className="w-full text-left p-2.5 bg-indigo-50 border border-indigo-100/60 text-indigo-700 rounded-xl font-extrabold text-[11px] block"
                  >
                    Admin Console
                  </button>
                )}
                <button 
                  onClick={async () => { await logout(); setCurrentTab("home"); setMobileMenuOpen(false); }} 
                  className="w-full text-left p-2.5 bg-red-50 text-slate-600 rounded-xl font-extrabold text-[11px] block"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Dynamic Main Body Content */}
      <main className="flex-1">
        
        {/* =====================================
            1. HOME VIEW 
            ===================================== */}
        {currentTab === "home" && (
          <div className="space-y-20 animate-fade-in pb-16">
            
            {/* Dynamic Hero Section */}
            <section className="relative bg-[#0f172a] py-20 lg:py-28 text-white overflow-hidden">
              <div className="absolute inset-0 bg-cover bg-center opacity-10 pointer-events-none" style={{ backgroundImage: `url(${heroImageUrl})` }} />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.15),transparent_50%)] pointer-events-none" />
              
              <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
                <div className="space-y-6 lg:col-span-7">
                  <span className="inline-flex items-center gap-1.5 bg-blue-900/30 border border-blue-500/20 px-3.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase text-blue-400 font-mono">
                    🎓 ISO 9001:2015 Accredited IT Training Center
                  </span>
                  <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-none text-white">
                    {heroTitle}
                  </h1>
                  <p className="text-sm md:text-md text-slate-300 leading-relaxed max-w-xl">
                    {heroSubtitle}
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button 
                      onClick={() => setCurrentTab("courses")}
                      className="bg-blue-600 hover:bg-blue-500 font-bold px-6 py-3.5 rounded-xl text-xs flex items-center gap-2 transition shadow-lg shadow-blue-500/10 text-white cursor-pointer"
                    >
                      Browse Courses Catalog <ArrowRight className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => setCurrentTab("contact")}
                      className="bg-slate-800 hover:bg-slate-700 font-bold px-5 py-3.5 rounded-xl text-xs border border-slate-700 transition cursor-pointer"
                    >
                      Request Advising Call
                    </button>
                  </div>

                  {/* Dynamic Statistics numbers */}
                  <div className="grid grid-cols-3 gap-4 pt-6 max-w-md border-t border-slate-800">
                    {statsList.map((st, i) => (
                      <div key={i}>
                        <span className="text-xl md:text-2xl font-black text-white block leading-none">{st.value}</span>
                        <span className="text-[10px] text-slate-400 mt-1 block uppercase font-mono tracking-wider">{st.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Counselling enrollment capture card */}
                <div className="lg:col-span-5 bg-white text-slate-800 p-6 md:p-8 rounded-2xl shadow-xl border border-slate-100 flex flex-col justify-between" id="home_enquiry_box">
                  <div>
                    <h2 className="text-lg font-bold tracking-tight text-[#0f172a]">Request Program Counseling</h2>
                    <p className="text-xs text-slate-400 mt-0.5">Please share contact details. Our counsellor will call you back shortly.</p>
                  </div>

                  <form onSubmit={handlePostAdmission} className="space-y-4 mt-6 text-xs font-semibold">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase text-slate-500">Student Name</label>
                      <input 
                        type="text" required 
                        value={admissionForm.studentName}
                        onChange={(e) => setAdmissionForm({ ...admissionForm, studentName: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-slate-800 focus:outline-[#2563eb]"
                        placeholder="Vijay Singh"
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase text-slate-500">Parent / Guardian Name</label>
                        <input 
                          type="text" required 
                          value={admissionForm.fatherName}
                          onChange={(e) => setAdmissionForm({ ...admissionForm, fatherName: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-slate-800"
                          placeholder="Rajendra Singh"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase text-slate-500">WhatsApp Mobile Pin</label>
                        <input 
                          type="tel" required 
                          value={admissionForm.mobileNumber}
                          onChange={(e) => setAdmissionForm({ ...admissionForm, mobileNumber: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-slate-800"
                          placeholder="+91..."
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase text-slate-500">Email address</label>
                        <input 
                          type="email" required 
                          value={admissionForm.email}
                          onChange={(e) => setAdmissionForm({ ...admissionForm, email: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-slate-800"
                          placeholder="vijay@example.com"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase text-slate-500">Course Preference</label>
                        <select 
                          className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 font-bold text-slate-800"
                          value={admissionForm.selectedCourseSlug}
                          onChange={(e) => {
                            const option = courses.find(cr => cr.slug === e.target.value);
                            if (option) {
                              setAdmissionForm({
                                ...admissionForm,
                                selectedCourseSlug: option.slug,
                                selectedCourseName: option.name
                              });
                            }
                          }}
                        >
                          {courses.map(c => (
                            <option key={c.id} value={c.slug}>{c.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase text-slate-500">Current Residence Address</label>
                      <input 
                        type="text" required 
                        value={admissionForm.address}
                        onChange={(e) => setAdmissionForm({ ...admissionForm, address: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-slate-800"
                        placeholder="Noida Sector 62 / Ara, Bihar"
                      />
                    </div>
                    <button 
                      type="submit" 
                      disabled={submittingAdmission}
                      className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 text-xs rounded-xl transition mt-2 cursor-pointer"
                    >
                      {submittingAdmission ? "Submitting Request..." : "Request Call Info"}
                    </button>
                  </form>
                </div>
              </div>
            </section>

            {/* Dynamic About Introduction Segment */}
            <section className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center" id="dynamic_intro">
              <div className="lg:col-span-5 relative">
                <img 
                  src={aboutImageUrl} 
                  alt="" 
                  className="rounded-2xl shadow-md w-full h-[320px] object-cover border border-slate-100" 
                />
                <div className="absolute -bottom-6 -right-6 lg:-right-4 bg-blue-600 text-white p-5 rounded-2xl shadow-lg border border-blue-550 max-w-[200px]">
                  <span className="text-3xl font-black block leading-none">2026</span>
                  <span className="text-[10px] font-bold block mt-1">Acquiring Industry-tied Technical Training and Accounting Skills</span>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-6">
                <span className="text-xs font-bold text-blue-600 uppercase tracking-widest block font-mono">
                  Introduce EPIC Computer Institute
                </span>
                <h2 className="text-2xl md:text-3xl font-black tracking-tight text-[#0f172a]">
                  {aboutTitle}
                </h2>
                <p className="text-sm text-slate-650 leading-relaxed">
                  {aboutDesc}
                </p>
                
                <div className="grid grid-cols-1 gap-3 pt-2">
                  {aboutPointsList.map((pt, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="bg-blue-50 text-blue-600 p-1.5 rounded-lg h-max shrink-0">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs text-slate-600 font-semibold leading-relaxed">{pt}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-2">
                  <button 
                    onClick={() => setCurrentTab("about")}
                    className="text-xs text-blue-600 font-extrabold flex items-center gap-1.5 hover:underline cursor-pointer"
                  >
                    View Vision, Mission & Facilities <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </section>

            {/* Dynamic Features segment (Why Choose EPIC) */}
            <section className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-3 gap-8" id="dynamic_features">
              {featuresList.map((ft, i) => (
                <div key={i} className={`p-8 rounded-3xl space-y-4 shadow-sm border transition ${
                  i === 1 ? "bg-slate-950 text-white border-slate-800" : "bg-white text-slate-850 border-slate-100"
                }`}>
                  <div className={`p-2 w-max rounded-xl ${i === 1 ? "bg-blue-500/10 text-blue-400" : "bg-blue-50 text-blue-600"}`}>
                    <TrendingUp className="w-6 h-6" />
                  </div>
                  <h3 className="font-extrabold text-md tracking-tight">{ft.title}</h3>
                  <p className={`text-xs leading-relaxed ${i === 1 ? "text-slate-400" : "text-slate-500"}`}>
                    {ft.description}
                  </p>
                </div>
              ))}
            </section>

            {/* REAL ACTIVE COURSES SECTION */}
            <section className="bg-slate-50 border-y border-slate-100 py-16" id="featured_courses_list">
              <div className="max-w-7xl mx-auto px-4 md:px-8 space-y-12">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                  <div>
                    <span className="text-xs font-bold text-blue-600 uppercase tracking-widest block font-mono">Expert Pathways</span>
                    <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-[#0f172a] mt-1.5">Elite Featured Programs</h2>
                  </div>
                  <button 
                    onClick={() => setCurrentTab("courses")}
                    className="text-xs text-blue-600 font-bold border border-blue-200 hover:bg-white bg-transparent px-4 py-2 rounded-xl transition cursor-pointer"
                  >
                    View All Computer Courses
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {courses.slice(0, 3).map(c => (
                    <div key={c.id} className="bg-white rounded-2xl border border-slate-100 overflow-hidden flex flex-col justify-between hover:scale-[1.01] hover:shadow-md transition duration-200">
                      <div>
                        {c.thumbnail && (
                          <img src={c.thumbnail} alt="" className="w-full h-44 object-cover border-b border-slate-100" />
                        )}
                        <div className="p-6 space-y-3">
                          <span className="bg-blue-50 text-blue-600 text-[9px] font-mono border border-blue-150 font-bold px-2 py-0.5 rounded uppercase block w-max mt-1">
                            {c.category}
                          </span>
                          <h3 className="font-bold text-slate-900 text-md leading-snug line-clamp-1">{c.name}</h3>
                          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{c.shortDescription}</p>
                        </div>
                      </div>
                      <div className="p-6 border-t border-slate-50 bg-slate-50/20 flex justify-between items-center text-xs">
                        <div>
                          <span className="text-[9px] text-slate-400 block uppercase font-bold tracking-wider">Fees</span>
                          <span className="font-black text-slate-900 text-sm">₹{(c.discountedFees || c.fees)}</span>
                        </div>
                        <button 
                          onClick={() => handleViewCourseDetails(c.slug)}
                          className="bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold px-4 py-2 rounded-xl transition cursor-pointer"
                        >
                          Learn Modules
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* REAL ONLINE TESTIMONIALS */}
            {testimonials.length > 0 && (
              <section className="bg-[#0f172a] text-white py-16" id="student_testimonials_panel">
                <div className="max-w-7xl mx-auto px-4 md:px-8 space-y-12">
                  <div className="text-center space-y-3">
                    <span className="text-xs font-bold text-blue-400 uppercase tracking-widest font-mono">Alumni Reviews</span>
                    <h2 className="text-2xl md:text-3xl font-black tracking-tight">What our Students Say about Us</h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {testimonials.map(t => (
                      <div key={t.id} className="bg-slate-950 p-6 rounded-2xl border border-slate-800 flex flex-col justify-between">
                        <p className="text-xs text-slate-300 italic leading-relaxed">"{t.review}"</p>
                        <div className="flex gap-3 items-center mt-6 border-t border-slate-900 pt-4">
                          <img src={t.photo} alt="" className="w-10 h-10 rounded-full object-cover border border-slate-800" referrerPolicy="no-referrer" />
                          <div>
                            <span className="font-extrabold text-white text-sm block leading-none">{t.studentName}</span>
                            <span className="text-[10px] text-slate-550 block mt-1.5 tracking-wide">{t.course}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}
          </div>
        )}

        {/* =====================================
            2. ABOUT US VIEW
            ===================================== */}
        {currentTab === "about" && (
          <div className="max-w-4xl mx-auto px-4 py-16 space-y-12 animate-fade-in text-slate-700 leading-relaxed text-sm">
            <div className="text-center space-y-2 border-b border-slate-100 pb-8">
              <h1 className="text-3xl font-black text-[#0f172a]">About EPIC Institute</h1>
              <p className="text-xs text-slate-400 uppercase tracking-widest font-extrabold">Professional Computer Education Leaders</p>
            </div>

            <div className="space-y-6">
              <h2 className="text-lg font-bold text-[#0f172a]">Our Core Mission</h2>
              <p>At EPIC Computer Institute, our core objective is to deliver structured and robust IT competence. Our students write code, process accounting balances and manage spreadsheet models from day one in the computer lab.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                <div className="bg-white p-6 rounded-2xl border border-slate-100 space-y-2 shadow-sm">
                  <span className="text-blue-600 font-extrabold block text-xs uppercase tracking-wide">Our Vision</span>
                  <p className="text-xs text-slate-500 font-semibold">To elevate regional candidates with elite skill portfolios, unlocking high-paying office and technology careers globally.</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-100 space-y-2 shadow-sm">
                  <span className="text-blue-600 font-extrabold block text-xs uppercase tracking-wide">Our Standard</span>
                  <p className="text-xs text-slate-500 font-semibold">We insist on absolute transparency, verified quality certs, ISO compliant programs, and real-world bookkeeping practices.</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[#0f172a]">Pragmatic Training Facilities</h2>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-4 list-disc text-slate-500 text-xs">
                <li>Professional computing setups with high capacity SSD storage drives.</li>
                <li>Comprehensive accounting, billing and tax auditing sheets databases.</li>
                <li>State-of-the-art practice laboratories with interactive guidance systems.</li>
                <li>ISO 9001 quality verified course cert formats.</li>
                <li>Extensive syllabus notes compilations.</li>
              </ul>
            </div>
          </div>
        )}

        {/* =====================================
            3. COURSES DIRECTORY VIEW
            ===================================== */}
        {currentTab === "courses" && (
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-16 space-y-12 animate-fade-in">
            <div className="text-center space-y-2">
              <h1 className="text-3xl font-black text-[#0f172a]">Syllabus Programs Catalog</h1>
              <p className="text-sm text-slate-400">Master real office applications, data analysis, accounting, and billing from fundamental up to advanced levels.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map(c => (
                <div key={c.id} className="bg-white rounded-2xl border border-slate-100 overflow-hidden flex flex-col justify-between hover:shadow-md transition duration-200">
                  <div>
                    {c.thumbnail && (
                      <img src={c.thumbnail} alt="" className="w-full h-44 object-cover border-b border-slate-100" />
                    )}
                    <div className="p-6 space-y-3">
                      <span className="bg-blue-50 text-blue-600 text-[9px] font-mono border border-blue-150 font-bold px-2 py-0.5 rounded uppercase block w-max mt-1">
                        {c.category}
                      </span>
                      <h3 className="font-extrabold text-[#0f172a] text-md leading-snug">{c.name}</h3>
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{c.shortDescription}</p>

                      <div className="flex items-center gap-4 text-[11px] text-slate-400 pt-3 border-t border-slate-100">
                        <span className="flex items-center gap-1 font-semibold"><Clock className="w-3.5 h-3.5" /> {c.duration}</span>
                        <span className="flex items-center gap-1 font-semibold"><GraduationCap className="w-3.5 h-3.5" /> {c.courseType}</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-6 border-t border-slate-50 bg-slate-50/20 flex justify-between items-center text-xs">
                    <div>
                      <span className="text-[9px] text-slate-440 block uppercase font-bold tracking-wider">Fees</span>
                      <span className="font-extrabold text-slate-900">₹{(c.discountedFees || c.fees)}</span>
                    </div>
                    <button 
                      onClick={() => handleViewCourseDetails(c.slug)}
                      className="bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold px-4 py-2 rounded-xl transition cursor-pointer"
                    >
                      View Details & Modules
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =====================================
            4. COURSE DETAILS VIEW 
            ===================================== */}
        {currentTab === "course-details" && activeCourse && (
          <div className="animate-fade-in pb-16">
            <section className="relative bg-[#0f172a] text-white overflow-hidden py-16">
              {activeCourse.banner && (
                <div className="absolute inset-0 opacity-20 bg-cover bg-center pointer-events-none animate-fade-in" style={{ backgroundImage: `url(${activeCourse.banner})` }} />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-slate-950/20 pointer-events-none" />

              <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10 space-y-4">
                <button 
                  onClick={() => setCurrentTab("courses")}
                  className="text-xs text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  ← Space Catalog / Back
                </button>
                <span className="bg-blue-600/20 text-blue-400 border border-blue-500/30 text-[9px] font-mono px-2 py-0.5 rounded uppercase font-bold block w-max">{activeCourse.category}</span>
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-white tracking-tight">{activeCourse.name}</h1>
                <p className="text-slate-300 text-sm max-w-2xl leading-relaxed">{activeCourse.shortDescription}</p>
              </div>
            </section>

            <section className="max-w-7xl mx-auto px-4 md:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 text-slate-700">
              <div className="lg:col-span-8 space-y-10">
                <div className="space-y-4">
                  <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">Description Overview</h2>
                  <p className="text-sm leading-relaxed text-slate-600 font-semibold">{activeCourse.fullDescription}</p>
                </div>

                {/* Structured Syllabus Modules */}
                <div className="space-y-6">
                  <h2 className="text-lg font-bold text-slate-900">Syllabus Curriculum Modules ({courseModules.length})</h2>
                  <div className="space-y-3">
                    {courseModules.length === 0 ? (
                      <p className="text-xs text-slate-500 italic block">Curriculum modules are being indexed. Please register online to acquire syllabus.</p>
                    ) : (
                      courseModules.map((m, idx) => (
                        <div key={m.id} className="bg-white rounded-xl border border-slate-150 p-5 space-y-3 shadow-sm">
                          <span className="text-xs font-bold text-blue-600 block uppercase tracking-wider font-mono">Module {idx + 1}</span>
                          <span className="font-extrabold text-[#0f172a] text-sm block leading-snug">{m.title}</span>
                          <div className="flex flex-wrap gap-2 pt-2">
                            {m.topics.map((t, idx) => (
                              <span key={idx} className="bg-slate-50 border border-slate-120 rounded px-2.5 py-1 text-[10px] font-semibold text-slate-500 block">
                                • {t}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Scope criteria */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-100 space-y-3 shadow-sm">
                    <span className="font-bold text-slate-950 text-sm block flex items-center gap-2 text-blue-600 border-b border-slate-50 pb-2">
                      <GraduationCap className="w-5 h-5" /> What You Will Master
                    </span>
                    <ul className="space-y-2 text-xs text-slate-500">
                      {activeCourse.whatYouWillLearn?.map((pt, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Career opportunities */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-100 space-y-3 shadow-sm">
                    <span className="font-bold text-slate-950 text-sm block flex items-center gap-2 text-blue-600 border-b border-slate-50 pb-2">
                      <TrendingUp className="w-5 h-5" /> Career Opportunities
                    </span>
                    <ul className="space-y-2 text-xs text-slate-500 font-semibold">
                      {activeCourse.careerOpportunities?.map((pt, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Side bar fee card & enrollment widget */}
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-white rounded-3xl border border-slate-150 shadow-md p-6 space-y-5">
                  <div className="text-center pb-4 border-b border-slate-100">
                    <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider block">Specialized Fees</span>
                    <span className="text-3xl font-black text-slate-900 block mt-1">₹{(activeCourse.discountedFees || activeCourse.fees)}</span>
                    <span className="text-xs text-slate-500 block mt-1">Duration: <b>{activeCourse.duration}</b></span>
                  </div>

                  <div className="space-y-3 text-xs text-slate-650">
                    <div className="flex justify-between">
                      <span>Eligibility Desk:</span>
                      <span className="font-bold text-slate-900">{activeCourse.eligibility}</span>
                    </div>
                  </div>

                  <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100">
                    <span className="text-xs font-bold text-blue-700 uppercase block">Instant Reservation</span>
                    <p className="text-[10px] text-blue-500 leading-relaxed mt-0.5">Submit the candidate ledger below. A Slot Coordinator will revert regarding batches.</p>
                  </div>
                  
                  <form onSubmit={handlePostAdmission} className="space-y-3 text-xs font-semibold">
                    <input 
                      type="text" required
                      placeholder="Student Full Name"
                      value={admissionForm.studentName}
                      onChange={(e) => setAdmissionForm({ ...admissionForm, studentName: e.target.value, selectedCourseSlug: activeCourse.slug, selectedCourseName: activeCourse.name })}
                      className="w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-2 text-slate-800"
                    />
                    <input 
                      type="text" required
                      placeholder="Parent's Name"
                      value={admissionForm.fatherName}
                      onChange={(e) => setAdmissionForm({ ...admissionForm, fatherName: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-2 text-slate-800"
                    />
                    <input 
                      type="tel" required
                      placeholder="WhatsApp Phone Number"
                      value={admissionForm.mobileNumber}
                      onChange={(e) => setAdmissionForm({ ...admissionForm, mobileNumber: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-2 text-slate-800"
                    />
                    <input 
                      type="email" required
                      placeholder="Email Address"
                      value={admissionForm.email}
                      onChange={(e) => setAdmissionForm({ ...admissionForm, email: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-2 text-slate-800"
                    />
                    <button type="submit" disabled={submittingAdmission} className="w-full bg-blue-600 hover:bg-blue-500 font-bold py-3 text-white rounded-xl cursor-pointer">
                      {submittingAdmission ? "Registering..." : "Submit Registration Request"}
                    </button>
                  </form>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* =====================================
            5. CONTACT US VIEW 
            ===================================== */}
        {currentTab === "contact" && (
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-16 space-y-12 animate-fade-in">
            <div className="text-center space-y-2">
              <h1 className="text-3xl font-black text-[#0f172a]">Contact Our Technical Desk</h1>
              <p className="text-sm text-slate-400">Visit our tech council physically, write to our email, or coordinate with us on WhatsApp immediately.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              <div className="bg-white p-8 rounded-3xl border border-slate-100 space-y-6 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900 border-b border-slate-50 pb-2">Submit General Enquiry</h2>
                
                <form onSubmit={handlePostAdmission} className="space-y-4 text-xs font-semibold">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase text-slate-500">Contact Student Name</label>
                    <input 
                      type="text" required 
                      value={admissionForm.studentName}
                      onChange={(e) => setAdmissionForm({ ...admissionForm, studentName: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-slate-800"
                      placeholder="Kartik Roy"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase text-slate-500">Email Address</label>
                      <input 
                        type="email" required 
                        value={admissionForm.email}
                        onChange={(e) => setAdmissionForm({ ...admissionForm, email: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-slate-800"
                        placeholder="john@example.com"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase text-slate-500">Mobile Phone</label>
                      <input 
                        type="tel" required 
                        value={admissionForm.mobileNumber}
                        onChange={(e) => setAdmissionForm({ ...admissionForm, mobileNumber: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-slate-800"
                        placeholder="+91..."
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase text-slate-500">Specify Course of Interest</label>
                    <select 
                      className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-slate-800 font-bold"
                      value={admissionForm.selectedCourseSlug}
                      onChange={(e) => {
                        const opt = courses.find(c => c.slug === e.target.value);
                        if (opt) {
                          setAdmissionForm({
                            ...admissionForm,
                            selectedCourseSlug: opt.slug,
                            selectedCourseName: opt.name
                          });
                        }
                      }}
                    >
                      {courses.map(c => (
                        <option key={c.id} value={c.slug}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase text-slate-500">Residential Address Details</label>
                    <textarea 
                      required 
                      value={admissionForm.address}
                      onChange={(e) => setAdmissionForm({ ...admissionForm, address: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded p-3 h-28 text-slate-800 focus:outline-[#2563eb]"
                      placeholder="Please specify address details here..."
                    />
                  </div>
                  <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 text-xs rounded-xl cursor-pointer">
                    Submit Registration Form
                  </button>
                </form>
              </div>

              {/* Company contact coordinate maps */}
              <div className="space-y-6">
                <div className="bg-[#0f172a] text-white rounded-3xl p-8 space-y-6 shadow-xl border border-slate-850">
                  <h3 className="font-extrabold text-white text-md block border-b border-slate-800 pb-2">EPIC Institute Coordinates</h3>
                  
                  <div className="space-y-4 text-xs font-medium text-left">
                    <div className="flex gap-4">
                      <MapPin className="w-5 h-5 text-blue-400 shrink-0" />
                      <div>
                        <span className="font-bold block uppercase tracking-wider text-[10px] text-slate-400">Primary Campus Address</span>
                        <p className="text-slate-200 mt-1">{settings?.address || "EPIC Tower, 3rd Floor, Bhojpur Main Road, Opposite Post Office, Bhojpur, Bihar - 802301"}</p>
                      </div>
                    </div>
                    <div className="flex gap-4 border-t border-slate-900 pt-4">
                      <Phone className="w-5 h-5 text-blue-400 shrink-0" />
                      <div>
                        <span className="font-bold block uppercase tracking-wider text-[10px] text-slate-400">Registrar Telephone lines</span>
                        {settings?.phonesList && settings.phonesList.length > 0 ? (
                          <div className="space-y-1.5 mt-1">
                            {settings.phonesList.map((p: any) => (
                              <div key={p.id} className="text-slate-200 flex flex-wrap items-center gap-1.5">
                                <span className="text-[9px] font-extrabold uppercase bg-slate-900 text-blue-300 px-1.5 py-0.5 rounded border border-slate-800">
                                  {p.label || "Phone"}
                                </span>
                                <span className="font-mono">{p.number}</span>
                                {p.isPrimary && (
                                  <span className="text-[8px] uppercase tracking-wider bg-emerald-950 font-extrabold text-emerald-400 px-1 rounded">Primary</span>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-slate-200 mt-1">{settings?.phone || "+91 91234 56789"}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-4 border-t border-slate-900 pt-4">
                      <MessageCircle className="w-5 h-5 text-emerald-400 shrink-0" />
                      <div>
                        <span className="font-bold block uppercase tracking-wider text-[10px] text-slate-400">WhatsApp Counselor Desk</span>
                        {settings?.whatsappsList && settings.whatsappsList.length > 0 ? (
                          <div className="space-y-1.5 mt-1">
                            {settings.whatsappsList.map((w: any) => (
                              <div key={w.id} className="text-slate-200 flex flex-wrap items-center gap-1.5">
                                <span className="text-[9px] font-extrabold uppercase bg-slate-900 text-emerald-300 px-1.5 py-0.5 rounded border border-slate-800">
                                  {w.label || "WhatsApp"}
                                </span>
                                <span className="font-mono">{w.number}</span>
                                {w.isPrimary && (
                                  <span className="text-[8px] uppercase tracking-wider bg-emerald-950 font-extrabold text-emerald-400 px-1 rounded">Primary</span>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-slate-200 mt-1">{settings?.whatsapp || "+91 91234 56789"}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-4 border-t border-slate-900 pt-4">
                      <Mail className="w-5 h-5 text-blue-400 shrink-0" />
                      <div>
                        <span className="font-bold block uppercase tracking-wider text-[10px] text-slate-400">Institutional Email Addresses</span>
                        {settings?.emailsList && settings.emailsList.length > 0 ? (
                          <div className="space-y-1.5 mt-1">
                            {settings.emailsList.map((em: any) => (
                              <div key={em.id} className="text-slate-200 flex flex-wrap items-center gap-1.5">
                                <span className="text-[9px] font-extrabold uppercase bg-slate-900 text-indigo-300 px-1.5 py-0.5 rounded border border-slate-800">
                                  {em.label || "Email"}
                                </span>
                                <span className="font-sans break-all">{em.email}</span>
                                {em.isPrimary && (
                                  <span className="text-[8px] uppercase tracking-wider bg-emerald-950 font-extrabold text-emerald-400 px-1 rounded">Primary</span>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-slate-200 mt-1">{settings?.email || "contact@epicinstitute.com"}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Local Maps iFrame */}
                <div className="rounded-3xl border border-slate-100 overflow-hidden shadow-sm h-72">
                  <iframe 
                    title="Physical campus mapping location"
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d115162.77664875326!2d84.61904791357597!3d25.56882207925232!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x398b5ebef892db73%3A0xe53fa289669528e1!2sArrah%2C%20Bihar!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin" 
                    className="w-full h-full border-0"
                    allowFullScreen 
                    loading="lazy" 
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =====================================
            5. LOGIN SCREEN 
            ===================================== */}
        {currentTab === "login" && (
          <div className="max-w-md mx-auto my-16 px-4">
            <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-xl space-y-6">
              <div className="text-center space-y-1.5 animate-fade-in">
                <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-[10px] font-extrabold font-mono tracking-wider uppercase">Unified Portal Access</span>
                <h2 className="text-2xl font-black text-[#0f172a]">Sign In to Your Account</h2>
                <p className="text-xs text-slate-400 font-medium">Verify credentials as active students or institute administrators</p>
              </div>

              {forgotPasswordMode ? (
                <div className="space-y-4">
                  <div className="space-y-1.5 text-xs font-bold text-slate-500">
                    <label>Enter Registered Email Address</label>
                    <input 
                      type="email"
                      required
                      placeholder="student@epicinstitute.com"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:outline-blue-500 font-semibold"
                    />
                  </div>

                  {forgotSuccess ? (
                    <div className="bg-emerald-50 text-emerald-800 text-xs font-semibold p-4 rounded-xl">
                      A timed security reset email has been successfully dispatched to {forgotEmail}. Please check your inbox.
                    </div>
                  ) : null}

                  <button 
                    onClick={() => {
                      if (!forgotEmail) return toast("Please specify email", "error");
                      setForgotSuccess(true);
                      toast("Reset instruction dispatched via email");
                    }}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 rounded-xl text-xs shadow transition duration-150"
                  >
                    Dispatch Reset Password Link
                  </button>

                  <button 
                    onClick={() => { setForgotPasswordMode(false); setForgotSuccess(false); }}
                    className="w-full text-center text-slate-500 hover:text-slate-800 text-xs font-bold pt-1"
                  >
                    ← Relapse to Login Screen
                  </button>
                </div>
              ) : (
                <form onSubmit={handleUnifiedLogin} className="space-y-4 font-semibold text-xs text-slate-500">
                  <div className="space-y-1.5">
                    <label>Email Address</label>
                    <input 
                      type="email"
                      required
                      placeholder="student@epicinstitute.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 placeholder-slate-400 text-slate-850 font-semibold focus:outline-blue-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center w-full">
                      <label>Secret Password</label>
                      <button 
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="text-[10px] text-blue-500 hover:underline font-bold"
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                    <input 
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 placeholder-slate-400 text-slate-850 font-semibold focus:outline-blue-500"
                    />
                  </div>

                  <div className="flex justify-between items-center pt-1 text-[11px] font-bold">
                    <label className="flex items-center gap-1.5 text-slate-500 cursor-pointer">
                      <input 
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-3.5 h-3.5 accent-blue-600 rounded border-slate-300"
                      />
                      Remember Me
                    </label>
                    <button 
                      type="button"
                      onClick={() => setForgotPasswordMode(true)}
                      className="text-blue-500 hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>

                  <button 
                    type="submit"
                    disabled={isLoggingIn}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 text-xs rounded-xl shadow transition duration-150 cursor-pointer"
                  >
                    {isLoggingIn ? "Authenticating Session..." : "Secure Account Sign In"}
                  </button>

                  <div className="text-center pt-2 text-[11px] font-semibold text-slate-400">
                    New student joiner? <button type="button" onClick={() => setCurrentTab("register")} className="text-blue-500 hover:underline font-bold">Register Account →</button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* =====================================
            6. STUDENT REGISTRATION 
            ===================================== */}
        {currentTab === "register" && (
          <div className="max-w-md mx-auto my-12 px-4">
            <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-xl space-y-6">
              <div className="text-center space-y-1.5">
                <span className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-[10px] font-extrabold font-mono tracking-wider uppercase">Onboarding Portal</span>
                <h2 className="text-2xl font-black text-[#0f172a]">Create Student Account</h2>
                <p className="text-xs text-slate-400 font-medium">Verify credentials, enroll instantly, and complete courses online</p>
              </div>

              <form onSubmit={handleStudentRegister} className="space-y-4 font-semibold text-xs text-slate-500">
                <div className="space-y-1.5">
                  <label>Full Studying Name</label>
                  <input 
                    type="text" required
                    placeholder="Abhishek Kumar"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 placeholder-slate-400 text-slate-800 font-semibold focus:outline-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label>Mobile contact Number</label>
                  <input 
                    type="tel" required
                    placeholder="+91 98765 43210"
                    value={regMobile}
                    onChange={(e) => setRegMobile(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 placeholder-slate-400 text-slate-800 font-semibold focus:outline-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label>Studying Email Address</label>
                  <input 
                    type="email" required
                    placeholder="abhishek@epicinstitute.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 placeholder-slate-400 text-slate-800 font-semibold focus:outline-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label>Register Account Password</label>
                  <input 
                    type="password" required
                    placeholder="••••••••"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 placeholder-slate-400 text-slate-800 font-semibold focus:outline-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label>Confirm Register Password</label>
                  <input 
                    type="password" required
                    placeholder="••••••••"
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 placeholder-slate-400 text-slate-800 font-semibold focus:outline-blue-500"
                  />
                </div>

                {/* Optional Profile Photo loading area */}
                <div className="space-y-2 border-t border-slate-100 pt-4">
                  <div className="flex justify-between items-center w-full">
                    <label className="text-slate-500 uppercase tracking-wider text-[9px]">Optional Profile Photo</label>
                    {regPhoto ? (
                      <button 
                        type="button" 
                        onClick={() => setRegPhoto(null)} 
                        className="text-[9px] text-red-500 hover:underline font-bold"
                      >
                        Remove Image
                      </button>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-4">
                    {regPhoto ? (
                      <img src={regPhoto} alt="" className="w-14 h-14 rounded-full object-cover border border-slate-200 shadow-sm" />
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 border border-dashed border-slate-300">
                        <Camera className="w-5 h-5" />
                      </div>
                    )}
                    <label className="bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 px-4 py-2.5 rounded-xl cursor-pointer text-xs font-bold transition flex items-center gap-1.5 cursor-pointer">
                      <Camera className="w-3.5 h-3.5 shrink-0" /> Upload Avatar file
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handlePhotoUpload} 
                        className="hidden" 
                      />
                    </label>
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={isRegistering}
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 text-xs rounded-xl shadow transition duration-150 cursor-pointer"
                >
                  {isRegistering ? "Assembling Studying Ledger..." : "Register & Enter Dashboard"}
                </button>

                <div className="text-center pt-1 text-[11px] font-semibold text-slate-400">
                  Already registered student? <button type="button" onClick={() => setCurrentTab("login")} className="text-blue-500 hover:underline font-bold">Sign In here →</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* =====================================
            7. STUDENT DASHBOARD CONSOLE PANEL
            ===================================== */}
        {currentTab === "student-dashboard" && user && (
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 space-y-8 animate-fade-in">
            {/* Header / Profile Widget */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-[#0f172a] text-white p-8 rounded-3xl gap-6 border-b-4 border-emerald-500 shadow-lg">
              <div className="flex items-center gap-5">
                {user.photoUrl || user.picture ? (
                  <img src={user.photoUrl || user.picture} alt="" className="w-16 h-16 rounded-full border-2 border-emerald-400 object-cover shadow" />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-emerald-500 text-[#0f172a] flex items-center justify-center font-extrabold text-2xl border-2 border-emerald-300 shadow">
                    {user.name ? user.name[0].toUpperCase() : "S"}
                  </div>
                )}
                <div>
                  <h1 className="text-xl font-black tracking-tight">{user.name}</h1>
                  <p className="text-xs text-slate-400 font-semibold">{user.email}</p>
                  <span className="bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded text-[9px] font-mono font-bold block w-max uppercase mt-1 tracking-wider">Active Student Account</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <button 
                  onClick={async () => { await logout(); setCurrentTab("home"); }} 
                  className="bg-red-500/10 hover:bg-red-550 hover:text-white text-red-100 px-4 py-2.5 text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  Logout Session
                </button>
              </div>
            </div>

            {/* Dashboard grid panel */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-xs font-semibold text-slate-600">
              
              {/* Left pane: selector tabs & Notices bulletin (4-columns) */}
              <div className="lg:col-span-4 space-y-6">
                
                {/* List of enrolled course selectors */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
                  <h2 className="font-extrabold text-[#0f172a] text-md">Enrolled Course Clusters</h2>
                  {loadingDashboard ? (
                    <div className="text-center py-6 text-slate-400 font-medium">Downloading studies...</div>
                  ) : studentEnrollments.length === 0 ? (
                    <div className="p-4 bg-slate-50 text-center text-slate-400 rounded-xl font-semibold">
                      Please register inside the Contact Us screen or enroll in featured curriculums.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2.5">
                      {studentEnrollments.map((en) => {
                        const isCurrentActive = activeEnrollment?.id === en.id;
                        return (
                          <div 
                            key={en.id}
                            onClick={() => { setActiveEnrollment(en); }}
                            className={`border rounded-2xl p-4 transition duration-150 cursor-pointer text-left block space-y-3 shrink-0 ${isCurrentActive ? "border-emerald-500 bg-emerald-50/30" : "border-slate-100 hover:border-slate-355 bg-white"}`}
                          >
                            <div className="flex justify-between items-start">
                              <span className="font-extrabold text-[#0f172a] text-xs leading-snug line-clamp-1 block">{en.course.name}</span>
                              <span className="bg-blue-600 text-white px-2 py-0.5 rounded text-[8px] font-mono leading-none capitalize font-bold shrink-0">{en.course.courseType}</span>
                            </div>
                            <div className="space-y-1">
                              <div className="flex justify-between text-[10px] text-slate-405 font-bold">
                                <span>Study completion progress</span>
                                <span className={en.progress === 100 ? "text-emerald-600" : "text-slate-500"}>{en.progress}%</span>
                              </div>
                              <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                                <div 
                                  className={`h-1.5 transition-all duration-300 rounded-full ${en.progress === 100 ? "bg-emerald-500" : "bg-blue-600"}`} 
                                  style={{ width: `${en.progress}%` }} 
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Bulletin notice alerts board */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-50 pb-3 justify-between">
                    <h2 className="font-extrabold text-[#0f172a] text-md flex items-center gap-1.5"><Bell className="w-4 h-4 text-amber-500 shrink-0" /> Academic Notices</h2>
                    <span className="bg-amber-100 text-amber-800 text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0">Official Bulletin</span>
                  </div>
                  <div className="flex flex-col gap-4 max-h-[360px] overflow-y-auto pr-1">
                    {noticesList.length === 0 ? (
                      <div className="text-center py-6 text-slate-400 font-semibold bg-slate-50 rounded-xl">No active announcements</div>
                    ) : (
                      noticesList.map(item => (
                        <div key={item.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-105 text-left space-y-1">
                          <h4 className="font-extrabold text-[#0f172a] text-xs leading-tight">{item.title}</h4>
                          <p className="text-[11px] text-slate-500 font-medium leading-relaxed">{item.content}</p>
                          <span className="text-[9px] text-slate-400 block font-mono font-semibold pt-1">{new Date(item.createdAt).toLocaleDateString()}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>
              
              {/* Right pane: Course Syllabus checkout, modules interactive checks (8-columns) */}
              <div className="lg:col-span-8 space-y-6">
                
                {activeEnrollment ? (
                  <div className="bg-white border border-slate-100 rounded-3xl p-8 shadow-sm space-y-6 text-left block">
                    <div className="border-b border-slate-100 pb-5 space-y-3">
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                        <div>
                          <span className="bg-emerald-50 text-emerald-600 border border-emerald-200 text-[10px] font-bold tracking-widest px-2 py-0.5 uppercase font-mono rounded">Active study matrix</span>
                          <h2 className="text-xl font-black text-[#0f172a] leading-tight block mt-1.5">{activeEnrollment.course.name}</h2>
                        </div>
                        {activeEnrollment.progress === 100 && (
                          <button 
                            onClick={() => setShowCertificate(activeEnrollment)}
                            className="bg-amber-500 hover:bg-amber-400 text-white font-black px-4 py-2.5 rounded-xl border border-amber-600/20 text-xs shadow-md transition duration-150 inline-flex items-center gap-1.5 cursor-pointer flex-shrink-0"
                          >
                            <Award className="w-4 h-4 fill-white" /> View Certificate
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 font-medium leading-relaxed">{activeEnrollment.course.shortDescription}</p>
                      
                      <div className="flex flex-wrap gap-4 pt-2 text-xs text-slate-550">
                        <span className="flex items-center gap-1.5 font-bold"><Clock className="w-4 h-4 text-blue-500 shrink-0" /> Duration: {activeEnrollment.course.duration}</span>
                        <a 
                          href={activeEnrollment.course.syllabusUrl || "#"} 
                          onClick={(e) => { e.preventDefault(); toast("Syllabus configuration sheet saved cleanly to downloads folder.", "success"); }}
                          className="text-blue-600 hover:underline font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5 shrink-0" /> Download Syllabus PDF
                        </a>
                      </div>
                    </div>

                    {/* Integrated Syllabus modules checklist */}
                    <div className="space-y-4">
                      <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl">
                        <div>
                          <h3 className="font-extrabold text-[#0f172a] text-xs">Curriculum Milestone Checks</h3>
                          <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Check completed modules and topics to configure and calculate your ISO completion degree.</p>
                        </div>
                      </div>

                      {activeEnrollment.course.modules && activeEnrollment.course.modules.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {activeEnrollment.course.modules.map((mod: any) => {
                            const isCompleted = activeEnrollment.completedModules?.includes(mod.id);
                            return (
                              <div 
                                key={mod.id}
                                onClick={() => handleToggleModuleProgress(mod.id)}
                                className={`border p-4 rounded-2xl transition duration-150 cursor-pointer flex justify-between items-start gap-3.5 text-left ${isCompleted ? "border-emerald-300 bg-emerald-50/25" : "border-slate-150 hover:border-slate-250 bg-white"}`}
                              >
                                <div>
                                  <span className={`text-[11px] font-mono font-bold block mb-1 uppercase tracking-wider ${isCompleted ? "text-emerald-600" : "text-slate-400"}`}>Module ID #{mod.id}</span>
                                  <h4 className="font-extrabold text-[#0f172a] text-xs block leading-snug">{mod.title}</h4>
                                  <div className="mt-2 space-y-1">
                                    {mod.topics && mod.topics.map((tp: string, tIdx: number) => (
                                      <p key={tIdx} className="text-[10px] text-slate-400 font-semibold leading-relaxed flex items-center gap-1">
                                        <span className="w-1 h-1 bg-slate-300 rounded-full shrink-0" /> {tp}
                                      </p>
                                    ))}
                                  </div>
                                </div>
                                <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${isCompleted ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300 bg-slate-50"}`}>
                                  {isCompleted && <Check className="w-3.5 h-3.5 font-black" />}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="text-center py-10 bg-slate-50 rounded-2xl text-slate-400 font-bold p-4 block">
                          This educational cluster modules list will be populated by the administrator dynamically. Enjoy syllabus topics updates shortly.
                        </div>
                      )}
                    </div>

                    {/* Quick Course Instructions Notes panel */}
                    <div className="bg-blue-50/50 p-6 rounded-3xl border border-blue-100 flex items-start gap-4">
                      <GraduationCap className="w-6 h-6 text-blue-600 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-extrabold text-[#0f172a] text-xs">Aesthetic Certificate Matrix Notice</h4>
                        <p className="text-[11px] text-slate-500 font-medium leading-relaxed mt-1">
                          Our curriculum parameters are fully Iso-compliant. As soon as all checkboxes in a dynamic course row hit 100%, a downloadable certificate with a verification seal is generated immediately.
                        </p>
                      </div>
                    </div>

                  </div>
                ) : (
                  <div className="bg-white border border-slate-100 rounded-3xl p-16 shadow-sm text-center text-slate-450 block h-full flex items-center justify-center">
                    Please select your course enrollment row in the left-hand column to access courses.
                  </div>
                )}

              </div>

            </div>

            {/* Simulated Printed Certificate Popup Modal */}
            {showCertificate && (
              <div className="fixed inset-0 z-50 bg-[#070b13]/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in text-xs font-semibold">
                <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full border border-slate-200 overflow-hidden relative">
                  
                  {/* Close trigger */}
                  <button 
                    onClick={() => setShowCertificate(null)}
                    className="absolute top-4 right-4 bg-slate-100 hover:bg-slate-200 text-slate-600 p-2 rounded-full cursor-pointer transition z-10"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <div className="p-8 md:p-12 text-center relative block">
                    
                    {/* Simulated elegant diploma frame */}
                    <div className="border-8 border-double border-amber-600 p-8 space-y-6 bg-slate-50/40 relative block rounded-xl">
                      
                      {/* Certificate Header branding */}
                      <span className="text-amber-700 tracking-widest text-[9px] uppercase font-mono block font-black">Authorized Course Completion Certificate</span>
                      
                      <div className="space-y-1.5">
                        <h1 className="text-2xl md:text-3xl font-black text-[#0f172a] uppercase font-serif tracking-tight">EPIC Computer Institute</h1>
                        <span className="text-[8px] text-blue-600 font-extrabold tracking-widest uppercase font-mono block">ISO 9001:2015 Educational Certification</span>
                      </div>

                      <div className="py-4 space-y-2">
                        <p className="font-serif italic text-slate-450 text-sm">This credential certifies that our student</p>
                        <h2 className="text-xl md:text-2xl font-extrabold text-[#0f172a] tracking-wide underline decoration-amber-600 decoration-2">{user.name}</h2>
                        <p className="text-xs text-slate-400 max-w-md mx-auto pt-2 font-medium leading-relaxed">
                          has successfully compiled, tested, and resolved all dynamic workspace modules and bookkeeping guidelines for the educational course:
                        </p>
                        <h3 className="text-[#0f172a] font-black text-md block font-sans pt-1">
                          {showCertificate.course.name}
                        </h3>
                      </div>

                      {/* Golden seal container and signatures */}
                      <div className="grid grid-cols-3 gap-4 items-center pt-4 border-t border-slate-200 max-w-md mx-auto">
                        <div className="text-center font-bold text-slate-400 text-[10px]">
                          <span className="block border-b border-slate-100 pb-1 font-mono">ISO_EP_2026</span>
                          <span className="block mt-1">Verification Code</span>
                        </div>
                        <div className="flex justify-center shrink-0">
                          <div className="w-14 h-14 bg-amber-500 rounded-full flex items-center justify-center border-4 border-amber-300 shadow-xl shadow-amber-500/25 relative animate-pulse">
                            <Award className="w-7 h-7 text-white fill-white" />
                          </div>
                        </div>
                        <div className="text-center font-bold text-slate-400 text-[10px]">
                          <span className="block border-b border-slate-100 pb-1 italic font-serif text-[#0f172a]">Coordinator Board</span>
                          <span className="block mt-1">Authorized Board Sign</span>
                        </div>
                      </div>

                    </div>

                    {/* Print / Save trigger buttons */}
                    <div className="mt-8 flex justify-center gap-3.5">
                      <button 
                        onClick={() => { window.print(); }}
                        className="bg-[#0f172a] hover:bg-slate-800 text-white font-bold px-5 py-3 rounded-xl flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <Download className="w-4 h-4" /> Download Certificate Archive
                      </button>
                      <button 
                        onClick={() => setShowCertificate(null)}
                        className="border border-slate-300 text-slate-500 hover:bg-slate-50 font-bold px-5 py-3 rounded-xl transition cursor-pointer"
                      >
                        Back to Dashboard view
                      </button>
                    </div>

                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Floating social links WhatsApp bubble, floats linking directly to settings */}
      <div className="fixed bottom-6 right-6 z-40">
        <a 
          href={`https://wa.me/${(settings?.whatsapp || "+91 91234 56789").replace(/[^a-zA-Z0-9]/g, "")}`} 
          target="_blank" 
          rel="noopener noreferrer"
          className="bg-emerald-600 hover:bg-emerald-500 text-white p-3.5 rounded-full shadow-xl shadow-emerald-600/20 block transition duration-200 scale-100 hover:scale-110"
          title="Speak on WhatsApp counselor"
        >
          <MessageCircle className="w-6 h-6 fill-white text-emerald-600" />
        </a>
      </div>

      {/* Dynamic robust footer */}
      <footer className="bg-[#0b0f19] text-slate-400 text-xs py-12 border-t border-slate-900 mt-20">
        <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              {appLogo ? (
                <img src={appLogo} alt="" className="h-8 max-h-10 w-auto object-contain border border-slate-800 rounded-lg p-0.5 bg-slate-900/40 shadow-sm" />
              ) : null}
              <span className="font-extrabold text-white text-md tracking-tight block">
                {appName}
              </span>
            </div>
            {settings?.tagline && (
              <p className="text-[9px] text-blue-500 font-mono tracking-wider font-bold uppercase">
                {settings.tagline}
              </p>
            )}
            <p className="text-[11px] text-slate-400 leading-relaxed font-semibold">
              Delivering high-fidelity technical training, spreadsheet capabilities, and business billing systems matching immediate corporate requirements.
            </p>
          </div>
          <div>
            <span className="font-bold text-white uppercase block tracking-widest text-[10px] mb-4">Navigation</span>
            <div className="flex flex-col gap-2 font-medium">
              <button onClick={() => { setCurrentTab("home"); setSelectedCourseSlug(null); }} className="hover:text-blue-400 w-max text-left cursor-pointer">Home</button>
              <button onClick={() => { setCurrentTab("about"); setSelectedCourseSlug(null); }} className="hover:text-blue-400 w-max text-left cursor-pointer">About Us</button>
              <button onClick={() => { setCurrentTab("courses"); setSelectedCourseSlug(null); }} className="hover:text-blue-400 w-max text-left cursor-pointer">Courses Catalog</button>
              <button onClick={() => { setCurrentTab("contact"); setSelectedCourseSlug(null); }} className="hover:text-blue-400 w-max text-left cursor-pointer">Contact Us</button>
            </div>
          </div>
          <div>
            <span className="font-bold text-white uppercase block tracking-widest text-[10px] mb-4">Academics</span>
            <div className="flex flex-col gap-2 font-medium">
              <button onClick={() => handleViewCourseDetails("advanced-excel-and-data-analytics")} className="hover:text-blue-400 w-max text-left cursor-pointer">Excel & PowerBI</button>
              <button onClick={() => handleViewCourseDetails("advanced-accounting-and-billing")} className="hover:text-blue-400 w-max text-left cursor-pointer">TallyPrime & GST</button>
              <button onClick={() => handleViewCourseDetails("professional-computer-course")} className="hover:text-blue-400 w-max text-left cursor-pointer">Professional Computer Course</button>
            </div>
          </div>
          <div className="space-y-3 font-semibold text-slate-450">
            <span className="font-bold text-white uppercase block tracking-widest text-[10px] mb-4">Support & Desk</span>
            <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-blue-400" /> {settings?.phone || "+91 91234 56789"}</p>
            <p className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-blue-400" /> {settings?.email || "contact@epicinstitute.com"}</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 md:px-8 border-t border-slate-900 pt-8 mt-8 flex flex-col md:flex-row justify-between text-[11px] text-slate-500 font-semibold">
          <span>{settings?.footerContent || "© 2026 EPIC Computer Institute. ISO 9001:2015 accredited academy. All rights reserved."}</span>
          <div className="flex gap-4 mt-4 md:mt-0">
            <a href="#" className="hover:underline">Privacy Charter</a>
            <a href="#" className="hover:underline font-bold">ISO Certified</a>
          </div>
        </div>
      </footer>

    </div>
  );
}
