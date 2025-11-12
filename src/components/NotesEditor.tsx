import React, { useRef, useEffect } from "react";
import { jsPDF } from "jspdf";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";

interface Props {
  notes: string;
  setNotes: (val: string) => void;
}

const NotesEditor: React.FC<Props> = ({ notes, setNotes }) => {
  const quillRef = useRef<ReactQuill | null>(null);

  // 🧰 Toolbar + Custom Handlers
  const modules = {
    toolbar: {
      container: [
        [{ header: [1, 2, false] }],
        ["bold", "italic", "underline", "strike"],
        [{ list: "ordered" }, { list: "bullet" }],
        ["blockquote", "code-block"],
        [{ align: [] }],
        ["link", "image"],
        ["clean"],
      ],
      handlers: {
        image: () => handleImageOptions(),
      },
    },
    keyboard: {
      bindings: {
        exitCodeBlock: {
          key: "Enter",
          shiftKey: false,
          handler(range: any, context: any) {
            if (context.format["code-block"]) {
              const quill = quillRef.current?.getEditor();
              if (quill) {
                const nextLine = quill.getLine(range.index + 1);
                if (!nextLine) {
                  quill.format("code-block", false);
                  quill.insertText(range.index + 1, "\n");
                  quill.setSelection(range.index + 2, 0);
                  return false;
                }
              }
            }
            return true;
          },
        },
      },
    },
  };

  const formats = [
    "header",
    "bold",
    "italic",
    "underline",
    "strike",
    "blockquote",
    "code-block",
    "list",
    "bullet",
    "align",
    "link",
    "image",
  ];

  // 📋 Handle Paste Image
  useEffect(() => {
    const quillInstance = quillRef.current?.getEditor();
    if (!quillInstance) return;

    const handlePaste = (e: ClipboardEvent) => {
      const clipboardData = e.clipboardData;
      if (!clipboardData) return;

      const items = clipboardData.items;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf("image") !== -1) {
          e.preventDefault();
          const file = items[i].getAsFile();
          if (!file) continue;

          const reader = new FileReader();
          reader.onload = () => {
            const base64 = reader.result as string;
            const range = quillInstance.getSelection(true);
            quillInstance.insertEmbed(range?.index || 0, "image", base64);
          };
          reader.readAsDataURL(file);
        }
      }
    };

    const editorElement = quillInstance.root;
    editorElement.addEventListener("paste", handlePaste as EventListener);
    return () => editorElement.removeEventListener("paste", handlePaste as EventListener);
  }, []);

  // 🖼️ Image Insert Options
  const handleImageOptions = () => {
    const choice = window.prompt("Type 'url' to insert via link or 'upload' to upload from device:", "upload");
    if (choice === "url") insertImageByUrl();
    else if (choice === "upload") handleImageUpload();
  };

  // 🌐 Insert Image via URL
  const insertImageByUrl = () => {
    const url = window.prompt("Enter image URL:");
    if (!url) return;
    const quillInstance = quillRef.current?.getEditor();
    if (!quillInstance) return;
    const range = quillInstance.getSelection(true);
    quillInstance.insertEmbed(range?.index || 0, "image", url);
  };

  // 📁 Upload Image from Local
  const handleImageUpload = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.click();

    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result as string;
        const quillInstance = quillRef.current?.getEditor();
        if (!quillInstance) return;
        const range = quillInstance.getSelection(true);
        quillInstance.insertEmbed(range?.index || 0, "image", base64);
      };
      reader.readAsDataURL(file);
    };
  };

  // 💾 PDF Download (with images)
  const handleDownloadPDF = async () => {
    const doc = new jsPDF();
    const margin = 10;
    let y = margin;
    const lineHeight = 7;
    const pageHeight = 280;
    const pageWidth = 190;

    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = notes;

    const processNode = async (node: Node): Promise<void> => {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent || "";
        if (text.trim()) {
          const lines = doc.splitTextToSize(text, pageWidth);
          for (const line of lines) {
            if (y > pageHeight) {
              doc.addPage();
              y = margin;
            }
            doc.text(line, margin, y);
            y += lineHeight;
          }
        }
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const element = node as HTMLElement;

        if (element.tagName === "IMG") {
          const imgSrc = element.getAttribute("src");
          if (imgSrc) {
            try {
              if (y > pageHeight - 60) {
                doc.addPage();
                y = margin;
              }
              const imgWidth = 80;
              const imgHeight = 60;
              doc.addImage(imgSrc, "JPEG", margin, y, imgWidth, imgHeight);
              y += imgHeight + 5;
            } catch (err) {
              console.error("Error adding image to PDF:", err);
            }
          }
        } else if (element.tagName === "BR") {
          y += lineHeight;
        } else {
          for (const child of Array.from(element.childNodes)) {
            await processNode(child);
          }
        }
      }
    };

    for (const child of Array.from(tempDiv.childNodes)) {
      await processNode(child);
    }

    doc.save("MyNotes.pdf");
  };

  return (
    <div className="md:w-1/2 w-full flex flex-col p-6 bg-white rounded-xl border shadow-sm h-screen">
      <h2 className="text-xl md:text-2xl font-semibold text-gray-800 mb-4">
        Notes Editor
      </h2>

      <div className="flex-1 overflow-hidden flex flex-col">
        <ReactQuill
          ref={quillRef}
          value={notes}
          onChange={setNotes}
          modules={modules}
          formats={formats}
          theme="snow"
          placeholder="Start typing your notes here..."
          className="flex-1 bg-white rounded-xl border border-gray-300"
          style={{ display: "flex", flexDirection: "column" }}
        />
      </div>

      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={handleDownloadPDF}
          className="px-6 py-3 bg-blue-600 text-white text-lg rounded-full hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl"
        >
          📥 Download PDF
        </button>
      </div>

      <style>{`
        .ql-container {
          flex: 1;
          overflow-y: auto;
          font-size: 16px;
        }
        .ql-editor {
          min-height: 100%;
        }
        .ql-editor pre.ql-syntax {
          background-color: #f5f5f5;
          color: #333;
          white-space: pre-wrap;
          overflow: visible;
          margin-bottom: 6px;
          padding: 10px;
          border-radius: 4px;
        }
      `}</style>
    </div>
  );
};

export default NotesEditor;
