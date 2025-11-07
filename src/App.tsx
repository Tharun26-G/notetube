import React, { useState } from "react";
import { jsPDF } from "jspdf";

const App: React.FC = () => {
  const [videoId, setVideoId] = useState("");
  const [embedUrl, setEmbedUrl] = useState("");
  const [notes, setNotes] = useState("");

  // Extracts the ID if the user pastes a full YouTube URL
  const extractId = (input: string) => {
    const match = input.match(
      /(?:v=|youtu\.be\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/
    );
    return match ? match[1] : input.trim();
  };

  const handlePlay = () => {
    const id = extractId(videoId);
    if (!id) return;
    const embed = `https://www.youtube-nocookie.com/embed/${id}?playlist=${id}&autoplay=1&iv_load_policy=3&loop=1`;
    setVideoId(id);
    setEmbedUrl(embed);
  };
  

  // Downloads notes as PDF
  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const lineHeight = 8;
    const margin = 10;
    let y = margin;

    const lines = doc.splitTextToSize(notes, 180);
    lines.forEach((line: string) => {
      if (y > 280) {
        doc.addPage();
        y = margin;
      }
      doc.text(line, margin, y);
      y += lineHeight;
    });

    doc.save("MyNotes.pdf");
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-100">
      {/* Left Half: YouTube Player */}
      <div className="md:w-1/2 flex flex-col items-center justify-center p-6 bg-gray-50 border-r border-gray-200">
        <h1 className="text-3xl font-bold text-red-600 mb-6">
          YouTube No-Cookie Player
        </h1>

        <div className="flex mb-6">
          <input
            type="text"
            placeholder="Paste YouTube link or video ID..."
            onChange={(e) => setVideoId(e.target.value)}
            className="w-72 md:w-96 px-4 py-2 text-lg border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-400"
          />
          <button
            onClick={handlePlay}
            className="ml-3 px-5 py-2 text-lg bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors"
          >
            Play
          </button>
        </div>

        {embedUrl && (
          <div className="w-full max-w-3xl aspect-video rounded-xl overflow-hidden shadow-lg">
            <iframe
              className="w-full h-full"
              src={embedUrl}
              title="YouTube video player"
              frameBorder="0"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>
        )}
      </div>

      {/* Right Half: Notes Section */}
      <div className="md:w-1/2 flex flex-col p-6 bg-white">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">
          Notes Editor
        </h2>

        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Write your notes here like Google Docs..."
          className="flex-1 w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 text-lg resize-none"
        ></textarea>

        <button
          onClick={handleDownloadPDF}
          className="mt-4 px-6 py-2 bg-blue-600 text-white text-lg rounded-xl hover:bg-blue-700 transition-colors self-end"
        >
          Download as PDF
        </button>
      </div>
    </div>
  );
};

export default App;