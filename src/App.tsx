import { useEffect, useRef, useState } from "react";

function App() {
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [joined, setJoined] = useState(false);

  const roomRef = useRef();
  const inputRef = useRef();
  const chatEndRef = useRef();

  // Join Room
  function joinRoom() {
    if (!socket) return;

    socket.send(
      JSON.stringify({
        type: "join",
        payload: {
          roomId: roomRef.current.value,
        },
      })
    );

    setJoined(true);
  }

  // Send Chat Message
  function sendMessage() {
    if (!socket || !joined) return;

    const message = inputRef.current.value;
    if (!message.trim()) return;

    socket.send(
      JSON.stringify({
        type: "chat",
        payload: {
          message,
        },
      })
    );

    setMessages((prev) => [
      ...prev,
      { text: message, sender: "me" },
    ]);

    inputRef.current.value = "";
  }

  // WebSocket Setup
  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8080");
    setSocket(ws);

    ws.onmessage = (ev) => {
      setMessages((prev) => [
        ...prev,
        { text: ev.data, sender: "other" },
      ]);
    };

    return () => ws.close();
  }, []);

  // Auto scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="h-screen flex items-center justify-center bg-gray-100">
      <div className="w-full max-w-md bg-white shadow rounded flex flex-col">

        {/* Header */}
        <div className="p-4 border-b font-bold text-center">
          WebSocket Chat
        </div>

        {/* Join Screen */}
        {!joined && (
          <div className="p-4 flex gap-2">
            <input
              ref={roomRef}
              placeholder="Enter Room ID"
              className="border p-2 flex-1 rounded"
            />
            <button
              onClick={joinRoom}
              className="bg-blue-500 text-white px-4 rounded"
            >
              Join
            </button>
          </div>
        )}

        {/* Chat Messages */}
        {joined && (
          <>
            <div className="flex-1 p-4 overflow-y-auto space-y-2">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${
                    msg.sender === "me" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`px-4 py-2 rounded max-w-xs ${
                      msg.sender === "me"
                        ? "bg-green-500 text-white"
                        : "bg-gray-200"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t flex gap-2">
              <input
                ref={inputRef}
                placeholder="Type a message..."
                className="border p-2 flex-1 rounded"
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              />
              <button
                onClick={sendMessage}
                className="bg-green-500 text-white px-4 rounded"
              >
                Send
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default App;
