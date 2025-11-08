import React, { useState } from "react";
import YouTubePlayer from "./components/YouTubePlayer";
import NotesEditor from "./components/NotesEditor";

const App: React.FC = () => {
  const [videoId, setVideoId] = useState("");
  const [embedUrl, setEmbedUrl] = useState("");
  const [notes, setNotes] = useState("");

  return (
    <div className="relative flex flex-col md:flex-row min-h-screen bg-gray-100">

      <a
        href="https://github.com/Tharun26-G/ytnote"
        target="_blank"
        rel="noopener noreferrer"
        className="absolute top-4 right-4 bg-black text-white px-4 py-2 rounded-full shadow-lg hover:bg-gray-800 transition-all text-sm md:text-base"
      >
        ⭐ Star on GitHub
      </a>

      <YouTubePlayer
        videoId={videoId}
        setVideoId={setVideoId}
        embedUrl={embedUrl}
        setEmbedUrl={setEmbedUrl}
      />

      <NotesEditor notes={notes} setNotes={setNotes} />

    </div>
  );
};

export default App;
