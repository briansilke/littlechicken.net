// The puzzle to try on Logic Farm's page: made for the site, not one of the
// game's levels, by the game's rules. It has one solution, and each step's
// reason follows from the clues and the steps before it (tests check both).
export type AnimalId = "pig" | "duck" | "sheep";
export type Ground = "grass" | "dirt" | "mud" | "pond";
export type Placed = ReadonlyMap<number, AnimalId>;

export const size = 4;

const grounds: Record<string, Ground> = {
  g: "grass",
  ".": "dirt",
  m: "mud",
  "~": "pond",
};

/** Each cell's ground, row by row. The picture is assets/farm/board.webp. */
export const ground = [..."gg.~.gg.mg.ggg.g"].map((c) => grounds[c]);
export const canStand = (cell: number) =>
  ground[cell] === "grass" || ground[cell] === "dirt";

/** How many animals each row and each column holds. */
export const rowClues = [1, 1, 1, 2];
export const columnClues = [1, 2, 2, 0];

export const tray: { id: AnimalId; count: number; rule: string }[] = [
  { id: "pig", count: 2, rule: "Pigs need mud next to them." },
  { id: "duck", count: 1, rule: "Ducks need the pond next to them." },
  { id: "sheep", count: 2, rule: "Sheep need another sheep next to them." },
];

export const steps: { cell: number; animal: AnimalId; why: string }[] = [
  {
    cell: 2,
    animal: "duck",
    why: "Ducks need the pond next to them, and column 4 stays empty. That leaves one spot for the duck.",
  },
  {
    cell: 9,
    animal: "pig",
    why: "Both pigs need the mud. Its other two sides are in column 1, which holds only 1 animal, so a pig goes here.",
  },
  {
    cell: 13,
    animal: "sheep",
    why: "The sheep must stand side by side, and only row 4 has room for two. Column 1 needs its pig and column 4 stays empty.",
  },
  {
    cell: 14,
    animal: "sheep",
    why: "The other sheep needs company, so it goes beside the first.",
  },
  {
    cell: 4,
    animal: "pig",
    why: "Row 2 still needs an animal, and the last pig needs the mud next to it.",
  },
];

export function neighbours(cell: number): number[] {
  const column = cell % size;
  return [
    cell - size,
    cell + size,
    column > 0 ? cell - 1 : -1,
    column < size - 1 ? cell + 1 : -1,
  ].filter((other) => other >= 0 && other < size * size);
}

/** Whether the animal on [cell] has what its rule asks for. */
export function isHappy(placed: Placed, cell: number): boolean {
  const near = neighbours(cell);
  switch (placed.get(cell)) {
    case "pig":
      return near.some((other) => ground[other] === "mud");
    case "duck":
      return near.some((other) => ground[other] === "pond");
    case "sheep":
      return near.some((other) => placed.get(other) === "sheep");
    default:
      return true;
  }
}

export const countIn = (
  placed: Placed,
  line: "row" | "column",
  index: number,
): number =>
  [...placed.keys()].filter(
    (cell) =>
      (line === "row" ? Math.floor(cell / size) : cell % size) === index,
  ).length;

export const isSolved = (placed: Placed): boolean =>
  placed.size === tray.reduce((sum, { count }) => sum + count, 0) &&
  [...placed.keys()].every((cell) => isHappy(placed, cell)) &&
  rowClues.every((clue, i) => countIn(placed, "row", i) === clue) &&
  columnClues.every((clue, i) => countIn(placed, "column", i) === clue);
