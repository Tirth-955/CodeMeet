import { useUser } from "@clerk/clerk-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  useEndSession,
  useJoinSession,
  useSessionById,
} from "../hooks/useSessions";
import { PROBLEMS } from "../data/problems";
import { executeCode } from "../lib/judge0";
import Navbar from "../components/Navbar";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import CodeEditorPanel from "../components/CodeEditorPanel";
import OutputPanel from "../components/OutputPanel";

import useStreamClient from "../hooks/useStreamClient";
import { StreamCall, StreamVideo } from "@stream-io/video-react-sdk";
import VideoCallUI from "../components/VideoCallUI";

function SessionPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useUser();
  const [output, setOutput] = useState(null);
  const [isRunning, setIsRunning] = useState(false);

  const {
    data: sessionData,
    isLoading: loadingSession,
    refetch,
  } = useSessionById(id);

  const joinSessionMutation = useJoinSession();
  const endSessionMutation = useEndSession();

  const session = sessionData?.session;
  const isHost = session?.host?.clerkId === user?.id;
  const isParticipant = session?.participant?.clerkId === user?.id;

  const { call, channel, chatClient, isInitializingCall, streamClient } =
    useStreamClient(session, loadingSession, isHost, isParticipant);

  // find the problem data based on session problem title
  const problemData = session?.problem
    ? Object.values(PROBLEMS).find((p) => p.title === session.problem)
    : null;

  const [selectedLanguage, setSelectedLanguage] = useState("javascript");
  const [code, setCode] = useState(
    problemData?.starterCode?.[selectedLanguage] || "",
  );

  // auto-join session if user is not already a participant and not the host
  useEffect(() => {
    if (!session || !user || loadingSession) return;
    if (isHost || isParticipant) return;

    joinSessionMutation.mutate(id, { onSuccess: refetch });

    // remove the joinSessionMutation, refetch from dependencies to avoid infinite loop
  }, [session, user, loadingSession, isHost, isParticipant, id]);

  // redirect the "participant" when session ends
  useEffect(() => {
    if (!session || loadingSession) return;

    if (session.status === "completed") navigate("/dashboard");
  }, [session, loadingSession, navigate]);

  // update code when problem loads or changes
  useEffect(() => {
    if (problemData?.starterCode?.[selectedLanguage]) {
      setCode(problemData.starterCode[selectedLanguage]);
    }
  }, [problemData, selectedLanguage]);

  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    setSelectedLanguage(newLang);
    // use problem-specific starter code
    const starterCode = problemData?.starterCode?.[newLang] || "";
    setCode(starterCode);
    setOutput(null);
  };

  const handleRunCode = async () => {
    setIsRunning(true);
    setOutput(null);

    const result = await executeCode(selectedLanguage, code);
    setOutput(result);
    setIsRunning(false);
  };

  const handleEndSession = () => {
    if (
      confirm(
        "Are you sure you want to end this session? All participants will be notified.",
      )
    ) {
      // this will navigate the HOST to dashboard
      endSessionMutation.mutate(id, {
        onSuccess: () => navigate("/dashboard"),
      });
    }
  };

  if (loadingSession) {
    return (
      <div className="h-screen flex items-center justify-center font-sans bg-base-300">
        <p className="text-lg">Loading session...</p>
      </div>
    );
  }

  // 2nd person: show a joining screen while auto-join is in progress
  if (joinSessionMutation.isPending) {
    return (
      <div className="h-screen flex flex-col items-center justify-center font-sans bg-base-300 gap-4">
        <p className="text-xl font-bold">Joining session...</p>
        <p className="text-sm text-base-content/60">
          Please wait while you are being added to the session.
        </p>
      </div>
    );
  }

  // 2nd person: if join failed, show error
  if (joinSessionMutation.isError) {
    return (
      <div className="h-screen flex flex-col items-center justify-center font-sans bg-base-300 gap-4">
        <p className="text-xl font-bold text-error">Failed to join session</p>
        <p className="text-sm text-base-content/60">
          {joinSessionMutation.error?.response?.data?.message || "Something went wrong."}
        </p>
        <button className="btn btn-sm btn-outline" onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="h-screen bg-base-300 flex flex-col font-sans">
      <Navbar />

      <div className="flex-1">
        <PanelGroup direction="horizontal">
          {/* LEFT PANEL - CODE EDITOR & PROBLEM DETAILS */}
          <Panel defaultSize={50} minSize={30}>
            <PanelGroup direction="vertical">
              {/* PROBLEM DSC PANEL */}
              <Panel defaultSize={50} minSize={20}>
                <div className="h-full overflow-y-auto bg-base-200 p-6 space-y-4">
                  {/* HEADER SECTION */}
                  <div className="border-b border-base-content/10 pb-4 mb-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h1 className="text-2xl font-bold">
                          {session?.problem || "Problem"}
                        </h1>
                        <p className="text-xs text-base-content/60 mt-1">
                          Host: {session?.host?.name} •{" "}
                          {session?.participant ? 2 : 1}/2 participants
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold opacity-70">
                          ({session?.difficulty})
                        </span>
                        {isHost && session?.status === "active" && (
                          <button
                            onClick={handleEndSession}
                            disabled={endSessionMutation.isPending}
                            className="btn btn-error btn-xs"
                          >
                            {endSessionMutation.isPending
                              ? "Ending..."
                              : "End Session"}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* problem desc */}
                  {problemData?.description && (
                    <div className="space-y-2">
                      <h2 className="text-lg font-bold">Description</h2>
                      <div className="text-sm space-y-2 text-base-content/90">
                        <p>{problemData.description.text}</p>
                        {problemData.description.notes?.map((note, idx) => (
                          <p key={idx} className="italic text-base-content/70">
                            Note: {note}
                          </p>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* examples section */}
                  {problemData?.examples && problemData.examples.length > 0 && (
                    <div className="space-y-3 pt-4 border-t border-base-content/10">
                      <h2 className="text-lg font-bold">Examples</h2>
                      <div className="space-y-4">
                        {problemData.examples.map((example, idx) => (
                          <div
                            key={idx}
                            className="border border-base-content/10 p-4 rounded bg-base-100 space-y-2"
                          >
                            <p className="text-xs font-bold uppercase tracking-wider text-base-content/50">
                              Example {idx + 1}
                            </p>
                            <div className="font-mono text-xs space-y-1">
                              <p>
                                <span className="font-bold">Input:</span>{" "}
                                {example.input}
                              </p>
                              <p>
                                <span className="font-bold">Output:</span>{" "}
                                {example.output}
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
                  )}

                  {/* Constraints */}
                  {problemData?.constraints &&
                    problemData.constraints.length > 0 && (
                      <div className="space-y-2 pt-4 border-t border-base-content/10">
                        <h2 className="text-lg font-bold">Constraints</h2>
                        <ul className="list-disc list-inside text-sm text-base-content/80 space-y-1">
                          {problemData.constraints.map((constraint, idx) => (
                            <li key={idx}>
                              <code className="bg-base-300 px-1 rounded">
                                {constraint}
                              </code>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                </div>
              </Panel>

              <PanelResizeHandle className="h-1 bg-base-300 cursor-row-resize" />

              <Panel defaultSize={50} minSize={20}>
                <PanelGroup direction="vertical">
                  <Panel defaultSize={70} minSize={30}>
                    <CodeEditorPanel
                      selectedLanguage={selectedLanguage}
                      code={code}
                      isRunning={isRunning}
                      onLanguageChange={handleLanguageChange}
                      onCodeChange={(value) => setCode(value)}
                      onRunCode={handleRunCode}
                    />
                  </Panel>

                  <PanelResizeHandle className="h-1 bg-base-300 cursor-row-resize" />

                  <Panel defaultSize={30} minSize={15}>
                    <OutputPanel output={output} />
                  </Panel>
                </PanelGroup>
              </Panel>
            </PanelGroup>
          </Panel>

          <PanelResizeHandle className="w-1 bg-base-300 cursor-col-resize" />

          {/* RIGHT PANEL - VIDEO CALLS & CHAT */}
          <Panel defaultSize={50} minSize={30}>
            <div className="h-full bg-base-200 p-4 overflow-auto">
              {isInitializingCall ? (
                <div className="h-full flex items-center justify-center">
                  <p className="text-lg">Connecting to video call...</p>
                </div>
              ) : !streamClient || !call ? (
                <div className="h-full flex items-center justify-center">
                  <div className="border border-base-content/10 p-6 rounded bg-base-100 text-center max-w-sm">
                    <h2 className="text-xl font-bold text-error mb-2">
                      Connection Failed
                    </h2>
                    <p className="text-sm text-base-content/70">
                      Unable to connect to the video call.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="h-full">
                  <StreamVideo client={streamClient}>
                    <StreamCall call={call}>
                      <VideoCallUI chatClient={chatClient} channel={channel} />
                    </StreamCall>
                  </StreamVideo>
                </div>
              )}
            </div>
          </Panel>
        </PanelGroup>
      </div>
    </div>
  );
}

export default SessionPage;
