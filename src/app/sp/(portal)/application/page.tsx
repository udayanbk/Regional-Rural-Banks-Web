
import Link from "next/link";

export default function SPApplicationsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-gray-800">
          SP Applications
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Create and manage your applications.
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-800">
          New Application
        </h3>

        <p className="mt-2 text-sm text-gray-600">
          Complete primary information, detailed information and
          document attachments to submit your application.
        </p>

        <Link
          href="/sp/application/new/primary"
          className="mt-5 inline-flex rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          Start New Application
        </Link>
      </div>
    </div>
  );
}
