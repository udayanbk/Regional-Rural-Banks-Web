
"use client";

import type { ReactNode } from "react";
import ApplicationStepper from "./ApplicationStepper";
import { useApplicationForm } from "./ApplicationFormProvider";

export default function ApplicationFormLayout({
  currentStep,
  title,
  children,
  heading = "New SP Application",
}: {
  currentStep: number;
  title: string;
  children: ReactNode;
  heading?: string;
}) {
  const { completedStep } = useApplicationForm();

  return (
    <div className="mx-auto w-full max-w-7xl px-3 py-4 md:px-3 md:py-5">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          {heading}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Complete all three steps to submit your application.
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm md:p-6">
        <ApplicationStepper
          currentStep={currentStep}
          completedStep={completedStep}
        />

        <div className="mb-6 border-b border-gray-200 pb-4">
          <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
        </div>

        {children}
      </div>
    </div>
  );
}
