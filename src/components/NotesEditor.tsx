import React from "react";
import { jsPDF } from "jspdf";

interface Props {
  notes: string;
  setNotes: (val: string) => void;
}

const NotesEditor: React.FC<Props> = ({ notes, setNotes }) => {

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
    <div className="md:w-1/2 w-full flex flex-col p-6 bg-white">
      <h2 className="text-xl md:text-2xl font-semibold text-gray-800 mb-4">
        Notes Editor
      </h2>

      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Write your notes here..."
        className="flex-1 w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 text-lg resize-none"
      />

      <button
        onClick={handleDownloadPDF}
        className="mt-4 px-6 py-2 bg-blue-600 text-white text-lg rounded-xl hover:bg-blue-700 transition-colors self-end"
      >
        Download as PDF
      </button>
    </div>
  );
};

export default NotesEditor;
