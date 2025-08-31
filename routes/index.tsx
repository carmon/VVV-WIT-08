import { useEffect } from "preact/hooks";
import Canvas from "../islands/Canvas.tsx";

export default function Landing() {
  useEffect(() => {
    const vw = globalThis.innerWidth * 0.01;
    const vh = globalThis.innerHeight * 0.01;
    document.documentElement.style.setProperty('--vw', `${vw}px`);
    document.documentElement.style.setProperty('--vh', `${vh}px`);
  }, []);
  return (
    <div class="landing">
      <Canvas />
    </div>
  );
}
