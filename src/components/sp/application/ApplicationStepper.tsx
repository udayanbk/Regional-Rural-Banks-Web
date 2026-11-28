
"use client";

const steps = [
  { id: 1, title: "Primary Information" },
  { id: 2, title: "Detailed Information" },
  { id: 3, title: "Documents" },
];

export default function ApplicationStepper({
  currentStep,
  completedStep,
}: {
  currentStep: number;
  completedStep: number;
}) {
  return (
    <div className="mb-8">
      <div className="flex items-center">
        {steps.map((step, index) => {
          const completed = completedStep >= step.id;
          const active = currentStep === step.id;

          return (
            <div key={step.id} className="flex flex-1 items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-semibold ${
                    completed
                      ? "border-blue-600 bg-blue-600 text-white"
                      : active
                        ? "border-blue-600 text-blue-600"
                        : "border-gray-300 text-gray-500"
                  }`}
                >
                  {completed ? "✓" : step.id}
                </div>
                <span
                  className={`mt-2 text-center text-xs sm:text-sm ${
                    active || completed
                      ? "font-semibold text-blue-700"
                      : "text-gray-500"
                  }`}
                >
                  {step.title}
                </span>
              </div>

              {index !== steps.length - 1 && (
                <div
                  className={`mx-3 mb-6 h-0.5 flex-1 ${
                    completedStep >= step.id
                      ? "bg-blue-600"
                      : "bg-gray-300"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
