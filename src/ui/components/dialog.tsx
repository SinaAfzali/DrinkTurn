"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { Button } from "./button";

type DialogProps = {
  open: boolean;
  title: string;
  closeLabel: string;
  children: ReactNode;
  description?: string;
  onOpenChange: (open: boolean) => void;
};

export function Dialog({
  children,
  closeLabel,
  description,
  onOpenChange,
  open,
  title,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      aria-describedby={description ? descriptionId : undefined}
      aria-labelledby={titleId}
      className="dialog"
      onCancel={(event) => {
        event.preventDefault();
        onOpenChange(false);
      }}
      onClose={() => onOpenChange(false)}
      ref={dialogRef}
    >
      <div className="dialog__header">
        <h2 className="dialog__title" id={titleId}>{title}</h2>
        <Button
          aria-label={closeLabel}
          onClick={() => onOpenChange(false)}
          variant="ghost"
        >
          <span aria-hidden="true">×</span>
        </Button>
      </div>
      {description ? <p className="dialog__description" id={descriptionId}>{description}</p> : null}
      <div className="dialog__content">{children}</div>
    </dialog>
  );
}
