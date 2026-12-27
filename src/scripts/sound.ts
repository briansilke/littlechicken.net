// The game's sounds, each played only by something the visitor does. A sound
// is fetched the first time it's needed and the browser
// starts audio only after a tap or a key.
const files = import.meta.glob<string>("../assets/sounds/*", {
  eager: true,
  query: "?url",
  import: "default",
});

const urls = new Map(
  Object.entries(files).map(([path, url]) => [
    path.replace(/^.*\/|\.\w+$/g, ""),
    url,
  ]),
);

let context: AudioContext | undefined;
let on = true;
const sounds = new Map<string, Promise<AudioBuffer>>();

export function setSound(value: boolean) {
  on = value;
}

function load(name: string): Promise<AudioBuffer> {
  let sound = sounds.get(name);
  if (!sound) {
    const url = urls.get(name);
    if (!url) throw new Error(`No sound ${name}`);
    sound = fetch(url)
      .then((response) => response.arrayBuffer())
      .then((data) => context!.decodeAudioData(data));
    // Tried again next time if it couldn't be fetched.
    sound.catch(() => sounds.delete(name));
    sounds.set(name, sound);
  }
  return sound;
}

export async function play(name: string) {
  if (!on) return;
  context ??= new AudioContext();
  try {
    if (context.state !== "running") await context.resume();
    const buffer = await load(name);
    if (!on) return;
    const source = context.createBufferSource();
    const volume = context.createGain();
    volume.gain.value = 0.7;
    source.buffer = buffer;
    source.connect(volume).connect(context.destination);
    source.start();
  } catch {
    // The page works the same without its sound.
  }
}
