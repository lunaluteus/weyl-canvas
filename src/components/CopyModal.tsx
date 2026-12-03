import { useEffect, useRef, useState } from "react";

export type ExportModal = {
  title: string;
  code: string;
  filename: string;
  mimeType: string;
  previewSvg?: string;
};

export function CopyModal({
  title,
  code,
  filename,
  mimeType,
  previewSvg,
  onClose,
}: ExportModal & {
  onClose: () => void;
}) {
  const [status, setStatus] = useState("Ready to copy");
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    textareaRef.current?.focus();
    textareaRef.current?.select();
  }, [code]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setStatus("Copied");
    } catch {
      textareaRef.current?.focus();
      textareaRef.current?.select();
      setStatus("Use Ctrl+C or ⌘+C to copy the selected text, or choose Download.");
    }
  };

  const download = () => {
    const blob = new Blob([code], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    setStatus("Downloaded");
  };

  return (
    <dialog
      ref={dialogRef}
      className="modalBackdrop"
      aria-label={title}
      onClose={onClose}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          event.preventDefault();
          event.currentTarget.close();
        }
      }}
    >
      <section className="copyModal">
        <header className="modalHeader">
          <h2>{title}</h2>
          <button type="button" onClick={() => dialogRef.current?.close()}>Close</button>
        </header>
        <div className={previewSvg ? "modalBody withPreview" : "modalBody"}>
          {previewSvg && (
            <div className="exportPreview" aria-label="SVG preview" dangerouslySetInnerHTML={{ __html: previewSvg }} />
          )}
          <textarea ref={textareaRef} className="codeBox" aria-label="Export code" readOnly value={code} />
        </div>
        <footer className="modalFooter">
          <span role="status">{status}</span>
          <div className="modalActions">
            <button type="button" onClick={copy}>Copy</button>
            <button type="button" onClick={download}>Download</button>
          </div>
        </footer>
      </section>
    </dialog>
  );
}
