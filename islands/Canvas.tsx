import { useEffect, useRef } from "preact/hooks";
import { Application, Container, Graphics, Sprite, Text, TextStyle } from 'npm:pixi.js';

import type { Position2D, PressedKeys, Zone } from "../types.d.ts";

type ZoneWithGraphics = Zone & {
  graphics: Graphics;
};

const createZoneGraphics = (center: Position2D, radius: number) =>
  new Graphics()
    .circle(center.x, center.y, radius)
    .fill({ color: 0xffffff, alpha: .25 })
    .stroke({ color: 0xffffff, width: 1 }) 

type Wave = {
  center: Position2D;
  radius: number;
} & {
  graphics: Graphics;
};

const emptyPos = (): Position2D => ({ x: 0, y: 0 }); 

const center = emptyPos();
const canvasPos = emptyPos();
const dir = emptyPos();

const ORBIT_RATIUS = 12;
const BALL_RATIUS = 24;

const WAVE_RATIUS = 6;
const waves: Wave[] = [];

const ZONE_COUNT = 3;
const ZONE_START = 128;
const ZONE_RATIUS = 128;
const zones: ZoneWithGraphics[] = [];

let pressedKeys: PressedKeys = [];

export default function Canvas() {
  const rootRef = useRef<HTMLDivElement>(null);

  const pointer = new Graphics();

  let isMoving = false;
  let isOnSlowdown = false;
  let speed = 0;
  let currentRatius = BALL_RATIUS;
  
  let a = 0;
  let r = ZONE_START;

  const handleKeyDown = (e: KeyboardEvent) => {
    if (!pressedKeys.includes(e.key)) pressedKeys.push(e.key);
  };
  const handleKeyUp = (e: KeyboardEvent) => {
    pressedKeys = pressedKeys.filter(k => k !== e.key);
  };

  const handleMove = (clientX: number, clientY: number) => {
    if (isMoving) return;
    let dirX = clientX - canvasPos.x - center.x;
    let dirY = clientY - canvasPos.y - center.y;
    const length = Math.sqrt(dirX * dirX + dirY * dirY);
    dirX /= length;
    dirY /= length;
    dir.x = dirX;
    dir.y = dirY;
  };

  const handleShoot = () => {
    if (isMoving) return;
    pointer.clear();
    speed = currentRatius / 4;
    isMoving = true;
  };

  useEffect(() => {
    const fn = async () => {
      if (rootRef.current) {
        const { clientWidth, clientHeight } = rootRef.current;
        const app = new Application();
        await app.init({
          resizeTo: window,
          useBackBuffer: true,
          width: clientWidth,
          height: clientHeight,
        });

        const isMobile = navigator.userAgent.includes('Mobile');  
        if (isMobile) {
          app.canvas.addEventListener('touchmove', (e: TouchEvent) => {
            const { clientX, clientY } = e.touches[0];
            handleMove(clientX, clientY);
          });
          app.canvas.addEventListener('touchend', handleShoot);
        } else {
          app.canvas.addEventListener('mousemove', (e: MouseEvent) => {
            const { clientX, clientY } = e;
            handleMove(clientX, clientY);
          });
          app.canvas.addEventListener('mouseup', handleShoot);
        }

        rootRef.current.appendChild(app.canvas);
  
        const { left, top } = app.canvas.getBoundingClientRect();
        canvasPos.x = left;
        canvasPos.y = top;

        center.x = app.renderer.width / 2;
        center.y = app.renderer.height / 2;

        const world = new Container();
        world.width = clientWidth;
        world.height = clientHeight;

        const ball = new Sprite({
          blendMode: 'negation',
        });
        ball.position.x = center.x;
        ball.position.y = center.y;
        const ballGraphics = new Graphics().circle(0, 0, BALL_RATIUS).fill({ color: 0xffffff }); 
        ball.addChild(ballGraphics);
        const drawRatius = () => {
          ballGraphics.clear();
          currentRatius += 8;
          ballGraphics.circle(0, 0, currentRatius).fill({ color: 0xffffff });
        }
        world.addChild(ball);
        
        for (let i = 0; i <= ZONE_COUNT; i++) {
          const radius = ZONE_START + ZONE_RATIUS * i;
          const graphics = createZoneGraphics(center, radius);
          zones.push({
            id: i,
            graphics,
            radius,
          });
          world.addChild(graphics);
        }

        const orbit = new Sprite();
        orbit.position.x = r*Math.sin(a) + center.x;
        orbit.position.y = r*Math.cos(a) + center.y;
        orbit.addChild(new Graphics().circle(0, 0, ORBIT_RATIUS).fill({ color: 0xffffff }));
        world.addChild(orbit);

        world.addChild(pointer);
        app.stage.addChild(world);

        const versionText = new Text({
          text: 'v0.1 - 2025',
          style: new TextStyle({
            fill: { color: 0xFF0000 },
            fontSize: 20,
          })
        });
        versionText.position.x = clientWidth - 120;
        versionText.position.y = clientHeight - 20;
        app.stage.addChild(versionText);

        let z = 0;
        const debugText = new Text({ 
          text: z,
          style: new TextStyle({
            fill: { color: 0x000000 },
            fontSize: 20,
          })
        });
        debugText.x = center.x - 5;
        debugText.y = center.y - 10;
        app.stage.addChild(debugText);

        if (isMobile) {
          const agentText = new Text({ 
            text: '[MOBILE] ',
            style: new TextStyle({
              fill: { color: 0xffffff },
              fontSize: 20,
              wordWrap: true,
              wordWrapWidth: 100,
            })
          });
          agentText.x = 5;
          agentText.y = 5;
          app.stage.addChild(agentText);
        }

        const addWave = (x: number, y: number) => {
          const graphics = new Graphics().circle(x, y, WAVE_RATIUS).stroke({ color: 0xffffff, width: 1 });
          waves.push({
            center: { x, y },
            radius: WAVE_RATIUS,
            graphics,
          });
          world.addChild(graphics);
        };

        app.ticker.add(() => {
          if (!isMoving) {
            pointer.clear();
            const bR = currentRatius + 8;
            const eR = currentRatius + 64;
            pointer.moveTo(ball.position.x + dir.x * bR, ball.position.y + dir.y * bR);
            pointer.lineTo(ball.position.x + dir.x * eR, ball.position.y + dir.y * eR);
            pointer.stroke({ width: 1, color: 0xFFFFFF });
          } else {
            const posX = (ball.position.x + (dir.x * currentRatius)) - center.x;
            const posY = (ball.position.y + (dir.y * currentRatius)) - center.y;
            const length = Math.sqrt(posX * posX + posY * posY);
            let changedIt = undefined;
            for (let i = 0; i < zones.length; i++) {
              if (length < zones[i].radius) {
                if (z !== zones[i].id) {
                  const dX = orbit.position.x - ball.position.x;
                  const dY = orbit.position.y - ball.position.y;
                  const length = Math.sqrt(dX * dX + dY * dY);
                  if (length < currentRatius + ORBIT_RATIUS) {
                    changedIt = i - 1;
                    z = zones[i].id;
                  } else {
                    isOnSlowdown = true;
                    addWave(ball.position.x + dir.x * currentRatius, ball.position.y + dir.y * currentRatius);
                    dir.x = -dir.x;
                    dir.y = -dir.y;
                  }
                } 
                break;
              }
            }
            if (changedIt !== undefined) {
              const old = zones.shift();
              if (old) {
                world.removeChild(old.graphics);
                const pos = zones[zones.length - 1].id + 1;
                const radius = ZONE_START + ZONE_RATIUS * pos;
                const graphics = createZoneGraphics(center, radius);
                zones.push({
                  id: pos,
                  graphics,
                  radius,
                });
                world.addChild(graphics);
                r += ZONE_RATIUS;
                drawRatius();
              }
            }
            debugText.text = z;
            ball.position.x += dir.x * speed;
            ball.position.y += dir.y * speed;
            if (isOnSlowdown) {
              speed -= speed * 0.1;
              if (Math.round(speed) <= 0) {
                isOnSlowdown = false;
                dir.x = dir.y = 0;
                speed = 0;
                setTimeout(() => {
                  isMoving = false;
                }, 0);
              }
            }
            world.pivot.x = ball.position.x - center.x;
            world.pivot.y = ball.position.y - center.y;
          }
          a += 0.01;
          orbit.position.x = r*Math.sin(a) + center.x;
          orbit.position.y = r*Math.cos(a) + center.y;
        
          let clean = false;
          for (let i = 0; i < waves.length; i++) {
            const { center, radius, graphics } = waves[i];
            const newRadius = radius + 1.5;
            graphics.clear();
            waves[i].radius = newRadius;
            if (newRadius < ZONE_RATIUS * 4) {
              graphics.circle(center.x, center.y, newRadius).stroke({ color: 0xffffff, width: 1 });
            } else {
              clean = true;
            }
          }  
          if (clean) waves.shift();
        });
      }
    };
    fn();
  }, []);

  return (
    <>
      <input style={{ position: 'absolute', opacity: 0 }} onKeyDown={handleKeyDown} onKeyUp={handleKeyUp} autoFocus />
      <div ref={rootRef} style={{ height: '100%' }} />
    </>
  );  
}