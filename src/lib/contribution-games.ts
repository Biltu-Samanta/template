import type { ContributionGame } from "@/types/scene";
import type { ContributionDay } from "@/types/skin";

export interface ContributionGameOptions {
  id: string;
  game?: ContributionGame;
  width: number;
  height: number;
  weeks: ContributionDay[][];
  primary: string;
  secondary: string;
  tertiary: string;
  emptyCell: string;
  label: string;
  title?: string;
  fontFamily: string;
  duration: number;
  animate: boolean;
  maxWeeks?: number;
}

interface CommitCell {
  c: number;
  r: number;
  lvl: 1 | 2 | 3 | 4;
  count: number;
  x: number;
  y: number;
  cx: number;
  cy: number;
}

const ESC_RE = /[&<>"']/;
function esc(value: unknown): string {
  const s = String(value ?? "");
  if (!ESC_RE.test(s)) return s;
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function num(n: number): string {
  return Number.isFinite(n) ? n.toFixed(1) : "0";
}

function kt(t: number): string {
  return Math.max(0, Math.min(1, Number.isFinite(t) ? t : 0)).toFixed(4);
}

function defaultTitleFor(game: ContributionGame): string {
  switch (game) {
    case "fighter_jet":
      return "FIGHTER.JET";
    case "space_invaders":
      return "INVADERS.ARCADE";
    case "breakout":
      return "BREAKOUT.GRID";
    case "pacman":
      return "PACMAN.CHOMP";
    case "pong":
      return "PONG.RALLY";
    default:
      return "SNAKE.STREAM";
  }
}

function commitColor(
  lvl: number,
  primary: string,
  secondary: string,
  tertiary: string,
): { fill: string; opacity: number } {
  if (lvl >= 4) return { fill: tertiary, opacity: 1 };
  if (lvl === 3) return { fill: secondary, opacity: 0.94 };
  if (lvl === 2) return { fill: primary, opacity: 0.76 };
  return { fill: primary, opacity: 0.44 };
}

function gridMetrics(
  width: number,
  height: number,
  weekCount: number,
  padBottom = 18,
  padTop = 36,
  padX = 22,
) {
  const cols = Math.max(8, weekCount);
  const usableW = Math.max(120, width - padX * 2);
  const usableH = Math.max(54, height - padTop - padBottom);
  const stepX = usableW / cols;
  const stepY = Math.min(stepX, usableH / 7);
  const step = Math.max(6.5, Math.min(stepX, stepY));
  const cell = Math.max(4.5, step * 0.78);
  const gridW = cols * step - (step - cell);
  const gridH = 7 * step - (step - cell);
  const gx0 = (width - gridW) / 2;
  const gy0 = padTop + Math.max(0, (usableH - gridH) / 2);
  return { cols, step, cell, gridW, gridH, gx0, gy0 };
}

function collectCells(
  weeks: ContributionDay[][],
  gx0: number,
  gy0: number,
  step: number,
  cell: number,
): { all: CommitCell[]; byCol: CommitCell[][]; totalCount: number } {
  const all: CommitCell[] = [];
  const byCol: CommitCell[][] = weeks.map(() => []);
  let totalCount = 0;
  for (let c = 0; c < weeks.length; c++) {
    const wk = weeks[c] || [];
    for (let r = 0; r < Math.min(7, wk.length); r++) {
      const day = wk[r];
      const lvl = day?.level ?? 0;
      if (lvl === 0) continue;
      const x = gx0 + c * step;
      const y = gy0 + r * step;
      const count = Math.max(1, day?.count ?? lvl);
      totalCount += count;
      const item: CommitCell = {
        c,
        r,
        lvl,
        count,
        x,
        y,
        cx: x + cell / 2,
        cy: y + cell / 2,
      };
      all.push(item);
      byCol[c]!.push(item);
    }
  }
  return { all, byCol, totalCount };
}

function renderHeader(opts: ContributionGameOptions, game: ContributionGame, status: string): string {
  const title = opts.title || defaultTitleFor(game);
  return (
    `<text x="16" y="22" fill="${esc(opts.primary)}" font-family="${esc(opts.fontFamily)}" font-size="10.2" font-weight="700">&gt; ${esc(title)}</text>` +
    `<text x="${num(opts.width - 16)}" y="22" text-anchor="end" fill="${esc(opts.label)}" font-family="${esc(opts.fontFamily)}" font-size="9.5">${esc(status)}</text>`
  );
}

/**
 * Guarantees strictly monotonic normalized [t, value] keyframes from 0 to 1.
 */
function buildKeyframes(points: [number, string][]): { keyTimes: string; values: string } {
  if (points.length === 0) return { keyTimes: "0;1", values: "0,0;0,0" };
  const sorted = [...points].sort((a, b) => a[0] - b[0]);
  const first = sorted[0]!;
  const last = sorted[sorted.length - 1]!;
  if (first[0] > 0) sorted.unshift([0, first[1]]);
  if (last[0] < 1) sorted.push([1, last[1]]);

  const dedup: [number, string][] = [];
  for (const [rawT, v] of sorted) {
    const t = Math.max(0, Math.min(1, Number.isFinite(rawT) ? rawT : 0));
    const prev = dedup[dedup.length - 1];
    if (!prev) {
      dedup.push([0, v]);
    } else if (t > prev[0] + 0.0002) {
      dedup.push([t, v]);
    } else {
      // Slightly separate duplicate timestamps so SVG SMIL interpolates cleanly
      const bumped = Math.min(0.9998, prev[0] + 0.0003);
      if (bumped > prev[0]) dedup.push([bumped, v]);
      else prev[1] = v;
    }
  }
  const end = dedup[dedup.length - 1]!;
  if (end[0] < 1) dedup.push([1, end[1]]);
  else dedup[dedup.length - 1] = [1, end[1]];

  return {
    keyTimes: dedup.map(([t]) => t.toFixed(4)).join(";"),
    values: dedup.map(([, v]) => v).join(";"),
  };
}

/**
 * Assigns exact constant-speed normalized timestamps across a polyline via Euclidean arc length.
 */
function parameterizeByArcLength(
  pts: { x: number; y: number }[],
  tStart = 0,
  tEnd = 1,
): { ts: number[]; totalDist: number } {
  const cum: number[] = [0];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!;
    const b = pts[i]!;
    total += Math.hypot(b.x - a.x, b.y - a.y);
    cum.push(total);
  }
  const safeTotal = Math.max(1, total);
  const span = Math.max(0.01, tEnd - tStart);
  return {
    ts: cum.map((d) => tStart + (d / safeTotal) * span),
    totalDist: safeTotal,
  };
}

/**
 * Multi-layered arcade collision burst: white core flash + expanding shockwave ring + 4 debris sparks.
 */
function renderCollisionExplosion(
  x: number,
  y: number,
  ringColor: string,
  shardColor: string,
  t: number,
  dur: number,
  radius: number,
  withShards = true,
): string {
  const t0 = Math.max(0.008, Math.min(0.92, t));
  const tMid = Math.min(0.955, t0 + 0.018);
  const tEnd = Math.min(0.985, t0 + 0.044);
  const kts = `0;${kt(t0 - 0.003)};${kt(t0)};${kt(tMid)};${kt(tEnd)};1`;

  let html =
    `<circle data-collision-flash="true" cx="${num(x)}" cy="${num(y)}" r="2" fill="#ffffff" opacity="0">` +
    `<animate attributeName="r" dur="${dur.toFixed(2)}s" repeatCount="indefinite" keyTimes="${kts}" values="1;1;${num(radius * 0.72)};${num(radius * 0.35)};0.5;0.5"/>` +
    `<animate attributeName="opacity" dur="${dur.toFixed(2)}s" repeatCount="indefinite" keyTimes="${kts}" values="0;0;1;0.7;0;0"/>` +
    `</circle>` +
    `<circle data-collision-burst="true" cx="${num(x)}" cy="${num(y)}" r="2" fill="none" stroke="${esc(ringColor)}" stroke-width="1.6" opacity="0">` +
    `<animate attributeName="r" dur="${dur.toFixed(2)}s" repeatCount="indefinite" keyTimes="${kts}" values="2;2;${num(radius * 0.55)};${num(radius * 1.15)};${num(radius * 1.55)};${num(radius * 1.55)}"/>` +
    `<animate attributeName="opacity" dur="${dur.toFixed(2)}s" repeatCount="indefinite" keyTimes="${kts}" values="0;0;0.98;0.65;0;0"/>` +
    `</circle>`;

  if (withShards) {
    const dirs: [number, number][] = [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ];
    for (const [dx, dy] of dirs) {
      const dist = radius * 1.25;
      html +=
        `<rect x="${num(x - 1.3)}" y="${num(y - 1.3)}" width="2.6" height="2.6" rx="0.7" fill="${esc(shardColor)}" opacity="0">` +
        `<animateTransform attributeName="transform" type="translate" dur="${dur.toFixed(2)}s" repeatCount="indefinite" keyTimes="${kts}" values="0,0;0,0;0,0;${num(dx * dist * 0.65)},${num(dy * dist * 0.65)};${num(dx * dist)},${num(dy * dist)};${num(dx * dist)},${num(dy * dist)}"/>` +
        `<animate attributeName="opacity" dur="${dur.toFixed(2)}s" repeatCount="indefinite" keyTimes="${kts}" values="0;0;1;0.8;0;0"/>` +
        `</rect>`;
    }
  }
  return html;
}

/**
 * Renders a projectile whose leading tip arrives cleanly at yEnd at exact timestamp tHit.
 */
function renderProjectile(
  x: number,
  yLaunchTip: number,
  yHitTip: number,
  tLaunch: number,
  tHit: number,
  dur: number,
  color: string,
  width = 2.6,
  height = 10,
): string {
  const tl = Math.max(0.005, Math.min(0.93, tLaunch));
  const th = Math.max(tl + 0.008, Math.min(0.965, tHit));
  // Because rect `y` is its top edge and projectiles travel upward (yHitTip < yLaunchTip),
  // rect top = tip Y!
  return (
    `<rect data-collision-shot="true" x="${num(x - width / 2)}" y="${num(yLaunchTip)}" width="${num(width)}" height="${num(height)}" rx="${num(width / 2)}" fill="${esc(color)}" opacity="0">` +
    `<animate attributeName="y" dur="${dur.toFixed(2)}s" repeatCount="indefinite" keyTimes="0;${kt(tl)};${kt(th)};1" values="${num(yLaunchTip)};${num(yLaunchTip)};${num(yHitTip)};${num(yHitTip)}"/>` +
    `<animate attributeName="opacity" dur="${dur.toFixed(2)}s" repeatCount="indefinite" keyTimes="0;${kt(tl - 0.002)};${kt(tl)};${kt(th)};${kt(Math.min(1, th + 0.003))};1" values="0;0;1;1;0;0"/>` +
    `</rect>`
  );
}

/**
 * Renders the commit grid with exact collision-triggered flash, scale pop & clear/pulse.
 * Empty cells (level 0) never receive `data-hit-time`.
 */
function renderCommitGrid(
  weeks: ContributionDay[][],
  gx0: number,
  gy0: number,
  step: number,
  cell: number,
  primary: string,
  secondary: string,
  tertiary: string,
  emptyCell: string,
  animate: boolean,
  hitTimes: Map<string, number>,
  dur: number,
  opts?: {
    dimFloor?: number;
    baseScale?: number;
    flashColor?: string;
    afterFlashColor?: string;
    mode?: "clear" | "pulse";
    pulseAlive?: boolean;
  },
): string {
  const dimFloor = opts?.dimFloor ?? 0.07;
  const baseScale = opts?.baseScale ?? 1;
  const flashColor = esc(opts?.flashColor ?? "#ffffff");
  const afterFlashColor = esc(opts?.afterFlashColor ?? "#fbbf24");
  const safeEmpty = esc(emptyCell);
  const safePrimary = esc(primary);
  const safeSecondary = esc(secondary);
  const safeTertiary = esc(tertiary);
  const cellStr = num(cell);
  const durStr = dur.toFixed(2);
  const dimFloorStr = dimFloor.toFixed(2);
  const mode = opts?.mode ?? "clear";
  const out: string[] = [];

  for (let c = 0; c < weeks.length; c++) {
    const wk = weeks[c] || [];
    const xStr = num(gx0 + c * step);
    const maxR = Math.min(7, wk.length);
    for (let r = 0; r < maxR; r++) {
      const lvl = wk[r]?.level ?? 0;
      const yStr = num(gy0 + r * step);
      out.push(
        `<rect x="${xStr}" y="${yStr}" width="${cellStr}" height="${cellStr}" rx="3" fill="${safeEmpty}"/>`,
      );
      if (lvl === 0) continue;

      const { fill, opacity } = commitColor(lvl, safePrimary, safeSecondary, safeTertiary);
      const op = opacity * baseScale;
      const opStr = op.toFixed(2);
      const key = `${c},${r}`;
      const hitT = hitTimes.get(key);

      if (animate && hitT !== undefined) {
        const t0 = Math.max(0.01, Math.min(0.92, hitT));
        const tPeak = Math.min(0.94, t0 + 0.008);
        const tGlow = Math.min(0.955, t0 + 0.02);
        const tPost = Math.min(0.972, t0 + 0.036);
        const kts = `0;${kt(t0 - 0.004)};${kt(tPeak)};${kt(tGlow)};${kt(tPost)};0.988;1`;

        const opAnim =
          mode === "pulse"
            ? `<animate attributeName="opacity" dur="${durStr}s" repeatCount="indefinite" keyTimes="${kts}" values="${opStr};${opStr};1;1;${opStr};${opStr};${opStr}"/>`
            : `<animate attributeName="opacity" dur="${durStr}s" repeatCount="indefinite" keyTimes="${kts}" values="${opStr};${opStr};1;0.85;${dimFloorStr};${dimFloorStr};${opStr}"/>`;
        const fillAnim =
          mode === "pulse"
            ? `<animate attributeName="fill" dur="${durStr}s" repeatCount="indefinite" keyTimes="${kts}" values="${fill};${fill};${flashColor};${afterFlashColor};${fill};${fill};${fill}"/>`
            : `<animate attributeName="fill" dur="${durStr}s" repeatCount="indefinite" keyTimes="${kts}" values="${fill};${fill};${flashColor};${afterFlashColor};${safeEmpty};${safeEmpty};${fill}"/>`;
        out.push(
          `<rect data-commit-cell="${key}" data-hit-time="${t0.toFixed(4)}" x="${xStr}" y="${yStr}" width="${cellStr}" height="${cellStr}" rx="3" fill="${fill}" opacity="${opStr}">${opAnim}${fillAnim}</rect>`,
        );
      } else {
        out.push(
          `<rect data-commit-cell="${key}" x="${xStr}" y="${yStr}" width="${cellStr}" height="${cellStr}" rx="3" fill="${fill}" opacity="${opStr}"/>`,
        );
      }
    }
  }
  return out.join("");
}

export function renderContributionGame(opts: ContributionGameOptions): string {
  const game: ContributionGame = opts.game ?? "snake";
  const weeks = opts.weeks.slice(-(opts.maxWeeks ?? 34));
  const w = Math.max(240, opts.width);
  const h = Math.max(130, opts.height);
  const dur = Math.max(4, opts.duration || 18);
  const { primary, secondary, tertiary, emptyCell, animate } = opts;
  const uid = opts.id.replace(/[^a-zA-Z0-9_-]/g, "");

  // ── 1. FIGHTER JET: Smooth column flight → lock-on laser → leading-tip hit → shockwave + debris ──
  if (game === "fighter_jet") {
    const { step, cell, gridW, gridH, gx0, gy0 } = gridMetrics(w, h, weeks.length, 32, 34, 22);
    const { all: commitCells, byCol, totalCount } = collectCells(weeks, gx0, gy0, step, cell);
    const activeCols = byCol
      .map((cells, c) => ({ c, cells: [...cells].sort((a, b) => b.r - a.r) }))
      .filter((entry) => entry.cells.length > 0);
    const jetY = gy0 + gridH + 17;
    const hitTimes = new Map<string, number>();
    const jetMoves: [number, string][] = [];
    const shots: string[] = [];
    const bursts: string[] = [];

    // Compute proportional weights: flight distance between columns + firing each commit target
    const colTravelWeight = activeCols.map((col, idx) => {
      if (idx === 0) return 0;
      return Math.abs(col.cells[0]!.cx - activeCols[idx - 1]!.cells[0]!.cx) / Math.max(1, step);
    });
    const totalTravelUnits = colTravelWeight.reduce((a, b) => a + b, 0) * 0.45;
    const totalUnits = Math.max(1, totalTravelUnits + commitCells.length * 1.1);
    const scale = 0.89 / totalUnits;

    let cursor = 0.025;
    let burstUsed = 0;
    const startX = activeCols[0]?.cells[0]?.cx ?? gx0 + gridW / 2;
    jetMoves.push([0, `${num(startX)},${num(jetY)}`]);

    activeCols.forEach((col, colIdx) => {
      const colX = col.cells[0]!.cx;
      if (colIdx > 0) {
        cursor += colTravelWeight[colIdx]! * 0.45 * scale;
      }
      // Jet smoothly arrives at this real commit column BEFORE firing!
      jetMoves.push([Math.min(0.92, cursor), `${num(colX)},${num(jetY)}`]);

      for (const target of col.cells) {
        const distFrac = Math.max(0.15, (jetY - target.cy) / Math.max(1, gridH + 17));
        const travel = Math.min(0.036, Math.max(0.012, distFrac * 0.038));
        const tLaunch = Math.min(0.915, cursor);
        const tHit = Math.min(0.955, tLaunch + travel);
        const { fill } = commitColor(target.lvl, primary, secondary, tertiary);
        hitTimes.set(`${target.c},${target.r}`, tHit);

        if (animate) {
          shots.push(
            renderProjectile(
              target.cx,
              jetY - 14,
              target.cy - 2,
              tLaunch,
              tHit,
              dur,
              target.lvl >= 3 ? "#fde047" : primary,
              2.6,
              10,
            ),
          );
          if (burstUsed < 22 && (target.lvl >= 2 || burstUsed % 2 === 0)) {
            bursts.push(
              renderCollisionExplosion(
                target.cx,
                target.cy,
                "#fbbf24",
                fill,
                tHit,
                dur,
                Math.max(7, cell * 0.85),
                target.lvl >= 3,
              ),
            );
            burstUsed++;
          }
        }
        cursor += 1.1 * scale;
      }
      // Hold jet aligned under column until last bolt leaves nose
      jetMoves.push([Math.min(0.94, cursor), `${num(colX)},${num(jetY)}`]);
    });

    const jetKf = buildKeyframes(jetMoves);
    const gridSvg = renderCommitGrid(
      weeks,
      gx0,
      gy0,
      step,
      cell,
      primary,
      secondary,
      tertiary,
      emptyCell,
      animate,
      hitTimes,
      dur,
      { dimFloor: 0.06, flashColor: "#ffffff", afterFlashColor: "#fb923c", mode: "clear" },
    );

    const jetShape = `<g>
      <line x1="0" y1="-13" x2="0" y2="${num(-(gridH + 14))}" stroke="${esc(primary)}" stroke-opacity="0.14" stroke-width="1" stroke-dasharray="3 4"/>
      <polygon points="0,-13 4,-3 14,6 12,9 4,5 3,11 6,13 -6,13 -3,11 -4,5 -12,9 -14,6 -4,-3" fill="${esc(secondary)}" stroke="#071013" stroke-width="0.9"/>
      <polygon points="0,-9 2.4,2 -2.4,2" fill="#e6edf3"/>
      <rect x="-10" y="3" width="2.6" height="5" rx="1" fill="${esc(tertiary)}"/>
      <rect x="7.4" y="3" width="2.6" height="5" rx="1" fill="${esc(tertiary)}"/>
      <polygon points="-3.2,12 0,19 3.2,12" fill="#fb923c">
        ${animate ? `<animate attributeName="points" dur="0.18s" repeatCount="indefinite" values="-3.2,12 0,21 3.2,12;-2.6,12 0,15 2.6,12;-3.2,12 0,21 3.2,12"/>` : ""}
      </polygon>
      <polygon points="-1.6,12 0,16 1.6,12" fill="#fde047"/>
    </g>`;

    const jetEl = animate
      ? `<g transform="translate(${num(startX)}, ${num(jetY)})"><animateTransform attributeName="transform" type="translate" dur="${dur.toFixed(2)}s" repeatCount="indefinite" keyTimes="${jetKf.keyTimes}" values="${jetKf.values}"/>${jetShape}</g>`
      : `<g transform="translate(${num(startX)}, ${num(jetY)})">${jetShape}</g>`;

    return (
      `<g data-contribution-game="fighter_jet" data-commit-targets="${commitCells.length}">` +
      renderHeader(opts, game, `targets: ${commitCells.length} · ${totalCount} commits`) +
      gridSvg +
      shots.join("") +
      bursts.join("") +
      jetEl +
      `</g>`
    );
  }

  // ── 2. SPACE INVADERS: Dedicated top UFO & bottom turret lanes + real alien commit explosions ──
  if (game === "space_invaders") {
    const { step, cell, gridW, gridH, gx0, gy0 } = gridMetrics(w, h, weeks.length, 30, 42, 22);
    const { all: commitCells, byCol, totalCount } = collectCells(weeks, gx0, gy0, step, cell);
    const activeCols = byCol
      .map((cells, c) => ({ c, cells }))
      .filter((entry) => entry.cells.length > 0);

    // Zig-zag bottom-to-top alien row clearing order
    const targets: CommitCell[] = [];
    for (let r = 6; r >= 0; r--) {
      const row = commitCells.filter((it) => it.r === r);
      if ((6 - r) % 2 === 1) row.reverse();
      targets.push(...row);
    }

    const cannonY = gy0 + gridH + 17;
    const hitTimes = new Map<string, number>();
    const cannonMoves: [number, string][] = [];
    const shots: string[] = [];
    const bursts: string[] = [];

    const travelWeights = targets.map((tCell, idx) =>
      idx === 0 ? 0 : Math.abs(tCell.cx - targets[idx - 1]!.cx) / Math.max(1, step),
    );
    const totalUnits = Math.max(
      1,
      travelWeights.reduce((a, b) => a + b, 0) * 0.28 + targets.length * 1.15,
    );
    const scale = 0.88 / totalUnits;
    const startX = targets[0]?.cx ?? gx0 + gridW / 2;
    cannonMoves.push([0, `${num(startX)},${num(cannonY)}`]);

    let cursor = 0.025;
    let burstCount = 0;
    targets.forEach((tCell, idx) => {
      if (idx > 0) cursor += travelWeights[idx]! * 0.28 * scale;
      cannonMoves.push([Math.min(0.92, cursor), `${num(tCell.cx)},${num(cannonY)}`]);
      const distFrac = Math.max(0.15, (cannonY - tCell.cy) / Math.max(1, gridH + 17));
      const travel = Math.min(0.032, Math.max(0.011, distFrac * 0.036));
      const tLaunch = Math.min(0.915, cursor);
      const tHit = Math.min(0.955, tLaunch + travel);
      const { fill } = commitColor(tCell.lvl, primary, secondary, tertiary);
      hitTimes.set(`${tCell.c},${tCell.r}`, tHit);
      if (animate) {
        shots.push(renderProjectile(tCell.cx, cannonY - 11, tCell.cy - 2, tLaunch, tHit, dur, secondary, 2.8, 9));
        if (burstCount < 24 && (tCell.lvl >= 2 || burstCount % 2 === 0)) {
          bursts.push(
            renderCollisionExplosion(
              tCell.cx,
              tCell.cy,
              "#f43f5e",
              fill,
              tHit,
              dur,
              Math.max(7, cell * 0.88),
              tCell.lvl >= 3,
            ),
          );
          burstCount++;
        }
      }
      cursor += 1.15 * scale;
      cannonMoves.push([Math.min(0.94, cursor), `${num(tCell.cx)},${num(cannonY)}`]);
    });

    const cannonKf = buildKeyframes(cannonMoves);
    const gridSvg = renderCommitGrid(
      weeks,
      gx0,
      gy0,
      step,
      cell,
      primary,
      secondary,
      tertiary,
      emptyCell,
      animate,
      hitTimes,
      dur,
      { dimFloor: 0.05, flashColor: "#ffffff", afterFlashColor: "#f43f5e", mode: "clear" },
    );

    // Patrolling mothership UFO above populated columns
    const ufoMinX = activeCols[0]?.cells[0]?.cx ?? gx0 + 20;
    const ufoMaxX = activeCols[activeCols.length - 1]?.cells[0]?.cx ?? gx0 + gridW - 20;
    const ufoY = gy0 - 11;
    const ufo = `<g transform="translate(${num(ufoMinX)}, ${num(ufoY)})">
      ${animate ? `<animateTransform attributeName="transform" type="translate" dur="${(dur * 0.6).toFixed(2)}s" repeatCount="indefinite" values="${num(ufoMinX)},${num(ufoY)};${num(ufoMaxX)},${num(ufoY)};${num(ufoMinX)},${num(ufoY)}"/>` : ""}
      <ellipse cx="0" cy="0" rx="11" ry="4" fill="#f43f5e"/>
      <ellipse cx="0" cy="-2.2" rx="5.5" ry="3" fill="${esc(tertiary)}"/>
      <circle cx="-5.5" cy="0.6" r="1.1" fill="#fde047"/><circle cx="0" cy="1" r="1.1" fill="#fde047"/><circle cx="5.5" cy="0.6" r="1.1" fill="#fde047"/>
    </g>`;

    const cannon = `<g transform="translate(${num(startX)}, ${num(cannonY)})">
      ${animate ? `<animateTransform attributeName="transform" type="translate" dur="${dur.toFixed(2)}s" repeatCount="indefinite" keyTimes="${cannonKf.keyTimes}" values="${cannonKf.values}"/>` : ""}
      <rect x="-11" y="0" width="22" height="6.5" rx="1.5" fill="${esc(primary)}"/>
      <rect x="-5" y="-3.5" width="10" height="4.5" rx="1" fill="${esc(primary)}"/>
      <rect x="-1.6" y="-8.5" width="3.2" height="6" rx="1" fill="#e6edf3"/>
    </g>`;

    return (
      `<g data-contribution-game="space_invaders" data-commit-targets="${targets.length}">` +
      renderHeader(opts, game, `aliens: ${targets.length} · ${totalCount} commits`) +
      gridSvg +
      ufo +
      shots.join("") +
      bursts.join("") +
      cannon +
      `</g>`
    );
  }

  // ── 3. BREAKOUT BRICKS: Constant-speed arc-length ball bouncing face-to-face off REAL commit bricks ──
  if (game === "breakout") {
    const { step, cell, gridW, gridH, gx0, gy0 } = gridMetrics(w, h, weeks.length, 28, 34, 22);
    const { all: commitCells, totalCount } = collectCells(weeks, gx0, gy0, step, cell);
    const ballR = Math.max(3.6, Math.min(4.8, cell * 0.34));
    const paddleY = gy0 + gridH + 14;
    const bounceY = paddleY - ballR;

    // Only real commit bricks struck directly by the ball break (zero phantom clears!)
    const hitBricks = [...commitCells]
      .sort((a, b) => (a.r === b.r ? a.c - b.c : b.r - a.r))
      .slice(0, Math.min(24, commitCells.length));

    const startX = hitBricks[0]?.cx ?? gx0 + gridW / 2;
    const rawPts: { x: number; y: number; kind: "launch" | "brick" | "paddle"; brick?: CommitCell }[] = [
      { x: startX, y: bounceY, kind: "launch" },
    ];

    hitBricks.forEach((b, i) => {
      // Exact bottom face contact: ball center touches brick's bottom edge cleanly!
      rawPts.push({ x: b.cx, y: Math.min(bounceY - 8, b.y + cell + ballR * 0.55), kind: "brick", brick: b });
      const next = hitBricks[i + 1];
      const returnX = next ? Math.max(gx0 + 18, Math.min(gx0 + gridW - 18, (b.cx + next.cx) / 2)) : startX;
      rawPts.push({ x: returnX, y: bounceY, kind: "paddle" });
    });

    const { ts } = parameterizeByArcLength(rawPts, 0.015, 0.96);
    const hitTimes = new Map<string, number>();
    const ballKeyPts: [number, string][] = [];
    const padKeyPts: [number, string][] = [];
    const bursts: string[] = [];

    rawPts.forEach((pt, idx) => {
      const t = ts[idx]!;
      ballKeyPts.push([t, `${num(pt.x)},${num(pt.y)}`]);
      if (pt.kind === "launch" || pt.kind === "paddle") {
        padKeyPts.push([t, `${num(pt.x)},${num(paddleY)}`]);
        if (animate && pt.kind === "paddle") {
          bursts.push(renderCollisionExplosion(pt.x, paddleY, primary, "#e6edf3", t, dur, 6, false));
        }
      } else if (pt.kind === "brick" && pt.brick) {
        const b = pt.brick;
        const { fill } = commitColor(b.lvl, primary, secondary, tertiary);
        hitTimes.set(`${b.c},${b.r}`, t);
        if (animate) {
          bursts.push(
            renderCollisionExplosion(
              b.cx,
              b.cy,
              "#fde047",
              fill,
              t,
              dur,
              Math.max(7, cell * 0.9),
              true,
            ),
          );
        }
      }
    });

    const ballKf = buildKeyframes(ballKeyPts);
    const padKf = buildKeyframes(padKeyPts);
    const gridSvg = renderCommitGrid(
      weeks,
      gx0,
      gy0,
      step,
      cell,
      primary,
      secondary,
      tertiary,
      emptyCell,
      animate,
      hitTimes,
      dur,
      { dimFloor: 0.05, flashColor: "#ffffff", afterFlashColor: "#fde047", mode: "clear" },
    );

    const trail = animate
      ? [0.12, 0.06]
          .map(
            (lag, idx) =>
              `<circle cx="0" cy="0" r="${num(ballR * (0.58 + idx * 0.2))}" fill="${esc(idx === 0 ? secondary : "#fde047")}" opacity="${idx === 0 ? "0.28" : "0.48"}"><animateTransform attributeName="transform" type="translate" dur="${dur.toFixed(2)}s" begin="${(-lag).toFixed(2)}s" repeatCount="indefinite" keyTimes="${ballKf.keyTimes}" values="${ballKf.values}"/></circle>`,
          )
          .join("")
      : "";
    const ball = animate
      ? `<circle data-collision-ball="true" cx="0" cy="0" r="${num(ballR)}" fill="#fde047" stroke="${esc(primary)}" stroke-width="1.3"><animateTransform attributeName="transform" type="translate" dur="${dur.toFixed(2)}s" repeatCount="indefinite" keyTimes="${ballKf.keyTimes}" values="${ballKf.values}"/></circle>`
      : `<circle data-collision-ball="true" cx="${num(hitBricks[0]?.cx ?? startX)}" cy="${num(hitBricks[0]?.cy ?? gy0 + gridH * 0.5)}" r="${num(ballR)}" fill="#fde047" stroke="${esc(primary)}" stroke-width="1.3"/>`;

    const paddle = `<g transform="translate(${num(startX)}, ${num(paddleY)})">
      ${animate ? `<animateTransform attributeName="transform" type="translate" dur="${dur.toFixed(2)}s" repeatCount="indefinite" keyTimes="${padKf.keyTimes}" values="${padKf.values}"/>` : ""}
      <rect x="-28" y="0" width="56" height="6.5" rx="3.2" fill="${esc(primary)}"/>
      <rect x="-18" y="1.4" width="36" height="2" rx="1" fill="#e6edf3" opacity="0.7"/>
    </g>`;

    return (
      `<g data-contribution-game="breakout" data-commit-targets="${hitTimes.size}">` +
      renderHeader(opts, game, `bricks: ${hitTimes.size}/${commitCells.length} · ${totalCount} commits`) +
      gridSvg +
      bursts.join("") +
      paddle +
      trail +
      ball +
      `</g>`
    );
  }

  // ── 4. PAC-MAN MAZE: Paced orthogonal route eating real commit pellets right on mouth contact ──
  if (game === "pacman") {
    const { step, cell, gridW, gridH, gx0, gy0 } = gridMetrics(w, h, weeks.length, 16, 36, 22);
    const { all: commitCells, totalCount } = collectCells(weeks, gx0, gy0, step, cell);
    const pellets = [...commitCells].sort((a, b) =>
      a.c === b.c ? (a.c % 2 === 0 ? a.r - b.r : b.r - a.r) : a.c - b.c,
    );

    const waypoints: [number, number][] = [];
    let cumDist = 0;
    const pushPt = (x: number, y: number) => {
      const prev = waypoints[waypoints.length - 1];
      if (!prev) {
        waypoints.push([x, y]);
        return;
      }
      const d = Math.hypot(x - prev[0], y - prev[1]);
      if (d < 0.1) return;
      cumDist += d;
      waypoints.push([x, y]);
    };

    const pelletDists: { cell: CommitCell; dist: number }[] = [];
    for (const p of pellets) {
      const prev = waypoints[waypoints.length - 1];
      if (prev && Math.abs(prev[0] - p.cx) > 0.5 && Math.abs(prev[1] - p.cy) > 0.5) {
        pushPt(p.cx, prev[1]);
      }
      pushPt(p.cx, p.cy);
      pelletDists.push({ cell: p, dist: cumDist });
    }
    if (waypoints.length === 0) {
      pushPt(gx0 + cell / 2, gy0 + cell / 2);
      pushPt(gx0 + gridW - cell / 2, gy0 + cell / 2);
    }

    const totalDist = Math.max(1, cumDist);
    const pathD = "M " + waypoints.map(([x, y]) => `${num(x)} ${num(y)}`).join(" L ");
    const hitTimes = new Map<string, number>();
    const bursts: string[] = [];
    let burstCount = 0;

    for (const pd of pelletDists) {
      // Mouth contact offset so pellet pops cleanly inside Pac-Man's open jaw
      const eatDist = Math.max(0, pd.dist - cell * 0.14);
      const eatT = Math.max(0.01, Math.min(0.955, eatDist / totalDist));
      hitTimes.set(`${pd.cell.c},${pd.cell.r}`, eatT);
      if (animate && pd.cell.lvl >= 3 && burstCount < 20) {
        bursts.push(
          renderCollisionExplosion(
            pd.cell.cx,
            pd.cell.cy,
            "#fde047",
            pd.cell.lvl === 4 ? tertiary : secondary,
            eatT,
            dur,
            Math.max(6.5, cell * 0.8),
            pd.cell.lvl === 4,
          ),
        );
        burstCount++;
      }
    }

    const mazeNodes: string[] = [];
    for (let c = 0; c < weeks.length; c++) {
      const wk = weeks[c] || [];
      for (let r = 0; r < Math.min(7, wk.length); r++) {
        const lvl = wk[r]?.level ?? 0;
        const x = gx0 + c * step;
        const y = gy0 + r * step;
        mazeNodes.push(
          `<rect x="${num(x)}" y="${num(y)}" width="${num(cell)}" height="${num(cell)}" rx="3" fill="${esc(emptyCell)}" stroke="${esc(secondary)}" stroke-opacity="${lvl === 0 ? "0.14" : "0"}" stroke-width="0.7"/>`,
        );
        if (lvl > 0) {
          const { fill, opacity } = commitColor(lvl, primary, secondary, tertiary);
          const rad =
            lvl >= 4
              ? Math.max(3.4, cell * 0.36)
              : lvl >= 2
                ? Math.max(2.4, cell * 0.25)
                : Math.max(1.8, cell * 0.18);
          const t = hitTimes.get(`${c},${r}`) ?? 0.5;
          const halo =
            lvl === 4
              ? `<circle cx="${num(x + cell / 2)}" cy="${num(y + cell / 2)}" r="${num(rad + 2)}" fill="none" stroke="${esc(fill)}" stroke-opacity="0.45" stroke-width="0.9">${animate ? `<animate attributeName="opacity" dur="${dur.toFixed(2)}s" repeatCount="indefinite" keyTimes="0;${kt(t - 0.004)};${kt(t + 0.008)};0.985;1" values="0.5;0.5;0;0;0.5"/>` : ""}</circle>`
              : "";
          mazeNodes.push(
            `${halo}<circle data-commit-cell="${c},${r}" data-hit-time="${t.toFixed(4)}" cx="${num(x + cell / 2)}" cy="${num(y + cell / 2)}" r="${num(rad)}" fill="${esc(fill)}" opacity="${opacity.toFixed(2)}">` +
              (animate
                ? `<animate attributeName="r" dur="${dur.toFixed(2)}s" repeatCount="indefinite" keyTimes="0;${kt(t - 0.005)};${kt(t)};${kt(Math.min(0.98, t + 0.01))};0.985;1" values="${num(rad)};${num(rad)};${num(rad * 1.45)};0;0;${num(rad)}"/>` +
                  `<animate attributeName="opacity" dur="${dur.toFixed(2)}s" repeatCount="indefinite" keyTimes="0;${kt(t - 0.005)};${kt(t + 0.008)};0.985;1" values="${opacity.toFixed(2)};${opacity.toFixed(2)};0;0;${opacity.toFixed(2)}"/>`
                : "") +
              `</circle>`,
          );
        }
      }
    }

    const rail = `<path d="${pathD}" fill="none" stroke="${esc(primary)}" stroke-opacity="0.18" stroke-width="1.4" stroke-dasharray="2 3"/>`;
    const pacR = Math.max(6.4, cell * 0.54);
    const pacEl = `<g${animate ? "" : ` transform="translate(${num(waypoints[0]![0])}, ${num(waypoints[0]![1])})"`}>
      <circle r="${num(pacR)}" fill="#fde047"/>
      <polygon points="0,0 ${num(pacR + 1.5)},${num(-pacR * 0.72)} ${num(pacR + 1.5)},${num(pacR * 0.72)}" fill="${esc(emptyCell)}">
        ${animate ? `<animate attributeName="points" dur="0.28s" repeatCount="indefinite" values="0,0 ${num(pacR + 1.5)},${num(-pacR * 0.72)} ${num(pacR + 1.5)},${num(pacR * 0.72)};0,0 ${num(pacR + 1.5)},-0.4 ${num(pacR + 1.5)},0.4;0,0 ${num(pacR + 1.5)},${num(-pacR * 0.72)} ${num(pacR + 1.5)},${num(pacR * 0.72)}"/>` : ""}
      </polygon>
      ${animate ? `<animateMotion dur="${dur.toFixed(2)}s" repeatCount="indefinite" calcMode="paced" rotate="auto" path="${pathD}"/>` : ""}
    </g>`;

    const ghostSvg = (col: string, lag: number, sx: number, sy: number) =>
      `<g${animate ? "" : ` transform="translate(${num(sx)}, ${num(sy)})"`}>` +
      `<path d="M -5.8 5.4 L -5.8 -1 A 5.8 5.8 0 0 1 5.8 -1 L 5.8 5.4 L 3.4 3.5 L 1.7 5.4 L 0 3.5 L -1.7 5.4 L -3.4 3.5 Z" fill="${esc(col)}"/>` +
      `<circle cx="-2.1" cy="-1.2" r="1.6" fill="#fff"/><circle cx="2.1" cy="-1.2" r="1.6" fill="#fff"/>` +
      `<circle cx="-1.5" cy="-1.2" r="0.8" fill="#0f172a"/><circle cx="2.7" cy="-1.2" r="0.8" fill="#0f172a"/>` +
      (animate
        ? `<animateMotion dur="${dur.toFixed(2)}s" begin="${(-lag).toFixed(2)}s" repeatCount="indefinite" calcMode="paced" path="${pathD}"/>`
        : "") +
      `</g>`;

    return (
      `<g data-contribution-game="pacman" data-commit-targets="${pellets.length}">` +
      renderHeader(opts, game, `pellets: ${pellets.length} · ${totalCount} commits`) +
      rail +
      mazeNodes.join("") +
      bursts.join("") +
      pacEl +
      ghostSvg("#f43f5e", Math.min(1.3, dur * 0.075), waypoints[0]![0] - 18, waypoints[0]![1]) +
      ghostSvg(secondary, Math.min(2.4, dur * 0.135), waypoints[0]![0] - 32, waypoints[0]![1]) +
      `</g>`
    );
  }

  // ── 5. RETRO PONG: Constant-speed arc-length rally hitting REAL commit bumpers & synced paddles ──
  if (game === "pong") {
    const { cols, step, cell, gridW, gridH, gx0, gy0 } = gridMetrics(w, h, weeks.length, 16, 36, 34);
    const { all: commitCells, totalCount } = collectCells(weeks, gx0, gy0, step, cell);
    const pDur = Math.max(5, dur * 0.6);
    const ballR = Math.max(3.6, Math.min(4.8, cell * 0.34));
    const lx = gx0 - 12;
    const rx = gx0 + gridW + 6;
    const leftBounceX = lx + 6.5 + ballR;
    const rightBounceX = rx - ballR;
    const padH = 30;
    const clampPadY = (cy: number) => Math.max(gy0, Math.min(gy0 + gridH - padH, cy - padH / 2));

    // Pick evenly spaced real commit targets across the interior columns (preferring high-level commits!)
    const interior = commitCells.filter((c) => c.c >= 1 && c.c <= cols - 2);
    const source = interior.length > 0 ? interior : commitCells;
    const sorted = [...source].sort((a, b) => a.c - b.c || b.lvl - a.lvl);
    const stepPick = Math.max(1, Math.floor(sorted.length / 10));
    const chosen = sorted.filter((_, idx) => idx % stepPick === 0).slice(0, 10);

    const rawPts: { x: number; y: number; kind: "left" | "right" | "commit"; cell?: CommitCell }[] = [];
    const firstY = chosen[0]?.cy ?? gy0 + gridH / 2;
    rawPts.push({ x: leftBounceX, y: firstY, kind: "left" });

    chosen.forEach((item, i) => {
      const fromLeft = i % 2 === 0;
      const bounceX = fromLeft ? rightBounceX : leftBounceX;
      const offset = ((i % 3) - 1) * (cell * 1.1);
      const endY = Math.max(gy0 + 8, Math.min(gy0 + gridH - 8, item.cy + offset));
      rawPts.push({ x: item.cx, y: item.cy, kind: "commit", cell: item });
      rawPts.push({ x: bounceX, y: endY, kind: fromLeft ? "right" : "left" });
    });

    const { ts } = parameterizeByArcLength(rawPts, 0, 1);
    const hitTimes = new Map<string, number>();
    const ballKeyPts: [number, string][] = [];
    const leftPadPts: [number, string][] = [];
    const rightPadPts: [number, string][] = [];
    const bursts: string[] = [];

    rawPts.forEach((pt, idx) => {
      const t = ts[idx]!;
      ballKeyPts.push([t, `${num(pt.x)},${num(pt.y)}`]);
      if (pt.kind === "left") {
        leftPadPts.push([t, num(clampPadY(pt.y))]);
        if (animate && idx > 0) {
          bursts.push(renderCollisionExplosion(lx + 6.5, pt.y, primary, "#e6edf3", t, pDur, 6, false));
        }
      } else if (pt.kind === "right") {
        rightPadPts.push([t, num(clampPadY(pt.y))]);
        if (animate) {
          bursts.push(renderCollisionExplosion(rx, pt.y, secondary, "#e6edf3", t, pDur, 6, false));
        }
      } else if (pt.kind === "commit" && pt.cell) {
        const { fill } = commitColor(pt.cell.lvl, primary, secondary, tertiary);
        hitTimes.set(`${pt.cell.c},${pt.cell.r}`, Math.max(0.01, Math.min(0.96, t)));
        if (animate) {
          bursts.push(
            renderCollisionExplosion(
              pt.cell.cx,
              pt.cell.cy,
              "#e6edf3",
              fill,
              t,
              pDur,
              Math.max(7.5, cell * 0.95),
              true,
            ),
          );
        }
      }
    });

    const ballKf = buildKeyframes(ballKeyPts);
    const lKf = buildKeyframes(leftPadPts);
    const rKf = buildKeyframes(rightPadPts.length ? rightPadPts : [[0, num(clampPadY(firstY))]]);
    const netX = gx0 + gridW / 2;

    const gridSvg = renderCommitGrid(
      weeks,
      gx0,
      gy0,
      step,
      cell,
      primary,
      secondary,
      tertiary,
      emptyCell,
      animate,
      hitTimes,
      pDur,
      { baseScale: 0.72, flashColor: "#ffffff", afterFlashColor: secondary, mode: "pulse" },
    );

    const net = `<line x1="${num(netX)}" y1="${num(gy0)}" x2="${num(netX)}" y2="${num(gy0 + gridH)}" stroke="${esc(opts.label)}" stroke-width="1.8" stroke-dasharray="5 6" opacity="0.4"/>`;
    const padL = `<rect x="${num(lx)}" y="${num(clampPadY(firstY))}" width="6.5" height="${padH}" rx="3.2" fill="${esc(primary)}">${animate ? `<animate attributeName="y" dur="${pDur.toFixed(2)}s" repeatCount="indefinite" keyTimes="${lKf.keyTimes}" values="${lKf.values}"/>` : ""}</rect>`;
    const padR = `<rect x="${num(rx)}" y="${num(clampPadY(firstY))}" width="6.5" height="${padH}" rx="3.2" fill="${esc(secondary)}">${animate ? `<animate attributeName="y" dur="${pDur.toFixed(2)}s" repeatCount="indefinite" keyTimes="${rKf.keyTimes}" values="${rKf.values}"/>` : ""}</rect>`;
    const trail = animate
      ? [0.1, 0.05]
          .map(
            (lag, idx) =>
              `<circle cx="0" cy="0" r="${num(ballR * (0.55 + idx * 0.22))}" fill="${esc(idx === 0 ? tertiary : secondary)}" opacity="${idx === 0 ? "0.26" : "0.46"}"><animateTransform attributeName="transform" type="translate" dur="${pDur.toFixed(2)}s" begin="${(-lag).toFixed(2)}s" repeatCount="indefinite" keyTimes="${ballKf.keyTimes}" values="${ballKf.values}"/></circle>`,
          )
          .join("")
      : "";
    const ball = animate
      ? `<circle data-collision-ball="true" cx="0" cy="0" r="${num(ballR)}" fill="#e6edf3" stroke="${esc(tertiary)}" stroke-width="1.4"><animateTransform attributeName="transform" type="translate" dur="${pDur.toFixed(2)}s" repeatCount="indefinite" keyTimes="${ballKf.keyTimes}" values="${ballKf.values}"/></circle>`
      : `<circle data-collision-ball="true" cx="${num(chosen[0]?.cx ?? netX)}" cy="${num(chosen[0]?.cy ?? gy0 + gridH / 2)}" r="${num(ballR)}" fill="#e6edf3" stroke="${esc(tertiary)}" stroke-width="1.4"/>`;

    const score =
      `<text x="${num(netX - 24)}" y="${num(gy0 + 17)}" text-anchor="end" fill="${esc(primary)}" font-family="${esc(opts.fontFamily)}" font-size="13.5" font-weight="800" opacity="0.82">${String(totalCount).padStart(2, "0")}</text>` +
      `<text x="${num(netX + 24)}" y="${num(gy0 + 17)}" text-anchor="start" fill="${esc(secondary)}" font-family="${esc(opts.fontFamily)}" font-size="13.5" font-weight="800" opacity="0.82">${String(chosen.length).padStart(2, "0")}</text>`;

    return (
      `<g data-contribution-game="pong" id="pg-${uid}" data-commit-targets="${chosen.length}">` +
      renderHeader(opts, game, `rally: ${chosen.length} hits · ${totalCount} commits`) +
      gridSvg +
      net +
      score +
      bursts.join("") +
      padL +
      padR +
      trail +
      ball +
      `</g>`
    );
  }

  // ── 6. DEFAULT: Classic Commit Snake ──
  const { cols, step, cell, gx0, gy0 } = gridMetrics(w, h, weeks.length, 16, 36, 22);
  const { all: commitCells, totalCount } = collectCells(weeks, gx0, gy0, step, cell);
  const route: [number, number][] = [];
  for (let c = 0; c < cols; c++) {
    if (c % 2 === 0) for (let ri = 0; ri < 7; ri++) route.push([c, ri]);
    else for (let ri = 6; ri >= 0; ri--) route.push([c, ri]);
  }
  const idxMap = new Map(route.map((pt, i) => [`${pt[0] ?? 0},${pt[1] ?? 0}`, i]));
  const totalSteps = Math.max(1, route.length - 1);
  const pathD =
    "M " +
    route
      .map(([c, ri]) => `${num(gx0 + c * step + cell / 2)} ${num(gy0 + ri * step + cell / 2)}`)
      .join(" L ");
  const hitTimes = new Map<string, number>();
  for (const item of commitCells) {
    hitTimes.set(
      `${item.c},${item.r}`,
      Math.max(0.01, Math.min(0.95, (idxMap.get(`${item.c},${item.r}`) ?? 0) / totalSteps)),
    );
  }
  const gridSvg = renderCommitGrid(
    weeks,
    gx0,
    gy0,
    step,
    cell,
    primary,
    secondary,
    tertiary,
    emptyCell,
    animate,
    hitTimes,
    dur,
    { dimFloor: 0.08, flashColor: "#ffffff", afterFlashColor: "#fde047", mode: "clear" },
  );
  const segs = animate
    ? [
        [0.52, 3.0, tertiary],
        [0.36, 3.6, secondary],
        [0.18, 4.3, primary],
        [0.0, 5.2, primary],
      ]
        .map(
          ([lag, rad, col]) =>
            `<rect x="${-Number(rad)}" y="${-Number(rad)}" width="${Number(rad) * 2}" height="${Number(rad) * 2}" rx="2.4" fill="${esc(col)}"><animateMotion dur="${dur.toFixed(2)}s" begin="${-Number(lag)}s" repeatCount="indefinite" calcMode="paced" path="${pathD}"/></rect>`,
        )
        .join("")
    : "";
  return (
    `<g data-contribution-game="snake" data-commit-targets="${commitCells.length}">` +
    renderHeader(opts, game, `${totalCount} commits · ${dur.toFixed(1)}s / loop`) +
    gridSvg +
    segs +
    `</g>`
  );
}
