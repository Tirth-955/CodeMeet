import { formatDistanceToNow } from "date-fns";

function RecentSessions({ sessions, isLoading }) {
  return (
    <div className="bg-base-200 p-6 rounded-lg border border-base-content/10 mt-6">
      <h2 className="text-xl font-bold border-b border-base-content/10 pb-3 mb-4">
        Your Past Sessions
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {isLoading ? (
          <p className="text-sm text-base-content/50">Loading sessions...</p>
        ) : sessions.length > 0 ? (
          sessions.map((session) => (
            <div
              key={session._id}
              className="p-4 bg-base-100 rounded border border-base-content/5 space-y-2"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold truncate">{session.problem}</h3>
                <span className="text-xs uppercase px-1.5 py-0.5 rounded bg-base-200">
                  {session.difficulty}
                </span>
              </div>

              <div className="text-xs text-base-content/70 space-y-1">
                <p>
                  Created:{" "}
                  {formatDistanceToNow(new Date(session.createdAt), {
                    addSuffix: true,
                  })}
                </p>
                <p>Participants: {session.participant ? "2" : "1"}</p>
                <p>
                  Status:{" "}
                  <span className="font-semibold">{session.status}</span>
                </p>
              </div>

              <div className="pt-2 border-t border-base-content/5 text-[10px] text-base-content/50 flex justify-between">
                <span>Last updated</span>
                <span>{new Date(session.updatedAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-base-content/50">No past sessions yet.</p>
        )}
      </div>
    </div>
  );
}

export default RecentSessions;
