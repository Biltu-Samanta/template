import { describe, expect, it } from 'vitest';
import { renderContributionCity } from '@/lib/contribution-city';
import type { ContributionDay } from '@/types/skin';
const options = { id:'test',width:828,height:300,primary:'#34d399',secondary:'#38bdf8',tertiary:'#a78bfa',base:'#142124',label:'#cbd5e1' };
describe('Contribution city',()=>{
  it('keeps each contribution day once across both districts',()=>{
    const weeks: ContributionDay[][] = Array.from({length:52},(_,week)=>Array.from({length:7},(_,day)=>({date:`week-${week}-day-${day}`,count:day,level:day%5 as ContributionDay['level']})));
    const svg=renderContributionCity({...options,weeks});
    expect(svg.match(/data-city-day=/g)).toHaveLength(364);
    expect(svg.match(/data-city-day="week-51-day-6"/g)).toHaveLength(1);
    expect(svg).not.toMatch(/NaN|Infinity|undefined/);
  });
  it('renders an empty contribution history without inventing activity',()=>{
    const svg=renderContributionCity({...options,weeks:[]});
    expect(svg).not.toContain('data-city-day=');
    expect(svg).toContain('0 WEEKS');
    expect(svg).not.toMatch(/NaN|Infinity/);
  });
  it('scales building height and glow with contributions and includes moving cars',()=>{
    const weeks: ContributionDay[][] = Array.from({length:52},(_,week)=>Array.from({length:7},(_,day)=>({
      date:`w${week}-d${day}`,
      count:week===5&&day===1 ? 2 : week===10&&day===3 ? 40 : 0,
      level:(week===5&&day===1 ? 1 : week===10&&day===3 ? 4 : 0) as ContributionDay['level'],
    })));
    const svg=renderContributionCity({...options,weeks});
    const low=Number(svg.match(/data-city-day="w5-d1" data-city-height="([^"]+)"/)?.[1]);
    const high=Number(svg.match(/data-city-day="w10-d3" data-city-height="([^"]+)"/)?.[1]);
    expect(high).toBeGreaterThan(low * 3);
    expect(svg).toContain('data-city-day="w10-d3" data-city-height="' + high.toFixed(1) + '" data-city-glow="4"');
    expect(svg).toContain('data-city-style="realistic"');
    expect(svg).toContain('data-city-cars="true"');
    expect((svg.match(/data-city-car="true"/g) ?? []).length).toBeGreaterThanOrEqual(6);
    expect(svg).toContain('city-glow-strong-test');
    expect(svg).not.toMatch(/NaN|Infinity|undefined/);
  });
});
