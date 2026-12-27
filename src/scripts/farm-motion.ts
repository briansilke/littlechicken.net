// How Logic Farm's animals move on their own and when tapped: the game's own
// curves, sampled into keyframes the browser runs off the main thread.
export type MotionName = keyof typeof motions;

/** Lifts are fractions of the animal's height; angles are in radians. */
interface Move {
  lift?: number;
  lean?: number;
  squash?: number;
  turn?: number;
  headLift?: number;
}

const { sin, PI, max, abs } = Math;
const wave = (p: number, times: number) => sin(2 * PI * times * p);
const swell = (p: number) => sin(PI * p);

const motions = {
  bob: [2600, (p) => ({ lift: 0.035 * wave(p, 3) * swell(p) })],
  wiggle: [1200, (p) => ({ lean: 0.06 * wave(p, 4) * swell(p) })],
  peck: [
    1400,
    (p) => {
      const dip = max(0, wave(p, 2)) ** 2;
      return { lean: 0.12 * dip, turn: 0.3 * dip };
    },
  ],
  nibble: [1600, (p) => ({ headLift: 0.03 * abs(sin(6 * PI * p)) })],
  headTilt: [1800, (p) => ({ turn: -0.3 * swell(p) ** 2 })],
  nod: [1600, (p) => ({ turn: 0.14 * wave(p, 2) * swell(p) })],
  peek: [
    2200,
    (p) => ({
      headLift: 0.12 * swell(p) ** 2,
      turn: 0.15 * wave(p, 2) * swell(p) ** 2,
    }),
  ],
  lookAbout: [1800, (p) => ({ turn: 0.28 * wave(p, 1.5) * swell(p) })],
  rock: [1800, (p) => ({ lean: 0.07 * wave(p, 2) * swell(p) })],
} satisfies Record<string, [number, (p: number) => Move]>;

/** A crouch, a leap and a squash on landing. */
function leap(p: number): Move {
  if (p < 0.11) return { squash: 0.1 * swell(p / 0.11) };
  if (p < 0.75) {
    const q = (p - 0.11) / 0.64;
    return { lift: 0.28 * 4 * q * (1 - q), squash: -0.06 * swell(q) };
  }
  return { squash: 0.1 * swell((p - 0.75) / 0.25) };
}

// The picture is 1.4 times the animal's size.
const percent = (lift: number) => `${(-100 * lift) / 1.4}%`;

function play(animal: HTMLElement, length: number, at: (p: number) => Move) {
  const side = Number(animal.dataset.side);
  const steps = Math.round(length / 40);
  const moves = Array.from({ length: steps + 1 }, (_, i) => at(i / steps));
  const run = (element: Element, transforms: string[]) =>
    element.animate(
      transforms.map((transform) => ({ transform })),
      length,
    );
  if (moves.some((m) => m.turn || m.headLift)) {
    for (const head of animal.querySelectorAll(".head")) {
      run(
        head,
        moves.map(
          (m) =>
            `translateY(${percent(m.headLift ?? 0)}) rotate(${side * (m.turn ?? 0)}rad)`,
        ),
      );
    }
  }
  if (moves.some((m) => m.lift || m.lean || m.squash)) {
    run(
      animal.querySelector(".body")!,
      moves.map(
        ({ lift = 0, lean = 0, squash = 0 }) =>
          `translateY(${percent(lift)}) rotate(${side * lean}rad) scale(${1 + squash / 2}, ${1 - squash})`,
      ),
    );
  }
}

/** The animal's own small move. */
export function idle(animal: HTMLElement, name: MotionName) {
  const [length, at] = motions[name];
  play(animal, length, at);
}

const grins = new WeakMap<HTMLElement, number>();

/** A tap: the animal grins, and moves if it may. */
export function hop(animal: HTMLElement, moves: boolean) {
  clearTimeout(grins.get(animal));
  animal.classList.add("beaming");
  grins.set(
    animal,
    window.setTimeout(() => animal.classList.remove("beaming"), 1000),
  );
  if (!moves) return;
  const name = animal.dataset.motion as MotionName;
  if (name === "bob" || name === "wiggle" || name === "rock") {
    const at: (p: number) => Move = motions[name][1];
    play(animal, 900, (p) => {
      const { lift = 0, lean = 0 } = at(p);
      return { lift: lift * 2, lean: lean * 1.6 };
    });
  } else if (name === "peek") {
    play(animal, 900, (p) => ({ headLift: 0.16 * swell(p) ** 2 }));
  } else {
    play(animal, 630, leap);
  }
}
