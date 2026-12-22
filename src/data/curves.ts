/** How a number grows between two levels. */
export type Curve = (level: number) => number;

/** Same factor each level, from level 1 to level 20. */
export const geo = (a: number, b: number): Curve => (l) => a * (b / a) ** ((l - 1) / 19);

/** Same step each level, from level 1 to level 20. */
export const lin = (a: number, b: number): Curve => (l) => a + ((b - a) * (l - 1)) / 19;

export type Points = readonly (readonly [number, number])[];

function between(points: Points, x: number, mix: (a: number, b: number, t: number) => number): number {
  if (x <= points[0]![0]) return points[0]![1];
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1]!;
    const [x1, y1] = points[i]!;
    if (x <= x1) return mix(y0, y1, (x - x0) / (x1 - x0));
  }
  return points[points.length - 1]![1];
}

/** Straight lines between listed points. */
export const line = (points: Points): Curve => (x) => between(points, x, (a, b, t) => a + (b - a) * t);

/** Same factor per level between listed points. */
export const steps = (points: Points): Curve => (x) => between(points, x, (a, b, t) => a * (b / a) ** t);
