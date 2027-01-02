export interface GifCatalogItem {
  id: string;
  title: string;
  subtitle: string;
  width: number;
  height: number;
  publicUrl: string;
}

export const ANIMATED_GIF_CATALOG: GifCatalogItem[] = [
  {
    "id": "dino-game",
    "title": "Dino Runner",
    "subtitle": "T-Rex jump loop",
    "width": 160,
    "height": 64,
    "publicUrl": "/gifs/dino-game.gif"
  },
  {
    "id": "dino-night",
    "title": "Dino Synthwave",
    "subtitle": "Neon runner loop",
    "width": 160,
    "height": 64,
    "publicUrl": "/gifs/dino-night.gif"
  },
  {
    "id": "dino-desert",
    "title": "Dino Desert",
    "subtitle": "Daylight runner",
    "width": 160,
    "height": 64,
    "publicUrl": "/gifs/dino-desert.gif"
  },
  {
    "id": "fighter-jet",
    "title": "Fighter Jet",
    "subtitle": "Dogfight lasers",
    "width": 160,
    "height": 64,
    "publicUrl": "/gifs/fighter-jet.gif"
  },
  {
    "id": "space-invaders",
    "title": "Space Invaders",
    "subtitle": "Alien fleet wave",
    "width": 160,
    "height": 64,
    "publicUrl": "/gifs/space-invaders.gif"
  },
  {
    "id": "breakout-bricks",
    "title": "Breakout Bricks",
    "subtitle": "Brick smash loop",
    "width": 160,
    "height": 64,
    "publicUrl": "/gifs/breakout-bricks.gif"
  },
  {
    "id": "retro-pong",
    "title": "Retro Pong",
    "subtitle": "Neon rally loop",
    "width": 160,
    "height": 64,
    "publicUrl": "/gifs/retro-pong.gif"
  },
  {
    "id": "pacman-arcade",
    "title": "Pac-Man Chase",
    "subtitle": "Maze pellet loop",
    "width": 160,
    "height": 64,
    "publicUrl": "/gifs/pacman-arcade.gif"
  },
  {
    "id": "snake-arcade",
    "title": "Snake Arcade",
    "subtitle": "Classic grid loop",
    "width": 160,
    "height": 64,
    "publicUrl": "/gifs/snake-arcade.gif"
  },
  {
    "id": "coding-cat",
    "title": "Coding Cat",
    "subtitle": "Lo-fi dev desk",
    "width": 144,
    "height": 72,
    "publicUrl": "/gifs/coding-cat.gif"
  },
  {
    "id": "coffee-code",
    "title": "Coffee & Code",
    "subtitle": "Late-night steam",
    "width": 144,
    "height": 72,
    "publicUrl": "/gifs/coffee-code.gif"
  },
  {
    "id": "cyber-terminal",
    "title": "Build Terminal",
    "subtitle": "Deploy bar loop",
    "width": 160,
    "height": 72,
    "publicUrl": "/gifs/cyber-terminal.gif"
  },
  {
    "id": "matrix-rain",
    "title": "Matrix Rain",
    "subtitle": "Cascading glyphs",
    "width": 144,
    "height": 72,
    "publicUrl": "/gifs/matrix-rain.gif"
  },
  {
    "id": "rocket-launch",
    "title": "Rocket Launch",
    "subtitle": "Retro liftoff",
    "width": 128,
    "height": 80,
    "publicUrl": "/gifs/rocket-launch.gif"
  },
  {
    "id": "ufo-beam",
    "title": "UFO Abduction",
    "subtitle": "Tractor beam sky",
    "width": 144,
    "height": 72,
    "publicUrl": "/gifs/ufo-beam.gif"
  },
  {
    "id": "streak-pulse",
    "title": "Streak Pulse",
    "subtitle": "Commit wave loop",
    "width": 128,
    "height": 72,
    "publicUrl": "/gifs/streak-pulse.gif"
  },
  {
    "id": "audio-wave",
    "title": "Synth Equalizer",
    "subtitle": "Audio LED bars",
    "width": 160,
    "height": 64,
    "publicUrl": "/gifs/audio-wave.gif"
  },
  {
    "id": "neon-skull",
    "title": "Cyber Glitch",
    "subtitle": "CRT neon pulse",
    "width": 128,
    "height": 80,
    "publicUrl": "/gifs/neon-skull.gif"
  },
  {
    "id": "koi-pond",
    "title": "Koi Pond",
    "subtitle": "Swimming koi loop",
    "width": 160,
    "height": 68,
    "publicUrl": "/gifs/koi-pond.gif"
  },
  {
    "id": "campfire",
    "title": "Cozy Campfire",
    "subtitle": "Warm flame & sparks",
    "width": 144,
    "height": 72,
    "publicUrl": "/gifs/campfire.gif"
  },
  {
    "id": "cyber-city",
    "title": "Neon Skyline",
    "subtitle": "Twinkling city cars",
    "width": 160,
    "height": 68,
    "publicUrl": "/gifs/cyber-city.gif"
  },
  {
    "id": "pixel-heart",
    "title": "8-Bit Heart",
    "subtitle": "Pulsing pixel love",
    "width": 128,
    "height": 68,
    "publicUrl": "/gifs/pixel-heart.gif"
  },
  {
    "id": "planet-orbit",
    "title": "Planet Orbit",
    "subtitle": "Ringed moon loop",
    "width": 160,
    "height": 72,
    "publicUrl": "/gifs/planet-orbit.gif"
  },
  {
    "id": "ghost-patrol",
    "title": "Arcade Ghosts",
    "subtitle": "Retro ghost squad",
    "width": 144,
    "height": 64,
    "publicUrl": "/gifs/ghost-patrol.gif"
  },
  {
    "id": "sonar-radar",
    "title": "Sonar Radar",
    "subtitle": "Live radar sweep",
    "width": 128,
    "height": 72,
    "publicUrl": "/gifs/sonar-radar.gif"
  },
  {
    "id": "rainy-window",
    "title": "Lo-Fi Rain",
    "subtitle": "Cozy rain window",
    "width": 160,
    "height": 72,
    "publicUrl": "/gifs/rainy-window.gif"
  }
];

const dataUriCache = new Map<string, string>();

/** Fetches a GIF from /gifs/<id>.gif on demand and caches its base64 data URI for self-contained SVG exports. */
export async function loadGifDataUri(item: GifCatalogItem): Promise<string> {
  const cached = dataUriCache.get(item.id);
  if (cached) return cached;
  const res = await fetch(item.publicUrl);
  if (!res.ok) throw new Error(`Could not load ${item.title} GIF (${res.status}).`);
  const bytes = new Uint8Array(await res.arrayBuffer());
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  const uri = `data:image/gif;base64,${btoa(binary)}`;
  dataUriCache.set(item.id, uri);
  return uri;
}
