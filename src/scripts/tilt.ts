// Elements marked data-tilt lean towards the pointer, for a mouse or
// trackpad: styles read --rx and --ry (degrees) and --mx and --my (the
// pointer's place in the element).
import { canMove } from "./motion";

if (matchMedia("(hover: hover)").matches) {
  for (const element of document.querySelectorAll<HTMLElement>("[data-tilt]")) {
    const most = Number(element.dataset.tilt) || 8;
    element.addEventListener("pointermove", (event) => {
      if (!canMove()) return;
      const box = element.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width;
      const y = (event.clientY - box.top) / box.height;
      element.style.setProperty("--ry", `${(x - 0.5) * 2 * most}deg`);
      element.style.setProperty("--rx", `${(0.5 - y) * 2 * most}deg`);
      element.style.setProperty("--mx", `${x * 100}%`);
      element.style.setProperty("--my", `${y * 100}%`);
    });
    element.addEventListener("pointerleave", () => {
      element.style.removeProperty("--ry");
      element.style.removeProperty("--rx");
    });
  }
}
