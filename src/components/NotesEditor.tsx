import React from "react";
import { jsPDF } from "jspdf";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";

interface Props {
  notes: string;
  setNotes: (val: string) => void;
}

const NotesEditor: React.FC<Props> = ({ notes, setNotes }) => {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Image.configure({
        HTMLAttributes: { style: "max-width:100%; height:auto; border-radius:6px;" },
      }),
    ],
    content: notes,
    onUpdate: ({ editor }) => setNotes(editor.getHTML()),
    editorProps: {
      attributes: {
        class:
          "min-h-[300px] w-full p-4 border border-gray-300 rounded-xl focus:outline-none text-lg",
      },
    },
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      editor?.chain().focus().setImage({ src: reader.result as string }).run();
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const text = editor?.getText() || "";
    const lines = doc.splitTextToSize(text, 180);

    let y = 10;
    lines.forEach((line: string) => {
      if (y > 280) {
        doc.addPage();
        y = 10;
      }
      doc.text(line, 10, y);
      y += 8;
    });

    doc.save("MyNotes.pdf");
  };

  return (
    <div className="md:w-1/2 w-full flex flex-col p-6 bg-white">
      <h2 className="text-xl md:text-2xl font-semibold text-gray-800 mb-4">
        Notes Editor
      </h2>

      {/* Toolbar */}
      <div className="flex flex-wrap gap-2 p-2 border rounded-lg mb-3 bg-gray-50 text-sm">

        <button onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}>
          H1
        </button>
        <button onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}>
          H2
        </button>
        <button onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}>
          H3
        </button>

        <button onClick={() => editor?.chain().focus().toggleBold().run()}>
          Bold
        </button>
        <button onClick={() => editor?.chain().focus().toggleItalic().run()}>
          Italic
        </button>
        <button onClick={() => editor?.chain().focus().toggleUnderline().run()}>
          Underline
        </button>

        <button onClick={() => editor?.chain().focus().toggleBulletList().run()}>
          • Bullet
        </button>
        <button onClick={() => editor?.chain().focus().toggleOrderedList().run()}>
          1. Number
        </button>

        <button onClick={() => editor?.chain().focus().setTextAlign("left").run()}>
          Left
        </button>
        <button onClick={() => editor?.chain().focus().setTextAlign("center").run()}>
          Center
        </button>

        <label className="cursor-pointer">
          Image
          <input type="file" accept="image/*" hidden onChange={handleImageUpload} />
        </label>
      </div>

      <EditorContent editor={editor} />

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
