import React from "react";

interface Props {
  videoId: string;
  setVideoId: (val: string) => void;
  embedUrl: string;
  setEmbedUrl: (val: string) => void;
}

const YouTubePlayer: React.FC<Props> = ({ videoId, setVideoId, embedUrl, setEmbedUrl }) => {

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

  return (
    <div className="md:w-1/2 w-full flex flex-col items-center justify-center p-6 bg-gray-50 border-b md:border-b-0 md:border-r border-gray-200">
      <h1 className="text-2xl md:text-3xl font-bold text-red-600 mb-6 text-center">
        YouTube No-Cookie Player
      </h1>

      <div className="flex flex-col sm:flex-row gap-3 mb-6 w-full max-w-xl">
        <input
          type="text"
          placeholder="Paste YouTube link or video ID..."
          onChange={(e) => setVideoId(e.target.value)}
          className="flex-1 px-4 py-2 text-lg border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-400"
        />
        <button
          onClick={handlePlay}
          className="px-5 py-2 text-lg bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors"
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
  );
};

export default YouTubePlayer;
