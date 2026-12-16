"use client";
import { Canvas } from "@react-three/fiber";
import { Particles } from "./Particles";

export default function Scene({ count, mobile, text, accent }: { count: number; mobile: boolean; text: string; accent: [number, number, number] }) {
  return (
    <Canvas
      dpr={[1, mobile ? 1.5 : 1.75]}
      camera={{ position: [0, 0, 9], fov: 50, near: 0.1, far: 60 }}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      style={{ pointerEvents: "none" }}
    >
      <Particles count={count} text={text} accent={accent} />
    </Canvas>
  );
}
