/**
 * Wait until a picture can be shown: decoded in a tab that is on screen, and
 * loaded in one that is not. Rejects when it is broken or does not load.
 *
 * Chrome decodes nothing in a tab that has never been shown, so `decode()`
 * does not settle there until the tab is brought up. Whatever waited on it
 * waited that long too: Board Skins held up every match feature after it, and
 * a Darts Zoom close-up never got its camera picture. In such a tab, the
 * picture having loaded is as far as anyone can wait; it is decoded when it is
 * first painted.
 */
export function imageReady(image: HTMLImageElement): Promise<void> {
  if (document.visibilityState === "hidden") return loaded(image);
  return image.decode();
}

function loaded(image: HTMLImageElement): Promise<void> {
  return new Promise((resolve, reject) => {
    if (image.complete) {
      if (image.naturalWidth) resolve();
      else reject(new Error("broken picture"));
      return;
    }
    image.addEventListener("load", () => resolve(), { once: true });
    image.addEventListener("error", () => reject(new Error("picture did not load")), { once: true });
  });
}
