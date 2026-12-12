import {
  useId,
  useRef,
  type KeyboardEvent,
  type MouseEvent,
  type SyntheticEvent,
} from "react";

type PdfDialogProps = {
  title: string;
  fileUrl: string;
  fileType: "image" | "pdf";
  downloadUrl: string;
  triggerLabel: string;
  downloadLabel: string;
};

export function PdfDialog({
  title,
  fileUrl,
  fileType,
  downloadUrl,
  triggerLabel,
  downloadLabel,
}: PdfDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  function openDialog(event: MouseEvent<HTMLButtonElement>) {
    triggerRef.current = event.currentTarget;
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  }

  function closeDialog() {
    const dialog = dialogRef.current;
    if (dialog?.open && typeof dialog.close === "function") {
      dialog.close();
    } else {
      dialog?.removeAttribute("open");
      triggerRef.current?.focus();
    }
  }

  function handleClose() {
    triggerRef.current?.focus();
  }

  function handleCancel(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    closeDialog();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeDialog();
    }
  }

  return (
    <>
      <button className="text-button" onClick={openDialog} type="button">
        {triggerLabel}
      </button>
      <dialog
        aria-labelledby={titleId}
        className="document-dialog"
        onCancel={handleCancel}
        onClose={handleClose}
        onKeyDown={handleKeyDown}
        ref={dialogRef}
      >
        <div className="document-dialog__header">
          <h2 id={titleId}>{title}</h2>
          <button className="text-button" onClick={closeDialog} type="button">
            Close preview
          </button>
        </div>
        {fileType === "image" ? (
          <img alt={title} className="document-dialog__image" src={fileUrl} />
        ) : (
          <object
            aria-label={`${title} document`}
            className="document-dialog__pdf"
            data={fileUrl}
            type="application/pdf"
          >
            <p>
              Preview unavailable.{" "}
              <a download href={downloadUrl}>
                {downloadLabel}
              </a>
            </p>
          </object>
        )}
        <a className="document-dialog__download" download href={downloadUrl}>
          {downloadLabel}
        </a>
      </dialog>
    </>
  );
}
