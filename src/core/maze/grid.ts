/** The maze's square grid: 4-way directions and room ids ("x,y"; y grows southward). */

export const DIRS = ["N", "E", "S", "W"] as const;
export type Dir = (typeof DIRS)[number];

export const OPPOSITE: Record<Dir, Dir> = { N: "S", E: "W", S: "N", W: "E" };

const DELTA: Record<Dir, readonly [number, number]> = {
  N: [0, -1],
  E: [1, 0],
  S: [0, 1],
  W: [-1, 0],
};

export type RoomId = `${number},${number}`;

export function roomId(x: number, y: number): RoomId {
  return `${x},${y}`;
}

export function parseRoomId(id: RoomId): [number, number] {
  const [x, y] = id.split(",").map(Number);
  return [x as number, y as number];
}

/** The cell one step from `id` toward `dir` (may be off the grid). */
export function stepFrom(id: RoomId, dir: Dir): RoomId {
  const [x, y] = parseRoomId(id);
  const [dx, dy] = DELTA[dir];
  return roomId(x + dx, y + dy);
}

export function inGrid(id: RoomId, size: number): boolean {
  const [x, y] = parseRoomId(id);
  return x >= 0 && y >= 0 && x < size && y < size;
}

/** Room shape from its doors (GDD §6): sets the battle map. */
export type RoomShape = "chamber" | "corridor" | "bend" | "hall";

export function roomShape(doors: readonly Dir[]): RoomShape {
  if (doors.length <= 1) return "chamber";
  if (doors.length >= 3) return "hall";
  const [a, b] = doors as [Dir, Dir];
  return OPPOSITE[a] === b ? "corridor" : "bend";
}
