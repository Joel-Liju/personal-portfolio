/** "1 recipe", "29 recipes" */
export function countLabel(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

/** "2 players", "2–4 players", or "3+ players" when there is no upper limit */
export function playersLabel(min: number, max?: number) {
  if (max === undefined) return `${min}+ players`;
  return min === max ? countLabel(min, 'player') : `${min}–${max} players`;
}

/** "main-course" becomes "Main course"; compounds such as "stir-fry" keep their hyphen. */
export function tagLabel(tag: string) {
  const text = tag.toLowerCase().replace(/-(course|dish|food|dip|eating)$/, ' $1');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Labelled colour, sweetness and tasting notes, leaving out whatever a wine doesn't have. */
export function wineFacts(wine: { colour?: string; sweetness?: string; tasting: string[] }) {
  const facts: [string, string | undefined][] = [
    ['Colour', wine.colour],
    ['Sweetness', wine.sweetness],
    [
      'Tasting notes',
      wine.tasting.map((note, i) => (i === 0 ? note : note.toLowerCase())).join(', '),
    ],
  ];
  return facts.filter((fact): fact is [string, string] => Boolean(fact[1]));
}
