"use client";

import { useEffect, useId, useRef, useState } from "react";
import { EligibilityMenu } from "@/components/eligibility-menu";
import { EntryEditor } from "@/components/entry-editor";
import { Wheel } from "@/components/wheel";
import WinnerModal from "@/components/WinnerModal";
import {
  DEFAULT_SETTINGS,
  loadWheelSettings,
  saveWheelSettings,
  type WheelSettings,
} from "@/lib/storage";
import {
  getEligibleEntries,
  getTargetRotation,
  pickWinner,
  shuffleEntries,
  SPIN_DURATION_MS,
} from "@/lib/wheel";



type ActiveSpin = { winnerLabel: string; timer: number };

export function RouletteApp() {
  const [settings, setSettings] = useState<WheelSettings | null>(null);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [fairSpin, setFairSpin] = useState(true);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winnerLabel, setWinnerLabel] = useState<string | null>(null);
  const [editorKey, setEditorKey] = useState(0);
  const activeSpin = useRef<ActiveSpin | null>(null);
  const [winner, setWinner] = useState<string | null>(null);
  const winnerAudio = useRef<HTMLAudioElement>(null);
  const spinModeStateId = useId();

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const stored = loadWheelSettings();
      setSettings(stored.settings);
      setStorageAvailable(stored.available);
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    document.title = fairSpin ? "Spin the Wheel" : "Ninong/Ninang Roulette Wheel";
  }, [fairSpin]);

  useEffect(() => {
    return () => {
      if (activeSpin.current) {
        window.clearTimeout(activeSpin.current.timer);
        activeSpin.current = null;
      }
    };
  }, []);

  const { entries } = settings ?? DEFAULT_SETTINGS;
  const hasSpinEntries = (fairSpin ? entries : getEligibleEntries(entries)).length > 0;
  const ready = settings !== null;
  const controlsDisabled = !ready || spinning;
  const theme = fairSpin ? "standard" : "pamasko";

  function toggleFairSpin() {
    if (!ready || activeSpin.current) return;

    setFairSpin((current) => !current);
    setWinnerLabel(null);
  }

  function updateSettings(nextSettings: WheelSettings) {
    if (!ready || activeSpin.current) return;

    setSettings(nextSettings);
    setStorageAvailable(saveWheelSettings(nextSettings));
    setRotation(0);
    setWinnerLabel(null);
  }

  function addEntry(value: string) {
    const label = value.trim();
    if (!label) return;

    const id = crypto.randomUUID?.() ?? crypto.getRandomValues(new Uint32Array(4)).join("-");
    updateSettings({ entries: [...entries, { id, label, eligible: false }] });
  }

  function renameEntry(id: string, value: string) {
    const label = value.trim();
    if (!label) return;

    updateSettings({
      entries: entries.map((entry) => (entry.id === id ? { ...entry, label } : entry)),
    });
  }

  function removeEntry(id: string) {
    updateSettings({ entries: entries.filter((entry) => entry.id !== id) });
  }

  function changeEligibility(id: string, eligible: boolean) {
    updateSettings({
      entries: entries.map((entry) => (entry.id === id ? { ...entry, eligible } : entry)),
    });
  }

  function shuffleWheel() {
    if (!ready || activeSpin.current || entries.length < 2) return;

    updateSettings({ entries: shuffleEntries(entries) });
  }

  function showWinner(label: string) {
    setWinnerLabel(label);
    setWinner(label);

    const audio = winnerAudio.current;
    if (audio) {
      audio.currentTime = 0;
      void audio.play().catch(() => undefined);
    }
  }

  function finishSpin() {
    const spin = activeSpin.current;
    if (!spin) return;

    window.clearTimeout(spin.timer);
    activeSpin.current = null;
    setSpinning(false);
    showWinner(spin.winnerLabel);
  }

  function spinWheel() {
    if (!ready || activeSpin.current) return;

    const winner = pickWinner(entries, fairSpin);
    if (!winner) return;

    const winningIndex = entries.findIndex((entry) => entry.id === winner.id);
    const nextRotation = getTargetRotation(rotation, entries.length, winningIndex);
    setRotation(nextRotation);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      showWinner(winner.label);
      return;
    }

    activeSpin.current = {
      winnerLabel: winner.label,
      timer: window.setTimeout(finishSpin, SPIN_DURATION_MS + 200),
    };
    setWinnerLabel(null);
    setSpinning(true);
  }

  function resetWheel() {
    if (!ready || activeSpin.current) return;
    if (!window.confirm("Reset the wheel? This clears all entries and eligibility selections.")) return;

    updateSettings(DEFAULT_SETTINGS);
    setEditorKey((current) => current + 1);
  }

  let feedback = "Ready to spin";
  if (!ready) feedback = "Loading your wheel";
  else if (spinning) feedback = "Spinning…";
  else if (winnerLabel !== null) feedback = winnerLabel;
  else if (entries.length === 0) feedback = "Add an entry to start";
  else if (!hasSpinEntries) feedback = "Choose eligible entries in Menu";

  return (
    <div className="roulette-app" data-theme={theme}>
      <header className="app-header">
        <div className="shell app-header__inner">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true" />
            <span>{fairSpin ? "Wheel Draw" : "Ninong & Ninang"}</span>
          </div>
          <div className="app-header__actions">
            <span className="storage-status">
              {ready && storageAvailable ? "Saved on this device" : ready ? "Session only" : "Loading"}
            </span>
            <button
              type="button"
              role="switch"
              className="spin-mode"
              aria-label="Fair Spin"
              aria-checked={fairSpin}
              aria-describedby={spinModeStateId}
              disabled={controlsDisabled}
              onClick={toggleFairSpin}
            >
              <span className="spin-mode__track" aria-hidden="true" />
              <span className="sr-only" id={spinModeStateId}>
                {fairSpin ? "All entries" : "Selected entries"}
              </span>
            </button>
            <EligibilityMenu
              entries={entries}
              disabled={controlsDisabled}
              fairSpin={fairSpin}
              onEligibilityChange={changeEligibility}
            />
          </div>
        </div>
      </header>

      <main className="shell workspace">
        <div className="workspace-heading">
          <div className="workspace-heading__copy">
            <h1>{fairSpin ? "Spin the Wheel" : "Pamasko Wheel"}</h1>
            {!fairSpin && <p>Manalo ng Pamasko Galing Kay Ninong at Ninang.</p>}
          </div>
          {!fairSpin && (
            <div className="parol-garland" aria-hidden="true">
              <span className="parol parol--green"><span className="parol__star" /></span>
              <span className="parol parol--red"><span className="parol__star" /></span>
              <span className="parol parol--gold"><span className="parol__star" /></span>
            </div>
          )}
        </div>

        <div className="workspace-grid">
          <section className="wheel-stage" aria-label="Roulette wheel">
            <div className="wheel-stage__top">
              <span className="wheel-stage__count">
                {entries.length} {entries.length === 1 ? "entry" : "entries"}
              </span>
              <button
                type="button"
                className="button button--secondary"
                onClick={shuffleWheel}
                disabled={controlsDisabled || entries.length < 2}
              >
                Shuffle
              </button>
            </div>

            <Wheel
              entries={entries}
              rotation={rotation}
              spinning={spinning}
              theme={theme}
              onSpinEnd={finishSpin}
            />

            <div className="wheel-stage__footer">
              <div className="wheel-feedback" role="status" aria-atomic="true">
                {winnerLabel !== null && <span className="wheel-feedback__label">Winner</span>}
                <span className={winnerLabel !== null ? "wheel-feedback__winner" : "wheel-feedback__hint"}>
                  {feedback}
                </span>
              </div>
              <button
                type="button"
                className="button button--spin"
                onClick={spinWheel}
                disabled={controlsDisabled || !hasSpinEntries}
              >
                Spin wheel
              </button>
            </div>
          </section>

          <aside className="workspace-sidebar" aria-label="Wheel controls">
            <EntryEditor
              key={editorKey}
              entries={entries}
              disabled={controlsDisabled}
              onAdd={addEntry}
              onRename={renameEntry}
              onRemove={removeEntry}
            />

            <div className="workspace-reset">
              <button
                type="button"
                className="button button--quiet"
                disabled={controlsDisabled || entries.length === 0}
                onClick={resetWheel}
              >
                Reset wheel
              </button>
            </div>
          </aside>
        </div>
        <audio ref={winnerAudio} src="/WinningSound.mp3" preload="auto" />
        <WinnerModal
          winner={winner}
          onClose={() => setWinner(null)}
        />
      </main>
    </div>
  );
}
