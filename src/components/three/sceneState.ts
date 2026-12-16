/** Shared, mutable scene state (read every frame by the WebGL scene; no React re-renders). */
export const sceneState = {
  mouse: { x: 0, y: 0 },
  route: "/",
  ready: false,
  lastTouch: 0,
};
