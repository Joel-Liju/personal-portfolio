/**
 * Draws the tool belt as a tilted ring of asteroids seen from just above.
 * Taken from the real one: clear lanes (Kirkwood gaps), inner rocks orbiting
 * faster than outer ones, pale stony rocks inside and dark ones outside, a few
 * large bodies among many small, and dust from collisions. The crowding is
 * borrowed from films; real asteroids are far too spread out to see together.
 */

const TAU = Math.PI * 2;
const SPEED = 0.034; // radians per second in the middle of the belt
const GATHER = 1.2; // seconds for a picked rock to reach its place
const SHAPES = 9; // the first PALE of these are the pale, stony kind
const PALE = 4;
const TURNS = 24; // drawn angles per rock
const CELL = 96; // px per drawn angle
const PAD = 48; // px the canvas reaches above and below the belt box
const GAPS = [0.3, 0.63]; // clear lanes, from inner edge (0) to outer (1)

type Vec = [number, number, number];
type Atlas = { large: HTMLCanvasElement; small: HTMLCanvasElement };
type Rock = {
  lane: number;
  angle: number;
  lift: number;
  size: number;
  shape: number;
  turn: number;
  spin: number;
};
type Tool = Rock & { el: HTMLElement; left: number; top: number; held: number };
type Streak = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  tail: number;
  width: number;
};
type Burst = { lane: number; angle: number; age: number; grains: [number, number][] };

function seeded(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const unit = ([x, y, z]: Vec): Vec => {
  const d = Math.hypot(x, y, z) || 1;
  return [x / d, y / d, z / d];
};
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** A sphere cut into triangles, shared by every rock before it is dented. */
function sphere() {
  const g = (1 + Math.sqrt(5)) / 2;
  const points = (
    [
      [-1, g, 0],
      [1, g, 0],
      [-1, -g, 0],
      [1, -g, 0],
      [0, -1, g],
      [0, 1, g],
      [0, -1, -g],
      [0, 1, -g],
      [g, 0, -1],
      [g, 0, 1],
      [-g, 0, -1],
      [-g, 0, 1],
    ] as Vec[]
  ).map(unit);
  let faces: Vec[] = [
    [0, 11, 5],
    [0, 5, 1],
    [0, 1, 7],
    [0, 7, 10],
    [0, 10, 11],
    [1, 5, 9],
    [5, 11, 4],
    [11, 10, 2],
    [10, 7, 6],
    [7, 1, 8],
    [3, 9, 4],
    [3, 4, 2],
    [3, 2, 6],
    [3, 6, 8],
    [3, 8, 9],
    [4, 9, 5],
    [2, 4, 11],
    [6, 2, 10],
    [8, 6, 7],
    [9, 8, 1],
  ];
  for (let pass = 0; pass < 2; pass++) {
    const seen = new Map<string, number>();
    const middle = (a: number, b: number) => {
      const key = a < b ? `${a},${b}` : `${b},${a}`;
      if (!seen.has(key)) {
        const [p, q] = [points[a]!, points[b]!];
        seen.set(key, points.push(unit([p[0] + q[0], p[1] + q[1], p[2] + q[2]])) - 1);
      }
      return seen.get(key)!;
    };
    faces = faces.flatMap(([a, b, c]) => {
      const [ab, bc, ca] = [middle(a, b), middle(b, c), middle(c, a)];
      return [
        [a, ab, ca],
        [b, bc, ab],
        [c, ca, bc],
        [ab, bc, ca],
      ] as Vec[];
    });
  }
  return { points, faces };
}

/** Pre-draws every rock at every angle, lit from the upper left. */
function drawAtlas(dark: boolean): Atlas {
  const random = seeded(4021);
  const direction = () => unit([random() - 0.5, random() - 0.5, random() - 0.5]);
  const { points, faces } = sphere();
  const large = document.createElement('canvas');
  large.width = CELL * TURNS;
  large.height = CELL * SHAPES;
  const ctx = large.getContext('2d')!;
  const light = unit([-0.62, -0.62, 0.48]);

  for (let shape = 0; shape < SHAPES; shape++) {
    const bumps = Array.from({ length: 9 }, () => ({
      at: direction(),
      size: random() * 0.34 - 0.12,
    }));
    const craters = Array.from({ length: 6 }, () => ({
      at: direction(),
      wide: 0.8 + random() * 0.14,
    }));
    const stretch: Vec = [1, 0.66 + random() * 0.26, 0.7 + random() * 0.25];
    let reach = 0;
    const body = points.map((p): Vec => {
      let r = 1 + (random() - 0.5) * 0.07;
      for (const { at, size } of bumps) r += size * Math.max(0, dot(p, at)) ** 3;
      for (const { at, wide } of craters) if (dot(p, at) > wide) r -= 0.13;
      const q: Vec = [p[0] * r * stretch[0], p[1] * r * stretch[1], p[2] * r * stretch[2]];
      reach = Math.max(reach, Math.hypot(...q));
      return q;
    });
    const shade = faces.map(() => 0.88 + random() * 0.24);
    const colour = shape < PALE ? [196, 164, 136] : [140, 143, 160];
    const lean = random() * 1.2 - 0.6;

    for (let turn = 0; turn < TURNS; turn++) {
      const [c, s] = [Math.cos((turn / TURNS) * TAU), Math.sin((turn / TURNS) * TAU)];
      const [lc, ls] = [Math.cos(lean), Math.sin(lean)];
      const turned = body.map(([x, y, z]): Vec => {
        const [tx, tz] = [x * c + z * s, z * c - x * s];
        return [tx * lc - y * ls, tx * ls + y * lc, tz];
      });
      const scale = (CELL / 2 - 2) / reach;
      const cx = CELL * (turn + 0.5);
      const cy = CELL * (shape + 0.5);
      faces
        .map((face, i) => {
          const [a, b, d] = [turned[face[0]]!, turned[face[1]]!, turned[face[2]]!];
          const u: Vec = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
          const v: Vec = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
          const normal = unit([
            u[1] * v[2] - u[2] * v[1],
            u[2] * v[0] - u[0] * v[2],
            u[0] * v[1] - u[1] * v[0],
          ]);
          return { a, b, d, normal, i, depth: a[2] + b[2] + d[2] };
        })
        .filter(({ normal }) => normal[2] > 0)
        .sort((p, q) => p.depth - q.depth)
        .forEach(({ a, b, d, normal, i }) => {
          const lit = (dark ? 0.13 : 0.42) + Math.max(0, dot(normal, light)) * (dark ? 1.05 : 0.75);
          const fill = colour.map((channel) =>
            Math.min(255, Math.round(channel * lit * shade[i]!)),
          );
          ctx.fillStyle = ctx.strokeStyle = `rgb(${fill.join()})`;
          ctx.beginPath();
          for (const p of [a, b, d]) ctx.lineTo(cx + p[0] * scale, cy + p[1] * scale);
          ctx.closePath();
          ctx.fill();
          ctx.stroke(); // closes the hairlines between faces
        });
    }
  }

  // A smaller copy, so pebbles do not shimmer when scaled down.
  const small = document.createElement('canvas');
  small.width = large.width / 4;
  small.height = large.height / 4;
  const reduce = small.getContext('2d')!;
  reduce.imageSmoothingQuality = 'high';
  reduce.drawImage(large, 0, 0, small.width, small.height);
  return { large, small };
}

export function startAsteroidBelt(belt: HTMLElement) {
  const canvas = belt.querySelector('canvas')!;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { redraw() {}, stop() {} };

  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const isDark = () => document.documentElement.classList.contains('dark');
  let dark = isDark();
  let atlas = drawAtlas(dark);
  const random = seeded(90210);

  const pickLane = () => {
    for (;;) {
      const lane = random();
      const gap = Math.min(...GAPS.map((at) => Math.abs(lane - at)));
      // Thin out towards both edges, and almost empty in the gaps.
      if (random() < Math.sin(Math.PI * (0.08 + lane * 0.86)) * Math.min(1, 0.12 + gap * 16))
        return lane;
    }
  };
  const makeRock = (size: number): Rock => {
    const lane = pickLane();
    const pale = random() > 0.15 + lane * 0.75;
    return {
      lane,
      angle: random() * TAU,
      lift: (random() + random() - 1) * 11,
      size,
      shape: pale ? Math.floor(random() * PALE) : PALE + Math.floor(random() * (SHAPES - PALE)),
      turn: random() * TURNS,
      spin: (random() < 0.5 ? -1 : 1) * (1 + random() * 3.5),
    };
  };

  const tools: Tool[] = [...belt.querySelectorAll<HTMLElement>('.speck')].map((el) => ({
    ...makeRock(9 + random() * 4),
    el,
    left: parseFloat(el.style.left) / 100,
    top: parseFloat(el.style.top) / 100,
    held: el.classList.contains('is-on') ? 1 : 0,
  }));

  let rocks: Rock[] = [];
  let dust: { lane: number; angle: number; lift: number; alpha: number }[] = [];
  let boulders: (Rock & { x: number; y: number; pace: number })[] = [];
  let streaks: Streak[] = [];
  let bursts: Burst[] = [];
  let width = 0;
  let height = 0;
  let ratio = 1;
  let wide = true;
  let colours = { dust: '', haze: '', signal: '' };
  let nextStar = 1.5;
  let nextComet = 14;
  let nextBurst = 4;

  const fit = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    wide = window.matchMedia('(min-width: 48rem)').matches;
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    const share = Math.min(1.2, Math.max(0.42, width / 1150));
    // Many small, few large.
    rocks = Array.from({ length: Math.round(760 * share) }, () =>
      makeRock(Math.min(20, 2.2 / (1 - random() * 0.95) ** 0.85) * (wide ? 1 : 0.7)),
    );
    // Families: pieces of one broken body that still travel together.
    const families = Array.from({ length: 11 }, () => ({
      lane: pickLane(),
      angle: random() * TAU,
    }));
    rocks.forEach((rock, i) => {
      if (i % 5 > 1) return;
      const family = families[i % families.length]!;
      rock.lane = Math.min(1, Math.max(0, family.lane + (random() + random() - 1) * 0.09));
      rock.angle = family.angle + (random() + random() - 1) * 0.42;
    });
    dust = Array.from({ length: Math.round(1900 * share) }, () => ({
      lane: pickLane(),
      angle: random() * TAU,
      lift: (random() + random() - 1) * 16,
      alpha: 0.2 + random() * 0.6,
    }));
    const spread = wide
      ? [
          [0.06, 0.9, 58],
          [0.31, 0.99, 24],
          [0.42, 0.93, 34],
          [0.8, 0.96, 46],
          [0.93, 0.86, 20],
        ]
      : [
          [0.15, 0.93, 26],
          [0.7, 0.9, 17],
        ];
    boulders = spread.map(([x, y, size]) => ({
      ...makeRock(size!),
      x: x!,
      y: y!,
      // Larger means nearer, so it passes faster.
      pace: 0.012 + size! * 0.0005,
      spin: 0.8 + random() * 1.2,
    }));
  };
  const readColours = () => {
    const style = getComputedStyle(canvas);
    colours = {
      dust: style.getPropertyValue('--ink-soft'),
      haze: style.getPropertyValue('--starlight'),
      signal: style.getPropertyValue('--signal'),
    };
  };

  const pace = (lane: number) => SPEED * (0.78 / (0.56 + lane * 0.44)) ** 1.5;
  /** Where a point on the ring lands on the canvas; near is 0 (far side) to 1. */
  const place = (lane: number, angle: number, lift: number) => {
    const radius = mix(0.25, 0.5, lane) * width;
    const near = (Math.sin(angle) + 1) / 2;
    return {
      x: width / 2 + Math.cos(angle) * radius,
      y:
        height * 0.49 +
        ((Math.sin(angle) * radius) / (width / 2)) * height * 0.33 +
        lift * (0.5 + near * 0.7),
      near,
    };
  };
  const drawRock = ({ shape, turn }: Rock, x: number, y: number, size: number, alpha: number) => {
    const from = size * ratio > CELL / 3 ? atlas.large : atlas.small;
    const cell = from.width / TURNS;
    const frame = ((Math.floor(turn) % TURNS) + TURNS) % TURNS;
    ctx.globalAlpha = alpha;
    ctx.drawImage(
      from,
      frame * cell,
      shape * cell,
      cell,
      cell,
      x - size / 2,
      y - size / 2,
      size,
      size,
    );
  };

  const render = (dt: number) => {
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = colours.dust;
    for (const grain of dust) {
      grain.angle -= pace(grain.lane) * dt;
      const { x, y, near } = place(grain.lane, grain.angle, grain.lift);
      ctx.globalAlpha = grain.alpha * (0.4 + near * 0.6);
      const size = 0.8 + near * 0.7;
      ctx.fillRect(x, y, size, size);
    }

    const queue: { rock: Rock; x: number; y: number; size: number; alpha: number; near: number }[] =
      [];
    for (const rock of rocks) {
      rock.angle -= pace(rock.lane) * dt;
      rock.turn += rock.spin * dt;
      const { x, y, near } = place(rock.lane, rock.angle, rock.lift);
      queue.push({
        rock,
        x,
        y,
        near,
        size: rock.size * (0.65 + near * 0.6),
        alpha: 0.5 + near * 0.5,
      });
    }
    const boxLeft = (width - belt.clientWidth) / 2;
    const spots = tools.map((tool) => {
      const on = tool.el.classList.contains('is-on');
      const step = still.matches ? 1 : dt / GATHER;
      tool.held = Math.min(1, Math.max(0, tool.held + (on ? step : -step)));
      tool.angle -= pace(tool.lane) * dt;
      tool.turn += tool.spin * dt;
      const pull = smooth(tool.held);
      const orbit = place(tool.lane, tool.angle, tool.lift);
      const homeX = boxLeft + tool.left * belt.clientWidth;
      const homeY = PAD + tool.top * belt.clientHeight;
      return {
        tool,
        pull,
        homeX,
        homeY,
        near: orbit.near,
        x: mix(orbit.x, homeX, pull),
        y: mix(orbit.y, homeY, pull),
      };
    });
    // Unpicked tools are ordinary rocks, drawn in with the rest.
    for (const { tool, pull, x, y, near } of spots) {
      if (!pull)
        queue.push({
          rock: tool,
          x,
          y,
          near,
          size: tool.size * (0.75 + near * 0.5),
          alpha: 0.5 + near * 0.5,
        });
    }
    queue.sort((a, b) => a.near - b.near);
    for (const { rock, x, y, size, alpha } of queue) drawRock(rock, x, y, size, alpha);

    // Two rocks meet now and then, and leave a puff of dust.
    ctx.fillStyle = colours.dust;
    for (const burst of bursts) {
      burst.age += dt;
      burst.angle -= pace(burst.lane) * dt;
      const { x, y } = place(burst.lane, burst.angle, 0);
      const t = burst.age / 2.4;
      const spread = 1 - (1 - Math.min(1, t)) ** 3;
      for (const [dx, dy] of burst.grains) {
        ctx.globalAlpha = Math.max(0, 1 - t) * 0.9;
        ctx.fillRect(x + dx * spread, y + dy * spread, 1.6, 1.6);
      }
    }
    bursts = bursts.filter((burst) => burst.age < 2.4);

    // Clear the space around picked tools, so logos and names stay readable.
    if (wide) {
      ctx.globalCompositeOperation = 'destination-out';
      for (const { pull, homeX, homeY } of spots) {
        if (!pull) continue;
        ctx.save();
        ctx.translate(homeX, homeY + 8);
        ctx.scale(1, 0.82);
        const clear = ctx.createRadialGradient(0, 0, 26, 0, 0, 54);
        clear.addColorStop(0, '#000');
        clear.addColorStop(1, 'transparent');
        ctx.globalAlpha = pull * 0.94;
        ctx.fillStyle = clear;
        ctx.fillRect(-54, -54, 108, 108);
        ctx.restore();
      }
      ctx.globalCompositeOperation = 'source-over';
    }

    for (const { tool, pull, x, y, near } of spots) {
      if (!pull) continue;
      // A picked rock glows on its way; on wide screens its logo then takes over.
      const glow = ctx.createRadialGradient(x, y, 0, x, y, 15);
      glow.addColorStop(0, colours.signal);
      glow.addColorStop(1, 'transparent');
      ctx.globalAlpha = (wide ? 1 - pull : 1) * Math.min(1, pull * 4) * 0.75;
      ctx.fillStyle = glow;
      ctx.fillRect(x - 15, y - 15, 30, 30);
      const shown = wide ? 1 - Math.max(0, (pull - 0.8) / 0.2) : 1;
      if (shown)
        drawRock(
          tool,
          x,
          y,
          tool.size * (0.75 + near * 0.5),
          shown * mix(0.5 + near * 0.5, 1, pull),
        );
    }

    // Large rocks close to the viewer, passing quickly along the bottom.
    for (const rock of boulders) {
      rock.x += rock.pace * dt;
      if (rock.x > 1.15) rock.x = -0.1 - (rock.x % 0.05);
      rock.turn += rock.spin * dt;
      drawRock(
        rock,
        rock.x * width,
        rock.y * height + Math.sin(rock.x * Math.PI) * 6 - 14,
        rock.size,
        1,
      );
    }

    for (const streak of streaks) {
      streak.age += dt;
      streak.x += streak.vx * dt;
      streak.y += streak.vy * dt;
      const speed = Math.hypot(streak.vx, streak.vy);
      const endX = streak.x - (streak.vx / speed) * streak.tail;
      const endY = streak.y - (streak.vy / speed) * streak.tail;
      const trail = ctx.createLinearGradient(streak.x, streak.y, endX, endY);
      trail.addColorStop(0, dark ? '#fff' : colours.signal);
      trail.addColorStop(0.25, colours.signal);
      trail.addColorStop(1, 'transparent');
      ctx.globalAlpha = Math.sin(Math.PI * Math.min(1, streak.age / streak.life)) * 0.9;
      ctx.fillStyle = trail;
      ctx.beginPath();
      const [nx, ny] = [(-streak.vy / speed) * streak.width, (streak.vx / speed) * streak.width];
      ctx.moveTo(streak.x + nx, streak.y + ny);
      ctx.arc(streak.x, streak.y, streak.width, Math.atan2(ny, nx), Math.atan2(-ny, -nx), true);
      ctx.lineTo(endX, endY);
      ctx.fill();
    }
    streaks = streaks.filter((streak) => streak.age < streak.life);

    // The dust band itself, behind everything, with its clear lanes.
    ctx.globalCompositeOperation = 'destination-over';
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(width / 2, height * 0.49);
    ctx.scale(1, (height * 0.33) / (width / 2));
    // Once plain and once with the lanes, so the lanes are dimmer but not empty.
    for (const gaps of [[], GAPS]) {
      const haze = ctx.createRadialGradient(0, 0, width * 0.17, 0, 0, width * 0.56);
      const at = (lane: number) => (mix(0.25, 0.5, lane) - 0.17) / 0.39;
      haze.addColorStop(0, 'transparent');
      haze.addColorStop(at(0.12), colours.haze);
      for (const gap of gaps) {
        haze.addColorStop(at(gap - 0.1), colours.haze);
        haze.addColorStop(at(gap), 'transparent');
        haze.addColorStop(at(gap + 0.1), colours.haze);
      }
      haze.addColorStop(at(0.8), colours.haze);
      haze.addColorStop(1, 'transparent');
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = haze;
      ctx.beginPath();
      ctx.arc(0, 0, width * 0.56, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  };

  /** Shooting stars, the odd slow comet, and collisions. */
  const events = (dt: number) => {
    if ((nextStar -= dt) < 0) {
      nextStar = 4 + Math.random() * 6;
      const way = Math.random() < 0.5 ? 1 : -1;
      const speed = width * (0.55 + Math.random() * 0.3);
      streaks.push({
        x: width * (0.5 - way * (0.15 + Math.random() * 0.3)),
        y: height * Math.random() * 0.3,
        vx: way * speed,
        vy: speed * (0.18 + Math.random() * 0.2),
        age: 0,
        life: 0.9,
        tail: Math.min(170, width * 0.25),
        width: 1.3,
      });
    }
    if ((nextComet -= dt) < 0) {
      nextComet = 28 + Math.random() * 20;
      streaks.push({
        x: width * 0.95,
        y: height * 0.12,
        vx: -width * 0.11,
        vy: height * 0.05,
        age: 0,
        life: 8,
        tail: Math.min(120, width * 0.2),
        width: 2.4,
      });
    }
    if ((nextBurst -= dt) < 0) {
      nextBurst = 5 + Math.random() * 6;
      bursts.push({
        lane: Math.random(),
        angle: Math.PI * (0.15 + Math.random() * 0.7),
        age: 0,
        grains: Array.from({ length: 26 }, () => {
          const angle = Math.random() * TAU;
          const reach = 5 + Math.random() * 24;
          return [Math.cos(angle) * reach, Math.sin(angle) * reach * 0.6];
        }),
      });
    }
  };

  let visible = false;
  let frame = 0;
  let last = 0;
  const step = (now: number) => {
    // Cap the gap, so nothing jumps after the tab was in the background.
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    events(dt);
    render(dt);
    frame = requestAnimationFrame(step);
  };
  const update = () => {
    cancelAnimationFrame(frame);
    if (still.matches) {
      streaks = [];
      bursts = [];
      render(0);
    } else if (visible) {
      last = performance.now();
      frame = requestAnimationFrame(step);
    }
  };

  const resize = new ResizeObserver(() => {
    if (canvas.clientWidth === width && canvas.clientHeight === height) return;
    fit();
    render(0);
  });
  resize.observe(canvas);
  const inView = new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting;
    update();
  });
  inView.observe(belt);
  const theme = new MutationObserver(() => {
    if (dark === isDark()) return;
    dark = isDark();
    atlas = drawAtlas(dark);
    readColours();
    render(0);
  });
  theme.observe(document.documentElement, { attributeFilter: ['class'] });
  still.addEventListener('change', update);
  readColours();
  fit();
  render(0);

  return {
    /** With reduced motion there is no loop, so a new pick needs a fresh frame. */
    redraw() {
      if (still.matches) render(0);
    },
    stop() {
      cancelAnimationFrame(frame);
      resize.disconnect();
      inView.disconnect();
      theme.disconnect();
      still.removeEventListener('change', update);
    },
  };
}
