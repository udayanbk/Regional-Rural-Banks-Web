export default function SPDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Dashboard</h2>
        <p className="mt-1 text-sm text-muted">
          Welcome to the Regional Rural Banks Employee Portal.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="font-semibold">My Profile</h3>
          <p className="mt-2 text-sm text-muted">
            View and manage your employee profile.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="font-semibold">My Applications</h3>
          <p className="mt-2 text-sm text-muted">
            View your applications and their current status.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="font-semibold">Pending Actions</h3>
          <p className="mt-2 text-sm text-muted">
            Check whether any action is required from your side.
          </p>
        </div>
      </div>
    </div>
  );
}