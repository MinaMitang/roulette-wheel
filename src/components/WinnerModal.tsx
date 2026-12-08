
"use client";

type WinnerModalProps = {
  winner: string | null;
  onClose: () => void;
};

export default function WinnerModal({
  winner,
  onClose,
}: WinnerModalProps) {
  if (!winner) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="winner-title"
        className="w-full max-w-xl overflow-hidden rounded-lg bg-[#202020] shadow-xl"
      >

        {/* Modal Header */}
        <div
          id="winner-title"
          className="bg-[#F8DD76] p-5 text-xl font-semibold text-black"
        >
          We have a winner!
        </div>

        {/* Modal Body */}
        <div className="p-8 text-center text-5xl text-white">
          {winner}
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end gap-3 p-4">

          <button
            onClick={onClose}
            className="rounded px-4 py-2 text-white hover:bg-white/10"
          >
            Close
          </button>

        </div>
      </div>
    </div>
  );
}
