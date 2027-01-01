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
}
const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;').replace(/>/g, '&gt;');
const polygon = (points: Point[]) => points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');

/** One stable, depth-sorted architectural district for both scene and block SVGs. */
export function renderContributionCity(options: CityOptions): string {
  const { width: w, height: h } = options;
  const weeks = options.weeks.slice(-52);
  const cols = Math.min(26, Math.max(1, weeks.length));
  const rows = weeks.length > 26 ? 15 : 7;
  const sx = Math.max(1, (w - 64) / (cols + rows));
  const sy = Math.max(0.5, (h - 118) / (cols + rows));
  const towerMax = Math.max(12, Math.min(62, h * 0.2));
  const origin: Point = [32 + rows * sx, 46 + towerMax];
  const project = (col: number, row: number, z = 0): Point => [origin[0] + (col - row) * sx, origin[1] + (col + row) * sy - z];
  const primary = escape(options.primary), secondary = escape(options.secondary), tertiary = escape(options.tertiary);
  const base = escape(options.base), label = escape(options.label);
  const clip = `city-district-${options.id}`;
  const corners = [project(-0.5, -0.5), project(cols - 0.5, -0.5), project(cols - 0.5, rows - 0.5), project(-0.5, rows - 0.5)];
  const front = corners[2]!, left = corners[3]!, right = corners[1]!;
  const body: string[] = [
    `<defs><clipPath id="${clip}"><rect x="8" y="36" width="${Math.max(1, w - 16)}" height="${Math.max(1, h - 66)}" rx="6"/></clipPath></defs>`,
    `<g clip-path="url(#${clip})" data-contribution-city="architectural">`,
    `<polygon points="${polygon(corners.map(([x,y]) => [x+6,y+9]))}" fill="${base}" opacity="0.22"/>`,
    `<polygon points="${polygon([left, front, [front[0], front[1]+6], [left[0],left[1]+6]])}" fill="${primary}" opacity="0.28"/>`,
    `<polygon points="${polygon([right, front, [front[0], front[1]+6], [right[0],right[1]+6]])}" fill="${secondary}" opacity="0.4"/>`,
    `<polygon points="${polygon(corners)}" fill="${base}" stroke="${primary}" stroke-opacity="0.36" stroke-width="0.8"/>`,
  ];
  for (let col=0; col<=cols; col++) body.push(`<path d="M ${polygon([project(col-0.5,-0.5)])} L ${polygon([project(col-0.5,rows-0.5)])}" stroke="${label}" stroke-opacity="0.1" stroke-width="0.5"/>`);
  for (let row=0; row<=rows; row++) body.push(`<path d="M ${polygon([project(-0.5,row-0.5)])} L ${polygon([project(cols-0.5,row-0.5)])}" stroke="${label}" stroke-opacity="0.1" stroke-width="0.5"/>`);
  if (rows>7) body.push(`<path d="M ${polygon([project(-0.5,7)])} L ${polygon([project(cols-0.5,7)])}" stroke="${secondary}" stroke-opacity="0.4" stroke-width="1.2" stroke-dasharray="3 4"/>`);
  const days = weeks.flatMap((week, index) => week.slice(0,7).map((day, weekday) => ({day, col:index%26, row:Math.floor(index/26)*8+weekday})));
  days.sort((a,b) => (a.col+a.row)-(b.col+b.row) || a.col-b.col);
  const maxCount = Math.max(1,...days.map(({day})=>day.count));
  for (const {day,col,row} of days) {
    const level = Math.max(0,Math.min(4,day.level));
    const bh = level===0 ? 1.5 : 6 + (level/4)*towerMax*0.72 + Math.min(1,day.count/maxCount)*towerMax*0.18;
    const foot = [project(col-0.35,row-0.35),project(col+0.35,row-0.35),project(col+0.35,row+0.35),project(col-0.35,row+0.35)];
    const roof: Point[] = foot.map(([x,y])=>[x,y-bh]);
    const color = level>=4 ? tertiary : level===3 ? secondary : primary;
    body.push(`<g data-city-day="${escape(day.date)}"><title>${escape(day.date)} · ${day.count} contributions</title>`);
    if (level===0) {
      body.push(`<polygon points="${polygon(roof)}" fill="${label}" opacity="0.13" stroke="${label}" stroke-opacity="0.18" stroke-width="0.4"/>`);
    } else {
      body.push(`<polygon points="${polygon(foot.map(([x,y])=>[x+sx*0.3,y+sy*0.5]))}" fill="${base}" opacity="0.5"/>`);
      body.push(`<polygon points="${polygon([roof[3]!,roof[2]!,foot[2]!,foot[3]!])}" fill="${color}"/><polygon points="${polygon([roof[1]!,roof[2]!,foot[2]!,foot[1]!])}" fill="${color}"/>`);
      body.push(`<polygon points="${polygon([roof[1]!,roof[2]!,foot[2]!,foot[1]!])}" fill="${base}" opacity="0.42"/>`);
      body.push(`<polygon points="${polygon(roof)}" fill="${color}" stroke="${label}" stroke-opacity="0.28" stroke-width="0.45"/>`);
      body.push(`<path d="M ${polygon([roof[3]!])} L ${polygon([roof[2]!])} L ${polygon([roof[1]!])}" fill="none" stroke="${label}" stroke-opacity="0.45" stroke-width="0.6"/>`);
      // Floor bands follow the face perspective, rather than flat screen-space rectangles.
      for(let floor=6;floor<bh-3;floor+=7) {
        const [lx,ly]=foot[3]!, [fx,fy]=foot[2]!, [rx,ry]=foot[1]!;
        body.push(`<path d="M ${lx+sx*0.1},${ly-floor} L ${fx-sx*0.1},${fy-floor} M ${fx+sx*0.1},${fy-floor} L ${rx-sx*0.1},${ry-floor}" stroke="${label}" stroke-opacity="${level>=3 ? '0.52':'0.28'}" stroke-width="1.1" stroke-dasharray="1.5 2.5"/>`);
      }
      if(level===4) {
        const [x,y]=project(col,row,bh);
        body.push(`<path d="M ${x},${y} v -5" stroke="${tertiary}" stroke-width="0.7"/><circle cx="${x}" cy="${y-5}" r="1" fill="${label}"/>`);
      }
    }
    body.push('</g>');
  }
  body.push('</g>');
  body.push(`<text x="18" y="${h-14}" fill="${label}" font-family="monospace" font-size="8.5" opacity="0.8">${weeks.length} WEEKS / ONE BUILDING PER DAY</text>`);
  const legendX = Math.max(18,w-152);
  body.push(`<text x="${legendX}" y="${h-14}" fill="${label}" font-family="monospace" font-size="8">LESS</text>`);
  [base,primary,secondary,tertiary].forEach((color,i)=>body.push(`<rect x="${legendX+30+i*13}" y="${h-22}" width="9" height="9" rx="2" fill="${color}"/>`));
  body.push(`<text x="${legendX+88}" y="${h-14}" fill="${label}" font-family="monospace" font-size="8">MORE</text>`);
  return body.join('');
}
