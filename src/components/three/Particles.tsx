"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { buildShapes } from "./shapes";
import { sceneState } from "./sceneState";

const VERT = /* glsl */ `
uniform float uTime, uMorph, uSize, uPR, uDim;
uniform vec2 uMouse;
uniform float uLight;
uniform vec3 uAccent;
attribute vec3 pA, pB, pC, pD;
attribute vec4 aRand;
varying vec3 vColor;
varying float vAlpha;
void main() {
  float w0 = max(0., 1. - abs(uMorph - 0.));
  float w1 = max(0., 1. - abs(uMorph - 1.));
  float w2 = max(0., 1. - abs(uMorph - 2.));
  float w3 = max(0., 1. - abs(uMorph - 3.));
  vec3 pos = pA * w0 + pB * w1 + pC * w2 + pD * w3;
  float dust = step(0.999, aRand.w);

  // explosion + swirl while travelling between two shapes
  float f = fract(uMorph);
  float t = sin(f * 3.14159265);
  vec3 dir = normalize(aRand.xyz - 0.5 + 1e-3);
  pos += dir * t * (1.2 + aRand.w * 3.2) * (1. - dust);
  float ang = t * (aRand.x - 0.5) * 5.0 * (1. - dust);
  float cs = cos(ang), sn = sin(ang);
  pos.xz = mat2(cs, -sn, sn, cs) * pos.xz;

  // idle flow (alive even when still)
  pos += vec3(sin(uTime * .55 + aRand.x * 6.283), cos(uTime * .45 + aRand.y * 6.283), sin(uTime * .35 + aRand.z * 6.283)) * (0.05 + dust * 0.35);
  // wave shape ripples
  pos.y += w2 * sin(pos.x * 1.3 + uTime * 1.4) * 0.35 * (1. - dust);

  // pointer repulsion
  vec2 d = pos.xy - uMouse;
  float dist = length(d);
  float push = smoothstep(1.35, 0., dist) * (1. - dust * 0.6);
  pos.xy += normalize(d + 1e-4) * push * 0.42;
  pos.z += push * 0.9;

  vec4 mv = modelViewMatrix * vec4(pos, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * uPR * (0.55 + aRand.z * 0.95) * (1. + push * 1.6) * (1. + dust * 0.8) / -mv.z * 10.;

  vec3 amber = mix(uAccent, uAccent * .72, uLight);
  vec3 violet = mix(vec3(.55, .48, 1.), vec3(.29, .25, .82), uLight);
  vec3 cyan = mix(vec3(.3, .8, .95), vec3(.04, .48, .6), uLight);
  vec3 c = mix(amber, violet, smoothstep(.2, .8, aRand.x));
  c = mix(c, cyan, smoothstep(.62, 1., aRand.y) * .75);
  c = mix(c, vec3(1.), push * .6 * (1. - uLight));
  vColor = c;
  vAlpha = uDim * (0.4 + 0.6 * aRand.z) * (1. - dust * 0.45) * (1. - t * 0.45);
}`;
const FRAG = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - .5);
  float a = smoothstep(.5, .05, d);
  gl_FragColor = vec4(vColor, a * vAlpha);
}`;

const ROUTE_MORPH: Record<string, number> = { work: 2, services: 1, pricing: 2, quote: 3, about: 0, contact: 3 };
const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));

export function Particles({ count, text, accent }: { count: number; text: string; accent: [number, number, number] }) {
  const viewport = useThree((t) => t.viewport);
  const group = useRef<THREE.Group>(null);
  const mat = useRef<THREE.ShaderMaterial>(null);
  const shapes = useMemo(() => buildShapes(count, text), [count, text]);
  const st = useRef({ morph: 0, dim: 1, offX: 0, rotY: 0, offY: 0, idle: 0 });
  const uniforms = useMemo(() => ({
    uTime: { value: 0 }, uMorph: { value: 0 }, uSize: { value: 3.6 }, uPR: { value: 1 }, uDim: { value: 1 }, uMouse: { value: new THREE.Vector2(99, 99) }, uLight: { value: 0 }, uAccent: { value: new THREE.Vector3(...accent) },
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), []);

  useEffect(() => { (uniforms.uAccent.value as THREE.Vector3).set(...accent); }, [accent, uniforms]);
  useEffect(() => { sceneState.ready = true; return () => { sceneState.ready = false; }; }, []);

  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05), s = st.current, camera = state.camera;
    const mm = mat.current; if (!mm) return;
    const u = mm.uniforms as Record<string, { value: number }>;
    const isHome = sceneState.route === "/";
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    const target = isHome ? p * 3 : ROUTE_MORPH[sceneState.route.split("/")[1]] ?? 1;
    s.morph = damp(s.morph, target, isHome ? 4.5 : 2.2, dt);
    const heroDim = isHome ? 1 - Math.min(1, window.scrollY / (window.innerHeight * 1.1)) * 0.72 : 0.34;
    const narrow = viewport.aspect < 0.9;
    s.dim = damp(s.dim, narrow && !isHome ? 0.3 : heroDim * (narrow ? 0.8 : 1), 3, dt);
    u.uSize.value = narrow ? 1.7 : 3.6;

    const w0 = Math.max(0, 1 - s.morph);
    const wide = viewport.aspect > 1.25;
    s.offY = damp(s.offY, narrow && isHome ? 2.15 * w0 : 0, 3, dt);
    s.offX = damp(s.offX, wide ? 3.3 * w0 * (isHome ? 1 : 0.0) : 0, 3, dt);
    s.rotY = damp(s.rotY, (1 - w0) * (state.clock.elapsedTime * 0.12), 4, dt);

    if (group.current) {
      group.current.scale.setScalar(damp(group.current.scale.x, narrow ? (isHome ? 0.5 : 0.8) : 1, 4, dt));
      group.current.position.y = s.offY;
      group.current.position.x = s.offX;
      group.current.rotation.y = s.rotY + sceneState.mouse.x * 0.18 * (1 - w0 * 0.6);
      group.current.rotation.x = -sceneState.mouse.y * 0.1;
    }
    // pointer → world plane z=0, in the group's local space
    const m = sceneState.mouse;
    if (narrow) { if (performance.now() - sceneState.lastTouch > 1800) { const t = state.clock.elapsedTime; m.x = Math.sin(t * 0.55) * 0.55; m.y = Math.cos(t * 0.4) * 0.45 + (isHome ? 0.25 : 0); } }
    (mm.uniforms.uMouse.value as THREE.Vector2).set((m.x * viewport.width) / 2 - s.offX, (m.y * viewport.height) / 2 - s.offY);
    u.uTime.value = state.clock.elapsedTime;
    u.uMorph.value = s.morph;
    u.uDim.value = s.dim;
    u.uPR.value = state.gl.getPixelRatio();
    const light = document.documentElement.dataset.theme === "light";
    u.uLight.value = light ? 1 : 0;
    const b = light ? THREE.NormalBlending : THREE.AdditiveBlending; if (mm.blending !== b) { mm.blending = b; mm.needsUpdate = true; }
    camera.position.x = damp(camera.position.x, m.x * 0.5, 2.5, dt);
    camera.position.y = damp(camera.position.y, m.y * 0.35, 2.5, dt);
    camera.lookAt(0, 0, 0);
  });

  return (
    <group ref={group}>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[shapes.a, 3]} />
          <bufferAttribute attach="attributes-pA" args={[shapes.a, 3]} />
          <bufferAttribute attach="attributes-pB" args={[shapes.b, 3]} />
          <bufferAttribute attach="attributes-pC" args={[shapes.c, 3]} />
          <bufferAttribute attach="attributes-pD" args={[shapes.d, 3]} />
          <bufferAttribute attach="attributes-aRand" args={[shapes.rand, 4]} />
        </bufferGeometry>
        <shaderMaterial ref={mat} vertexShader={VERT} fragmentShader={FRAG} uniforms={uniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </group>
  );
}
