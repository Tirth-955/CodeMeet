import {
  CallControls,
  CallingState,
  SpeakerLayout,
  useCallStateHooks,
} from "@stream-io/video-react-sdk";
import { useState } from "react";
import { useNavigate } from "react-router";
import {
  Channel,
  Chat,
  MessageInput,
  MessageList,
  Thread,
  Window,
} from "stream-chat-react";

import "@stream-io/video-react-sdk/dist/css/styles.css";
import "stream-chat-react/dist/css/v2/index.css";

function VideoCallUI({ chatClient, channel }) {
  const navigate = useNavigate();
  const { useCallCallingState, useParticipantCount } = useCallStateHooks();
  const callingState = useCallCallingState();
  const participantCount = useParticipantCount();
  const [isChatOpen, setIsChatOpen] = useState(false);

  if (callingState === CallingState.JOINING) {
    return (
      <div className="h-full flex items-center justify-center font-sans">
        <p className="text-lg">Joining call...</p>
      </div>
    );
  }

  return (
    <div className="h-full flex gap-3 relative str-video font-sans">
      <div className="flex-1 flex flex-col gap-3">
        {/* Participants count and Chat Toggle */}
        <div className="flex items-center justify-between gap-2 bg-base-100 p-3 rounded border border-base-content/10">
          <div>
            <span className="font-semibold text-sm">
              Participants: {participantCount}
            </span>
          </div>
          {chatClient && channel && (
            <button
              onClick={() => setIsChatOpen(!isChatOpen)}
              className="btn btn-xs btn-outline"
            >
              {isChatOpen ? "Hide Chat" : "Show Chat"}
            </button>
          )}
        </div>

        <div className="flex-1 bg-base-300 rounded overflow-hidden relative">
          <SpeakerLayout />
        </div>

        <div className="bg-base-100 p-3 rounded border border-base-content/10 flex justify-center">
          <CallControls onLeave={() => navigate("/dashboard")} />
        </div>
      </div>

      {/* CHAT SECTION */}
      {chatClient && channel && isChatOpen && (
        <div className="flex flex-col rounded border border-base-content/10 overflow-hidden bg-[#272a30] w-80">
          <div className="bg-[#1c1e22] p-3 border-b border-[#3a3d44] flex items-center justify-between">
            <h3 className="font-semibold text-white text-sm">Session Chat</h3>
            <button
              onClick={() => setIsChatOpen(false)}
              className="text-xs text-gray-400 hover:text-white"
            >
              [Close]
            </button>
          </div>
          <div className="flex-1 overflow-hidden stream-chat-dark text-xs">
            <Chat client={chatClient} theme="str-chat__theme-dark">
              <Channel channel={channel}>
                <Window>
                  <MessageList />
                  <MessageInput />
                </Window>
                <Thread />
              </Channel>
            </Chat>
          </div>
        </div>
      )}
    </div>
  );
}

export default VideoCallUI;
