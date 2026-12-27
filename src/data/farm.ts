// Where each animal stands in the farm scene, in the game's design units
// (its 390 by 844 frame), and how it moves on its own. Exported from Logic
// Farm's home screen with the pictures beside this file.
export type Motion =
  | "bob"
  | "wiggle"
  | "peck"
  | "nibble"
  | "headTilt"
  | "nod"
  | "peek"
  | "lookAbout"
  | "rock";

export interface Pose {
  /** The head's centre in the picture, as fractions, which it turns about. */
  head: [number, number];
  /** Whether the picture itself faces left. */
  left: boolean;
  /** Whether it casts a shadow: not on water or in mud. */
  shadow: boolean;
}

export interface FarmAnimal {
  pose: string;
  x: number;
  y: number;
  w: number;
  left: boolean;
  motion: Motion;
}

export const poses: Record<string, Pose> = {
  "duck-swimming": { head: [0.629, 0.407], left: false, shadow: false },
  "fox-peeking": { head: [0.5, 0.493], left: false, shadow: true },
  "cow-standing": { head: [0.657, 0.379], left: false, shadow: true },
  "pig-inMud": { head: [0.65, 0.429], left: false, shadow: false },
  "pig-wallowing": { head: [0.729, 0.621], left: false, shadow: false },
  "sheep-grazing": { head: [0.714, 0.636], left: false, shadow: true },
  "dog-sitting": { head: [0.457, 0.364], left: true, shadow: true },
  "hen-pecking": { head: [0.743, 0.679], left: false, shadow: true },
  "hen-standing": { head: [0.614, 0.393], left: false, shadow: true },
  "cow-grazing": { head: [0.286, 0.636], left: true, shadow: true },
  "sheep-standing": { head: [0.657, 0.436], left: false, shadow: true },
};

export const farmAnimals: FarmAnimal[] = [
  { pose: "fox-peeking", x: 318, y: 418, w: 72, left: false, motion: "peek" },
  { pose: "cow-standing", x: -200, y: 452, w: 74, left: false, motion: "nod" },
  { pose: "duck-swimming", x: 38, y: 503, w: 19, left: false, motion: "bob" },
  { pose: "duck-swimming", x: 57, y: 505, w: 19, left: false, motion: "bob" },
  { pose: "duck-swimming", x: 80, y: 488, w: 40, left: false, motion: "bob" },
  {
    pose: "sheep-standing",
    x: -330,
    y: 478,
    w: 56,
    left: false,
    motion: "nod",
  },
  { pose: "cow-standing", x: 210, y: 457, w: 84, left: false, motion: "nod" },
  { pose: "cow-grazing", x: 650, y: 462, w: 80, left: true, motion: "nibble" },
  {
    pose: "hen-standing",
    x: 430,
    y: 530,
    w: 38,
    left: false,
    motion: "lookAbout",
  },
  { pose: "pig-inMud", x: 128, y: 519, w: 58, left: false, motion: "wiggle" },
  { pose: "pig-wallowing", x: 202, y: 517, w: 62, left: false, motion: "rock" },
  { pose: "hen-pecking", x: 289, y: 545, w: 44, left: false, motion: "peck" },
  {
    pose: "hen-standing",
    x: 339,
    y: 549,
    w: 40,
    left: false,
    motion: "lookAbout",
  },
  { pose: "sheep-grazing", x: 5, y: 527, w: 70, left: false, motion: "nibble" },
  { pose: "dog-sitting", x: 73, y: 541, w: 55, left: true, motion: "headTilt" },
  { pose: "hen-pecking", x: 600, y: 560, w: 46, left: true, motion: "peck" },
  {
    pose: "sheep-grazing",
    x: -220,
    y: 540,
    w: 74,
    left: false,
    motion: "nibble",
  },
  { pose: "hen-pecking", x: 520, y: 600, w: 52, left: false, motion: "peck" },
  {
    pose: "sheep-grazing",
    x: -300,
    y: 610,
    w: 90,
    left: true,
    motion: "nibble",
  },
  {
    pose: "dog-sitting",
    x: -140,
    y: 640,
    w: 70,
    left: true,
    motion: "headTilt",
  },
  {
    pose: "hen-standing",
    x: 660,
    y: 660,
    w: 62,
    left: true,
    motion: "lookAbout",
  },
];

/** The animals on the hill above the footer, x from the page's middle. */
export const hillAnimals: FarmAnimal[] = [
  {
    pose: "sheep-standing",
    x: -150,
    y: -52,
    w: 70,
    left: false,
    motion: "nod",
  },
  {
    pose: "dog-sitting",
    x: -62,
    y: -42,
    w: 56,
    left: true,
    motion: "headTilt",
  },
  { pose: "hen-pecking", x: 60, y: -20, w: 44, left: false, motion: "peck" },
  {
    pose: "hen-standing",
    x: 118,
    y: -16,
    w: 42,
    left: true,
    motion: "lookAbout",
  },
];
