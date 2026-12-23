"use client";

export function ConfirmDeleteForm({
  action,
  id,
  message,
  label = "Delete",
  fieldName = "id",
}: {
  action: (formData: FormData) => void | Promise<void>;
  id: string;
  message: string;
  label?: string;
  fieldName?: string;
}) {
  return <form action={action} className="ad-inline" onSubmit={(event) => { if (!window.confirm(message)) event.preventDefault(); }}>
    <input type="hidden" name={fieldName} value={id} />
    <button type="submit" className="is-danger">{label}</button>
  </form>;
}
