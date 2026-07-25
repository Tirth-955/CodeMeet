import { Link } from "react-router";

function ActiveSessions({ sessions, isLoading, isUserInSession }) {
  return (
    <div className="bg-base-200 p-6 rounded-lg border border-base-content/10">
      <div className="flex items-center justify-between border-b border-base-content/10 pb-3 mb-4">
        <h2 className="text-xl font-bold">Live Sessions</h2>
        <span className="text-xs font-semibold text-success">
          {sessions.length} active
        </span>
      </div>

      <div className="space-y-2">
        {isLoading ? (
          <p className="text-sm text-base-content/50">Loading sessions...</p>
        ) : sessions.length > 0 ? (
          sessions.map((session) => (
            <div
              key={session._id}
              className="p-4 bg-base-100 rounded border border-base-content/5 flex items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-bold">{session.problem}</h3>
                  <span className="text-xs opacity-60">
                    ({session.difficulty})
                  </span>
                </div>
                <p className="text-xs text-base-content/75">
                  Host: {session.host?.name} • Users:{" "}
                  {session.participant ? "2/2" : "1/2"} •{" "}
                  {session.participant && !isUserInSession(session)
                    ? "Full"
                    : "Open"}
                </p>
              </div>

              {session.participant && !isUserInSession(session) ? (
                <button className="btn btn-xs btn-disabled" disabled>
                  Full
                </button>
              ) : (
                <Link
                  to={`/session/${session._id}`}
                  className="btn btn-xs btn-primary"
                >
                  {isUserInSession(session) ? "Rejoin" : "Join"}
                </Link>
              )}
            </div>
          ))
        ) : (
          <p className="text-sm text-base-content/50">
            No active sessions. Create one above!
          </p>
        )}
      </div>
    </div>
  );
}

export default ActiveSessions;
