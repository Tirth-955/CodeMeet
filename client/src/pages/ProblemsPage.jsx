import { Link } from "react-router";
import Navbar from "../components/Navbar";
import { PROBLEMS } from "../data/problems";

function ProblemsPage() {
  const problems = Object.values(PROBLEMS);

  const easyProblemsCount = problems.filter(
    (p) => p.difficulty === "Easy",
  ).length;
  const mediumProblemsCount = problems.filter(
    (p) => p.difficulty === "Medium",
  ).length;
  const hardProblemsCount = problems.filter(
    (p) => p.difficulty === "Hard",
  ).length;

  return (
    <div className="min-h-screen bg-base-300 font-sans pb-12">
      <Navbar />

      <div className="max-w-4xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="border-b border-base-content/10 pb-4 mb-4">
          <h1 className="text-3xl font-bold">Practice Problems</h1>
          <p className="text-sm text-base-content/60">
            Sharpen your coding skills with these curated problems.
          </p>
        </div>

        {/* Problems List as a simple table */}
        <div className="bg-base-200 p-6 rounded-lg border border-base-content/10">
          <table className="table w-full text-left">
            <thead>
              <tr className="border-b border-base-content/10">
                <th className="py-2">Title</th>
                <th className="py-2">Difficulty</th>
                <th className="py-2">Category</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {problems.map((problem) => (
                <tr key={problem.id} className="border-b border-base-content/5">
                  <td className="py-3">
                    <Link
                      to={`/problem/${problem.id}`}
                      className="font-bold text-primary hover:underline"
                    >
                      {problem.title}
                    </Link>
                  </td>
                  <td className="py-3 text-sm">{problem.difficulty}</td>
                  <td className="py-3 text-sm text-base-content/70">
                    {problem.category}
                  </td>
                  <td className="py-3">
                    <Link
                      to={`/problem/${problem.id}`}
                      className="btn btn-xs btn-outline"
                    >
                      Solve
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Simple Stats Footer */}
        <div className="bg-base-200 p-4 rounded-lg border border-base-content/10 text-sm text-base-content/70">
          <p className="font-semibold mb-1 text-base-content">
            Problems Statistics:
          </p>
          <p>
            Total: {problems.length} | Easy: {easyProblemsCount} | Medium:{" "}
            {mediumProblemsCount} | Hard: {hardProblemsCount}
          </p>
        </div>
      </div>
    </div>
  );
}

export default ProblemsPage;
