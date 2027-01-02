import type { ContributionDay } from '@/types/skin';

type Point = [number, number];
interface CityOptions {
  id: string;
  width: number;
  height: number;
  weeks: ContributionDay[][];
  primary: string;
  secondary: string;
  tertiary: string;
  base: string;
  label: string;
  fontFamily?: string;
}

const ESC_RE = /[&<"'>]/;
const escape = (value: string) =>
  !ESC_RE.test(value)
    ? value
    : value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/"/g, '&quot;')
        .replace(/>/g, '&gt;');

const pt = (x: number, y: number) => `${x.toFixed(2)},${y.toFixed(2)}`;
const polygon = (points: Point[]) => {
  let out = '';
  for (let i = 0; i < points.length; i++) {
    const p = points[i]!;
    out += i === 0 ? `${p[0].toFixed(2)},${p[1].toFixed(2)}` : ` ${p[0].toFixed(2)},${p[1].toFixed(2)}`;
  }
  return out;
};

function hashStr(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function renderCar(
  id: string,
  pathD: string,
  dur: number,
  begin: number,
  bodyColor: string,
  reverse = false,
): string {
  const keyPts = reverse ? 'keyPoints="1;0" keyTimes="0;1" calcMode="linear"' : '';
  return (
    `<g data-city-car="true" data-car-id="${id}">` +
    `<polygon points="4,-2.2 13,-4.2 13,4.2 4,2.2" fill="#fef08a" opacity="0.28"/>` +
    `<rect x="-5.5" y="-2.2" width="10" height="4.4" rx="1.6" fill="${bodyColor}" stroke="#071013" stroke-width="0.45"/>` +
    `<rect x="-2.2" y="-1.5" width="4.4" height="3" rx="0.8" fill="#0f172a" opacity="0.72"/>` +
    `<circle cx="4.6" cy="-1.2" r="0.9" fill="#fef9c3"/>` +
    `<circle cx="4.6" cy="1.2" r="0.9" fill="#fef9c3"/>` +
    `<circle cx="-5.2" cy="-1.1" r="0.85" fill="#fb7185"/>` +
    `<circle cx="-5.2" cy="1.1" r="0.85" fill="#fb7185"/>` +
    `<animateMotion dur="${dur.toFixed(1)}s" begin="${begin.toFixed(1)}s" repeatCount="indefinite" rotate="auto" ${keyPts} path="${pathD}"/>` +
    `</g>`
  );
}

/** Realistic, depth-sorted, glowing architectural skyline with animated street traffic for both scene and block SVGs. */
export function renderContributionCity(options: CityOptions): string {
  const { width: w, height: h } = options;
  const uid = options.id.replace(/[^a-zA-Z0-9_-]/g, '');
  const weeks = options.weeks.slice(-52);
  const cols = Math.min(26, Math.max(1, weeks.length));
  const rows = weeks.length > 26 ? 15 : 7;

  // Compute exact non-clipping isometric bounds so tall skyscrapers, spires & front road cars stay framed
  const clipTop = 34;
  const clipBottom = h - 28;
  const clipH = Math.max(80, clipBottom - clipTop);
  const sx = Math.max(1, (w - 68) / (cols + rows + 1));
  const towerMax = Math.max(20, Math.min(104, clipH * (clipH > 160 ? 0.42 : 0.34)));
  const origin: Point = [34 + (rows + 0.8) * sx, clipTop + 10 + towerMax * 1.18];
  const diamondH = Math.max(28, clipBottom - origin[1] - 14);
  const sy = Math.max(0.5, diamondH / (cols + rows + 1));
  const project = (col: number, row: number, z = 0): Point => [
    origin[0] + (col - row) * sx,
    origin[1] + (col + row) * sy - z,
  ];

  const primary = escape(options.primary);
  const secondary = escape(options.secondary);
  const tertiary = escape(options.tertiary);
  const base = escape(options.base);
  const label = escape(options.label);
  const cityFont = escape(options.fontFamily || 'monospace');

  const clip = `city-district-${uid}`;
  const glowSoftId = `city-glow-soft-${uid}`;
  const glowStrongId = `city-glow-strong-${uid}`;
  const glowSkyId = `city-sky-${uid}`;
  const carGlowId = `city-car-glow-${uid}`;

  const corners = [
    project(-0.95, -0.95),
    project(cols - 0.05, -0.95),
    project(cols - 0.05, rows - 0.05),
    project(-0.95, rows - 0.05),
  ];
  const back = corners[0]!;
  const right = corners[1]!;
  const front = corners[2]!;
  const left = corners[3]!;

  const slabDepth = 10;
  const body: string[] = [
    `<defs>` +
      `<clipPath id="${clip}"><rect x="8" y="34" width="${Math.max(1, w - 16)}" height="${Math.max(1, h - 62)}" rx="6"/></clipPath>` +
      `<radialGradient id="${glowSkyId}" cx="50%" cy="38%" r="58%">` +
        `<stop offset="0%" stop-color="${tertiary}" stop-opacity="0.22"/>` +
        `<stop offset="52%" stop-color="${secondary}" stop-opacity="0.1"/>` +
        `<stop offset="100%" stop-color="${base}" stop-opacity="0"/>` +
      `</radialGradient>` +
      `<filter id="${glowSoftId}" x="-28%" y="-28%" width="156%" height="156%">` +
        `<feDropShadow dx="0" dy="0" stdDeviation="2.4" flood-color="${secondary}" flood-opacity="0.65"/>` +
      `</filter>` +
      `<filter id="${glowStrongId}" x="-40%" y="-40%" width="180%" height="180%">` +
        `<feDropShadow dx="0" dy="0" stdDeviation="4.4" flood-color="${tertiary}" flood-opacity="0.88"/>` +
      `</filter>` +
      `<filter id="${carGlowId}" x="-60%" y="-60%" width="220%" height="220%">` +
        `<feGaussianBlur stdDeviation="1.4" result="blur"/>` +
        `<feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>` +
      `</filter>` +
    `</defs>`,
    `<g clip-path="url(#${clip})" data-contribution-city="architectural" data-city-style="realistic">`,
    // Ambient atmospheric night skyline glow behind the district
    `<ellipse cx="${(w / 2).toFixed(1)}" cy="${(origin[1] + rows * sy * 0.2).toFixed(1)}" rx="${(w * 0.48).toFixed(1)}" ry="${(h * 0.42).toFixed(1)}" fill="url(#${glowSkyId})"/>`,
    // Floating ground drop shadow & beveled plinth sides
    `<polygon points="${polygon(corners.map(([x, y]) => [x + 8, y + slabDepth + 6]))}" fill="#020617" opacity="0.45"/>`,
    `<polygon points="${polygon([left, front, [front[0], front[1] + slabDepth], [left[0], left[1] + slabDepth]])}" fill="${primary}" opacity="0.3"/>`,
    `<polygon points="${polygon([right, front, [front[0], front[1] + slabDepth], [right[0], right[1] + slabDepth]])}" fill="${secondary}" opacity="0.42"/>`,
    `<polygon points="${polygon(corners)}" fill="${base}" stroke="${primary}" stroke-opacity="0.48" stroke-width="0.9"/>`,
  ];

  // Subtle city block street grid
  for (let col = 0; col <= cols; col++) {
    body.push(
      `<path d="M ${polygon([project(col - 0.5, -0.5)])} L ${polygon([project(col - 0.5, rows - 0.5)])}" stroke="${label}" stroke-opacity="0.11" stroke-width="0.5"/>`,
    );
  }
  for (let row = 0; row <= rows; row++) {
    body.push(
      `<path d="M ${polygon([project(-0.5, row - 0.5)])} L ${polygon([project(cols - 0.5, row - 0.5)])}" stroke="${label}" stroke-opacity="0.11" stroke-width="0.5"/>`,
    );
  }

  // Asphalt perimeter expressway & center avenue with dashed lane markings
  const drawRoad = (a: Point, b: Point, widthPx: number, dashColor: string) => {
    body.push(
      `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="#090d16" stroke-width="${widthPx.toFixed(1)}" stroke-linecap="round" opacity="0.88"/>` +
        `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${dashColor}" stroke-width="0.9" stroke-dasharray="4 5" opacity="0.62"/>`,
    );
  };

  const roadBackLeftA = project(-0.72, -0.6);
  const roadBackLeftB = project(-0.72, rows - 0.3);
  const roadFrontLeftA = project(-0.72, rows - 0.3);
  const roadFrontLeftB = project(cols - 0.3, rows - 0.3);
  const roadFrontRightA = project(cols - 0.3, -0.6);
  const roadFrontRightB = project(cols - 0.3, rows - 0.3);
  const roadBackRightA = project(-0.6, -0.72);
  const roadBackRightB = project(cols - 0.3, -0.72);

  drawRoad(roadBackLeftA, roadBackLeftB, 7.5, primary);
  drawRoad(roadBackRightA, roadBackRightB, 7.5, secondary);
  drawRoad(roadFrontLeftA, roadFrontLeftB, 9, secondary);
  drawRoad(roadFrontRightA, roadFrontRightB, 9, primary);

  const midRoadA = project(-0.6, 7);
  const midRoadB = project(cols - 0.25, 7);
  if (rows > 7) {
    drawRoad(midRoadA, midRoadB, 8.5, tertiary);
  }

  // Depth-sorted real contribution skyscrapers
  const days = weeks.flatMap((week, index) =>
    week.slice(0, 7).map((day, weekday) => ({
      day,
      col: index % 26,
      row: Math.floor(index / 26) * 8 + weekday,
    })),
  );
  days.sort((a, b) => a.col + a.row - (b.col + b.row) || a.col - b.col);
  const maxCount = Math.max(1, ...days.map(({ day }) => day.count));

  for (const { day, col, row } of days) {
    const level = Math.max(0, Math.min(4, day.level));
    const intensity = day.count > 0 ? Math.min(1, Math.pow(day.count / maxCount, 0.72)) : 0;
    // Much taller, more dramatic skyscraper silhouette driven by real commit count & level!
    const bh =
      level === 0
        ? 1.5
        : 8 + (level / 4) * towerMax * 0.56 + intensity * towerMax * 0.44;
    const f0 = project(col - 0.36, row - 0.36);
    const f1 = project(col + 0.36, row - 0.36);
    const f2 = project(col + 0.36, row + 0.36);
    const f3 = project(col - 0.36, row + 0.36);
    const r0x = f0[0], r0y = f0[1] - bh;
    const r1x = f1[0], r1y = f1[1] - bh;
    const r2x = f2[0], r2y = f2[1] - bh;
    const r3x = f3[0], r3y = f3[1] - bh;
    const sR0 = pt(r0x, r0y);
    const sR1 = pt(r1x, r1y);
    const sR2 = pt(r2x, r2y);
    const sR3 = pt(r3x, r3y);
    const sF1 = pt(f1[0], f1[1]);
    const sF2 = pt(f2[0], f2[1]);
    const sF3 = pt(f3[0], f3[1]);
    const roofPoly = `${sR0} ${sR1} ${sR2} ${sR3}`;
    const color = level >= 4 ? tertiary : level === 3 ? secondary : primary;
    const seed = hashStr(day.date);

    body.push(
      `<g data-city-day="${escape(day.date)}" data-city-height="${bh.toFixed(1)}" data-city-glow="${level}">` +
        `<title>${escape(day.date)} · ${day.count} contributions</title>`,
    );

    if (level === 0) {
      body.push(
        `<polygon points="${roofPoly}" fill="${label}" opacity="0.11" stroke="${label}" stroke-opacity="0.16" stroke-width="0.4"/>`,
      );
    } else {
      const glowFilter =
        level >= 4 ? ` filter="url(#${glowStrongId})"` : level >= 3 ? ` filter="url(#${glowSoftId})"` : '';
      const shx = sx * 0.38;
      const shy = sy * 0.52;
      // Cast ground shadow + glowing street reflection halo for active towers
      body.push(
        `<polygon points="${pt(f0[0] + shx, f0[1] + shy)} ${pt(f1[0] + shx, f1[1] + shy)} ${pt(f2[0] + shx, f2[1] + shy)} ${pt(f3[0] + shx, f3[1] + shy)}" fill="#020617" opacity="0.48"/>`,
      );
      if (level >= 3) {
        const [gx, gy] = project(col, row, 0);
        body.push(
          `<ellipse cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" rx="${(sx * 0.9).toFixed(1)}" ry="${(sy * 0.9).toFixed(1)}" fill="${color}" opacity="${(level === 4 ? 0.34 : 0.2).toFixed(2)}"/>`,
        );
      }

      // Main tower facades (left brighter, right deeper architectural shadow)
      const [rcx, rcy] = project(col, row, bh);
      const insetPoly =
        `${pt(rcx + (r0x - rcx) * 0.64, rcy + (r0y - rcy) * 0.64)} ` +
        `${pt(rcx + (r1x - rcx) * 0.64, rcy + (r1y - rcy) * 0.64)} ` +
        `${pt(rcx + (r2x - rcx) * 0.64, rcy + (r2y - rcy) * 0.64)} ` +
        `${pt(rcx + (r3x - rcx) * 0.64, rcy + (r3y - rcy) * 0.64)}`;
      const rightFace = `${sR1} ${sR2} ${sF2} ${sF1}`;
      const leftFace = `${sR3} ${sR2} ${sF2} ${sF3}`;
      body.push(
        `<g${glowFilter}>` +
          `<polygon points="${leftFace}" fill="${color}" opacity="${(0.68 + intensity * 0.32).toFixed(2)}"/>` +
          `<polygon points="${rightFace}" fill="${color}" opacity="${(0.56 + intensity * 0.28).toFixed(2)}"/>` +
          `<polygon points="${rightFace}" fill="#020617" opacity="0.42"/>` +
          `<polygon points="${roofPoly}" fill="${color}" stroke="#ffffff" stroke-opacity="${(0.18 + intensity * 0.42).toFixed(2)}" stroke-width="0.5"/>` +
          `<polygon points="${insetPoly}" fill="${base}" opacity="0.45"/>` +
          `<path d="M ${sR3} L ${sR2} L ${sR1}" fill="none" stroke="${level >= 3 ? '#fef9c3' : label}" stroke-opacity="${(0.32 + (level / 4) * 0.58).toFixed(2)}" stroke-width="${level >= 4 ? '1.1' : '0.65'}"/>` +
        `</g>`,
      );

      // Glowing isometric floor window bands (denser & brighter with more contributions!)
      const winColor = level >= 4 ? '#fef9c3' : level === 3 ? '#e0f2fe' : label;
      const winOp = (0.28 + (level / 4) * 0.42 + intensity * 0.28).toFixed(2);
      const stepFloor = level >= 4 ? 4.8 : level >= 3 ? 5.6 : 6.6;
      const [lx, ly] = f3;
      const [fx, fy] = f2;
      const [rx, ry] = f1;
      const dashLen = (1.3 + (seed % 3) * 0.4).toFixed(1);
      const gapLen = (level >= 4 ? 1.5 : level >= 3 ? 2.0 : 2.8).toFixed(1);
      const wxL = (lx + sx * 0.1).toFixed(1);
      const wxF1 = (fx - sx * 0.1).toFixed(1);
      const wxF2 = (fx + sx * 0.1).toFixed(1);
      const wxR = (rx - sx * 0.1).toFixed(1);
      const winParts: string[] = [];
      for (let floor = 5; floor < bh - 3; floor += stepFloor) {
        const yL = (ly - floor).toFixed(1);
        const yF = (fy - floor).toFixed(1);
        const yR = (ry - floor).toFixed(1);
        winParts.push(`M ${wxL},${yL} L ${wxF1},${yF} M ${wxF2},${yF} L ${wxR},${yR} `);
      }
      if (winParts.length > 0) {
        body.push(
          `<path d="${winParts.join('')}" stroke="${winColor}" stroke-opacity="${winOp}" stroke-width="${level >= 4 ? '1.45' : level >= 3 ? '1.25' : '1'}" stroke-dasharray="${dashLen} ${gapLen}"/>`,
        );
      }

      // Architectural setback crown / penthouse tier on tall level 3–4 towers
      if (level >= 3 && bh > 22) {
        const crownH = level === 4 ? Math.min(18, bh * 0.24) : Math.min(11, bh * 0.18);
        const cf = [
          project(col - 0.22, row - 0.22, bh),
          project(col + 0.22, row - 0.22, bh),
          project(col + 0.22, row + 0.22, bh),
          project(col - 0.22, row + 0.22, bh),
        ];
        const cr: Point[] = cf.map(([x, y]) => [x, y - crownH]);
        body.push(
          `<polygon points="${polygon([cr[3]!, cr[2]!, cf[2]!, cf[3]!])}" fill="${level === 4 ? '#f8fafc' : color}" opacity="${level === 4 ? '0.82' : '0.88'}"/>` +
            `<polygon points="${polygon([cr[1]!, cr[2]!, cf[2]!, cf[1]!])}" fill="${base}" opacity="0.55"/>` +
            `<polygon points="${polygon(cr)}" fill="${color}" stroke="#fef9c3" stroke-opacity="0.72" stroke-width="0.6"/>`,
        );

        // Iconic lit spire + blinking aviation warning beacon on peak level-4 towers
        if (level === 4) {
          const [sxTop, syTop] = project(col, row, bh + crownH);
          const spireH = 8 + (seed % 5);
          body.push(
            `<path d="M ${sxTop.toFixed(1)},${syTop.toFixed(1)} v -${spireH}" stroke="#fef9c3" stroke-width="0.9"/>` +
              `<circle cx="${sxTop.toFixed(1)}" cy="${(syTop - spireH).toFixed(1)}" r="1.45" fill="#fb7185">` +
                `<animate attributeName="opacity" dur="${(1.1 + (seed % 5) * 0.22).toFixed(2)}s" repeatCount="indefinite" values="1;0.18;1"/>` +
              `</circle>`,
          );
        }
      }
    }
    body.push('</g>');
  }

  // Animated street traffic (glowing small cars along front expressways & central boulevard)
  const frontLeftPath = `M ${polygon([roadFrontLeftA])} L ${polygon([roadFrontLeftB])}`;
  const frontRightPath = `M ${polygon([roadFrontRightA])} L ${polygon([roadFrontRightB])}`;
  const backLeftPath = `M ${polygon([roadBackLeftA])} L ${polygon([roadBackLeftB])}`;
  const midPath = `M ${polygon([midRoadA])} L ${polygon([midRoadB])}`;
  const cars: string[] = [
    renderCar(`${uid}-fl1`, frontLeftPath, 10.5, 0, '#f8fafc', false),
    renderCar(`${uid}-fl2`, frontLeftPath, 13.0, -4.5, primary, false),
    renderCar(`${uid}-fl3`, frontLeftPath, 11.4, -7.8, '#fbbf24', true),
    renderCar(`${uid}-fr1`, frontRightPath, 9.8, -1.2, secondary, false),
    renderCar(`${uid}-fr2`, frontRightPath, 12.2, -5.6, '#fb7185', true),
    renderCar(`${uid}-bl1`, backLeftPath, 11.0, -2.5, tertiary, false),
  ];
  if (rows > 7) {
    cars.push(
      renderCar(`${uid}-md1`, midPath, 11.8, -0.8, '#fef08a', false),
      renderCar(`${uid}-md2`, midPath, 10.2, -5.2, secondary, true),
    );
  }
  body.push(`<g data-city-cars="true" filter="url(#${carGlowId})">${cars.join('')}</g>`);
  body.push('</g>');

  // Keep unused back reference avoided cleanly
  void back;

  body.push(
    `<text x="18" y="${h - 14}" fill="${label}" font-family="${cityFont}" font-size="8.5" opacity="0.82">${weeks.length} WEEKS / ONE BUILDING PER DAY</text>`,
  );
  const legendX = Math.max(18, w - 152);
  body.push(
    `<text x="${legendX}" y="${h - 14}" fill="${label}" font-family="${cityFont}" font-size="8">LESS</text>`,
  );
  [base, primary, secondary, tertiary].forEach((color, i) =>
    body.push(
      `<rect x="${legendX + 30 + i * 13}" y="${h - 22}" width="9" height="9" rx="2" fill="${color}"/>`,
    ),
  );
  body.push(
    `<text x="${legendX + 88}" y="${h - 14}" fill="${label}" font-family="${cityFont}" font-size="8">MORE</text>`,
  );
  return body.join('');
}
