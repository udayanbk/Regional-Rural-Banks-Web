import Image from "next/image";
import {
  Award,
  CalendarDays,
  Check,
  CheckCircle2,
  CircleDashed,
  ClipboardCheck,
  Clock3,
  FileCheck2,
  FileText,
  GraduationCap,
  Hash,
  ShieldCheck,
  UserRoundPlus,
  type LucideIcon,
} from "lucide-react";
import { appUrl } from "@/lib/app-url";

type MilestoneStatus =
  | "Completed"
  | "Approved"
  | "In Progress"
  | "Pending"
  | "Not Achieved";

type MilestoneDetail = {
  label: string;
  value: string;
  icon: LucideIcon;
};

type Milestone = {
  number: string;
  title: string;
  status: MilestoneStatus;
  image: string;
  color: {
    accent: string;
    soft: string;
    border: string;
    text: string;
    progress: string;
  };
  details: MilestoneDetail[];
  progress?: number;
};

const milestones: Milestone[] = [
  {
    number: "01",
    title: "Registration",
    status: "Completed",
    image: appUrl("/images/sp-journey/registration.png"),
    color: {
      accent: "#059669",
      soft: "#ecfdf5",
      border: "#a7f3d0",
      text: "#047857",
      progress: "#10b981",
    },
    details: [
      { label: "Registration Date", value: "15 Mar 2026", icon: CalendarDays },
      {
        label: "Registration Approved By",
        value: "Regional Manager",
        icon: CheckCircle2,
      },
    ],
  },
  {
    number: "02",
    title: "SP Application",
    status: "Approved",
    image: appUrl("/images/sp-journey/application.png"),
    color: {
      accent: "#2563eb",
      soft: "#eff6ff",
      border: "#bfdbfe",
      text: "#1d4ed8",
      progress: "#3b82f6",
    },
    details: [
      {
        label: "Application Submitted",
        value: "20 Mar 2026",
        icon: CalendarDays,
      },
      {
        label: "Application Approved",
        value: "27 Mar 2026",
        icon: CheckCircle2,
      },
      { label: "Application No.", value: "APP/2026/004567", icon: FileText },
    ],
  },
  {
    number: "03",
    title: "Training",
    status: "In Progress",
    image: appUrl("/images/sp-journey/trainingg.png"),
    color: {
      accent: "#7c3aed",
      soft: "#f5f3ff",
      border: "#ddd6fe",
      text: "#6d28d9",
      progress: "#8b5cf6",
    },
    details: [
      { label: "URN Number", value: "URN2026-000874", icon: Hash },
      { label: "URN Generated Date", value: "06 Apr 2026", icon: CalendarDays },

      {
        label: "Training Start Date",
        value: "05 Apr 2026",
        icon: CalendarDays,
      },
      {
        label: "Training Complete Date",
        value: "05 Apr 2026",
        icon: CalendarDays,
      },
    ],
    progress: 80,
  },
  {
    number: "04",
    title: "Examination",
    status: "Pending",
    image: appUrl("/images/sp-journey/examination.png"),
    color: {
      accent: "#d97706",
      soft: "#fffbeb",
      border: "#fde68a",
      text: "#b45309",
      progress: "#f59e0b",
    },
    details: [
      {
        label: "Exam Center / Language",
        value: "Mumbai – Andheri | English",
        icon: ClipboardCheck,
      },
      {
        label: "Batch ID",
        value: "BATCH-2026-041",
        icon: Hash,
      },
      {
        label: "Batch ID Generated Date",
        value: "—",
        icon: CalendarDays,
      },
      {
        label: "Exam Date",
        value: "—",
        icon: CalendarDays,
      },
      {
        label: "Exam Result",
        value: "Awaiting",
        icon: ClipboardCheck,
      },
    ],
  },
  {
    number: "05",
    title: "Licensing",
    status: "Not Achieved",
    image: appUrl("/images/sp-journey/licensing.png"),
    color: {
      accent: "#0f766e",
      soft: "#f0fdfa",
      border: "#99f6e4",
      text: "#0f766e",
      progress: "#14b8a6",
    },
    details: [
      { label: "COR Number", value: "COR-2026-00128", icon: ShieldCheck },
      { label: "Party ID", value: "PTY-008765", icon: Hash },
      { label: "Licensing Date", value: "—", icon: CalendarDays },
      { label: "License Valid From", value: "—", icon: CalendarDays },
      { label: "License Valid Till", value: "—", icon: CalendarDays },
      { label: "Live SP Code", value: "PTY-008765", icon: Hash },
    ],
  },
];

const statusStyles: Record<MilestoneStatus, string> = {
  Completed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  "In Progress": "bg-violet-50 text-violet-700 ring-violet-200",
  Pending: "bg-amber-50 text-amber-700 ring-amber-200",
  "Not Achieved": "bg-slate-100 text-slate-600 ring-slate-200",
};

const statusIcon: Record<MilestoneStatus, LucideIcon> = {
  Completed: CheckCircle2,
  Approved: CheckCircle2,
  "In Progress": Clock3,
  Pending: CircleDashed,
  "Not Achieved": CircleDashed,
};

export default function SPDashboardPage() {
  const completedCount = milestones.filter(
    (item) => item.status === "Completed" || item.status === "Approved",
  ).length;
  const currentMilestone = milestones.find(
    (item) => item.status === "In Progress",
  );
  const overallProgress = 60;

  return (
    <main className="relative isolate min-h-full overflow-hidden rounded-2xl bg-gradient-to-br from-slate-50 via-white to-sky-50">
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-28 -left-20 -z-10 h-72 w-72 rounded-full bg-violet-100/60 blur-3xl"
      />
      <header className="relative flex flex-col gap-5 xl:flex-col xl:items-start xl:justify-between">
        <div className="grid grid-cols-2 gap-3 sm:min-w-[390px]">
          <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-950 to-blue-800 p-4 text-white shadow-lg shadow-blue-900/10">
            <p className="text-l font-medium text-blue-100">
              Milestones progress
            </p>
            <div className="mt-1 flex items-end gap-1">
              <span className="text-2xl font-bold">{overallProgress}%</span>
              <span className="pb-1 text-xs text-blue-100">completed</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-emerald-300"
                style={{ width: `${overallProgress}%` }}
              />
            </div>
          </div>
          <div className="rounded-2xl border border-violet-100 bg-white/90 p-3 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Current stage</p>
            <div className="mt-2 flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                <GraduationCap size={22} />
              </div>
              <div>
                <p className="font-semibold text-slate-900">
                  {currentMilestone?.title ?? "—"}
                </p>
                <p className="text-xs text-violet-700">Level 3 of 5</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* <section className="mt-8" aria-labelledby="milestones-heading"> */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-5 xl:items-end xl:gap-3">
        {milestones.map((milestone, index) => {
          const StatusIcon = statusIcon[milestone.status];
          const isCurrent = milestone.status === "In Progress";
          const isComplete =
            milestone.status === "Completed" || milestone.status === "Approved";
          const desktopOffset = [
            "xl:mt-28",
            "xl:mt-20",
            "xl:mt-12",
            "xl:mt-4",
            "xl:mt-0",
          ][index];

          return (
            <article
              key={milestone.number}
              className={`relative m-2 flex min-w-0 flex-col ${desktopOffset} ${
                isComplete
                  ? "rounded-[1.7rem] ring-5"
                  : isCurrent
                    ? "current-step-border"
                    : ""
              }`}
              style={
                {
                  ...(isComplete
                    ? { "--tw-ring-color": milestone.color.accent }
                    : {}),
                  ...(isCurrent
                    ? { "--step-color": milestone.color.accent }
                    : {}),
                } as React.CSSProperties
              }
            >
              <div
                className={`group relative flex h-full flex-col overflow-hidden rounded-[1.6rem] border bg-white shadow-[0_12px_35px_-22px_rgba(15,23,42,0.45)] transition duration-300 hover:-translate-y-1 hover:shadow-xl ${
                  isCurrent
                    ? "border-violet-300 shadow-violet-200/70 ring-2 ring-violet-100"
                    : "border-slate-200"
                }`}
              >
                <div
                  className="relative h-48 overflow-hidden sm:h-52"
                  style={{ background: milestone.color.soft }}
                >
                  <div
                    className="absolute inset-0 opacity-70"
                    style={{
                      background: `linear-gradient(145deg, ${milestone.color.soft}, white)`,
                    }}
                  />
                  <Image
                    src={milestone.image}
                    alt={`${milestone.title} insurance professional`}
                    fill
                    priority={index < 2}
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 20vw"
                    className="relative z-[1] object-contain object-bottom p-1"
                  />
                  <div
                    className="absolute left-3 top-3 z-[2] rounded-full bg-white/90 px-2 py-1 text-[11px] font-bold tracking-wide shadow-sm"
                    style={{ color: milestone.color.text }}
                  >
                    LEVEL {milestone.number}
                  </div>
                  {isComplete && (
                    <div
                      className="absolute right-3 top-3 z-[2] flex h-8 w-8 items-center justify-center rounded-full text-white shadow-md"
                      style={{ backgroundColor: milestone.color.accent }}
                      title="Successfully completed"
                    >
                      <Check size={20} strokeWidth={3} />
                    </div>
                  )}
                </div>

                <div
                  className="relative z-[2] -mt-1 flex items-center gap-2 px-4 py-2 text-white"
                  style={{
                    background: `linear-gradient(110deg, ${milestone.color.accent}, ${milestone.color.progress})`,
                  }}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/20">
                    {index === 0 ? (
                      <UserRoundPlus size={18} />
                    ) : index === 1 ? (
                      <FileCheck2 size={18} />
                    ) : index === 2 ? (
                      <GraduationCap size={19} />
                    ) : index === 3 ? (
                      <ClipboardCheck size={18} />
                    ) : (
                      <Award size={18} />
                    )}
                  </span>
                  <h3 className="text-sm font-bold leading-tight sm:text-base">
                    {milestone.title}
                  </h3>
                </div>

                <div className="flex flex-1 flex-col p-3">
                  <div className="mb-3 flex justify-center">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${statusStyles[milestone.status]}`}
                    >
                      <StatusIcon size={14} />
                      {milestone.status}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {milestone.details.map((detail) => {
                      const DetailIcon = detail.icon;
                      return (
                        <div
                          key={detail.label}
                          className="flex gap-2.5 border-t border-slate-100 pt-2"
                        >
                          <div
                            className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                            style={{
                              background: milestone.color.soft,
                              color: milestone.color.accent,
                            }}
                          >
                            <DetailIcon size={16} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] leading-4 text-slate-500">
                              {detail.label}
                            </p>
                            <p className="break-words text-xs font-semibold leading-5 text-slate-800">
                              {detail.value}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {/* </section> */}
    </main>
  );
}
