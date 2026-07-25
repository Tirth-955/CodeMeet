function StatsCards({ activeSessionsCount, recentSessionsCount }) {
  return (
    <div className="bg-base-200 p-4 rounded-lg border border-base-content/10 flex gap-8">
      <div>
        <span className="text-xs text-base-content/60 block font-semibold uppercase">
          Active Sessions
        </span>
        <span className="text-2xl font-bold">{activeSessionsCount}</span>
      </div>

      <div className="border-l border-base-content/15 pl-8">
        <span className="text-xs text-base-content/60 block font-semibold uppercase">
          Total Sessions
        </span>
        <span className="text-2xl font-bold">{recentSessionsCount}</span>
      </div>
    </div>
  );
}

export default StatsCards;
