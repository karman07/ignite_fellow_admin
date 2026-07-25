"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  GraduationCap,
  ClipboardCheck,
  CalendarCheck,
  Wallet,
  ArrowRight,
  Hourglass,
} from "lucide-react";
import DashboardHeader from "../components/DashboardHeader";
import MetricCard from "../components/ui/MetricCard";
import { useAuth } from "../context/AuthContext";
import * as api from "../lib/api";

const quickLinks = [
  {
    title: "Manage Courses",
    description: "Create courses and curate their resources & assignments.",
    href: "/courses",
    icon: GraduationCap,
  },
  {
    title: "Grade Submissions",
    description: "Review and grade assignment submissions.",
    href: "/submissions",
    icon: ClipboardCheck,
  },
  {
    title: "Review Workshops",
    description: "Sign off on institution-confirmed workshops.",
    href: "/workshops",
    icon: CalendarCheck,
  },
  {
    title: "Payouts & Reimbursements",
    description: "Keep an eye on the money moving through Ignite.",
    href: "/payouts",
    icon: Wallet,
  },
];

type Course = { id: string };
type Workshop = { id: string; status: string };

export default function AdminOverview() {
  const { currentUser } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const idToken = await currentUser!.getIdToken();
      const [coursesData, workshopsData] = await Promise.all([
        api.fetchCourses(idToken),
        api.fetchAllWorkshops(idToken),
      ]);
      if (!cancelled) {
        setCourses(coursesData);
        setWorkshops(workshopsData);
        setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [currentUser]);

  const needsReview = workshops.filter((w) => w.status === "institution_confirmed").length;
  const active = workshops.filter((w) => ["approved", "evidence_submitted"].includes(w.status)).length;

  return (
    <DashboardHeader
      eyebrow="Admin Dashboard"
      title="Platform Overview"
      description="Manage course content, grade submissions, and review the workshop pipeline."
    >
      <div className="space-y-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <MetricCard
            icon={GraduationCap}
            value={loading ? "…" : courses.length}
            label="Courses"
            color="text-blue-600 bg-blue-50"
          />
          <MetricCard
            icon={CalendarCheck}
            value={loading ? "…" : workshops.length}
            label="Total Workshops"
            color="text-brand-primary bg-slate-100"
          />
          <MetricCard
            icon={Hourglass}
            value={loading ? "…" : active}
            label="In Progress"
            color="text-brand-orange bg-brand-accent-soft"
          />
          <MetricCard
            icon={ClipboardCheck}
            value={loading ? "…" : needsReview}
            label="Awaiting Your Review"
            color="text-emerald-600 bg-emerald-50"
          />
        </div>

        <div className="space-y-4">
          <h2 className="text-xs font-black uppercase tracking-wider text-brand-primary border-b border-slate-200 pb-3">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {quickLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-center gap-4 bg-white border border-slate-200 hover:border-brand-orange rounded-2xl p-5 shadow-sm hover:shadow-md transition-all"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-accent-soft text-brand-orange group-hover:scale-105 transition-transform">
                  <item.icon size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-black text-brand-primary">{item.title}</p>
                  <p className="text-xs font-semibold text-[#55708F]">{item.description}</p>
                </div>
                <ArrowRight
                  size={16}
                  className="text-slate-300 group-hover:text-brand-orange group-hover:translate-x-0.5 transition-all shrink-0"
                />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </DashboardHeader>
  );
}
