import { useId, useRef } from "react";
import type { Entry } from "@/lib/wheel";

type EligibilityMenuProps = {
  entries: readonly Entry[];
  disabled: boolean;
  fairSpin: boolean;
  onEligibilityChange: (id: string, eligible: boolean) => void;
};

export function EligibilityMenu({
  entries,
  disabled,
  fairSpin,
  onEligibilityChange,
}: EligibilityMenuProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  return (
    <>
      <button
        type="button"
        className="button button--secondary"
        aria-haspopup="dialog"
        disabled={disabled}
        onClick={() => dialog.current?.showModal()}
      >
        <span className="menu-icon" aria-hidden="true" />
        Menu
      </button>

      <dialog
        ref={dialog}
        className="eligibility-dialog"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <div>
          <h2 id={titleId}>Eligible entries</h2>
          <p id={descriptionId}>
            {fairSpin
              ? "Every entry can win in Fair Spin. Your selections apply when Fair Spin is off."
              : "Check the entries that can win. Each checked entry has an equal chance."}
          </p>
        </div>

        {entries.length === 0 ? (
          <p className="entry-empty rounded-xl p-4">Add entries to the wheel first.</p>
        ) : (
          <ul className="eligibility-list">
            {entries.map((entry) => (
              <li key={entry.id}>
                <label className="eligibility-option">
                  <input
                    type="checkbox"
                    checked={entry.eligible}
                    onChange={(event) => onEligibilityChange(entry.id, event.currentTarget.checked)}
                  />
                  <span>{entry.label}</span>
                </label>
              </li>
            ))}
          </ul>
        )}

        <form method="dialog" className="eligibility-dialog__actions">
          <button type="submit" className="button button--primary">
            Done
          </button>
        </form>
      </dialog>
    </>
  );
}
