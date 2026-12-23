export interface BeltPoint {
  /** Position in the belt, in percent of its width and height. */
  x: number;
  y: number;
}

const ROWS = 3;

/** Small seeded generator, so every build draws the same belt. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Gives each tool a place to sit when picked. `tags[i]` lists the groups tool i lights
 * up with; tools sharing a group are kept apart so their names do not collide.
 */
export function layOutBelt(tags: string[][]): BeltPoint[] {
  const random = seeded(7);
  const columns = Math.ceil(tags.length / ROWS);
  const slots = tags.map((_, i) => i);

  const clash = (a: number, b: number) => {
    if (Math.floor(slots[a] / columns) !== Math.floor(slots[b] / columns)) return 0;
    const gap = Math.abs(slots[a] - slots[b]);
    return gap < 3 && tags[a].some((tag) => tags[b].includes(tag)) ? 3 - gap : 0;
  };
  const cost = (a: number) => tags.reduce((sum, _, b) => (b === a ? sum : sum + clash(a, b)), 0);

  for (let i = 0; i < 20000; i++) {
    const a = Math.floor(random() * tags.length);
    const b = Math.floor(random() * tags.length);
    const before = cost(a) + cost(b);
    [slots[a], slots[b]] = [slots[b], slots[a]];
    if (cost(a) + cost(b) > before) [slots[a], slots[b]] = [slots[b], slots[a]];
  }

  return slots.map((slot) => {
    const x = (((slot % columns) + 0.5 + (random() - 0.5) * 0.35) / columns) * 100;
    // The rows bend down towards both ends.
    const y = 8 + Math.floor(slot / columns) * 28 + 20 * (x / 50 - 1) ** 2 + (random() - 0.5) * 5;
    return { x: +x.toFixed(2), y: +y.toFixed(2) };
  });
}
