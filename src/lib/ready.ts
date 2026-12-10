/** Tiny deferred so the loader can wait (with a cap) for the hero visual to be ready. */
let resolveFn: () => void = () => {};
export const heroReady: Promise<void> = new Promise((r) => {
  resolveFn = r;
});
export const resolveHeroReady = () => resolveFn();
