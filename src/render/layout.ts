/**
 * Screen geometry with no Phaser in it, so it can be tested: flat-top hex
 * pixels, the board's bounds, and the camera (TECH.md: fitted at start, pinch
 * zoom from fitted up to 2×, pan when zoomed).
 */

import { type Hex, type HexId, hexRound, parseHex } from "../core/battle/hex";

/** World units from a hex's center to a corner. */
export const HEX_SIZE = 32;
const SQRT3 = Math.sqrt(3);

/** The most the board zooms in, as a multiple of the fitted zoom (draft). */
export const MAX_ZOOM = 2;
/** A touch that moves farther than this (CSS px) pans instead of tapping. */
export const TAP_SLOP = 10;

export interface Point {
  x: number;
  y: number;
}
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function hexToPixel(h: Hex, size = HEX_SIZE): Point {
  return { x: ((size * 3) / 2) * h.q, y: size * SQRT3 * (h.r + h.q / 2) };
}

export function idToPixel(id: HexId, size = HEX_SIZE): Point {
  return hexToPixel(parseHex(id), size);
}

export function pixelToHex(p: Point, size = HEX_SIZE): Hex {
  const q = ((2 / 3) * p.x) / size;
  const r = ((-1 / 3) * p.x + (SQRT3 / 3) * p.y) / size;
  return hexRound(q, r);
}

/** A flat-top hex's corners, clockwise from the east corner. */
export function hexCorners(c: Point, size = HEX_SIZE): Point[] {
  const out: Point[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i;
    out.push({ x: c.x + size * Math.cos(a), y: c.y + size * Math.sin(a) });
  }
  return out;
}

/** The world rectangle the hexes cover. */
export function boardBounds(ids: readonly HexId[], size = HEX_SIZE): Rect {
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  for (const id of ids) {
    const p = idToPixel(id, size);
    minX = Math.min(minX, p.x - size);
    maxX = Math.max(maxX, p.x + size);
    minY = Math.min(minY, p.y - (size * SQRT3) / 2);
    maxY = Math.max(maxY, p.y + (size * SQRT3) / 2);
  }
  if (minX > maxX) return { x: 0, y: 0, w: 0, h: 0 };
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
}

/** The zoom that fits the board in the view with a margin. */
export function fitZoom(board: Rect, view: { w: number; h: number }, margin = 0.94): number {
  if (board.w <= 0 || board.h <= 0 || view.w <= 0 || view.h <= 0) return 1;
  return Math.min(view.w / board.w, view.h / board.h) * margin;
}

export function clampZoom(zoom: number, fitted: number): number {
  return Math.min(fitted * MAX_ZOOM, Math.max(fitted, zoom));
}

/**
 * Keeps the camera's center so the board can't be dragged off screen: on an
 * axis where the board fits, it stays centered; otherwise its edges stop at
 * the view's edges.
 */
export function clampCenter(
  center: Point,
  zoom: number,
  board: Rect,
  view: { w: number; h: number },
): Point {
  const axis = (c: number, start: number, length: number, viewLength: number) => {
    const half = viewLength / zoom / 2;
    if (length <= half * 2) return start + length / 2;
    return Math.min(start + length - half, Math.max(start + half, c));
  };
  return {
    x: axis(center.x, board.x, board.w, view.w),
    y: axis(center.y, board.y, board.h, view.h),
  };
}

/**
 * Pinch: the new zoom and center that keep the world point under the fingers'
 * starting midpoint under their current midpoint.
 */
export function pinch(
  start: { zoom: number; center: Point; mid: Point; distance: number },
  now: { mid: Point; distance: number },
  viewCenter: Point,
  fitted: number,
): { zoom: number; center: Point } {
  const zoom = clampZoom(start.zoom * (now.distance / Math.max(1, start.distance)), fitted);
  // The world point under the starting midpoint.
  const world = {
    x: start.center.x + (start.mid.x - viewCenter.x) / start.zoom,
    y: start.center.y + (start.mid.y - viewCenter.y) / start.zoom,
  };
  return {
    zoom,
    center: {
      x: world.x - (now.mid.x - viewCenter.x) / zoom,
      y: world.y - (now.mid.y - viewCenter.y) / zoom,
    },
  };
}

/** The world point under a screen point, for a camera centered on `center`. */
export function screenToWorld(p: Point, center: Point, zoom: number, viewCenter: Point): Point {
  return { x: center.x + (p.x - viewCenter.x) / zoom, y: center.y + (p.y - viewCenter.y) / zoom };
}
