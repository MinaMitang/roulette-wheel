export type Entry = {
  id: string;
  label: string;
  eligible: boolean;
};

export const SPIN_DURATION_MS = 4200;

const FULL_TURN = 360;
const SPIN_TURNS = 5;
const UINT32_RANGE = 2 ** 32;

export function getEligibleEntries(entries: readonly Entry[]): Entry[] {
  return entries.filter((entry) => entry.eligible);
}

export function pickWinner(entries: readonly Entry[]): Entry | undefined {
  const eligible = getEligibleEntries(entries);
  if (eligible.length <= 1) return eligible[0];

  // A range divisible by the pool size gives every remainder the same chance.
  const upperLimit = UINT32_RANGE - (UINT32_RANGE % eligible.length);
  const draw = new Uint32Array(1);
  do {
    crypto.getRandomValues(draw);
  } while (draw[0] >= upperLimit);

  return eligible[draw[0] % eligible.length];
}

export function getSegmentAngle(segmentCount: number): number {
  return FULL_TURN / segmentCount;
}

function normalizeAngle(angle: number): number {
  return ((angle % FULL_TURN) + FULL_TURN) % FULL_TURN;
}

export function getTargetRotation(
  currentRotation: number,
  segmentCount: number,
  winningIndex: number,
): number {
  if (
    !Number.isFinite(currentRotation) ||
    !Number.isInteger(segmentCount) ||
    !Number.isInteger(winningIndex) ||
    winningIndex < 0 ||
    winningIndex >= segmentCount
  ) {
    throw new RangeError("A spin needs a valid rotation and a segment on the wheel.");
  }

  // Segments are measured clockwise from the pointer at 12 o'clock.
  const winnerCenter = (winningIndex + 0.5) * getSegmentAngle(segmentCount);
  const alignment = normalizeAngle(-winnerCenter - normalizeAngle(currentRotation));
  return currentRotation + SPIN_TURNS * FULL_TURN + alignment;
}
