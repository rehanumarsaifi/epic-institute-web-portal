import React, { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "./components/AuthContext.tsx";
import { ToastProvider, useToast } from "./components/Toast.tsx";
import PublicWebsite from "./components/PublicWebsite.tsx";
import AdminPanel from "./components/AdminPanel.tsx";
import { ChevronRight, ArrowLeft, GraduationCap, ArrowRight, Home } from "lucide-react";

function RootAppContent() {
  const { user, loading, logout } = useAuth();
  const { toast } = useToast();
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener("popstate", handleLocationChange);
    // Sync pathname checks on pushes
    const interval = setInterval(handleLocationChange, 400);
    return () => {
      window.removeEventListener("popstate", handleLocationChange);
      clearInterval(interval);
    };
  }, []);

  const navigateTo = (path: string) => {
    window.history.pushState(null, "", path);
    setCurrentPath(path);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        <p className="text-xs text-slate-400 mt-4 font-mono">Synchronizing Secure Session...</p>
      </div>
    );
  }

  // --- ADMIN PATHS ---
  if (currentPath === "/admin/login") {
    if (user && (user.role === "super_admin" || user.role === "staff")) {
      navigateTo("/admin/dashboard");
      return null;
    }
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col">
        <div className="bg-slate-900 border-b border-slate-800 text-white py-3 px-4 text-xs font-semibold flex justify-between items-center shadow-md">
          <button 
            onClick={() => navigateTo("/")}
            className="flex items-center gap-1.5 text-slate-350 hover:text-white transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Return To Public Campus Home
          </button>
        </div>
        <div className="flex-1">
          <AdminPanel onNavigateToHome={() => navigateTo("/")} />
        </div>
      </div>
    );
  }

  if (currentPath === "/admin/dashboard") {
    if (!user || (user.role !== "super_admin" && user.role !== "staff")) {
      return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 text-center text-white">
          <div className="bg-slate-900 border border-slate-850 p-8 rounded-3xl w-full max-w-sm space-y-4 shadow-2xl">
            <span className="bg-red-500/10 text-red-400 border border-red-500/20 text-[10px] font-mono px-2.5 py-0.5 rounded-full uppercase font-bold inline-block">
              🛡️ Access Denied
            </span>
            <h2 className="text-md font-extrabold text-white">Administrative Portal Blocked</h2>
            <p className="text-xs text-slate-405 leading-relaxed font-semibold">You do not hold active credentials to explore this ledger segment.</p>
            <div className="flex flex-col gap-2 pt-2">
              <button 
                onClick={() => navigateTo("/admin/login")}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-4 rounded-xl text-xs transition cursor-pointer"
              >
                Go to Admin Sign In
              </button>
              <button 
                onClick={() => navigateTo("/")}
                className="w-full bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold py-3 px-4 rounded-xl text-xs transition cursor-pointer"
              >
                Campus Home
              </button>
            </div>
          </div>
        </div>
      );
    }
    return (
      <div className="min-h-screen flex flex-col">
        <div className="bg-slate-900 text-white py-2.5 px-4 text-xs font-semibold flex justify-between items-center shadow-md border-b border-slate-850">
          <button 
            onClick={() => navigateTo("/")}
            className="flex items-center gap-1.5 text-slate-300 hover:text-white transition cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" /> Return To Public Campus Home
          </button>
          <div className="flex items-center gap-2">
            <span className="bg-slate-850 text-slate-400 border border-slate-755 px-2.5 py-0.5 rounded text-[10px] uppercase font-mono tracking-wider font-bold">
              Staff Admin console
            </span>
            <button 
              onClick={async () => {
                await logout();
                navigateTo("/admin/login");
              }}
              className="bg-red-500/15 hover:bg-red-600 text-red-400 hover:text-white px-2.5 py-0.5 rounded text-[10px] font-bold uppercase transition cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
        <div className="flex-1 animate-fade-in">
          <AdminPanel onNavigateToHome={() => navigateTo("/")} />
        </div>
      </div>
    );
  }

  // --- Student Registration ---
  if (currentPath === "/student/register") {
    if (user && user.role === "student") {
      navigateTo("/student/dashboard");
      return null;
    }
    return (
      <PublicWebsite 
        onNavigateToAdmin={() => navigateTo("/admin/dashboard")} 
        initialTab="register"
        onNavigateToPath={(p) => navigateTo(p)}
      />
    );
  }

  // --- Student Login ---
  if (currentPath === "/student/login") {
    if (user && user.role === "student") {
      navigateTo("/student/dashboard");
      return null;
    }
    if (user && (user.role === "super_admin" || user.role === "staff")) {
      navigateTo("/admin/dashboard");
      return null;
    }
    return (
      <PublicWebsite 
        onNavigateToAdmin={() => navigateTo("/admin/dashboard")} 
        initialTab="login"
        onNavigateToPath={(p) => navigateTo(p)}
      />
    );
  }

  // --- Student Dashboard ---
  if (currentPath === "/student/dashboard") {
    if (!user || user.role !== "student") {
      navigateTo("/student/login");
      return null;
    }
    return (
      <PublicWebsite 
        onNavigateToAdmin={() => navigateTo("/admin/dashboard")} 
        initialTab="student-dashboard"
        onNavigateToPath={(p) => navigateTo(p)}
      />
    );
  }

  // --- PUBLIC LANDING PAGES ---
  return (
    <PublicWebsite 
      onNavigateToAdmin={() => navigateTo("/admin/dashboard")} 
      initialTab="home"
      onNavigateToPath={(p) => navigateTo(p)}
    />
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <RootAppContent />
      </AuthProvider>
    </ToastProvider>
  );
}
