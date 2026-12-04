import { useId, useRef, useState, type SubmitEvent } from "react";
import type { Entry } from "@/lib/wheel";

type EntryItem = Pick<Entry, "id" | "label">;

type EntryEditorProps = {
  entries: readonly EntryItem[];
  disabled: boolean;
  onAdd: (label: string) => void;
  onRename: (id: string, label: string) => void;
  onRemove: (id: string) => void;
};

function focusRenameField(input: HTMLInputElement | null) {
  input?.focus();
  input?.select();
}

export function EntryEditor({
  entries,
  disabled,
  onAdd,
  onRename,
  onRemove,
}: EntryEditorProps) {
  const headingId = useId();
  const inputId = useId();
  const addInput = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState("");
  const [edit, setEdit] = useState<EntryItem | null>(null);

  function handleAdd(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const label = draft.trim();
    if (disabled || !label) return;

    onAdd(label);
    setDraft("");
    addInput.current?.focus();
  }

  function closeEditor() {
    setEdit(null);
    addInput.current?.focus();
  }

  function handleRename(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled || !edit) return;

    const label = edit.label.trim();
    if (!label) return;

    onRename(edit.id, label);
    closeEditor();
  }

  function handleRemove(id: Entry["id"]) {
    if (disabled) return;
    if (edit?.id === id) closeEditor();
    onRemove(id);
  }

  return (
    <section className="panel entry-editor" aria-labelledby={headingId}>
      <div className="flex items-center justify-between gap-4">
        <h2 id={headingId} className="text-2xl font-semibold">
          Entries
        </h2>
        <span className="entry-count rounded-full px-3 py-1 text-sm font-semibold tabular-nums">
          {entries.length}
          <span className="sr-only"> {entries.length === 1 ? "entry" : "entries"}</span>
        </span>
      </div>

      <form className="mt-4 flex items-end gap-2" onSubmit={handleAdd}>
        <div className="min-w-0 flex-1">
          <label htmlFor={inputId} className="sr-only">
            New entry
          </label>
          <input
            ref={addInput}
            id={inputId}
            type="text"
            className="text-input w-full"
            placeholder="Name, number, or word"
            value={draft}
            onChange={(event) => setDraft(event.currentTarget.value)}
            autoComplete="off"
            disabled={disabled}
          />
        </div>
        <button
          type="submit"
          className="button button--primary shrink-0"
          disabled={disabled || !draft.trim()}
        >
          Add
        </button>
      </form>

      {entries.length === 0 ? (
        <p className="entry-empty mt-4 rounded-xl p-4 text-sm">Your entries will appear here.</p>
      ) : (
        <ul className="entry-list mt-4 grid gap-2" aria-label="Wheel entries">
          {entries.map((entry) => (
            <li key={entry.id} className="entry-row flex flex-wrap items-center gap-2">
              {edit?.id === entry.id ? (
                <form className="flex w-full flex-wrap items-center gap-2" onSubmit={handleRename}>
                  <input
                    ref={focusRenameField}
                    type="text"
                    className="text-input min-w-28 flex-1"
                    aria-label={`New name for ${entry.label}`}
                    value={edit.label}
                    onChange={(event) => setEdit({ id: entry.id, label: event.currentTarget.value })}
                    onKeyDown={(event) => {
                      if (event.key === "Escape") closeEditor();
                    }}
                    autoComplete="off"
                    disabled={disabled}
                  />
                  <button
                    type="submit"
                    className="button button--secondary entry-action"
                    disabled={disabled || !edit.label.trim()}
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    className="button button--quiet entry-action"
                    onClick={closeEditor}
                    disabled={disabled}
                  >
                    Cancel
                  </button>
                </form>
              ) : (
                <span className="min-w-0 flex-1 font-semibold wrap-anywhere">{entry.label}</span>
              )}

              <div className="ml-auto flex shrink-0 items-center gap-1">
                {edit?.id !== entry.id && (
                  <button
                    type="button"
                    className="button button--quiet entry-action"
                    aria-label={`Edit ${entry.label}`}
                    onClick={() => setEdit({ id: entry.id, label: entry.label })}
                    disabled={disabled}
                  >
                    Edit
                  </button>
                )}
                <button
                  type="button"
                  className="button button--quiet entry-action"
                  aria-label={`Remove ${entry.label}`}
                  onClick={() => handleRemove(entry.id)}
                  disabled={disabled}
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
