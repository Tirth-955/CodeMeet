import { useUser } from "@clerk/clerk-react";

function WelcomeSection({ onCreateSession }) {
  const { user } = useUser();

  return (
    <div className="border-b border-base-content/10 pb-4 mb-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            Welcome back, {user?.firstName || "user"}!
          </h1>
          <p className="text-sm text-base-content/60">
            Ready to practice some coding problems today?
          </p>
        </div>
        <button onClick={onCreateSession} className="btn btn-primary">
          Create Session
        </button>
      </div>
    </div>
  );
}

export default WelcomeSection;
