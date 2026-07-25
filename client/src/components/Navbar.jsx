import { Link, useLocation } from "react-router";
import { UserButton } from "@clerk/clerk-react";

function Navbar() {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <div className="bg-base-200 border-b border-base-content/20 p-4 sticky top-0 z-50">
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <div>
          <Link to="/" className="text-xl font-bold">
            CodeMeet
          </Link>
          <span className="text-xs text-base-content/60 block -mt-1">
            Code Together
          </span>
        </div>

        {/* Links */}
        <div className="flex items-center gap-4">
          <Link
            to="/problems"
            className={`text-sm ${
              isActive("/problems")
                ? "font-bold text-primary underline"
                : "text-base-content hover:underline"
            }`}
          >
            Problems
          </Link>

          <Link
            to="/dashboard"
            className={`text-sm ${
              isActive("/dashboard")
                ? "font-bold text-primary underline"
                : "text-base-content hover:underline"
            }`}
          >
            Dashboard
          </Link>

          <div className="ml-2">
            <UserButton />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Navbar;
