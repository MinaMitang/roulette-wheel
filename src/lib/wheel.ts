export type Entry = {
  id: string;
  label: string;
  eligible: boolean;
};

export const SPIN_DURATION_MS = 9200;

const FULL_TURN = 360;
const SPIN_TURNS = 5;
const UINT32_RANGE = 2 ** 32;

export function getEligibleEntries(entries: readonly Entry[]): Entry[] {
  return entries.filter((entry) => entry.eligible);
}

export function pickWinner(entries: readonly Entry[], includeAll = false): Entry | undefined {
  const pool = includeAll ? entries : getEligibleEntries(entries);
  if (pool.length <= 1) return pool[0];

  return pool[drawRandomIndex(pool.length)];
}

export function shuffleEntries(entries: readonly Entry[]): Entry[] {
  const shuffled = [...entries];
  if (shuffled.length < 2) return shuffled;

  let changed = false;
  do {
    for (let index = shuffled.length - 1; index > 0; index--) {
      const otherIndex = drawRandomIndex(index + 1);
      if (otherIndex === index) continue;

      [shuffled[index], shuffled[otherIndex]] = [shuffled[otherIndex], shuffled[index]];
      changed = true;
    }
    // Retry if every entry stayed in its original position.
  } while (!changed);

  return shuffled;
}

function drawRandomIndex(length: number): number {
  // A range divisible by the pool size gives every remainder the same chance.
  const upperLimit = UINT32_RANGE - (UINT32_RANGE % length);
  const draw = new Uint32Array(1);
  do {
    crypto.getRandomValues(draw);
  } while (draw[0] >= upperLimit);

  return draw[0] % length;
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
