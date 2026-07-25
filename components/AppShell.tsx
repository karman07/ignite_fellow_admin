"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  GraduationCap,
  ClipboardCheck,
  CalendarCheck,
  Wallet,
  HandCoins,
  Building,
  Award,
  BookOpen,
  Camera,
  Settings,
  Loader2,
  ShieldAlert,
  Inbox,
} from "lucide-react";
import { AuthProvider, useAuth } from "../context/AuthContext";
import Sidebar, { type NavItem } from "./Sidebar";
import { fetchMyProfile } from "../lib/api";

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard, exact: true },
  { label: "Courses", href: "/courses", icon: GraduationCap },
  { label: "Submissions", href: "/submissions", icon: ClipboardCheck },
  { label: "Workshops", href: "/workshops", icon: CalendarCheck },
  { label: "Payouts", href: "/payouts", icon: Wallet },
  { label: "Sponsorships", href: "/sponsorships", icon: HandCoins },
  { label: "Institutions", href: "/institutions", icon: Building },
  { label: "Fellows", href: "/fellows", icon: Award },
  { label: "Stories", href: "/stories", icon: BookOpen },
  { label: "Media", href: "/media", icon: Camera },
  { label: "Leads", href: "/leads", icon: Inbox },
  { label: "Settings", href: "/settings", icon: Settings },
];

type Profile = {
  name?: string | null;
  email?: string | null;
  isAdmin?: boolean;
};

function CenteredMessage({ children }: { children: ReactNode }) {
  return (
    <div className="bg-cream min-h-screen flex items-center justify-center px-4">
      <div className="max-w-lg w-full text-center bg-white border border-slate-200 rounded-[2.5rem] p-10 shadow-sm">
        {children}
      </div>
    </div>
  );
}

function SignInScreen() {
  const { signInWithGoogle, signInWithEmail } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await signInWithEmail(email, password);
    } catch {
      setError("Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    setError("");
    try {
      await signInWithGoogle();
    } catch {
      setError("Sign-in failed. Please try again.");
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <CenteredMessage>
      <span className="text-brand-orange text-2xl">✦</span>
      <h1 className="mt-3 text-2xl font-black text-[#0B1F4D] tracking-tight">Ignite Admin</h1>
      <p className="mt-3 text-sm text-[#55708F] font-semibold leading-relaxed">
        Sign in with your admin account to manage courses, submissions, workshops, and payouts.
      </p>
      {error && (
        <p className="mt-4 text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
          {error}
        </p>
      )}

      <form onSubmit={handleEmailSignIn} className="mt-6 space-y-3 text-left">
        <div className="space-y-1.5">
          <label className="text-[11px] font-black text-brand-primary uppercase tracking-tight">
            Email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@gmail.com"
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold text-[#0B1F4D] focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-[11px] font-black text-brand-primary uppercase tracking-tight">
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold text-[#0B1F4D] focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 text-xs font-black text-white bg-brand-orange hover:bg-brand-orange-light px-8 py-3.5 rounded-full transition-all shadow-md uppercase tracking-wider disabled:opacity-60"
        >
          {loading && <Loader2 size={14} className="animate-spin" />}
          Sign In
        </button>
      </form>

      <div className="mt-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-200" />
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">or</span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      <button
        onClick={handleGoogleSignIn}
        disabled={googleLoading}
        className="mt-5 w-full inline-flex items-center justify-center gap-2 text-xs font-black text-brand-primary bg-white border border-slate-200 hover:border-brand-orange px-8 py-3.5 rounded-full transition-all uppercase tracking-wider disabled:opacity-60"
      >
        {googleLoading && <Loader2 size={14} className="animate-spin" />}
        Sign in with Google
      </button>
    </CenteredMessage>
  );
}

function AuthedShell({ children }: { children: ReactNode }) {
  const { currentUser, logout } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "forbidden" | "error">("loading");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const idToken = await currentUser!.getIdToken();
        const data = await fetchMyProfile(idToken);
        if (cancelled) return;
        if (!data.isAdmin) {
          setStatus("forbidden");
          return;
        }
        setProfile(data);
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [currentUser]);

  if (status === "loading") {
    return (
      <CenteredMessage>
        <Loader2 size={28} className="animate-spin text-brand-orange mx-auto" />
      </CenteredMessage>
    );
  }

  if (status === "forbidden") {
    return (
      <CenteredMessage>
        <ShieldAlert size={28} className="text-red-500 mx-auto" />
        <h2 className="mt-4 text-2xl font-black text-[#0B1F4D] tracking-tight">Not authorized</h2>
        <p className="mt-3 text-sm text-[#55708F] font-semibold leading-relaxed">
          {currentUser?.email} isn&apos;t on the admin list. Sign in with an admin account, or ask an
          existing admin to add your email.
        </p>
        <button
          onClick={() => logout()}
          className="mt-6 inline-flex items-center gap-2 text-xs font-black text-white bg-brand-primary hover:bg-[#123C7A] px-8 py-3.5 rounded-full transition-all shadow-md uppercase tracking-wider"
        >
          Sign out
        </button>
      </CenteredMessage>
    );
  }

  if (status === "error") {
    return (
      <CenteredMessage>
        <h2 className="text-2xl font-black text-[#0B1F4D] tracking-tight">Something went wrong</h2>
        <p className="mt-3 text-sm text-[#55708F] font-semibold leading-relaxed">
          We couldn&apos;t verify your admin access. Please try refreshing the page.
        </p>
      </CenteredMessage>
    );
  }

  return (
    <div className="flex min-h-screen bg-cream">
      <Sidebar
        navItems={NAV_ITEMS}
        name={profile?.name || "Admin"}
        email={profile?.email || currentUser?.email}
        onLogout={() => logout()}
      />
      <main className="flex-1 min-w-0">{children}</main>
    </div>
  );
}

function Gate({ children }: { children: ReactNode }) {
  const { currentUser, authLoading } = useAuth();

  if (authLoading) {
    return (
      <CenteredMessage>
        <Loader2 size={28} className="animate-spin text-brand-orange mx-auto" />
      </CenteredMessage>
    );
  }

  if (!currentUser) {
    return <SignInScreen />;
  }

  return <AuthedShell>{children}</AuthedShell>;
}

export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <Gate>{children}</Gate>
    </AuthProvider>
  );
}
