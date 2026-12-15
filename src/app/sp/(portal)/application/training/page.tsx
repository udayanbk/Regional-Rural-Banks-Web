"use client";
import { formatIndianDateTime } from "@/lib/helpers";
import {
  CalendarDays,
  Clock3,
  GraduationCap,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  FileCheck,
  BookOpen,
  CalendarCheck,
  Clock,
} from "lucide-react";
import { useEffect, useState } from "react";

interface TrainingDetails {
  trainingStartDate: string | null;
  trainingEndDate: string | null;
  trainingHrsSelected: number | null;
  trainingHrsCompleted: number | null;
  trainingComplete: boolean | null;
  trainingPayment: boolean | null;
  trainingStatus: string | null;
  tccGeneratedDate: string | null;
  paymentDate: string | null;
  trainingCompletedDate: string | null;
}

export default function SPTrainingPage() {
  const [training, setTraining] = useState<TrainingDetails | null>(null);

  const progress = Math.min(
    100,
    Math.round(
      ((training?.trainingHrsSelected ?? 0) /
        (training?.trainingHrsCompleted ?? 0)) *
        100,
    ),
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

  useEffect(() => {
    const fetchTrainingDetails = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/sp-applications/sp/training`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          },
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Unable to fetch training details.",
          );
        }

        setTraining(result.data.training);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchTrainingDetails();
  }, []);

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Training</h1>
        <p className="mt-1 text-sm text-muted">
          View your training schedule, progress and related information.
        </p>
      </div>

      {/* Training Status Banner */}
      <div className="overflow-hidden rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50 via-white to-indigo-50">
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-blue-100 p-3">
              <GraduationCap className="h-7 w-7 text-blue-700" />
            </div>

            <div>
              <p className="text-sm font-medium text-slate-500">
                Training Overview
              </p>

              <h2 className="mt-1 text-lg font-bold text-blue-900">
                {training?.trainingStatus === "COMPLETED"
                  ? "Training Successfully Completed"
                  : training?.trainingStatus === "IN_PROGRESS"
                    ? "Training In Progress"
                    : "Training Not Started"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {training?.trainingStatus === "COMPLETED"
                  ? "You have completed your required training."
                  : "Track your training hours and completion progress here."}
              </p>
            </div>
          </div>

          <div className="flex min-w-[210px] items-center gap-3 rounded-xl border border-blue-200 bg-white px-5 py-4 shadow-sm">
            <div className="rounded-lg bg-blue-100 p-2.5">
              <Clock className="h-6 w-6 text-blue-700" />
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Training Progress
              </p>
              <p className="mt-1 text-lg font-bold text-blue-900">
                {progress}% Completed
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted">Selected Training Hours</p>
            <div className="rounded-lg bg-blue-50 p-2">
              <Clock3 className="h-5 w-5 text-blue-600" />
            </div>
          </div>
          <h3 className="mt-3 text-3xl font-bold text-foreground">
            {training?.trainingHrsSelected}
            <span className="ml-2 text-sm font-medium text-muted">Hours</span>
          </h3>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted">Completed Training Hours</p>
            <div className="rounded-lg bg-emerald-50 p-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            </div>
          </div>
          <h3 className="mt-3 text-3xl font-bold text-emerald-700">
            {training?.trainingHrsCompleted}
            <span className="ml-2 text-sm font-medium text-muted">Hours</span>
          </h3>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-sm sm:col-span-2 xl:col-span-1">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted">Remaining Hours</p>
            <div className="rounded-lg bg-amber-50 p-2">
              <BookOpen className="h-5 w-5 text-amber-600" />
            </div>
          </div>
          <h3 className="mt-3 text-3xl font-bold text-amber-600">
            {Math.max(
              0,
              (training?.trainingHrsSelected ?? 0) -
                (training?.trainingHrsCompleted ?? 0),
            )}
            <span className="ml-2 text-sm font-medium text-muted">Hours</span>
          </h3>
        </div>
      </div>

      {/* Training Details */}
      <div className="rounded-xl border border-border bg-card shadow-sm">
        <div className="flex items-center gap-3 border-b border-border px-5 py-4">
          <CalendarCheck className="h-5 w-5 text-blue-600" />
          <h2 className="font-semibold text-foreground">Training Milestones</h2>
        </div>

        <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-5">
          <div>
            <p className="text-sm text-muted">Training Payment Date</p>
            <p className="mt-1 font-semibold text-foreground">
              {formatIndianDateTime(training?.paymentDate)}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted">Training Start Date</p>
            <p className="mt-1 font-semibold text-foreground">
              {formatIndianDateTime(training?.trainingStartDate)}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted">Training End Date</p>
            <p className="mt-1 font-semibold text-foreground">
              {formatIndianDateTime(training?.trainingCompletedDate)}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted">TCC Generated Date</p>
            <div className="mt-1 flex items-center gap-2">
              <FileCheck className="h-4 w-4 text-emerald-600" />
              <p className="font-semibold text-foreground">
                {formatIndianDateTime(training?.tccGeneratedDate)}
              </p>
            </div>
          </div>

          <div>
            <p className="text-sm text-muted">Training Status</p>
            <span className="mt-1 inline-flex rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
              {training?.trainingStatus}
            </span>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="rounded-xl border border-border bg-card shadow-sm">
        <div className="border-b border-border px-5 py-4">
          <h2 className="font-semibold text-foreground">
            Training Quick Links
          </h2>
          <p className="mt-1 text-sm text-muted">
            Access your training-related services.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
          <div className="flex items-center justify-between gap-3 rounded-lg border border-border p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-emerald-50 p-2.5">
                <CreditCard className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Training Payment
                </p>
                <p className="mt-1 text-sm text-muted">Payment portal</p>
              </div>
            </div>

            <a
              href={"training.paymentLink"}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Pay Now
            </a>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-lg border border-border p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-50 p-2.5">
                <ExternalLink className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Training Web Login
                </p>
                <p className="mt-1 text-sm text-muted">Training platform</p>
              </div>
            </div>

            <a
              href={"training.trainingLoginLink"}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Login
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
