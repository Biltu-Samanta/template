import type { ComputerLanguage, ComputerVariant } from "@/types/scene";

export interface CodeComputerOptions {
  id: string;
  width: number;
  height: number;
  variant: ComputerVariant;
  language: ComputerLanguage;
  seed: number;
  title: string;
  primary: string;
  secondary: string;
  accent: string;
  screen: string;
  label: string;
  fontFamily: string;
  speedSeconds: number;
  animate: boolean;
}

function esc(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function seededRand(seed: number): () => number {
  let s = (Math.floor(Math.abs(seed)) || 1) % 2147483647;
  return () => {
    s = (s * 48271) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const CODE_POOLS: Record<ComputerLanguage, string[]> = {
  typescript: [
    "export async function buildProfile(user: string) {",
    "  const stats = await fetchGitHub(user);",
    "  const streak = calcBestStreak(stats.days);",
    "  const city = renderCity({ depth: 3, glow: true });",
    "  if (streak > 100) emit('badge:legend');",
    "  return { ...stats, score: stats.stars * 4 };",
    "}",
    "const nodes = scene.filter((n) => n.visible);",
    "type Mode = 'dark' | 'light' | 'crt';",
    "await cache.set(`svg:${user}`, output, 60);",
    "console.log('✓ bundle ready in 142ms');",
    "const fps = clamp(speed * 60, 24, 120);",
    "import { compileSceneSvg } from './compiler';",
    "return Response.json({ ok: true, cached: 1 });",
  ],
  python: [
    "def train_agent(epochs: int = 24):",
    "    model = Transformer(dim=512, heads=8)",
    "    for step in range(epochs):",
    "        loss = model.fit(batch_queue.get())",
    "        print(f'step={step} loss={loss:.4f}')",
    "    return model.export('weights.onnx')",
    "async with httpx.AsyncClient() as client:",
    "    res = await client.get('/api/commits')",
    "metrics = [d.count for d in heatmap if d.lvl > 0]",
    "streak = max(runs, key=len, default=[])",
    "torch.cuda.synchronize()",
    "assert accuracy >= 0.96, 'retrain pipeline'",
  ],
  rust: [
    "pub fn compile_frame(buf: &mut [u8]) -> u32 {",
    "    let mut hash: u32 = 2166136261;",
    "    for b in buf.iter() {",
    "        hash ^= *b as u32;",
    "        hash = hash.wrapping_mul(16777619);",
    "    }",
    "    hash",
    "}",
    "tokio::spawn(async move { serve(tx).await });",
    "let svg = Renderer::new(Theme::Cyber).build()?;",
    "match packet.kind { Ping => ack(), _ => ok() }",
    "#[derive(Debug, Clone, Serialize)]",
  ],
  matrix: [
    "0x4F 0xA1 0x9C 0x00 0x7E 0xB3 0x22 0xF8",
    "WAKE_UP::NODE_07  SIG=0xDEAD  TTL=64ms",
    "10110010 01101101 11010011 00101110",
    "KEY_EXCHANGE: ECDH-P256  [VERIFIED]",
    "0x1C 0x88 0x3D 0xE7 0x55 0x09 0x6A 0xC4",
    "MEM_ADDR 0xFFFF7A00 -> STREAM_ACTIVE",
    "01001111 01010010 01001001 01001111",
    "DECRYPT_LAYER[4] ... 99.4% OK",
    "PACKET 0x901F  CRC32=A84E21C0  PASS",
    "ROUTE //10.0.42.8 -> GATEWAY_ALPHA",
    "0xB7 0x2D 0xF1 0x44 0x8E 0x9A 0x31 0x0C",
    "SYNC_CLOCK Δ=0.002ms  LOCK=TRUE",
  ],
  shell: [
    "$ git push origin main --tags",
    "  -> 482a91c  feat: add arcade games",
    "$ npm run build",
    "  vite v8.1.7 building client...",
    "  ✓ 2084 modules transformed (1.39s)",
    "$ vitest run",
    "  ✓ 26 tests passed (0 failed)",
    "$ docker compose up -d worker",
    "  [+] Running 3/3 containers healthy",
    "$ curl -s /api/render?slug=cyber-console",
    "  HTTP/2 200  content-type: image/svg+xml",
    "$ uptime  14:22:09 up 42 days, 0.14 load",
  ],
};

function lineColor(line: string, primary: string, secondary: string, accent: string, label: string): string {
  const t = line.trimStart();
  if (t.startsWith("$") || t.startsWith("export") || t.startsWith("def ") || t.startsWith("pub ")) return primary;
  if (t.startsWith("✓") || t.startsWith("[+]") || t.includes("OK") || t.includes("PASS")) return "#4ade80";
  if (t.startsWith("import") || t.startsWith("const") || t.startsWith("let ") || t.startsWith("type ") || t.startsWith("for ")) return secondary;
  if (t.startsWith("#[") || t.startsWith("0x") || t.includes("HTTP/2") || t.includes("->")) return accent;
  return label;
}

function generateCodeLines(lang: ComputerLanguage, seed: number, count: number): string[] {
  const pool = CODE_POOLS[lang] ?? CODE_POOLS.typescript;
  const rand = seededRand(seed);
  const lines: string[] = [];
  let last = -1;
  for (let i = 0; i < count; i++) {
    let idx = Math.floor(rand() * pool.length);
    if (idx === last) idx = (idx + 1) % pool.length;
    last = idx;
    const base = pool[idx] ?? "";
    if (lang === "matrix") {
      const hex = () => Math.floor(rand() * 256).toString(16).toUpperCase().padStart(2, "0");
      lines.push(rand() > 0.45 ? `0x${hex()} 0x${hex()} 0x${hex()} 0x${hex()} ${base.slice(0, 16)}` : base);
    } else {
      lines.push(base);
    }
  }
  return lines;
}

function renderScrollingCode(
  clipId: string,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  opts: CodeComputerOptions,
  fontSize = 9.2,
): { def: string; markup: string } {
  const lineH = fontSize * 1.48;
  const visibleRows = Math.max(4, Math.floor((sh - 10) / lineH));
  const lines = generateCodeLines(opts.language, opts.seed, visibleRows * 2);
  const scrollDist = visibleRows * lineH;
  const dur = Math.max(3, opts.speedSeconds || 9);
  const maxChars = Math.max(18, Math.floor((sw - 20) / (fontSize * 0.6)));
  const renderRows = (list: string[], yOffset: number) =>
    list
      .map((raw, i) => {
        const y = sy + 14 + i * lineH + yOffset;
        const txt = raw.length > maxChars ? raw.slice(0, maxChars) : raw;
        const col = lineColor(raw, opts.primary, opts.secondary, opts.accent, opts.label);
        const lnNum = String((i % visibleRows) + 1).padStart(2, "0");
        return (
          `<text x="${(sx + 6).toFixed(1)}" y="${y.toFixed(1)}" fill="${esc(opts.label)}" opacity="0.38" font-family="${esc(opts.fontFamily)}" font-size="${(fontSize - 1).toFixed(1)}">${lnNum}</text>` +
          `<text x="${(sx + 22).toFixed(1)}" y="${y.toFixed(1)}" fill="${esc(col)}" font-family="${esc(opts.fontFamily)}" font-size="${fontSize.toFixed(1)}">${esc(txt)}</text>`
        );
      })
      .join("");
  const cursorY = sy + 14 + Math.min(visibleRows - 1, 3) * lineH - fontSize + 2;
  const cursor = `<rect x="${(sx + 22).toFixed(1)}" y="${cursorY.toFixed(1)}" width="5.5" height="${(fontSize + 1).toFixed(1)}" rx="1" fill="${esc(opts.primary)}">${opts.animate ? `<animate attributeName="opacity" dur="0.9s" repeatCount="indefinite" values="1;1;0;0"/>` : ""}</rect>`;

  const scrollGroup = opts.animate
    ? `<g><animateTransform attributeName="transform" type="translate" dur="${dur.toFixed(1)}s" repeatCount="indefinite" values="0,0;0,${(-scrollDist).toFixed(1)}"/>${renderRows(lines, 0)}${renderRows(lines.slice(0, visibleRows), lines.length * lineH)}</g>`
    : renderRows(lines.slice(0, visibleRows), 0);

  return {
    def: `<clipPath id="${clipId}"><rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="5"/></clipPath>`,
    markup: `<g clip-path="url(#${clipId})">${scrollGroup}${cursor}</g>`,
  };
}

export function renderCodeComputer(opts: CodeComputerOptions, defs: string[]): string {
  const uid = opts.id.replace(/[^a-zA-Z0-9_-]/g, "");
  const w = Math.max(180, opts.width);
  const h = Math.max(120, opts.height);
  const { primary, secondary, accent, screen, label, variant, animate, title } = opts;

  if (variant === "macbook_dev") {
    const lidPadX = Math.max(18, w * 0.1);
    const lidW = w - lidPadX * 2;
    const lidH = h - 38;
    const scrX = lidPadX + 10;
    const scrY = 18;
    const scrW = lidW - 20;
    const scrH = lidH - 22;
    const code = renderScrollingCode(`cc-${uid}`, scrX, scrY + 14, scrW, scrH - 16, opts, Math.min(10, Math.max(7.6, scrW / 44)));
    defs.push(code.def);
    return (
      `<g data-code-computer="macbook_dev">` +
      `<rect x="${lidPadX}" y="8" width="${lidW}" height="${lidH}" rx="12" fill="#1e293b" stroke="${esc(primary)}" stroke-opacity="0.45" stroke-width="1.3"/>` +
      `<rect x="${w / 2 - 22}" y="8" width="44" height="6" rx="3" fill="#0f172a"/>` +
      `<rect x="${scrX}" y="${scrY}" width="${scrW}" height="${scrH}" rx="6" fill="${esc(screen)}"/>` +
      `<rect x="${scrX}" y="${scrY}" width="${scrW}" height="14" rx="4" fill="#0f172a"/>` +
      `<circle cx="${scrX + 8}" cy="${scrY + 7}" r="2.2" fill="#ff5f56"/><circle cx="${scrX + 16}" cy="${scrY + 7}" r="2.2" fill="#ffbd2e"/><circle cx="${scrX + 24}" cy="${scrY + 7}" r="2.2" fill="#27c93f"/>` +
      `<text x="${scrX + scrW / 2}" y="${scrY + 10}" text-anchor="middle" fill="${esc(label)}" font-family="${esc(opts.fontFamily)}" font-size="7.8">${esc(title)}</text>` +
      code.markup +
      `<polygon points="${lidPadX - 16},${h - 16} ${lidPadX + lidW + 16},${h - 16} ${lidPadX + lidW + 6},${h - 28} ${lidPadX - 6},${h - 28}" fill="#334155" stroke="#475569" stroke-width="1"/>` +
      `<rect x="${w / 2 - 34}" y="${h - 26}" width="68" height="4" rx="2" fill="#0f172a" opacity="0.65"/>` +
      `<rect x="6" y="${h - 16}" width="${w - 12}" height="7" rx="3.5" fill="#475569"/>` +
      `<rect x="${w / 2 - 24}" y="${h - 16}" width="48" height="3" rx="1.5" fill="#1e293b"/>` +
      `</g>`
    );
  }

  if (variant === "cyber_rig") {
    const sideW = Math.max(76, w * 0.28);
    const mainX = 14;
    const mainW = w - sideW - 36;
    const monH = h - 42;
    const mainScr = renderScrollingCode(`cc-m-${uid}`, mainX + 8, 28, mainW - 16, monH - 28, opts, Math.min(9.5, Math.max(7.2, mainW / 38)));
    const sideScr = renderScrollingCode(
      `cc-s-${uid}`,
      mainX + mainW + 18,
      36,
      sideW - 12,
      monH - 42,
      { ...opts, language: "matrix", seed: opts.seed + 77, speedSeconds: Math.max(3, opts.speedSeconds * 0.72) },
      7.2,
    );
    defs.push(mainScr.def, sideScr.def);
    return (
      `<g data-code-computer="cyber_rig">` +
      `<rect x="${mainX}" y="10" width="${mainW}" height="${monH}" rx="9" fill="#0f172a" stroke="${esc(primary)}" stroke-width="1.4"/>` +
      `<rect x="${mainX + 6}" y="16" width="${mainW - 12}" height="${monH - 12}" rx="5" fill="${esc(screen)}"/>` +
      `<rect x="${mainX + 6}" y="16" width="${mainW - 12}" height="12" rx="3" fill="#0b1322"/>` +
      `<text x="${mainX + 14}" y="25" fill="${esc(primary)}" font-family="${esc(opts.fontFamily)}" font-size="7.5" font-weight="700">● ${esc(title)}</text>` +
      mainScr.markup +
      `<rect x="${mainX + mainW + 12}" y="18" width="${sideW}" height="${monH - 8}" rx="8" fill="#0f172a" stroke="${esc(secondary)}" stroke-width="1.3"/>` +
      `<rect x="${mainX + mainW + 16}" y="24" width="${sideW - 8}" height="${monH - 20}" rx="4" fill="${esc(screen)}"/>` +
      `<text x="${mainX + mainW + 22}" y="33" fill="${esc(secondary)}" font-family="${esc(opts.fontFamily)}" font-size="7">SYS.HEX</text>` +
      sideScr.markup +
      `<rect x="${mainX + mainW / 2 - 22}" y="${monH + 10}" width="44" height="10" rx="2" fill="#1e293b"/>` +
      `<rect x="${mainX + mainW + 12 + sideW / 2 - 14}" y="${monH + 10}" width="28" height="10" rx="2" fill="#1e293b"/>` +
      `<rect x="10" y="${h - 22}" width="${w - 20}" height="12" rx="5" fill="#1e293b" stroke="${esc(accent)}" stroke-opacity="0.4"/>` +
      Array.from({ length: 12 }, (_, i) =>
        `<rect x="${22 + i * ((w - 48) / 12)}" y="${h - 18}" width="10" height="4" rx="1" fill="${esc([primary, secondary, accent][i % 3]!)}" opacity="${animate ? "0.7" : "0.55"}">${animate ? `<animate attributeName="opacity" dur="${(0.9 + (i % 4) * 0.25).toFixed(2)}s" repeatCount="indefinite" values="0.25;0.95;0.25"/>` : ""}</rect>`,
      ).join("") +
      `</g>`
    );
  }

  if (variant === "retro_crt") {
    const bx = 18;
    const bw = w - 36;
    const bh = h - 22;
    const scrX = bx + 20;
    const scrY = 24;
    const scrW = bw - 68;
    const scrH = bh - 44;
    const code = renderScrollingCode(`cc-c-${uid}`, scrX, scrY, scrW, scrH, opts, Math.min(9.6, Math.max(7.4, scrW / 34)));
    defs.push(code.def);
    return (
      `<g data-code-computer="retro_crt">` +
      `<rect x="${bx}" y="8" width="${bw}" height="${bh}" rx="18" fill="#292524" stroke="#57534e" stroke-width="2"/>` +
      `<rect x="${scrX - 4}" y="${scrY - 4}" width="${scrW + 8}" height="${scrH + 8}" rx="14" fill="#0c0a09" stroke="${esc(primary)}" stroke-opacity="0.55"/>` +
      `<rect x="${scrX}" y="${scrY}" width="${scrW}" height="${scrH}" rx="11" fill="${esc(screen)}"/>` +
      code.markup +
      `<path d="M ${scrX + 10} ${scrY + 6} Q ${scrX + scrW * 0.45} ${scrY + 2} ${scrX + scrW - 14} ${scrY + 8}" fill="none" stroke="#ffffff" stroke-opacity="0.12" stroke-width="4"/>` +
      // Control panel knobs & power LED
      `<rect x="${scrX + scrW + 14}" y="${scrY + 6}" width="24" height="3" rx="1.5" fill="#44403c"/>` +
      `<rect x="${scrX + scrW + 14}" y="${scrY + 13}" width="24" height="3" rx="1.5" fill="#44403c"/>` +
      `<rect x="${scrX + scrW + 14}" y="${scrY + 20}" width="24" height="3" rx="1.5" fill="#44403c"/>` +
      `<circle cx="${scrX + scrW + 26}" cy="${scrY + scrH - 28}" r="7" fill="#1c1917" stroke="#78716c" stroke-width="1.2"/>` +
      `<circle cx="${scrX + scrW + 26}" cy="${scrY + scrH - 8}" r="3.5" fill="${esc(primary)}">${animate ? `<animate attributeName="opacity" dur="1.6s" repeatCount="indefinite" values="1;0.3;1"/>` : ""}</circle>` +
      `<text x="${bx + 24}" y="${bh - 1}" fill="${esc(label)}" font-family="${esc(opts.fontFamily)}" font-size="8" opacity="0.7">${esc(title)}</text>` +
      `<rect x="${bx + bw / 2 - 44}" y="${bh + 8}" width="88" height="8" rx="3" fill="#1c1917"/>` +
      `</g>`
    );
  }

  if (variant === "server_rack") {
    const scrW = Math.max(120, w * 0.56);
    const scrX = 16;
    const scrH = h - 42;
    const code = renderScrollingCode(`cc-r-${uid}`, scrX + 6, 30, scrW - 12, scrH - 12, { ...opts, language: opts.language === "typescript" ? "shell" : opts.language }, 8.2);
    defs.push(code.def);
    const bayX = scrX + scrW + 12;
    const bayW = Math.max(60, w - bayX - 16);
    const bays = Array.from({ length: 5 }, (_, i) => {
      const y = 18 + i * ((h - 34) / 5);
      const bh = Math.max(14, (h - 54) / 5);
      return (
        `<rect x="${bayX}" y="${y.toFixed(1)}" width="${bayW}" height="${bh.toFixed(1)}" rx="4" fill="#0f172a" stroke="#334155"/>` +
        `<rect x="${bayX + 8}" y="${(y + bh / 2 - 2).toFixed(1)}" width="${Math.max(14, bayW - 44)}" height="4" rx="1" fill="#1e293b"/>` +
        `<circle cx="${bayX + bayW - 22}" cy="${(y + bh / 2).toFixed(1)}" r="2.6" fill="${esc(primary)}">${animate ? `<animate attributeName="opacity" dur="${(0.5 + i * 0.25).toFixed(2)}s" repeatCount="indefinite" values="1;0.15;1"/>` : ""}</circle>` +
        `<circle cx="${bayX + bayW - 12}" cy="${(y + bh / 2).toFixed(1)}" r="2.6" fill="${esc(i % 2 === 0 ? secondary : accent)}">${animate ? `<animate attributeName="opacity" dur="${(0.75 + i * 0.18).toFixed(2)}s" repeatCount="indefinite" values="0.2;1;0.2"/>` : ""}</circle>`
      );
    }).join("");
    return (
      `<g data-code-computer="server_rack">` +
      `<rect x="6" y="6" width="${w - 12}" height="${h - 12}" rx="10" fill="#111827" stroke="${esc(primary)}" stroke-opacity="0.4" stroke-width="1.3"/>` +
      `<rect x="${scrX}" y="16" width="${scrW}" height="${scrH}" rx="6" fill="${esc(screen)}" stroke="${esc(primary)}" stroke-opacity="0.45"/>` +
      `<text x="${scrX + 8}" y="27" fill="${esc(primary)}" font-family="${esc(opts.fontFamily)}" font-size="8" font-weight="700">● ${esc(title)}</text>` +
      code.markup +
      bays +
      `<text x="${scrX}" y="${h - 13}" fill="${esc(label)}" font-family="${esc(opts.fontFamily)}" font-size="7.5">UPTIME 99.98% · RX/TX LIVE</text>` +
      `</g>`
    );
  }

  // Default: terminal_desktop
  const monX = 18;
  const monW = w - 36;
  const monH = h - 46;
  const code = renderScrollingCode(`cc-d-${uid}`, monX + 10, 32, monW - 20, monH - 28, opts, Math.min(10, Math.max(7.6, monW / 40)));
  defs.push(code.def);
  return (
    `<g data-code-computer="terminal_desktop">` +
    `<rect x="${monX}" y="8" width="${monW}" height="${monH}" rx="12" fill="#0f172a" stroke="${esc(primary)}" stroke-opacity="0.55" stroke-width="1.5"/>` +
    `<rect x="${monX + 8}" y="16" width="${monW - 16}" height="${monH - 16}" rx="6" fill="${esc(screen)}"/>` +
    `<rect x="${monX + 8}" y="16" width="${monW - 16}" height="16" rx="4" fill="#111c2d"/>` +
    `<circle cx="${monX + 18}" cy="24" r="2.8" fill="#ff5f56"/><circle cx="${monX + 28}" cy="24" r="2.8" fill="#ffbd2e"/><circle cx="${monX + 38}" cy="24" r="2.8" fill="#27c93f"/>` +
    `<text x="${w / 2}" y="27" text-anchor="middle" fill="${esc(label)}" font-family="${esc(opts.fontFamily)}" font-size="8.2">${esc(title)}</text>` +
    code.markup +
    // Stand + keyboard deck
    `<rect x="${w / 2 - 18}" y="${monH + 8}" width="36" height="16" rx="2" fill="#334155"/>` +
    `<rect x="${w / 2 - 44}" y="${monH + 22}" width="88" height="6" rx="3" fill="#475569"/>` +
    `<polygon points="${w / 2 - 110},${h - 4} ${w / 2 + 110},${h - 4} ${w / 2 + 96},${h - 14} ${w / 2 - 96},${h - 14}" fill="#1e293b" stroke="${esc(secondary)}" stroke-opacity="0.45"/>` +
    `</g>`
  );
}
