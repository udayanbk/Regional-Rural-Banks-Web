export default function SSODashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Dashboard</h2>
        <p className="mt-1 text-sm text-muted">
          Welcome to the Regional Rural Banks Administration Portal.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="font-semibold">Registration Approvals</h3>
          <p className="mt-2 text-sm text-muted">
            Manage pending employee registrations.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="font-semibold">Discrepancies</h3>
          <p className="mt-2 text-sm text-muted">
            Review and manage employee discrepancies.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="font-semibold">Examinations</h3>
          <p className="mt-2 text-sm text-muted">
            Manage examination-related activities.
          </p>
        </div>
      </div>
    </div>
  );
}