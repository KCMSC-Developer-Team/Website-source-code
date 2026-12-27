"use client";

import { useRef } from "react";
import { useFormStatus } from "react-dom";

function ConfirmActions({ onCancel }: { onCancel: () => void }) {
  const { pending } = useFormStatus();
  return (
    <div className="ad-dialog-actions">
      <button type="button" onClick={onCancel} disabled={pending} autoFocus>Cancel</button>
      <button type="submit" className="is-danger ad-dialog-delete" disabled={pending}>{pending ? "Moving…" : "Move to Trash"}</button>
    </div>
  );
}

export function DeleteMediaButton({
  action,
  mediaKey,
  name,
  uses,
  note,
  days,
}: {
  action: (formData: FormData) => void | Promise<void>;
  mediaKey: string;
  name: string;
  uses: string[];
  note: string;
  days: number;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  return (
    <>
      <button type="button" className="is-danger" onClick={() => dialog.current?.showModal()}>Delete</button>
      <dialog ref={dialog} className="ad-dialog" aria-label={`Delete ${name}`} onClick={(event) => { if (event.target === dialog.current) close(); }}>
        <form action={action}>
          <input type="hidden" name="key" value={mediaKey} />
          <h2>Move this file to Trash?</h2>
          <p><strong>{name}</strong></p>
          {uses.length ? (
            <>
              <p>It is being used here:</p>
              <ul>{uses.map((use) => <li key={use}>{use}</li>)}</ul>
            </>
          ) : null}
          <p>{note} You can restore it from Trash for {days} days.</p>
          <ConfirmActions onCancel={close} />
        </form>
      </dialog>
    </>
  );
}
