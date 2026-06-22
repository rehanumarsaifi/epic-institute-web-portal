import React, { useState, useEffect } from "react";
import { useAuth } from "./AuthContext.tsx";
import { useToast } from "./Toast.tsx";
import { 
  Course, 
  CourseModule, 
  Admission, 
  Testimonial, 
  WebsiteSettings,
  DashboardStats,
  AdminUser
} from "../types.ts";
import { 
  BookOpen, 
  Users, 
  MessageSquare, 
  Settings as SettingsIcon,
  Grid, 
  LogOut, 
  Plus, 
  Trash2, 
  Edit, 
  Save, 
  X, 
  ChevronRight, 
  FileDown,
  Lock,
  ArrowRight,
  TrendingUp,
  Layout,
  PlusCircle,
  FileCheck,
  Building2,
  CalendarDays,
  GraduationCap,
  Bell,
  Award,
  ShieldAlert,
  KeyRound,
  MapPin,
  Phone,
  Mail
} from "lucide-react";

export default function AdminPanel({ onNavigateToHome }: { onNavigateToHome: () => void }) {
  const { user, token, logout, loginLocally } = useAuth();
  const { toast } = useToast();
  
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);

  // Lists state
  const [coursesList, setCoursesList] = useState<Course[]>([]);
  const [admissionsList, setAdmissionsList] = useState<Admission[]>([]);
  const [testimonialsList, setTestimonialsList] = useState<Testimonial[]>([]);
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);

  // Login states
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  // Password reset state
  const [forceChangeToken, setForceChangeToken] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPass, setChangingPass] = useState(false);

  // Content dialog / editor states
  const [editingCourse, setEditingCourse] = useState<Partial<Course> | null>(null);
  const [editingTestimonial, setEditingTestimonial] = useState<Partial<Testimonial> | null>(null);
  
  // Settings tab sub-tab
  const [settingsSubTab, setSettingsSubTab] = useState<"branding" | "homepage" | "contact" | "security">("branding");

  // Security & staff management state
  const [accountsList, setAccountsList] = useState<{ admins: any[]; staffs: any[] }>({ admins: [], staffs: [] });
  const [loadingAccounts, setLoadingAccounts] = useState(false);
  const [selfOldPassword, setSelfOldPassword] = useState("");
  const [selfNewPassword, setSelfNewPassword] = useState("");
  const [selfConfirmPassword, setSelfConfirmPassword] = useState("");
  const [submittingSelfPassword, setSubmittingSelfPassword] = useState(false);

  // Create account modal/form state
  const [newAccType, setNewAccType] = useState<"admin" | "staff">("admin");
  const [newAccEmail, setNewAccEmail] = useState("");
  const [newAccPassword, setNewAccPassword] = useState("");
  const [newAccRole, setNewAccRole] = useState("staff");
  const [newAccName, setNewAccName] = useState("");
  const [newAccUid, setNewAccUid] = useState("");
  const [creatingAccount, setCreatingAccount] = useState(false);
  
  // Custom course modules states
  const [courseModulesList, setCourseModulesList] = useState<CourseModule[]>([]);
  const [activeModuleCourseId, setActiveModuleCourseId] = useState<number | null>(null);
  const [newModuleTitle, setNewModuleTitle] = useState("");
  const [newModuleTopics, setNewModuleTopics] = useState("");

  // Registered students & notices administration states
  const [registeredStudents, setRegisteredStudents] = useState<any[]>([]);
  const [loadingRegisteredStudents, setLoadingRegisteredStudents] = useState(false);
  const [adminNoticesList, setAdminNoticesList] = useState<any[]>([]);
  const [loadingNotices, setLoadingNotices] = useState(false);

  // New notice form state
  const [newNoticeTitle, setNewNoticeTitle] = useState("");
  const [newNoticeContent, setNewNoticeContent] = useState("");
  const [activeEditingNoticeId, setActiveEditingNoticeId] = useState<number | null>(null);

  // Reset student password modal state
  const [resettingStudentPasswordId, setResettingStudentPasswordId] = useState<number | null>(null);
  const [tempStudentNewPassword, setTempStudentNewPassword] = useState("");

  // Contact update form/editing states
  const [phoneInputNumber, setPhoneInputNumber] = useState("");
  const [phoneInputLabel, setPhoneInputLabel] = useState("");
  const [phoneInputIsPrimary, setPhoneInputIsPrimary] = useState(false);
  const [editingPhoneId, setEditingPhoneId] = useState<string | null>(null);

  const [whatsappInputNumber, setWhatsappInputNumber] = useState("");
  const [whatsappInputLabel, setWhatsappInputLabel] = useState("");
  const [whatsappInputIsPrimary, setWhatsappInputIsPrimary] = useState(false);
  const [editingWhatsappId, setEditingWhatsappId] = useState<string | null>(null);

  const [emailInputAddress, setEmailInputAddress] = useState("");
  const [emailInputLabel, setEmailInputLabel] = useState("");
  const [emailInputIsPrimary, setEmailInputIsPrimary] = useState(false);
  const [editingEmailId, setEditingEmailId] = useState<string | null>(null);

  const headers = {
    "Authorization": `Bearer ${token}`,
    "Content-Type": "application/json"
  };

  const fetchRegisteredStudents = async () => {
    if (!token) return;
    try {
      setLoadingRegisteredStudents(true);
      const res = await fetch("/api/admin/students", { headers });
      if (res.ok) {
        const data = await res.json();
        setRegisteredStudents(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingRegisteredStudents(false);
    }
  };

  const fetchAdminNotices = async () => {
    try {
      setLoadingNotices(true);
      const res = await fetch("/api/notices");
      if (res.ok) {
        const data = await res.json();
        setAdminNoticesList(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingNotices(false);
    }
  };

  // Block/unblock student account
  const handleBlockStudent = async (id: number) => {
    try {
      const res = await fetch(`/api/admin/students/${id}/block`, {
        method: "PUT",
        headers
      });
      if (res.ok) {
        toast("Student status toggled successfully!", "success");
        fetchRegisteredStudents();
      } else {
        const d = await res.json();
        toast(d.error || "Failed to block student.", "error");
      }
    } catch (err) {
      toast("Error blocking student account.", "error");
    }
  };

  // Delete student account 
  const handleDeleteStudent = async (id: number) => {
    if (!window.confirm("Are you sure you want to permanently purge this student account? This action is irreversible.")) return;

    try {
      const res = await fetch(`/api/admin/students/${id}`, {
        method: "DELETE",
        headers
      });
      if (res.ok) {
        toast("Student account purged successfully from PostgreSQL registry.", "success");
        fetchRegisteredStudents();
      } else {
        const d = await res.json();
        toast(d.error || "Failed purge request.", "error");
      }
    } catch (err) {
      toast("Error purging student registry.", "error");
    }
  };

  // Reset student password
  const handleResetStudentPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resettingStudentPasswordId || !tempStudentNewPassword) return;

    try {
      const res = await fetch(`/api/admin/students/${resettingStudentPasswordId}/reset-password`, {
        method: "POST",
        headers,
        body: JSON.stringify({ newPassword: tempStudentNewPassword })
      });
      if (res.ok) {
        toast("Student credentials reset successfully!", "success");
        setResettingStudentPasswordId(null);
        setTempStudentNewPassword("");
      } else {
        const d = await res.json();
        toast(d.error || "Failed credentials reset.", "error");
      }
    } catch (err) {
      toast("Error resetting password.", "error");
    }
  };

  // Create notice announcement
  const handleSaveNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoticeTitle || !newNoticeContent) {
      return toast("Please specify title and message.", "error");
    }

    try {
      let res;
      if (activeEditingNoticeId) {
        res = await fetch(`/api/notices/${activeEditingNoticeId}`, {
          method: "PUT",
          headers,
          body: JSON.stringify({ title: newNoticeTitle, content: newNoticeContent })
        });
      } else {
        res = await fetch("/api/notices", {
          method: "POST",
          headers,
          body: JSON.stringify({ title: newNoticeTitle, content: newNoticeContent })
        });
      }

      if (res.ok) {
        toast(activeEditingNoticeId ? "Notice updated successfully!" : "Notice published successfully!", "success");
        setNewNoticeTitle("");
        setNewNoticeContent("");
        setActiveEditingNoticeId(null);
        fetchAdminNotices();
      } else {
        const d = await res.json();
        toast(d.error || "Failed notice modification.", "error");
      }
    } catch (err) {
      toast("Notice communication error.", "error");
    }
  };

  const handleDeleteNotice = async (id: number) => {
    if (!window.confirm("Purge notice announcement?")) return;

    try {
      const res = await fetch(`/api/notices/${id}`, {
        method: "DELETE",
        headers
      });
      if (res.ok) {
        toast("Notice announcement cleared successfully.");
        fetchAdminNotices();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch admin analytical statistics
  const fetchStats = async () => {
    if (!token) return;
    try {
      setLoadingStats(true);
      const res = await fetch("/api/admin/dashboard-stats", { headers });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingStats(false);
    }
  };

  // Fetch lists
  const fetchData = async (endpoint: string, setter: (data: any) => void) => {
    if (!token) return;
    try {
      const res = await fetch(endpoint, { headers });
      if (res.ok) {
        const data = await res.json();
        setter(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Public settings fetcher for pre-login branding
  useEffect(() => {
    const fetchPublicSettings = async () => {
      try {
        const res = await fetch("/api/settings");
        if (res.ok) {
          const data = await res.json();
          setSettings(data);
        }
      } catch (err) {
        console.error("Failed loading branding settings on mount:", err);
      }
    };
    fetchPublicSettings();
  }, []);

  // Sync / seed default lists for multiple contact details
  useEffect(() => {
    if (!settings) return;
    let updated = false;
    const newSettings = { ...settings };

    if (!newSettings.phonesList || newSettings.phonesList.length === 0) {
      newSettings.phonesList = [
        { id: "init-phone-1", number: newSettings.phone || "+91 91234 56789", isPrimary: true, label: "Primary Phone" }
      ];
      updated = true;
    }
    if (!newSettings.whatsappsList || newSettings.whatsappsList.length === 0) {
      newSettings.whatsappsList = [
        { id: "init-wa-1", number: newSettings.whatsapp || "+91 91234 56789", isPrimary: true, label: "Primary WhatsApp" }
      ];
      updated = true;
    }
    if (!newSettings.emailsList || newSettings.emailsList.length === 0) {
      newSettings.emailsList = [
        { id: "init-email-1", email: newSettings.email || "contact@epicinstitute.com", isPrimary: true, label: "Primary Email" }
      ];
      updated = true;
    }

    if (updated) {
      setSettings(newSettings);
    }
  }, [settings?.id]);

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

  useEffect(() => {
    if (token) {
      fetchStats();
      fetchData("/api/courses", setCoursesList);
      fetchData("/api/admissions", setAdmissionsList);
      fetchData("/api/testimonials", setTestimonialsList);
      fetchData("/api/settings", setSettings);
      fetchRegisteredStudents();
      fetchAdminNotices();
    }
  }, [token, activeTab]);

  // Handle local user login
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput || !passwordInput) {
      return toast("Please fill out credentials.", "error");
    }

    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailInput, password: passwordInput })
      });

      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Login credentials unauthorized.", "error");
        setLoggingIn(false);
        return;
      }

      if (data.forcePasswordChange) {
        setForceChangeToken(data.tempToken);
        toast("First-time login detected. Please establish your new passwords.", "info");
      } else {
        loginLocally(data.token, data.user);
        toast("Welcome back Administrator!");
      }
    } catch (err) {
      toast("Server connection interrupted.", "error");
    } finally {
      setLoggingIn(false);
    }
  };

  // Handle first-time password changing
  const handlePasswordTransition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      return toast("Password must contain at least 6 characters.", "error");
    }
    if (newPassword !== confirmPassword) {
      return toast("Passwords do not match.", "error");
    }

    setChangingPass(true);
    try {
      const res = await fetch("/api/admin/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tempToken: forceChangeToken, newPassword })
      });

      const data = await res.json();
      if (res.ok) {
        loginLocally(data.token, data.user);
        setForceChangeToken(null);
        toast("Password configured successfully! Welcome.", "success");
      } else {
        toast(data.error || "Failed resolving password transition.", "error");
      }
    } catch (err) {
      toast("Connection error updated credentials.", "error");
    } finally {
      setChangingPass(false);
    }
  };

  // Save/Update dynamic settings row
  const handleSaveSettings = async (e: React.FormEvent, settingsPayload: WebsiteSettings) => {
    e.preventDefault();
    try {
      let finalPayload = { ...settingsPayload };

      if (finalPayload.phonesList && finalPayload.phonesList.length > 0) {
        const prim = finalPayload.phonesList.find(p => p.isPrimary);
        if (prim) {
          finalPayload.phone = prim.number;
        } else {
          finalPayload.phone = finalPayload.phonesList[0].number;
          finalPayload.phonesList[0].isPrimary = true;
        }
      }

      if (finalPayload.whatsappsList && finalPayload.whatsappsList.length > 0) {
        const prim = finalPayload.whatsappsList.find(w => w.isPrimary);
        if (prim) {
          finalPayload.whatsapp = prim.number;
        } else {
          finalPayload.whatsapp = finalPayload.whatsappsList[0].number;
          finalPayload.whatsappsList[0].isPrimary = true;
        }
      }

      if (finalPayload.emailsList && finalPayload.emailsList.length > 0) {
        const prim = finalPayload.emailsList.find(em => em.isPrimary);
        if (prim) {
          finalPayload.email = prim.email;
        } else {
          finalPayload.email = finalPayload.emailsList[0].email;
          finalPayload.emailsList[0].isPrimary = true;
        }
      }

      const res = await fetch("/api/settings", {
        method: "PUT",
        headers,
        body: JSON.stringify(finalPayload)
      });
      if (res.ok) {
        const data = await res.json();
        setSettings(data);
        toast("Website Settings populated and stored dynamically inside PostgreSQL!", "success");
      } else {
        toast("Settings dispatch failed.", "error");
      }
    } catch (err) {
      toast("Error updating registry settings", "error");
    }
  };

  // MULTIPLE CONTACTS HELPERS
  const handleAddPhone = () => {
    if (!phoneInputNumber) {
      toast("Please enter a valid phone number", "error");
      return;
    }
    const list = settings?.phonesList ? [...settings.phonesList] : [];
    
    if (editingPhoneId) {
      const updatedList = list.map(p => {
        if (p.id === editingPhoneId) {
          return { ...p, number: phoneInputNumber, label: phoneInputLabel || "Phone", isPrimary: phoneInputIsPrimary };
        }
        if (phoneInputIsPrimary) {
          return { ...p, isPrimary: false };
        }
        return p;
      });
      setSettings({ ...settings!, phonesList: updatedList });
      setEditingPhoneId(null);
      toast("Phone number updated locally! Click 'Save Settings' below to write to DB.", "success");
    } else {
      const isFirst = list.length === 0;
      const newItem = {
        id: "phone-" + Date.now(),
        number: phoneInputNumber,
        label: phoneInputLabel || "Phone",
        isPrimary: isFirst ? true : phoneInputIsPrimary
      };
      
      let finalList = [...list];
      if (newItem.isPrimary) {
        finalList = finalList.map(p => ({ ...p, isPrimary: false }));
      }
      finalList.push(newItem);
      setSettings({ ...settings!, phonesList: finalList });
      toast("Phone number added locally! Click 'Save Settings' below to write to DB.", "success");
    }
    setPhoneInputNumber("");
    setPhoneInputLabel("");
    setPhoneInputIsPrimary(false);
  };

  const handleEditPhone = (p: any) => {
    setPhoneInputNumber(p.number);
    setPhoneInputLabel(p.label || "");
    setPhoneInputIsPrimary(p.isPrimary);
    setEditingPhoneId(p.id);
  };

  const handleDeletePhone = (id: string) => {
    if (!settings?.phonesList) return;
    const list = settings.phonesList.filter(p => p.id !== id);
    if (list.length > 0 && !list.some(p => p.isPrimary)) {
      list[0].isPrimary = true;
    }
    setSettings({ ...settings, phonesList: list });
    toast("Phone number removed locally! Click 'Save' to save to DB.", "info");
    if (editingPhoneId === id) {
      setEditingPhoneId(null);
      setPhoneInputNumber("");
      setPhoneInputLabel("");
      setPhoneInputIsPrimary(false);
    }
  };

  const handleSetPrimaryPhone = (id: string) => {
    if (!settings?.phonesList) return;
    const list = settings.phonesList.map(p => ({
      ...p,
      isPrimary: p.id === id
    }));
    setSettings({ ...settings, phonesList: list });
    toast("Primary phone number selected locally! Save to commit.", "success");
  };

  const handleAddWhatsapp = () => {
    if (!whatsappInputNumber) {
      toast("Please enter a valid WhatsApp number", "error");
      return;
    }
    const list = settings?.whatsappsList ? [...settings.whatsappsList] : [];
    
    if (editingWhatsappId) {
      const updatedList = list.map(w => {
        if (w.id === editingWhatsappId) {
          return { ...w, number: whatsappInputNumber, label: whatsappInputLabel || "WhatsApp", isPrimary: whatsappInputIsPrimary };
        }
        if (whatsappInputIsPrimary) {
          return { ...w, isPrimary: false };
        }
        return w;
      });
      setSettings({ ...settings!, whatsappsList: updatedList });
      setEditingWhatsappId(null);
      toast("WhatsApp number updated locally! Click 'Save Settings' below to write to DB.", "success");
    } else {
      const isFirst = list.length === 0;
      const newItem = {
        id: "wa-" + Date.now(),
        number: whatsappInputNumber,
        label: whatsappInputLabel || "WhatsApp",
        isPrimary: isFirst ? true : whatsappInputIsPrimary
      };
      
      let finalList = [...list];
      if (newItem.isPrimary) {
        finalList = finalList.map(w => ({ ...w, isPrimary: false }));
      }
      finalList.push(newItem);
      setSettings({ ...settings!, whatsappsList: finalList });
      toast("WhatsApp line added locally! Click 'Save Settings' below to write to DB.", "success");
    }
    setWhatsappInputNumber("");
    setWhatsappInputLabel("");
    setWhatsappInputIsPrimary(false);
  };

  const handleEditWhatsapp = (w: any) => {
    setWhatsappInputNumber(w.number);
    setWhatsappInputLabel(w.label || "");
    setWhatsappInputIsPrimary(w.isPrimary);
    setEditingWhatsappId(w.id);
  };

  const handleDeleteWhatsapp = (id: string) => {
    if (!settings?.whatsappsList) return;
    const list = settings.whatsappsList.filter(w => w.id !== id);
    if (list.length > 0 && !list.some(w => w.isPrimary)) {
      list[0].isPrimary = true;
    }
    setSettings({ ...settings, whatsappsList: list });
    toast("WhatsApp line removed locally! Click 'Save' to save to DB.", "info");
    if (editingWhatsappId === id) {
      setEditingWhatsappId(null);
      setWhatsappInputNumber("");
      setWhatsappInputLabel("");
      setWhatsappInputIsPrimary(false);
    }
  };

  const handleSetPrimaryWhatsapp = (id: string) => {
    if (!settings?.whatsappsList) return;
    const list = settings.whatsappsList.map(w => ({
      ...w,
      isPrimary: w.id === id
    }));
    setSettings({ ...settings, whatsappsList: list });
    toast("Primary WhatsApp selected locally! Save to commit.", "success");
  };

  const handleAddEmail = () => {
    if (!emailInputAddress) {
      toast("Please enter a valid email address", "error");
      return;
    }
    const list = settings?.emailsList ? [...settings.emailsList] : [];
    
    if (editingEmailId) {
      const updatedList = list.map(em => {
        if (em.id === editingEmailId) {
          return { ...em, email: emailInputAddress, label: emailInputLabel || "Email", isPrimary: emailInputIsPrimary };
        }
        if (emailInputIsPrimary) {
          return { ...em, isPrimary: false };
        }
        return em;
      });
      setSettings({ ...settings!, emailsList: updatedList });
      setEditingEmailId(null);
      toast("Email address updated locally! Click 'Save Settings' below to write to DB.", "success");
    } else {
      const isFirst = list.length === 0;
      const newItem = {
        id: "email-" + Date.now(),
        email: emailInputAddress,
        label: emailInputLabel || "Email",
        isPrimary: isFirst ? true : emailInputIsPrimary
      };
      
      let finalList = [...list];
      if (newItem.isPrimary) {
        finalList = finalList.map(em => ({ ...em, isPrimary: false }));
      }
      finalList.push(newItem);
      setSettings({ ...settings!, emailsList: finalList });
      toast("Email address added locally! Click 'Save Settings' below to write to DB.", "success");
    }
    setEmailInputAddress("");
    setEmailInputLabel("");
    setEmailInputIsPrimary(false);
  };

  const handleEditEmail = (em: any) => {
    setEmailInputAddress(em.email);
    setEmailInputLabel(em.label || "");
    setEmailInputIsPrimary(em.isPrimary);
    setEditingEmailId(em.id);
  };

  const handleDeleteEmail = (id: string) => {
    if (!settings?.emailsList) return;
    const list = settings.emailsList.filter(em => em.id !== id);
    if (list.length > 0 && !list.some(em => em.isPrimary)) {
      list[0].isPrimary = true;
    }
    setSettings({ ...settings, emailsList: list });
    toast("Email address removed locally! Click 'Save' to save to DB.", "info");
    if (editingEmailId === id) {
      setEditingEmailId(null);
      setEmailInputAddress("");
      setEmailInputLabel("");
      setEmailInputIsPrimary(false);
    }
  };

  const handleSetPrimaryEmail = (id: string) => {
    if (!settings?.emailsList) return;
    const list = settings.emailsList.map(em => ({
      ...em,
      isPrimary: em.id === id
    }));
    setSettings({ ...settings, emailsList: list });
    toast("Primary email selected locally! Save to commit.", "success");
  };

  // Branding media loading helpers
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, field: "logo" | "favicon") => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1.5 * 1024 * 1024) {
      toast("Image size is too large (max 1.5MB recommended for database keys).", "error");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string" && settings) {
        setSettings({ ...settings, [field]: reader.result });
        toast(`${field === "logo" ? "Logo" : "Favicon"} loaded in preview. Please save to persist.`, "success");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleClearImage = (field: "logo" | "favicon") => {
    if (settings) {
      setSettings({...settings, [field]: ""});
      toast(`${field === "logo" ? "Logo" : "Favicon"} removed from preview. Please save to persist.`, "info");
    }
  };

  const fetchAccounts = async () => {
    if (!token) return;
    try {
      setLoadingAccounts(true);
      const res = await fetch("/api/admin/accounts", { headers });
      if (res.ok) {
        const data = await res.json();
        setAccountsList(data);
      }
    } catch (err) {
      console.error("Failed loading administrative accounts:", err);
    } finally {
      setLoadingAccounts(false);
    }
  };

  useEffect(() => {
    if (token && settingsSubTab === "security" && user?.role === "super_admin") {
      fetchAccounts();
    }
  }, [token, settingsSubTab]);

  const handleSelfPasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selfNewPassword || selfNewPassword.length < 6) {
      return toast("New password must be at least 6 characters.", "error");
    }
    if (selfNewPassword !== selfConfirmPassword) {
      return toast("New passwords do not match.", "error");
    }

    try {
      setSubmittingSelfPassword(true);
      const res = await fetch("/api/admin/self-change-password", {
        method: "POST",
        headers,
        body: JSON.stringify({
          currentPassword: selfOldPassword,
          newPassword: selfNewPassword
        })
      });

      const data = await res.json();
      if (res.ok) {
        toast("Password updated successfully!", "success");
        setSelfOldPassword("");
        setSelfNewPassword("");
        setSelfConfirmPassword("");
      } else {
        toast(data.error || "Failed updating password.", "error");
      }
    } catch (err) {
      toast("Error synchronizing password update.", "error");
    } finally {
      setSubmittingSelfPassword(false);
    }
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccEmail) return toast("Email address is required.", "error");

    try {
      setCreatingAccount(true);
      const payload = {
        type: newAccType,
        email: newAccEmail,
        password: newAccPassword,
        role: newAccRole,
        name: newAccName,
        uid: newAccUid
      };

      const res = await fetch("/api/admin/accounts", {
        method: "POST",
        headers,
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok) {
        toast(`${newAccType === "admin" ? "Admin" : "Staff"} account registered successfully.`, "success");
        setNewAccEmail("");
        setNewAccPassword("");
        setNewAccName("");
        setNewAccUid("");
        fetchAccounts();
      } else {
        toast(data.error || "Failed creating account mapping.", "error");
      }
    } catch (err) {
      toast("Server connection lost while registering.", "error");
    } finally {
      setCreatingAccount(false);
    }
  };

  const handleDeleteAccount = async (table: "admin" | "staff", id: number) => {
    if (!window.confirm(`Are you sure you want to revoke this ${table} access?`)) return;
    try {
      const res = await fetch(`/api/admin/accounts/${table}/${id}`, {
        method: "DELETE",
        headers
      });
      const data = await res.json();
      if (res.ok) {
        toast("Access revoked successfully.", "success");
        fetchAccounts();
      } else {
        toast(data.error || "Failed revoking access.", "error");
      }
    } catch (err) {
      toast("Error revoking session mapping.", "error");
    }
  };

  // Course Delete
  const handleDeleteCourse = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this course? All modules inside will be dropped.")) return;
    try {
      const res = await fetch(`/api/courses/${id}`, { method: "DELETE", headers });
      if (res.ok) {
        setCoursesList(coursesList.filter(c => c.id !== id));
        toast("Course drops successful.");
      }
    } catch (err) {
      toast("Error dropping listing.", "error");
    }
  };

  // Course Save
  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse?.name || !editingCourse?.slug) {
      return toast("Course Title & URL slug must be specified", "error");
    }

    try {
      const isNew = !editingCourse.id;
      const url = isNew ? "/api/courses" : `/api/courses/${editingCourse.id}`;
      const method = isNew ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers,
        body: JSON.stringify(editingCourse)
      });

      if (res.ok) {
        const data = await res.json();
        if (isNew) {
          setCoursesList([data, ...coursesList]);
          toast("Unlimited Course registration succeeded!");
        } else {
          setCoursesList(coursesList.map(c => c.id === data.id ? data : c));
          toast("Course update catalog sync successful!");
        }
        setEditingCourse(null);
      } else {
        const errData = await res.json();
        toast(errData.error || "Course post error", "error");
      }
    } catch (e) {
      toast("Fail connection.", "error");
    }
  };

  // Modules fetching inside course
  const handleFetchModulesForCourse = async (courseId: number) => {
    setActiveModuleCourseId(courseId);
    try {
      const res = await fetch(`/api/courses/${courseId}/modules`, { headers });
      if (res.ok) {
        const data = await res.json();
        setCourseModulesList(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Module Add
  const handleAddModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeModuleCourseId || !newModuleTitle) return;

    const topicsArray = newModuleTopics.split(",").map(t => t.trim()).filter(Boolean);

    try {
      const res = await fetch(`/api/courses/${activeModuleCourseId}/modules`, {
        method: "POST",
        headers,
        body: JSON.stringify({ title: newModuleTitle, topics: topicsArray, sortOrder: courseModulesList.length + 1 })
      });
      if (res.ok) {
        const data = await res.json();
        setCourseModulesList([...courseModulesList, data]);
        setNewModuleTitle("");
        setNewModuleTopics("");
        toast("Module added to syllabus segment!");
      }
    } catch (err) {
      toast("Error creating module.", "error");
    }
  };

  // Delete Module
  const handleDeleteModule = async (moduleId: number) => {
    try {
      const res = await fetch(`/api/modules/${moduleId}`, { method: "DELETE", headers });
      if (res.ok) {
        setCourseModulesList(courseModulesList.filter(m => m.id !== moduleId));
        toast("Module removed.");
      }
    } catch (err) {
       console.error(err);
    }
  };

  // Lead Enquiry Delete
  const handleDeleteEnquiry = async (id: number) => {
    if (!window.confirm("Remove counselor enquiry lead?")) return;
    try {
      const res = await fetch(`/api/admissions/${id}`, { method: "DELETE", headers });
      if (res.ok) {
        setAdmissionsList(admissionsList.filter(a => a.id !== id));
        toast("Enquiry deleted cleanly.");
      }
    } catch (err) {
      toast("Connection error.", "error");
    }
  };

  // CSV Lead exporter
  const handleExportLeads = () => {
    if (admissionsList.length === 0) {
      return toast("No records available to export.", "error");
    }

    const headers = ["ID", "Student Name", "Parent Name", "Contact", "Email", "Address", "Course Interest", "Status", "Joined On"];
    const csvRows = admissionsList.map(a => [
      a.id,
      `"${a.studentName.replace(/"/g, '""')}"`,
      `"${a.fatherName?.replace(/"/g, '""') || ''}"`,
      `"${a.mobileNumber}"`,
      `"${a.email}"`,
      `"${a.address?.replace(/"/g, '""') || ''}"`,
      `"${a.selectedCourseName}"`,
      a.status,
      new Date(a.createdAt).toLocaleDateString()
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...csvRows.map(e => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `EPIC_Student_Leads_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast("Admissions enquiry spreadsheet generated!");
  };

  // Testimonial Save
  const handleSaveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTestimonial?.studentName || !editingTestimonial?.review) {
      return toast("Student Name and review text must be set", "error");
    }

    try {
      const isNew = !editingTestimonial.id;
      const url = isNew ? "/api/testimonials" : `/api/testimonials/${editingTestimonial.id}`;
      const method = isNew ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers,
        body: JSON.stringify(editingTestimonial)
      });
      if (res.ok) {
        const data = await res.json();
        if (isNew) {
          setTestimonialsList([data, ...testimonialsList]);
          toast("Student Testimonial registered!");
        } else {
          setTestimonialsList(testimonialsList.map(t => t.id === data.id ? data : t));
          toast("Review update parsed.");
        }
        setEditingTestimonial(null);
      }
    } catch (e) {
      toast("Error creating review.", "error");
    }
  };

  // Testimonial Delete
  const handleDeleteTestimonial = async (id: number) => {
    try {
      const res = await fetch(`/api/testimonials/${id}`, { method: "DELETE", headers });
      if (res.ok) {
        setTestimonialsList(testimonialsList.filter(t => t.id !== id));
        toast("Testimonial removed.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Centered auth login box if user not loaded
  if (!user) {
    if (forceChangeToken) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
          <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl w-full max-w-md space-y-6 text-white shadow-2xl">
            <div className="text-center space-y-2">
              <span className="bg-blue-600/20 text-blue-400 border border-blue-500/30 text-[10px] font-mono px-2.5 py-1 rounded-full uppercase font-bold inline-block">
                🔧 Security Protocol
              </span>
              <h1 className="text-2xl font-black tracking-tight">Configure Admin Pass</h1>
              <p className="text-xs text-slate-400">First-time login detected. You must establish a secure personalized password for EPIC Staff console.</p>
            </div>

            <form onSubmit={handlePasswordTransition} className="space-y-4 text-xs font-semibold">
              <div className="space-y-1.55">
                <label className="text-slate-400 uppercase tracking-widest text-[9px] block">New Secret Password</label>
                <input 
                  type="password" required
                  placeholder="Minimum 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 placeholder-slate-600 text-white"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-slate-400 uppercase tracking-widest text-[9px] block">Confirm Password</label>
                <input 
                  type="password" required
                  placeholder="Confirm secret password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 placeholder-slate-600 text-white"
                />
              </div>

              <button 
                type="submit" 
                disabled={changingPass}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 rounded-xl transition cursor-pointer"
              >
                {changingPass ? "Updating Security Ledger..." : "Apply New Password"}
              </button>
            </form>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl w-full max-w-sm space-y-6 text-white shadow-2xl">
          <div className="text-center space-y-2">
            {settings?.logo ? (
              <div className="flex items-center justify-center mx-auto mb-3">
                <img src={settings.logo} alt="" className="h-12 max-h-16 w-auto object-contain border border-slate-700/60 rounded-xl p-1 bg-slate-950/60 shadow-inner" />
              </div>
            ) : null}
            <h1 className="text-xl font-black tracking-tight text-white block">
              {settings?.instituteName || "EPIC Computer Institute"}
            </h1>
            <span className="text-[9px] text-blue-500 font-extrabold tracking-widest uppercase font-mono block mt-1">
              Staff Login Portal
            </span>
            <p className="text-xs text-slate-400 font-medium pt-1">Please authenticate to gain administrative dashboard control.</p>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4 text-xs font-semibold">
            <div className="space-y-1">
              <label className="text-slate-400 uppercase tracking-wider text-[9px]">Administrative Email</label>
              <input 
                type="email" required
                placeholder="admin@epicinstitute.com"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 placeholder-slate-600 text-white text-xs font-semibold focus:outline-blue-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-slate-400 uppercase tracking-wider text-[9px]">Authorization Password</label>
              <input 
                type="password" required
                placeholder="••••••••"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 placeholder-slate-600 text-white text-xs font-semibold focus:outline-blue-500"
              />
            </div>

            <button 
              type="submit" 
              disabled={loggingIn}
              className="w-full bg-blue-600 hover:bg-blue-500 font-bold py-3 text-xs text-white rounded-xl transition cursor-pointer"
            >
              {loggingIn ? "Accessing Secure Ports..." : "Authenticate Registry"}
            </button>
          </form>

          <div className="pt-2 text-center">
            <button 
              onClick={onNavigateToHome}
              className="text-[11px] text-slate-500 hover:text-slate-300 font-bold cursor-pointer"
            >
              ← Back to Campus Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-300 flex flex-col md:flex-row antialiased font-sans">
      
      {/* Dynamic Sidebar navigation */}
      <aside className="w-full md:w-64 bg-slate-950 border-r border-slate-850 p-6 flex flex-col justify-between" id="adm_side">
        <div className="space-y-8">
          <div className="flex items-center gap-3">
            {settings?.logo ? (
              <img src={settings.logo} alt="" className="h-8 max-h-10 w-auto object-contain border border-slate-800 rounded-lg p-0.5 bg-slate-900/40 shadow-sm" />
            ) : null}
            <div>
              <span className="font-extrabold text-white text-xs block truncate leading-none">{settings?.instituteName || "EPIC Console"}</span>
              <span className="text-[9px] text-slate-500 block uppercase font-mono mt-1 tracking-wider">Super Administrator</span>
            </div>
          </div>

          <nav className="space-y-1.5 text-xs font-bold text-slate-400 flex flex-col">
            <button 
              onClick={() => setActiveTab("dashboard")} 
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition text-left cursor-pointer ${activeTab === "dashboard" ? "bg-blue-600 text-white" : "hover:bg-slate-900"}`}
            >
              <Layout className="w-4 h-4" /> Operations Dashboard
            </button>
            <button 
              onClick={() => setActiveTab("courses")} 
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition text-left cursor-pointer ${activeTab === "courses" ? "bg-blue-600 text-white" : "hover:bg-slate-900"}`}
            >
              <BookOpen className="w-4 h-4" /> Manage Courses
            </button>
            <button 
              onClick={() => setActiveTab("enquiries")} 
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition text-left cursor-pointer ${activeTab === "enquiries" ? "bg-blue-600 text-white" : "hover:bg-slate-900"}`}
            >
              <Users className="w-4 h-4" /> Dynamic Student Leads
            </button>
            <button 
              onClick={() => setActiveTab("testimonials")} 
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition text-left cursor-pointer ${activeTab === "testimonials" ? "bg-blue-600 text-white" : "hover:bg-slate-900"}`}
            >
              <MessageSquare className="w-4 h-4" /> Alumni Reviews
            </button>
            <button 
              onClick={() => setActiveTab("students")} 
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition text-left cursor-pointer ${activeTab === "students" ? "bg-blue-600 text-white" : "hover:bg-slate-900"}`}
            >
              <GraduationCap className="w-4 h-4" /> Registered Students
            </button>
            <button 
              onClick={() => setActiveTab("notices")} 
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition text-left cursor-pointer ${activeTab === "notices" ? "bg-blue-600 text-white" : "hover:bg-slate-900"}`}
            >
              <Bell className="w-4 h-4" /> Notices Board
            </button>
            <button 
              onClick={() => setActiveTab("settings")} 
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition text-left cursor-pointer ${activeTab === "settings" ? "bg-blue-600 text-white" : "hover:bg-slate-900"}`}
            >
              <SettingsIcon className="w-4 h-4" /> Custom Homepage Edit
            </button>
          </nav>
        </div>

        <div className="space-y-3 pt-6 border-t border-slate-905">
          <button 
            onClick={onNavigateToHome} 
            className="w-full text-slate-500 hover:text-slate-350 bg-transparent text-left font-bold text-xs flex items-center gap-2 px-3 cursor-pointer"
          >
            ← Open Frontend
          </button>
          <button 
            onClick={logout} 
            className="w-full bg-slate-900 hover:bg-rose-900 hover:text-white text-slate-400 py-2 rounded-xl text-center font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out Portal
          </button>
        </div>
      </aside>

      {/* Main dashboard view panels */}
      <main className="flex-1 p-6 md:p-8 space-y-8 overflow-y-auto max-h-screen">
        
        {/* =====================================
            1. OPERATIONS DASHBOARDTAB
            ===================================== */}
        {activeTab === "dashboard" && (
          <div className="space-y-8 animate-fade-in">
            <div>
              <h1 className="text-xl font-black text-white">Admissions Operations Room</h1>
              <p className="text-xs text-slate-500 mt-1">Review active leads and execute quick dashboard allocations.</p>
            </div>

            {loadingStats ? (
              <p className="text-xs italic text-slate-500 block animate-pulse">Gathering operations statistics...</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-950 p-6 rounded-2xl border border-slate-850 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-505 block uppercase font-mono tracking-wider">Total Courses Offering</span>
                    <span className="text-3xl font-black text-white block mt-1">{stats?.totalCourses || 0}</span>
                  </div>
                  <BookOpen className="w-8 h-8 text-blue-500" />
                </div>
                <div className="bg-slate-950 p-6 rounded-2xl border border-slate-850 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-505 block uppercase font-mono tracking-wider">Total Counseling Leads</span>
                    <span className="text-3xl font-black text-white block mt-1">{stats?.totalEnquiries || 0}</span>
                  </div>
                  <Users className="w-8 h-8 text-emerald-500" />
                </div>
              </div>
            )}

            {/* Quick Actions routing panel */}
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-850 space-y-4">
              <h3 className="font-bold text-white text-xs">Administrative Shortcuts</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {stats?.quickActions?.map((act, i) => (
                  <button 
                    key={i} 
                    onClick={() => {
                      if (act.href.includes("courses")) setActiveTab("courses");
                      else if (act.href.includes("enquiries")) setActiveTab("enquiries");
                      else if (act.href.includes("settings")) setActiveTab("settings");
                    }}
                    className="bg-slate-900 hover:bg-slate-850 border border-slate-800 p-4 rounded-xl text-xs text-left font-bold text-slate-300 block transition cursor-pointer"
                  >
                    {act.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Recent Leads Preview table */}
            <div className="bg-slate-950 rounded-2xl border border-slate-855 overflow-hidden">
              <div className="p-5 border-b border-slate-850 flex justify-between items-center bg-slate-950/50">
                <h3 className="font-bold text-white text-xs">Recent Counselling Inflow ({stats?.recentLeads?.length || 0})</h3>
                <button onClick={() => setActiveTab("enquiries")} className="text-[10px] text-blue-400 font-bold hover:underline cursor-pointer">
                  See full table
                </button>
              </div>

              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-950 text-slate-500 font-bold border-b border-slate-850">
                      <th className="p-4">Student</th>
                      <th className="p-4">Preferred Syllabus</th>
                      <th className="p-4 font-mono">Contact Pin</th>
                      <th className="p-4">Submission Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats?.recentLeads?.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-4 text-center italic text-slate-500">No active student leads waiting.</td>
                      </tr>
                    ) : (
                      stats?.recentLeads?.map(le => (
                        <tr key={le.id} className="border-b border-slate-900 hover:bg-slate-900/50 transition">
                          <td className="p-4 font-bold text-white">{le.studentName}</td>
                          <td className="p-4 text-slate-305">{le.selectedCourseName}</td>
                          <td className="p-4 font-mono text-emerald-400">{le.mobileNumber}</td>
                          <td className="p-4 text-slate-500">{new Date(le.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =====================================
            2. INTERACTIVE COURSE REGISTRY TAB
            ===================================== */}
        {activeTab === "courses" && (
          <div className="space-y-8 animate-fade-in" id="adm_courses_tab">
            <div className="flex justify-between items-center flex-wrap gap-4">
              <div>
                <h1 className="text-xl font-black text-white">Dynamic Course Manager</h1>
                <p className="text-xs text-slate-500 mt-1">Configure and release unlimited syllabuses dynamically without writing code.</p>
              </div>
              <button 
                onClick={() => setEditingCourse({
                  name: "", slug: "", category: "Office Application", shortDescription: "", fullDescription: "",
                  duration: "3 Months", fees: 8000, discountedFees: 6000, eligibility: "10th Pass", courseType: "Regular",
                  isFeatured: true, thumbnail: "", banner: "", benefits: [], whatYouWillLearn: [], careerOpportunities: [], galleryImages: []
                })}
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" /> Create Course Listing
              </button>
            </div>

            {/* Courses lists grid cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {coursesList.map(c => (
                <div key={c.id} className="bg-slate-950 rounded-2xl border border-slate-850 overflow-hidden flex flex-col justify-between hover:border-slate-700 transition">
                  <div className="p-5 space-y-3">
                    <div className="flex justify-between items-start gap-2">
                      <span className="bg-blue-600/10 text-blue-400 border border-blue-500/20 text-[9px] font-mono px-2 py-0.5 rounded font-bold uppercase">{c.category}</span>
                      <span className="font-mono text-[9px] text-slate-505 font-bold">Duration: {c.duration}</span>
                    </div>
                    <h3 className="font-extrabold text-white text-md tracking-tight leading-snug">{c.name}</h3>
                    <p className="text-xs text-slate-505 line-clamp-2 leading-relaxed">{c.shortDescription}</p>
                    
                    <div className="flex gap-4 pt-4 border-t border-slate-900 text-[11px] text-slate-500 font-semibold font-mono">
                      <span>Fees: ₹{c.fees}</span>
                      <span>Promo: ₹{c.discountedFees || "N/A"}</span>
                    </div>
                  </div>

                  <div className="p-4 border-t border-slate-900 bg-slate-950/60 flex justify-between gap-2.5 text-xs">
                    <button 
                      onClick={() => handleFetchModulesForCourse(c.id)}
                      className="bg-slate-900 hover:bg-slate-800 text-blue-400 border border-slate-800 px-3 py-2 rounded-xl text-[10px] font-bold cursor-pointer"
                    >
                      Syllabus Modules
                    </button>
                    <div className="flex gap-1.5">
                      <button 
                        onClick={() => setEditingCourse(c)}
                        className="bg-slate-900 hover:bg-slate-800 p-2 rounded-xl text-white cursor-pointer"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleDeleteCourse(c.id)}
                        className="bg-slate-900 hover:bg-rose-950 p-2 rounded-xl text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Editing Course Modal frame */}
            {editingCourse && (
              <div className="fixed inset-0 bg-slate-950/80 z-50 flex items-center justify-center p-4 overflow-y-auto">
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto space-y-6 text-slate-300">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                    <h2 className="text-md font-black text-white">{editingCourse.id ? "Configure Course Properties" : "Launch New Technical Syllabus"}</h2>
                    <button onClick={() => setEditingCourse(null)} className="p-1 text-slate-400 hover:text-white cursor-pointer">
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleSaveCourse} className="space-y-4 text-xs font-semibold">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase text-slate-405 block">Syllabus Title</label>
                        <input 
                          type="text" required
                          value={editingCourse.name}
                          onChange={(e) => setEditingCourse({ ...editingCourse, name: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white"
                          placeholder="e.g., Advanced Excel Analytics"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase text-slate-405 block">URL Path Slug (unique)</label>
                        <input 
                          type="text" required
                          value={editingCourse.slug}
                          onChange={(e) => setEditingCourse({ ...editingCourse, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white"
                          placeholder="e.g., advanced-excel-analytics"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase text-slate-405 block">Category Group</label>
                        <input 
                          type="text" required
                          value={editingCourse.category}
                          onChange={(e) => setEditingCourse({ ...editingCourse, category: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white"
                          placeholder="Commerce / IT Fundamentals"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase text-slate-405 block">Duration Description</label>
                        <input 
                          type="text" required
                          value={editingCourse.duration}
                          onChange={(e) => setEditingCourse({ ...editingCourse, duration: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white"
                          placeholder="3 Months"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase text-slate-405 block">Entrance Eligibility</label>
                        <input 
                          type="text" required
                          value={editingCourse.eligibility}
                          onChange={(e) => setEditingCourse({ ...editingCourse, eligibility: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white"
                          placeholder="10th Pass or Equivalent"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase text-slate-405 block">Base Listing Fees</label>
                        <input 
                          type="number" required
                          value={editingCourse.fees}
                          onChange={(e) => setEditingCourse({ ...editingCourse, fees: parseInt(e.target.value) || 0 })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase text-slate-405 block">Discount Promo Fees</label>
                        <input 
                          type="number"
                          value={editingCourse.discountedFees || ""}
                          onChange={(e) => setEditingCourse({ ...editingCourse, discountedFees: parseInt(e.target.value) || null })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase text-slate-405 block">Certificate Format</label>
                        <select 
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white font-bold"
                          value={editingCourse.courseType}
                          onChange={(e) => setEditingCourse({ ...editingCourse, courseType: e.target.value })}
                        >
                          <option value="Certification">Certification Program</option>
                          <option value="Regular">Regular Diploma</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase text-slate-405 block">Home Featured?</label>
                        <select 
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white font-bold"
                          value={editingCourse.isFeatured ? "true" : "false"}
                          onChange={(e) => setEditingCourse({ ...editingCourse, isFeatured: e.target.value === "true" })}
                        >
                          <option value="true">Show on Home Page</option>
                          <option value="false">Hide from Home Page</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase text-slate-405 block">Thumbnail Image URL</label>
                        <input 
                          type="text"
                          value={editingCourse.thumbnail}
                          onChange={(e) => setEditingCourse({ ...editingCourse, thumbnail: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white"
                          placeholder="https://images.unsplash.com/photo..."
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase text-slate-405 block">Details banner URL</label>
                        <input 
                          type="text"
                          value={editingCourse.banner}
                          onChange={(e) => setEditingCourse({ ...editingCourse, banner: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white"
                          placeholder="https://images.unsplash.com/photo..."
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase text-slate-405 block">Short Summary Description</label>
                      <input 
                        type="text" required
                        value={editingCourse.shortDescription}
                        onChange={(e) => setEditingCourse({ ...editingCourse, shortDescription: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white"
                        placeholder="Brief summary shown on course listing cards"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase text-slate-405 block">Detailed Catalog description</label>
                      <textarea 
                        required
                        value={editingCourse.fullDescription}
                        onChange={(e) => setEditingCourse({ ...editingCourse, fullDescription: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 h-24 text-white"
                        placeholder="Detailed multi-sentence explanation about contents and technologies"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase text-slate-405 block">Benefits (Comma split)</label>
                        <textarea 
                          value={editingCourse.benefits?.join(", ")}
                          onChange={(e) => setEditingCourse({ ...editingCourse, benefits: e.target.value.split(",").map(st => st.trim()).filter(Boolean) })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 h-16 text-white"
                          placeholder="Benefit 1, Benefit 2"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase text-slate-405 block">What they will learn (Comma split)</label>
                        <textarea 
                          value={editingCourse.whatYouWillLearn?.join(", ")}
                          onChange={(e) => setEditingCourse({ ...editingCourse, whatYouWillLearn: e.target.value.split(",").map(st => st.trim()).filter(Boolean) })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 h-16 text-white"
                          placeholder="Tool 1, Logic 2"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase text-slate-405 block">Career Options (Comma split)</label>
                        <textarea 
                          value={editingCourse.careerOpportunities?.join(", ")}
                          onChange={(e) => setEditingCourse({ ...editingCourse, careerOpportunities: e.target.value.split(",").map(st => st.trim()).filter(Boolean) })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 h-16 text-white"
                          placeholder="Analyst, Accountant"
                        />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
                      <button 
                        type="button" onClick={() => setEditingCourse(null)}
                        className="bg-slate-955 border border-slate-800 text-slate-400 font-bold px-4 py-2.5 rounded-xl cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit"
                        className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-2.5 rounded-xl cursor-pointer"
                      >
                        Capture Course Properties
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Syllabus Modules Manager Dialog */}
            {activeModuleCourseId && (
              <div className="fixed inset-0 bg-slate-950/80 z-50 flex items-center justify-center p-4">
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 w-full max-w-xl max-h-[85vh] overflow-y-auto space-y-6">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                    <div>
                      <h2 className="text-md font-bold text-white leading-none">Manage Syllabus Modules</h2>
                      <span className="text-[10px] text-slate-500 mt-1.5 block">Define core content topics for: {coursesList.find(c => c.id === activeModuleCourseId)?.name}</span>
                    </div>
                    <button onClick={() => setActiveModuleCourseId(null)} className="p-1 text-slate-400 hover:text-white cursor-pointer">
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    {courseModulesList.map((m, idx) => (
                      <div key={m.id} className="bg-slate-950 border border-slate-850 p-4 rounded-xl flex justify-between items-start gap-4">
                        <div className="space-y-1.5 text-xs">
                          <span className="text-blue-400 font-mono text-[9px] uppercase font-bold">Module {idx + 1}: {m.title}</span>
                          <p className="text-slate-500 text-[11px] leading-relaxed">Topics: {m.topics.join(", ")}</p>
                        </div>
                        <button onClick={() => handleDeleteModule(m.id)} className="text-rose-500 hover:text-rose-400 p-1 shrink-0">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}

                    <form onSubmit={handleAddModule} className="bg-slate-950/50 border border-dashed border-slate-800 p-4 rounded-xl space-y-4 text-xs">
                      <span className="font-bold text-white text-xs block">Append Syllabus Module</span>
                      <div className="space-y-1">
                        <label className="text-[9px] uppercase text-slate-500">Module Header Title</label>
                        <input 
                          type="text" required
                          placeholder="e.g., Pivot Formulas & Slicers"
                          value={newModuleTitle}
                          onChange={(e) => setNewModuleTitle(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] uppercase text-slate-500">Topics covered (Comma split)</label>
                        <input 
                          type="text" required
                          placeholder="Topic A, Topic B, Topic C"
                          value={newModuleTopics}
                          onChange={(e) => setNewModuleTopics(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white"
                        />
                      </div>
                      <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 rounded-xl">
                        Add Module Segment
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

        {/* =====================================
            3. COUNSELING LEADS (ENQUIRIES) TAB
            ===================================== */}
        {activeTab === "enquiries" && (
          <div className="space-y-8 animate-fade-in" id="adm_enquiries_tab">
            <div className="flex justify-between items-center flex-wrap gap-4">
              <div>
                <h1 className="text-xl font-black text-white">Dynamic Student Leads</h1>
                <p className="text-xs text-slate-500 mt-1">Review active career counseling requests, verify coordinates, and export registers.</p>
              </div>
              <button 
                onClick={handleExportLeads}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <FileDown className="w-4 h-4" /> Export Leads (CSV)
              </button>
            </div>

            <div className="bg-slate-950 rounded-2xl border border-slate-850 overflow-hidden">
              <div className="p-4 border-b border-slate-850 flex items-center bg-slate-950/40">
                <span className="font-bold text-white text-xs">Awaiting Counselling Enquiries ({admissionsList.length})</span>
              </div>

              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-950 text-slate-505 font-bold border-b border-slate-850">
                      <th className="p-4">Lead Name</th>
                      <th className="p-4">Parent Name</th>
                      <th className="p-4 font-mono text-[11px]">Primary Contact</th>
                      <th className="p-4">Email</th>
                      <th className="p-4">Residence Address</th>
                      <th className="p-4">Desired Course</th>
                      <th className="p-4">Joined On</th>
                      <th className="p-4 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {admissionsList.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="p-4 text-center italic text-slate-500">No student enquiries recorded yet inside PostgreSQL.</td>
                      </tr>
                    ) : (
                      admissionsList.map(item => (
                        <tr key={item.id} className="border-b border-slate-900 hover:bg-slate-900/40 transition">
                          <td className="p-4 font-bold text-white">{item.studentName}</td>
                          <td className="p-4 text-slate-350">{item.fatherName || "N/A"}</td>
                          <td className="p-4 font-mono text-emerald-400 font-bold">{item.mobileNumber}</td>
                          <td className="p-4 text-slate-400">{item.email}</td>
                          <td className="p-4 text-slate-400 truncate max-w-[140px]">{item.address || "N/A"}</td>
                          <td className="p-4 text-blue-400 font-bold">{item.selectedCourseName}</td>
                          <td className="p-4 text-slate-505">{new Date(item.createdAt).toLocaleDateString()}</td>
                          <td className="p-4 text-center">
                            <button 
                              onClick={() => handleDeleteEnquiry(item.id)}
                              className="text-rose-500 hover:text-rose-400 p-1.5 inline-block"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =====================================
            4. TESTIMONIALS MANAGER TAB
            ===================================== */}
        {activeTab === "testimonials" && (
          <div className="space-y-8 animate-fade-in" id="adm_testimonials_tab">
            <div className="flex justify-between items-center bg-slate-900">
              <div>
                <h1 className="text-xl font-black text-white">Manage Alumni Reviews</h1>
                <p className="text-xs text-slate-500 mt-1">Configure user review segments shown inside the public testimonial carousel.</p>
              </div>
              <button 
                onClick={() => setEditingTestimonial({ studentName: "", course: "", review: "", photo: "", rating: 5 })}
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add Review
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {testimonialsList.map(t => (
                <div key={t.id} className="bg-slate-950 p-6 rounded-2xl border border-slate-850 flex flex-col justify-between hover:border-slate-800 transition">
                  <div className="space-y-4">
                    <p className="text-xs text-slate-300 italic leading-relaxed">"{t.review}"</p>
                    <div className="flex gap-3 items-center pt-3 border-t border-slate-900">
                      <img src={t.photo || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&q=80"} alt="" className="w-10 h-10 rounded-full object-cover" />
                      <div>
                        <span className="font-extrabold text-white text-xs block leading-none">{t.studentName}</span>
                        <span className="text-[10px] text-slate-500 block mt-1">{t.course}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 justify-end pt-4 mt-4 border-t border-slate-900 text-xs">
                    <button onClick={() => setEditingTestimonial(t)} className="text-blue-400 hover:text-blue-300 px-3 py-1 bg-slate-900 rounded-lg">Edit</button>
                    <button onClick={() => handleDeleteTestimonial(t.id)} className="text-rose-500 hover:text-rose-400 px-3 py-1 bg-slate-900 rounded-lg">Delete</button>
                  </div>
                </div>
              ))}
            </div>

            {/* Editing Review Dialog */}
            {editingTestimonial && (
              <div className="fixed inset-0 bg-slate-950/80 z-50 flex items-center justify-center p-4">
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 w-full max-w-md space-y-4">
                  <h2 className="text-md font-bold text-white">{editingTestimonial.id ? "Edit Testimonial Profile" : "Register Student Review"}</h2>
                  
                  <form onSubmit={handleSaveTestimonial} className="space-y-4 text-xs font-semibold">
                    <div className="space-y-1">
                      <label className="text-[9px] text-slate-450 uppercase">Student Full Name</label>
                      <input 
                        type="text" required
                        value={editingTestimonial.studentName}
                        onChange={(e) => setEditingTestimonial({ ...editingTestimonial, studentName: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] text-slate-450 uppercase">Completed Course / specialization</label>
                      <input 
                        type="text" required
                        value={editingTestimonial.course}
                        placeholder="e.g., TallyPrime Graduate"
                        onChange={(e) => setEditingTestimonial({ ...editingTestimonial, course: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] text-slate-450 uppercase">Student Photo url</label>
                      <input 
                        type="text"
                        value={editingTestimonial.photo}
                        placeholder="https://images.unsplash.com/..."
                        onChange={(e) => setEditingTestimonial({ ...editingTestimonial, photo: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] text-slate-450 uppercase">Review text</label>
                      <textarea 
                        required
                        value={editingTestimonial.review}
                        onChange={(e) => setEditingTestimonial({ ...editingTestimonial, review: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 h-24 text-white"
                      />
                    </div>

                    <div className="flex justify-end gap-2.5 pt-4">
                      <button type="button" onClick={() => setEditingTestimonial(null)} className="text-slate-400 bg-slate-950 px-4 py-2 rounded-xl border border-slate-800">Cancel</button>
                      <button type="submit" className="bg-blue-600 text-white px-5 py-2 rounded-xl">Save</button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* =====================================
            REGISTERED STUDENTS ADMINISTRATIVE MANAGEMENT 
            ===================================== */}
        {activeTab === "students" && (
          <div className="space-y-8 animate-fade-in" id="adm_students_tab">
            <div>
              <h1 className="text-xl font-black text-white">Registered Academic Students</h1>
              <p className="text-xs text-slate-500 mt-1 font-semibold">View credentials, inspect enrolled course metrics, toggle block/ban safety access states, or reset credentials instantly.</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl" id="adm_students_table_container">
              <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950/40">
                <span className="font-extrabold text-white text-xs">PostgreSQL Registry: {registeredStudents.length} Active Accounts</span>
                <button 
                  onClick={fetchRegisteredStudents} 
                  className="bg-slate-900 text-slate-300 hover:text-white px-3 py-1.5 rounded-xl text-xs border border-slate-800 font-bold transition flex items-center gap-1 cursor-pointer"
                >
                  Sync Registry data
                </button>
              </div>

              {loadingRegisteredStudents ? (
                <div className="p-12 text-center text-slate-455 font-bold">Synchronizing active student portfolios...</div>
              ) : registeredStudents.length === 0 ? (
                <div className="p-12 text-center text-slate-455 font-semibold">No students have signed up yet. New students can register on the frontend registration tab!</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-semibold text-slate-400">
                    <thead className="bg-[#0b0e14] text-slate-500 uppercase tracking-wider text-[9px] border-b border-slate-800">
                      <tr>
                        <th className="p-4">Student Details</th>
                        <th className="p-4">Contact Details</th>
                        <th className="p-4">Completed Modules Progress</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-850">
                      {registeredStudents.map((st) => (
                        <tr key={st.id} className="hover:bg-slate-950/30 transition">
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              {st.photoUrl ? (
                                <img src={st.photoUrl} alt="" className="w-9 h-9 rounded-full object-cover border border-slate-750 shadow-sm" />
                              ) : (
                                <div className="w-9 h-9 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center font-extrabold border border-slate-755 shadow-sm">
                                  {st.name[0].toUpperCase()}
                                </div>
                              )}
                              <div>
                                <span className="text-white font-extrabold block">{st.name}</span>
                                <span className="text-[10px] text-slate-500 block font-mono">Reg ID #{st.id}</span>
                              </div>
                            </div>
                          </td>
                          <td className="p-4 text-left">
                            <span className="block text-slate-300 font-semibold">{st.email}</span>
                            <span className="text-[10px] text-slate-500 block">{st.mobile}</span>
                          </td>
                          <td className="p-4 text-left">
                            <span className="text-slate-205 text-xs font-mono">{st.courseNames || "No Course Linked"}</span>
                          </td>
                          <td className="p-4">
                            {st.isBlocked ? (
                              <span className="bg-red-500/10 text-red-500 px-2 py-0.5 rounded text-[10px] font-bold border border-red-500/20 uppercase tracking-wider">Blocked / Banned</span>
                            ) : (
                              <span className="bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded text-[10px] font-bold border border-emerald-500/20 uppercase tracking-wider">Active Studying</span>
                            )}
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex justify-end gap-2 text-xs">
                              <button 
                                onClick={() => { setResettingStudentPasswordId(st.id); setTempStudentNewPassword("") }}
                                className="bg-slate-900 border border-slate-800 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg font-bold"
                              >
                                Password Reset
                              </button>
                              <button 
                                onClick={() => handleBlockStudent(st.id)}
                                className={`px-3 py-1.5 rounded-lg font-bold ${st.isBlocked ? "bg-emerald-600/20 text-emerald-400 border border-emerald-500/25 hover:bg-emerald-600 hover:text-white" : "bg-red-600/20 text-red-400 border border-red-500/25 hover:bg-red-600 hover:text-white"}`}
                              >
                                {st.isBlocked ? "Reinstate Access" : "Block account"}
                              </button>
                              <button 
                                onClick={() => handleDeleteStudent(st.id)}
                                className="bg-rose-600/20 text-rose-450 hover:bg-rose-600 hover:text-white border border-rose-500/25 px-3 py-1.5 rounded-lg font-bold"
                              >
                                Purge
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Reset Password Modal */}
            {resettingStudentPasswordId && (
              <div className="fixed inset-0 z-50 bg-[#070b13]/80 backdrop-blur-sm flex items-center justify-center p-4 text-xs font-semibold">
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 w-full max-w-sm space-y-4 shadow-2xl relative">
                  <h2 className="text-md font-bold text-white flex items-center gap-1.5"><KeyRound className="w-5 h-5 text-yellow-500" /> Reset Student Password</h2>
                  <form onSubmit={handleResetStudentPassword} className="space-y-4 text-xs font-semibold text-slate-400">
                    <div className="space-y-1">
                      <label>Enter New Security Password (min 5 chars)</label>
                      <input 
                        type="text" required
                        placeholder="Epic@Kumar"
                        value={tempStudentNewPassword}
                        onChange={(e) => setTempStudentNewPassword(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white font-mono"
                      />
                    </div>
                    <div className="flex justify-end gap-2.5 pt-2">
                      <button 
                        type="button" 
                        onClick={() => setResettingStudentPasswordId(null)}
                        className="text-slate-400 bg-slate-950 px-4 py-2 rounded-xl border border-slate-800"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit"
                        className="bg-[#2563eb] text-white px-5 py-2 rounded-xl text-xs font-bold shadow hover:bg-blue-500"
                      >
                        Commit Password Change
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* =====================================
            ACADEMIC ANNOUNCEMENTS / NOTICES Tab
            ===================================== */}
        {activeTab === "notices" && (
          <div className="space-y-8 animate-fade-in" id="adm_notices_tab">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h1 className="text-xl font-black text-white">Academic Announcement Bulletins</h1>
                <p className="text-xs text-slate-500 mt-1 font-semibold">Publish, modify, or retire official alerts that stream live to studying cabinets.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-xs font-semibold text-slate-500">
              
              {/* Form panel: publish notices (5-columns) */}
              <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-5 shadow-xl h-max">
                <h3 className="font-extrabold text-white text-md border-b border-slate-800 pb-3">{activeEditingNoticeId ? "✎ Update Announcement" : "✦ Publish Academic Notice"}</h3>
                <form onSubmit={handleSaveNotice} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[9px] text-slate-450 uppercase">Notice Title</label>
                    <input 
                      type="text" required
                      placeholder="e.g., Special Morning Classes Batch Shift"
                      value={newNoticeTitle}
                      onChange={(e) => setNewNoticeTitle(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-white focus:outline-blue-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] text-slate-450 uppercase">Notice Content / Body</label>
                    <textarea 
                      required
                      placeholder="Specify important studying logs, timetable edits, or ISO template guidelines cleanly..."
                      value={newNoticeContent}
                      onChange={(e) => setNewNoticeContent(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl p-4 h-32 text-white focus:outline-blue-500"
                    />
                  </div>
                  <div className="flex justify-end gap-2.5">
                    {activeEditingNoticeId && (
                      <button 
                        type="button" 
                        onClick={() => { setActiveEditingNoticeId(null); setNewNoticeTitle(""); setNewNoticeContent(""); }}
                        className="text-slate-400 bg-slate-950 px-4 py-2.5 rounded-xl border border-slate-800 font-bold"
                      >
                        Cancel
                      </button>
                    )}
                    <button 
                      type="submit"
                      className="bg-[#2563eb] text-white px-5 py-2.5 rounded-xl font-bold cursor-pointer"
                    >
                      {activeEditingNoticeId ? "Save Announcement" : "Publish Announcement"}
                    </button>
                  </div>
                </form>
              </div>

              {/* Notice stream list panel (7-columns) */}
              <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-4 shadow-xl">
                <h3 className="font-extrabold text-white text-md border-b border-slate-800 pb-3">Active streamed notice board</h3>
                {loadingNotices ? (
                  <div className="p-8 text-center text-slate-400">Loading published announcements...</div>
                ) : adminNoticesList.length === 0 ? (
                  <div className="p-8 text-center text-slate-400">Zero active notice bulletins stream.</div>
                ) : (
                  <div className="flex flex-col gap-3 max-h-[500px] overflow-y-auto pr-2">
                    {adminNoticesList.map((nt) => (
                      <div key={nt.id} className="p-5 bg-slate-950/40 rounded-2xl border border-slate-850 text-left space-y-2">
                        <div className="flex justify-between items-start gap-3">
                          <h4 className="text-white font-extrabold text-xs block leading-tight">{nt.title}</h4>
                          <span className="text-[9px] text-slate-500 font-mono italic shrink-0">{new Date(nt.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="text-[11px] text-slate-450 leading-relaxed font-semibold">{nt.content}</p>
                        <div className="flex justify-end gap-2 pt-2 border-t border-slate-850/60 mt-2 text-[11px]">
                          <button 
                            onClick={() => { setActiveEditingNoticeId(nt.id); setNewNoticeTitle(nt.title); setNewNoticeContent(nt.content); }}
                            className="text-blue-400 hover:text-blue-300 px-3 py-1 bg-[#0f172a] rounded-lg"
                          >
                            Edit
                          </button>
                          <button 
                            onClick={() => handleDeleteNotice(nt.id)}
                            className="text-rose-500 hover:text-rose-400 px-3 py-1 bg-[#0f172a] rounded-lg"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          </div>
        )}
          {/* =====================================
            5. WEBSITE SETTINGS (Dynamic Homepage Control)
            ===================================== */}
        {activeTab === "settings" && settings && (
          <div className="space-y-8 animate-fade-in" id="adm_settings_tab">
            <div>
              <h1 className="text-xl font-black text-white">Dynamic Website Branding & Information Panel</h1>
              <p className="text-xs text-slate-500 mt-1 font-semibold">Configure dynamic logos, favicon tags, tagline subtitles, support lines, coordinates and footer scripts instantly.</p>
            </div>

            {/* Dynamic Settings Tabs Navigation */}
            <div className="flex border-b border-slate-800 gap-6 flex-wrap" id="settings_tab_selector">
              <button
                type="button"
                onClick={() => setSettingsSubTab("branding")}
                className={`pb-3 text-xs font-black uppercase tracking-wider cursor-pointer transition ${settingsSubTab === "branding" ? "text-blue-500 border-b-2 border-blue-500" : "text-slate-500 hover:text-slate-300"}`}
              >
                🎨 Settings → Branding
              </button>
              <button
                type="button"
                onClick={() => setSettingsSubTab("homepage")}
                className={`pb-3 text-xs font-black uppercase tracking-wider cursor-pointer transition ${settingsSubTab === "homepage" ? "text-blue-500 border-b-2 border-blue-500" : "text-slate-500 hover:text-slate-300"}`}
              >
                🏠 Homepage Editor
              </button>
              <button
                type="button"
                onClick={() => setSettingsSubTab("contact")}
                className={`pb-3 text-xs font-black uppercase tracking-wider cursor-pointer transition ${settingsSubTab === "contact" ? "text-blue-500 border-b-2 border-blue-500" : "text-slate-500 hover:text-slate-300"}`}
              >
                📞 Support & Coordinates
              </button>
              <button
                type="button"
                onClick={() => setSettingsSubTab("security")}
                className={`pb-3 text-xs font-black uppercase tracking-wider cursor-pointer transition ${settingsSubTab === "security" ? "text-blue-500 border-b-2 border-blue-500" : "text-slate-500 hover:text-slate-300"}`}
              >
                🔒 Security & Staff
              </button>
            </div>

            <form onSubmit={(e) => handleSaveSettings(e, settings)} className="space-y-8">
              
              {/* BRANDING TAB */}
              {settingsSubTab === "branding" && (
                <div className="space-y-6 animate-fade-in">
                  <div className="bg-slate-950 p-6 rounded-3xl border border-slate-850 space-y-6">
                    <span className="font-extrabold text-white text-xs block border-b border-slate-900 pb-2 flex items-center gap-2 text-blue-400">
                      <Building2 className="w-4 h-4" /> Institute Branding & Assets
                    </span>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 uppercase">Institute Name</label>
                        <input 
                          type="text" required
                          value={settings.instituteName}
                          onChange={(e) => setSettings({ ...settings, instituteName: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-white text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 uppercase">Institute Tagline</label>
                        <input 
                          type="text" required
                          value={settings.tagline || ""}
                          onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-white text-xs"
                        />
                      </div>
                    </div>

                    {/* Logo Management Section */}
                    <div className="space-y-2">
                      <label className="text-[10px] text-slate-500 uppercase font-bold block">Institute Logo Upload</label>
                      <div className="flex flex-col md:flex-row items-start md:items-center gap-4 bg-slate-950 p-4 rounded-2xl border border-slate-850">
                        <div className="space-y-2 w-full md:w-auto">
                          <input 
                            type="file" 
                            accept="image/png, image/jpeg, image/jpg, image/svg+xml, image/webp"
                            onChange={(e) => handleFileChange(e, "logo")}
                            className="hidden" 
                            id="logo-upload-input"
                          />
                          <div className="flex gap-2">
                            <label 
                              htmlFor="logo-upload-input"
                              className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition shadow-sm inline-block"
                            >
                              Choose Logo File
                            </label>
                            {settings.logo && (
                              <button 
                                type="button"
                                onClick={() => handleClearImage("logo")}
                                className="bg-red-700 hover:bg-red-650 text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition"
                              >
                                Delete Logo
                              </button>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-500 leading-normal">
                            Supported formats: PNG, JPG, JPEG, SVG, WEBP.
                          </p>
                        </div>

                        {/* Preview Section */}
                        <div className="border border-slate-800 bg-slate-900/60 p-3 rounded-xl min-w-[140px] h-20 flex items-center justify-center">
                          {settings.logo ? (
                            <div className="text-center space-y-1">
                              <img src={settings.logo} alt="Logo" className="h-8 max-h-10 w-auto object-contain mx-auto rounded-lg" />
                              <span className="text-[8px] text-emerald-400 font-bold block">Preview Active</span>
                            </div>
                          ) : (
                            <span className="text-[9px] text-slate-600 italic font-medium">Text Only (No Logo)</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Favicon Management Section */}
                    <div className="space-y-2">
                      <label className="text-[10px] text-slate-500 uppercase font-bold block">Favicon Upload</label>
                      <div className="flex flex-col md:flex-row items-start md:items-center gap-4 bg-slate-950 p-4 rounded-2xl border border-slate-850">
                        <div className="space-y-2 w-full md:w-auto">
                          <input 
                            type="file" 
                            accept="image/png, image/jpeg, image/jpg, image/svg+xml, image/webp"
                            onChange={(e) => handleFileChange(e, "favicon")}
                            className="hidden" 
                            id="favicon-upload-input"
                          />
                          <div className="flex gap-2">
                            <label 
                              htmlFor="favicon-upload-input"
                              className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition shadow-sm inline-block"
                            >
                              Choose Favicon File
                            </label>
                            {settings.favicon && (
                              <button 
                                type="button"
                                onClick={() => handleClearImage("favicon")}
                                className="bg-red-700 hover:bg-red-650 text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition"
                              >
                                Delete Favicon
                              </button>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-500 leading-normal">
                            Supported formats: PNG, JPG, JPEG, SVG, WEBP.
                          </p>
                        </div>

                        {/* Preview Section */}
                        <div className="border border-slate-800 bg-slate-900/60 p-3 rounded-xl min-w-[140px] h-20 flex items-center justify-center">
                          {settings.favicon ? (
                            <div className="text-center space-y-1">
                              <img src={settings.favicon} alt="Favicon" className="w-6 h-6 object-contain mx-auto" />
                              <span className="text-[8px] text-emerald-400 font-bold block">Preview Active</span>
                            </div>
                          ) : (
                            <span className="text-[9px] text-slate-600 italic font-medium">Default Tab Icon</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* HOMEPAGE TAB */}
              {settingsSubTab === "homepage" && (
                <div className="space-y-6 animate-fade-in">
                  {/* Box 2: Homepage Hero Section Parameters */}
                  <div className="bg-slate-950 p-6 rounded-3xl border border-slate-855 space-y-4">
                    <span className="font-extrabold text-white text-xs block border-b border-slate-900 pb-2 flex items-center gap-2 text-blue-400">
                      <Layout className="w-4 h-4" /> Homepage Hero Section
                    </span>

                    <div className="space-y-4 text-xs font-semibold">
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 uppercase">Hero Main Heading Title</label>
                        <input 
                          type="text" required
                          value={settings.heroTitle || ""}
                          onChange={(e) => setSettings({ ...settings, heroTitle: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-white"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 uppercase">Hero Subtitle Text Description</label>
                        <textarea 
                          required
                          value={settings.heroSubtitle || ""}
                          onChange={(e) => setSettings({ ...settings, heroSubtitle: e.target.value })}
                          className="w-full bg-slate-955 border border-slate-850 rounded-xl p-3 h-20 text-white focus:outline-blue-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 uppercase">Hero Background Canvas Image URL</label>
                        <input 
                          type="text" required
                          value={settings.heroImageUrl || ""}
                          onChange={(e) => setSettings({ ...settings, heroImageUrl: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Box 3: Homepage About Introduction parameters */}
                  <div className="bg-slate-950 p-6 rounded-3xl border border-slate-855 space-y-4">
                    <span className="font-extrabold text-white text-xs block border-b border-slate-900 pb-2 flex items-center gap-2 text-blue-400">
                      <Building2 className="w-4 h-4" /> Homepage About Section
                    </span>

                    <div className="space-y-4 text-xs font-semibold">
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 uppercase">About Block Title</label>
                        <input 
                          type="text" required
                          value={settings.aboutTitle || ""}
                          onChange={(e) => setSettings({ ...settings, aboutTitle: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-white"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 uppercase">About block description details</label>
                        <textarea 
                          required
                          value={settings.aboutDescription || ""}
                          onChange={(e) => setSettings({ ...settings, aboutDescription: e.target.value })}
                          className="w-full bg-slate-955 border border-slate-850 rounded-xl p-3 h-28 text-white focus:outline-blue-500"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-500 uppercase">About Section side image URL</label>
                          <input 
                            type="text" required
                            value={settings.aboutImageUrl || ""}
                            onChange={(e) => setSettings({ ...settings, aboutImageUrl: e.target.value })}
                            className="w-full bg-slate-955 border border-slate-850 rounded-xl px-3.5 py-2.5 text-white"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-450 uppercase">Bullet Points highlights (Comma split)</label>
                          <textarea 
                            required
                            value={settings.aboutPoints?.join(", ")}
                            onChange={(e) => setSettings({ ...settings, aboutPoints: e.target.value.split(",").map(p => p.trim()).filter(Boolean) })}
                            className="w-full bg-slate-950 border border-slate-855 rounded-xl p-2.5 h-16 text-white"
                            placeholder="Point 1, Point 2"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* CONTACT TAB */}
              {settingsSubTab === "contact" && (
                <div className="space-y-6 animate-fade-in text-xs font-semibold">
                  
                  {/* Address & Footer Settings */}
                  <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-4 text-left">
                    <span className="font-extrabold text-white text-xs block border-b border-slate-805 pb-2 flex items-center gap-2 text-blue-400">
                      <MapPin className="w-4 h-4" /> Campus Location & Footer Configuration
                    </span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 uppercase">Physical Campus Address</label>
                        <input 
                          type="text" required
                          value={settings.address}
                          onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 uppercase">Global Footer Description</label>
                        <input 
                          type="text" required
                          value={settings.footerContent || ""}
                          onChange={(e) => setSettings({ ...settings, footerContent: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* MULTIPLE PHONES SECTION */}
                  <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-4 text-left">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                      <span className="font-extrabold text-white text-xs flex items-center gap-2 text-blue-400">
                        <Phone className="w-4 h-4" /> Manage Multiple Telephone Lines
                      </span>
                      {editingPhoneId && (
                        <button 
                          type="button" 
                          onClick={() => {
                            setEditingPhoneId(null);
                            setPhoneInputNumber("");
                            setPhoneInputLabel("");
                            setPhoneInputIsPrimary(false);
                          }}
                          className="text-[10px] text-amber-500 hover:underline"
                        >
                          Cancel Editing
                        </button>
                      )}
                    </div>

                    <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850/50 space-y-3">
                      <span className="text-[10px] uppercase text-slate-400 block font-bold">
                        {editingPhoneId ? "✎ Edit Registered Phone Number" : "✦ Register New Phone Number"}
                      </span>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                        <div className="space-y-1">
                          <label className="text-[9px] text-slate-500 uppercase">Phone Number</label>
                          <input 
                            type="text" 
                            placeholder="e.g. +91 91234 56789"
                            value={phoneInputNumber}
                            onChange={(e) => setPhoneInputNumber(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] text-slate-500 uppercase">Label Description</label>
                          <input 
                            type="text"
                            placeholder="e.g. Admissions Desk"
                            value={phoneInputLabel}
                            onChange={(e) => setPhoneInputLabel(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white"
                          />
                        </div>
                        <div className="flex gap-2 items-center justify-between h-10">
                          <label className="flex items-center gap-2 text-slate-400 font-medium cursor-pointer">
                            <input 
                              type="checkbox"
                              checked={phoneInputIsPrimary}
                              onChange={(e) => setPhoneInputIsPrimary(e.target.checked)}
                              className="accent-blue-500 rounded"
                            />
                            Set as Primary
                          </label>
                          <button 
                            type="button"
                            onClick={handleAddPhone}
                            className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-4 py-2 rounded-lg transition uppercase tracking-wider"
                          >
                            {editingPhoneId ? "Update" : "Add Phone"}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Active list */}
                    <div className="space-y-2">
                      <span className="text-[10px] uppercase text-slate-500 block">Registered Phone Lines ({settings.phonesList?.length || 0})</span>
                      {(!settings.phonesList || settings.phonesList.length === 0) ? (
                        <p className="text-slate-500 text-[10px] italic">No custom phone numbers setup yet. Utilizing default fallback.</p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {settings.phonesList.map((p) => (
                            <div key={p.id} className="bg-slate-950 p-4.5 rounded-2xl border border-slate-850 flex flex-col justify-between gap-3">
                              <div>
                                <div className="flex items-center justify-between">
                                  <span className="px-2 py-0.5 rounded bg-slate-900 text-blue-400 font-mono text-[9px] font-extrabold uppercase truncate max-w-[150px]">
                                    {p.label || "Phone"}
                                  </span>
                                  {p.isPrimary ? (
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-900 text-[8px] font-extrabold uppercase">
                                      Primary
                                    </span>
                                  ) : null}
                                </div>
                                <p className="text-white text-xs font-mono font-bold mt-2.5">{p.number}</p>
                              </div>

                              <div className="flex justify-between items-center border-t border-slate-900 pt-2.5 mt-1.5 text-[10px]">
                                {!p.isPrimary ? (
                                  <button 
                                    type="button"
                                    onClick={() => handleSetPrimaryPhone(p.id)}
                                    className="text-emerald-400 hover:underline font-bold"
                                  >
                                    Set Primary
                                  </button>
                                ) : (
                                  <span className="text-slate-600 italic font-bold">Primary</span>
                                )}
                                <div className="flex gap-2">
                                  <button 
                                    type="button" 
                                    onClick={() => handleEditPhone(p)}
                                    className="text-blue-400 hover:underline font-bold"
                                  >
                                    Edit
                                  </button>
                                  <button 
                                    type="button" 
                                    onClick={() => handleDeletePhone(p.id)}
                                    className="text-red-400 hover:underline font-bold"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* MULTIPLE WHATSAPP SECTION */}
                  <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-4 text-left">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                      <span className="font-extrabold text-white text-xs flex items-center gap-2 text-blue-400">
                        <MessageSquare className="w-4 h-4 text-emerald-400" /> Manage WhatsApp Numbers
                      </span>
                      {editingWhatsappId && (
                        <button 
                          type="button" 
                          onClick={() => {
                            setEditingWhatsappId(null);
                            setWhatsappInputNumber("");
                            setWhatsappInputLabel("");
                            setWhatsappInputIsPrimary(false);
                          }}
                          className="text-[10px] text-amber-500 hover:underline"
                        >
                          Cancel Editing
                        </button>
                      )}
                    </div>

                    <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850/50 space-y-3">
                      <span className="text-[10px] uppercase text-slate-400 block font-bold">
                        {editingWhatsappId ? "✎ Edit Registered WhatsApp Link" : "✦ Register New WhatsApp Link"}
                      </span>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                        <div className="space-y-1">
                          <label className="text-[9px] text-slate-500 uppercase">WhatsApp Number</label>
                          <input 
                            type="text" 
                            placeholder="e.g. +91 91234 56789"
                            value={whatsappInputNumber}
                            onChange={(e) => setWhatsappInputNumber(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] text-slate-500 uppercase">Label / Department</label>
                          <input 
                            type="text"
                            placeholder="e.g. Counselor Desk"
                            value={whatsappInputLabel}
                            onChange={(e) => setWhatsappInputLabel(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white"
                          />
                        </div>
                        <div className="flex gap-2 items-center justify-between h-10">
                          <label className="flex items-center gap-2 text-slate-400 font-medium cursor-pointer">
                            <input 
                              type="checkbox"
                              checked={whatsappInputIsPrimary}
                              onChange={(e) => setWhatsappInputIsPrimary(e.target.checked)}
                              className="accent-blue-500 rounded"
                            />
                            Set as Primary
                          </label>
                          <button 
                            type="button"
                            onClick={handleAddWhatsapp}
                            className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-4 py-2 rounded-lg transition uppercase tracking-wider"
                          >
                            {editingWhatsappId ? "Update" : "Add WhatsApp"}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Active list */}
                    <div className="space-y-2">
                      <span className="text-[10px] uppercase text-slate-500 block">Active WhatsApp lines ({settings.whatsappsList?.length || 0})</span>
                      {(!settings.whatsappsList || settings.whatsappsList.length === 0) ? (
                        <p className="text-slate-500 text-[10px] italic">No WhatsApp entries configured.</p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {settings.whatsappsList.map((w) => (
                            <div key={w.id} className="bg-slate-950 p-4.5 rounded-2xl border border-slate-850 flex flex-col justify-between gap-3">
                              <div>
                                <div className="flex items-center justify-between">
                                  <span className="px-2 py-0.5 rounded bg-slate-900 text-emerald-400 font-mono text-[9px] font-extrabold uppercase truncate max-w-[150px]">
                                    {w.label || "WhatsApp"}
                                  </span>
                                  {w.isPrimary ? (
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-900 text-[8px] font-extrabold uppercase">
                                      Primary
                                    </span>
                                  ) : null}
                                </div>
                                <p className="text-white text-xs font-mono font-bold mt-2.5">{w.number}</p>
                              </div>

                              <div className="flex justify-between items-center border-t border-slate-900 pt-2.5 mt-1.5 text-[10px]">
                                {!w.isPrimary ? (
                                  <button 
                                    type="button"
                                    onClick={() => handleSetPrimaryWhatsapp(w.id)}
                                    className="text-emerald-400 hover:underline font-bold"
                                  >
                                    Set Primary
                                  </button>
                                ) : (
                                  <span className="text-slate-600 italic font-bold">Primary</span>
                                )}
                                <div className="flex gap-2">
                                  <button 
                                    type="button" 
                                    onClick={() => handleEditWhatsapp(w)}
                                    className="text-blue-400 hover:underline font-bold"
                                  >
                                    Edit
                                  </button>
                                  <button 
                                    type="button" 
                                    onClick={() => handleDeleteWhatsapp(w.id)}
                                    className="text-red-400 hover:underline font-bold"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* MULTIPLE EMAILS SECTION */}
                  <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-4 text-left">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                      <span className="font-extrabold text-white text-xs flex items-center gap-2 text-blue-400">
                        <Mail className="w-4 h-4 text-blue-400" /> Manage Institutional Email Addresses
                      </span>
                      {editingEmailId && (
                        <button 
                          type="button" 
                          onClick={() => {
                            setEditingEmailId(null);
                            setEmailInputAddress("");
                            setEmailInputLabel("");
                            setEmailInputIsPrimary(false);
                          }}
                          className="text-[10px] text-amber-500 hover:underline"
                        >
                          Cancel Editing
                        </button>
                      )}
                    </div>

                    <div className="bg-slate-955 p-4 rounded-2xl border border-slate-850/50 space-y-3">
                      <span className="text-[10px] uppercase text-slate-400 block font-bold">
                        {editingEmailId ? "✎ Edit Registered Institutional Email" : "✦ Register New Institutional Email"}
                      </span>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                        <div className="space-y-1">
                          <label className="text-[9px] text-slate-500 uppercase">Email Address</label>
                          <input 
                            type="email" 
                            placeholder="e.g. contact@epicinstitute.com"
                            value={emailInputAddress}
                            onChange={(e) => setEmailInputAddress(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] text-slate-500 uppercase">Label / Description</label>
                          <input 
                            type="text"
                            placeholder="e.g. Official Inquiries"
                            value={emailInputLabel}
                            onChange={(e) => setEmailInputLabel(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white"
                          />
                        </div>
                        <div className="flex gap-2 items-center justify-between h-10">
                          <label className="flex items-center gap-2 text-slate-400 font-medium cursor-pointer">
                            <input 
                              type="checkbox"
                              checked={emailInputIsPrimary}
                              onChange={(e) => setEmailInputIsPrimary(e.target.checked)}
                              className="accent-blue-500 rounded"
                            />
                            Set as Primary
                          </label>
                          <button 
                            type="button"
                            onClick={handleAddEmail}
                            className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-4 py-2 rounded-lg transition uppercase tracking-wider"
                          >
                            {editingEmailId ? "Update" : "Add Email"}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Active list */}
                    <div className="space-y-2">
                      <span className="text-[10px] uppercase text-slate-500 block">Registered Email Addresses ({settings.emailsList?.length || 0})</span>
                      {(!settings.emailsList || settings.emailsList.length === 0) ? (
                        <p className="text-slate-500 text-[10px] italic">No institutional emails configured.</p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {settings.emailsList.map((em) => (
                            <div key={em.id} className="bg-slate-950 p-4.5 rounded-2xl border border-slate-850 flex flex-col justify-between gap-3">
                              <div>
                                <div className="flex items-center justify-between">
                                  <span className="px-2 py-0.5 rounded bg-slate-900 text-blue-400 font-mono text-[9px] font-extrabold uppercase truncate max-w-[150px]">
                                    {em.label || "Email"}
                                  </span>
                                  {em.isPrimary ? (
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-900 text-[8px] font-extrabold uppercase">
                                      Primary
                                    </span>
                                  ) : null}
                                </div>
                                <p className="text-white text-xs font-mono font-bold mt-2.5 break-all">{em.email}</p>
                              </div>

                              <div className="flex justify-between items-center border-t border-slate-900 pt-2.5 mt-1.5 text-[10px]">
                                {!em.isPrimary ? (
                                  <button 
                                    type="button"
                                    onClick={() => handleSetPrimaryEmail(em.id)}
                                    className="text-emerald-400 hover:underline font-bold"
                                  >
                                    Set Primary
                                  </button>
                                ) : (
                                  <span className="text-slate-600 italic font-bold">Primary</span>
                                )}
                                <div className="flex gap-2">
                                  <button 
                                    type="button" 
                                    onClick={() => handleEditEmail(em)}
                                    className="text-blue-400 hover:underline font-bold"
                                  >
                                    Edit
                                  </button>
                                  <button 
                                    type="button" 
                                    onClick={() => handleDeleteEmail(em.id)}
                                    className="text-red-400 hover:underline font-bold"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                </div>
              )}

              {/* SECURITY & STAFF TAB */}
              {settingsSubTab === "security" && (
                <div className="space-y-6 animate-fade-in text-xs" id="adm_security_tab">
                  {/* Password Rotation Form */}
                  <div className="bg-slate-950 p-6 rounded-3xl border border-slate-850 space-y-4 text-left">
                    <span className="font-extrabold text-white text-xs block border-b border-slate-900 pb-2 flex items-center gap-2 text-blue-400">
                      <Lock className="w-4 h-4" /> Change Administrative Password
                    </span>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-semibold">
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 uppercase">Current Admin Password</label>
                        <input 
                          type="password"
                          value={selfOldPassword}
                          onChange={(e) => setSelfOldPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-455 uppercase">New Password (Min 6 Characters)</label>
                        <input 
                          type="password"
                          value={selfNewPassword}
                          onChange={(e) => setSelfNewPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-555 uppercase">Confirm New Password</label>
                        <input 
                          type="password"
                          value={selfConfirmPassword}
                          onChange={(e) => setSelfConfirmPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-white"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end pt-2">
                      <button
                        type="button"
                        onClick={handleSelfPasswordChange}
                        disabled={submittingSelfPassword}
                        className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-[10px] px-6 py-2.5 rounded-xl uppercase tracking-wider cursor-pointer"
                      >
                        {submittingSelfPassword ? "Updating..." : "Update Password"}
                      </button>
                    </div>
                  </div>

                  {user?.role === "super_admin" && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
                      
                      {/* Left: Accounts Registry Form */}
                      <div className="lg:col-span-1 bg-slate-950 p-6 rounded-3xl border border-slate-850 space-y-4">
                        <span className="font-extrabold text-white text-xs block border-b border-slate-900 pb-2 flex items-center gap-2 text-emerald-400">
                          <PlusCircle className="w-4 h-4" /> Register New Account
                        </span>
                        
                        <div className="space-y-3 font-semibold">
                          <div className="space-y-1">
                            <label className="text-[10px] text-slate-550 uppercase font-bold">Account Registry Type</label>
                            <select 
                              value={newAccType}
                              onChange={(e) => setNewAccType(e.target.value as "admin" | "staff")}
                              className="w-full bg-slate-955 border border-slate-850 rounded-xl px-3 py-2 text-white text-xs"
                            >
                              <option value="admin">Super Admin (local login)</option>
                              <option value="staff">Staff/Faculty mapping</option>
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] text-slate-500 uppercase">Email Address</label>
                            <input 
                              type="email"
                              value={newAccEmail}
                              onChange={(e) => setNewAccEmail(e.target.value)}
                              placeholder="e.g. staff@epicinstitute.com"
                              className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-white"
                            />
                          </div>

                          {newAccType === "admin" ? (
                            <div className="space-y-1">
                              <label className="text-[10px] text-slate-500 uppercase">Initial Login Password</label>
                              <input 
                                type="password"
                                value={newAccPassword}
                                onChange={(e) => setNewAccPassword(e.target.value)}
                                placeholder="Min 6 characters"
                                className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-white"
                              />
                            </div>
                          ) : (
                            <>
                              <div className="space-y-1">
                                <label className="text-[10px] text-slate-500 uppercase">Staff Full Name</label>
                                <input 
                                  type="text"
                                  value={newAccName}
                                  onChange={(e) => setNewAccName(e.target.value)}
                                  placeholder="e.g. Shikhar Singh"
                                  className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-white"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[10px] text-slate-500 uppercase">Role Access Permission</label>
                                <select 
                                  value={newAccRole}
                                  onChange={(e) => setNewAccRole(e.target.value)}
                                  className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-white text-xs font-bold"
                                >
                                  <option value="staff">Staff User (Leads access)</option>
                                  <option value="faculty">Faculty User</option>
                                  <option value="super_admin">Associate Super Admin</option>
                                </select>
                              </div>

                              <div className="space-y-1">
                                <label className="text-[10px] text-slate-500 uppercase">Firebase UID (Unique User ID)</label>
                                <input 
                                  type="text"
                                  value={newAccUid}
                                  onChange={(e) => setNewAccUid(e.target.value)}
                                  placeholder="Get from Firebase authentication"
                                  className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-white font-mono text-[10px]"
                                />
                              </div>
                            </>
                          )}

                          <button
                            type="button"
                            onClick={handleCreateAccount}
                            disabled={creatingAccount}
                            className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-extrabold text-[10px] py-2.5 rounded-xl uppercase tracking-wider transition mt-4 cursor-pointer"
                          >
                            {creatingAccount ? "Registering..." : "Submit & Sync Account"}
                          </button>
                        </div>
                      </div>

                      {/* Right: Active Credentials Lists */}
                      <div className="lg:col-span-2 space-y-6">
                        {/* Admin Accounts List */}
                        <div className="bg-slate-950 p-6 rounded-3xl border border-slate-850 space-y-4">
                          <span className="font-extrabold text-white text-xs block border-b border-slate-900 pb-2 flex items-center gap-2 text-purple-400">
                            🔒 Connected Local Administrators
                          </span>
                          
                          {loadingAccounts ? (
                            <div className="text-slate-500 text-xs italic py-4">Loading active registrations ...</div>
                          ) : accountsList.admins?.length === 0 ? (
                            <div className="text-slate-600 text-xs italic py-4">No secondary administrative log ins found.</div>
                          ) : (
                            <div className="overflow-x-auto">
                              <table className="w-full text-left border-collapse text-slate-300">
                                <thead>
                                  <tr className="border-b border-slate-900 text-[10px] uppercase text-slate-500 tracking-wider">
                                    <th className="py-2.5 font-bold">Admin Email</th>
                                    <th className="py-2.5 font-bold">Status</th>
                                    <th className="py-2.5 font-bold text-right">Revoke Access</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-900">
                                  {accountsList.admins?.map((admin) => (
                                    <tr key={admin.id} className="hover:bg-slate-900/30">
                                      <td className="py-3 font-mono font-bold text-white">{admin.email}</td>
                                      <td className="py-3">
                                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold ${admin.isPasswordChanged ? "bg-emerald-950 text-emerald-400 border border-emerald-900" : "bg-yellow-950 text-yellow-400 border border-yellow-950"}`}>
                                          {admin.isPasswordChanged ? "Active (Password Changed)" : "First-time pending"}
                                        </span>
                                      </td>
                                      <td className="py-3 text-right">
                                        <button
                                          type="button"
                                          disabled={admin.email === user?.email}
                                          onClick={() => handleDeleteAccount("admin", admin.id)}
                                          className="text-red-500 hover:text-white hover:bg-red-950 p-1.5 rounded-lg transition disabled:opacity-30 cursor-pointer"
                                          title={admin.email === user?.email ? "You cannot self-terminate" : "Revoke Account"}
                                        >
                                          <Trash2 className="w-3.5 h-3.5 inline-block" />
                                        </button>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>

                        {/* Staff Mappings List */}
                        <div className="bg-slate-950 p-6 rounded-3xl border border-slate-850 space-y-4">
                          <span className="font-extrabold text-white text-xs block border-b border-slate-900 pb-2 flex items-center gap-2 text-cyan-400">
                            👥 Synchronized Firebase Staff/Faculty Mappings
                          </span>

                          {loadingAccounts ? (
                            <div className="text-slate-500 text-xs italic py-4 font-normal">Loading staff mappings ...</div>
                          ) : accountsList.staffs?.length === 0 ? (
                            <div className="text-slate-600 text-xs italic py-4 font-normal">No custom role mappings or synchronized staff profiles found.</div>
                          ) : (
                            <div className="overflow-x-auto">
                              <table className="w-full text-left border-collapse text-slate-300">
                                <thead>
                                  <tr className="border-b border-slate-900 text-[10px] uppercase text-slate-500 tracking-wider">
                                    <th className="py-2.5 font-bold">Staff / Name</th>
                                    <th className="py-2.5 font-bold">Role mapping</th>
                                    <th className="py-2.5 font-bold text-right">Revoke Role Access</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-900">
                                  {accountsList.staffs?.map((staff) => (
                                    <tr key={staff.id} className="hover:bg-slate-900/30">
                                      <td className="py-3">
                                        <div className="font-bold text-white">{staff.name || "Unknown"}</div>
                                        <div className="text-[10px] text-slate-500 font-mono italic">{staff.email}</div>
                                      </td>
                                      <td className="py-3">
                                        <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-cyan-950 text-cyan-400 border border-cyan-900">
                                          {staff.role}
                                        </span>
                                      </td>
                                      <td className="py-3 text-right">
                                        <button
                                          type="button"
                                          onClick={() => handleDeleteAccount("staff", staff.id)}
                                          className="text-red-500 hover:text-white hover:bg-red-950 p-1.5 rounded-lg transition cursor-pointer"
                                          title="Revoke Mapping"
                                        >
                                          <Trash2 className="w-3.5 h-3.5 inline-block" />
                                        </button>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {settingsSubTab !== "security" && (
                <div className="flex justify-end pt-4" id="save_settings_trigger_div">
                  <button 
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs px-8 py-3.5 rounded-xl transition shadow-md cursor-pointer uppercase tracking-wider"
                  >
                    Save Settings & Update Website
                  </button>
                </div>
              )}

            </form>
          </div>
        )}

      </main>
    </div>
  );
}
