import { Link } from "react-router";
import { SignInButton } from "@clerk/clerk-react";

function HomePage() {
  return (
    <div className="min-h-screen bg-base-300 text-base-content font-sans p-6">
      {/* Navigation */}
      <div className="max-w-4xl mx-auto flex items-center justify-between border-b border-base-content/20 pb-4 mb-8">
        <div>
          <Link to="/" className="text-2xl font-bold">
            CodeMeet
          </Link>
          <p className="text-xs text-base-content/60">
            Code Together, Learn Together
          </p>
        </div>
        <SignInButton mode="modal">
          <button className="btn btn-sm btn-primary">Get Started</button>
        </SignInButton>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Hero Area */}
        <div className="py-8 space-y-4">
          <h1 className="text-4xl font-extrabold">
            Code Together, Learn Together
          </h1>
          <p className="text-lg text-base-content/80 max-w-2xl">
            This is the ultimate website for collaborative coding interviews and
            pair programming. You can connect face-to-face with video chat, edit
            code in real-time, and practice for your technical interviews.
          </p>
          <div className="flex gap-4">
            <SignInButton mode="modal">
              <button className="btn btn-primary">Start Coding Now</button>
            </SignInButton>
          </div>
        </div>

        {/* Stats */}
        <div className="bg-base-200 p-6 rounded-lg border border-base-content/10">
          <h3 className="font-bold mb-2">Our Stats:</h3>
          <ul className="list-disc list-inside space-y-1">
            <li>Active Users: 10K+</li>
            <li>Total Sessions: 50K+</li>
            <li>System Uptime: 99.9%</li>
          </ul>
        </div>

        {/* Features List */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold border-b border-base-content/10 pb-2">
            Features
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="bg-base-200 p-4 rounded-lg border border-base-content/5">
              <h3 className="font-bold text-lg mb-1">Live Video Chat</h3>
              <p className="text-sm text-base-content/70">
                You can talk to the other person with high-quality video and
                audio during the interview.
              </p>
            </div>
            <div className="bg-base-200 p-4 rounded-lg border border-base-content/5">
              <h3 className="font-bold text-lg mb-1">Code Editor</h3>
              <p className="text-sm text-base-content/70">
                A shared workspace so you can write and run code together in
                real-time.
              </p>
            </div>
            <div className="bg-base-200 p-4 rounded-lg border border-base-content/5">
              <h3 className="font-bold text-lg mb-1">Easy Collaboration</h3>
              <p className="text-sm text-base-content/70">
                Share links easily and start pair programming instantly.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
