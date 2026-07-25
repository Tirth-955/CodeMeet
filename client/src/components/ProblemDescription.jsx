function ProblemDescription({
  problem,
  currentProblemId,
  onProblemChange,
  allProblems,
}) {
  return (
    <div className="h-full overflow-y-auto bg-base-200 p-6 space-y-6">
      {/* Header Info */}
      <div className="border-b border-base-content/10 pb-4">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-bold">{problem.title}</h1>
          <span className="text-sm font-semibold opacity-70">
            ({problem.difficulty})
          </span>
        </div>
        <p className="text-xs text-base-content/60 mt-1">{problem.category}</p>

        {/* Problem selector */}
        <div className="mt-4">
          <label className="block text-xs font-semibold mb-1">
            Switch Problem:
          </label>
          <select
            className="select select-bordered select-sm w-full"
            value={currentProblemId}
            onChange={(e) => onProblemChange(e.target.value)}
          >
            {allProblems.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.difficulty})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Description */}
      <div className="space-y-2">
        <h2 className="text-lg font-bold">Description</h2>
        <div className="text-sm space-y-2 text-base-content/90">
          <p>{problem.description.text}</p>
          {problem.description.notes.map((note, idx) => (
            <p key={idx} className="italic text-base-content/70">
              Note: {note}
            </p>
          ))}
        </div>
      </div>

      {/* Examples */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold">Examples</h2>
        <div className="space-y-4">
          {problem.examples.map((example, idx) => (
            <div
              key={idx}
              className="border border-base-content/10 p-4 rounded bg-base-100 space-y-2"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-base-content/50">
                Example {idx + 1}
              </p>
              <div className="font-mono text-xs space-y-1">
                <p>
                  <span className="font-bold">Input:</span> {example.input}
                </p>
                <p>
                  <span className="font-bold">Output:</span> {example.output}
                </p>
                {example.explanation && (
                  <p className="text-base-content/70 italic mt-1 font-sans">
                    Explanation: {example.explanation}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Constraints */}
      <div className="space-y-2">
        <h2 className="text-lg font-bold">Constraints</h2>
        <ul className="list-disc list-inside text-sm text-base-content/80 space-y-1">
          {problem.constraints.map((constraint, idx) => (
            <li key={idx}>
              <code className="bg-base-300 px-1 rounded">{constraint}</code>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default ProblemDescription;
