'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import styles from './hero.module.css';

export interface WallCake {
  href: string;
  name: string;
  price: string;
  image: string;
}

const DESKTOP_SPEED = [17, -14];
const PHONE_SPEED = [20, -16];
const DESKTOP_START = [-0.38, 0.3];
const PHONE_START = [0.1, 0.45];

interface Lane {
  el: HTMLElement;
  run: HTMLElement;
  count: number;
  index: number;
  size: number;
  view: number;
  step: number;
  at: number;
  velocity: number;
  fling: number;
  drag: { x: number; t: number; v: number } | null;
  goal: number | null;
}

export function PhotoWall({ lanes }: { lanes: WallCake[][] }) {
  const wallRef = useRef<HTMLDivElement>(null);
  const heldRef = useRef(false);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    const wall = wallRef.current;
    if (!wall) return;
    const phone = matchMedia('(max-width: 860px)');
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const listeners = new AbortController();
    const { signal } = listeners;
    let hovering = false;

    const draw = (lane: Lane) => {
      lane.at = ((lane.at % lane.size) + lane.size) % lane.size;
      lane.run.style.transform = phone.matches
        ? `translate3d(${-lane.at}px,0,0)`
        : `translate3d(0,${-lane.at}px,0)`;
    };

    const measure = (lane: Lane) => {
      const set = lane.run.firstElementChild!.getBoundingClientRect();
      const view = lane.el.getBoundingClientRect();
      const before = lane.size;
      lane.size = phone.matches ? set.width : set.height;
      lane.view = phone.matches ? view.width : view.height;
      lane.step = lane.size / lane.count;
      const start = (phone.matches ? PHONE_START : DESKTOP_START)[lane.index];
      lane.at = before ? (lane.at / before) * lane.size : start * lane.step;
      draw(lane);
    };

    const all = [...wall.querySelectorAll<HTMLElement>('[data-lane]')].map(
      (el, index): Lane => ({
        el,
        run: el.firstElementChild as HTMLElement,
        count: el.firstElementChild!.firstElementChild!.children.length,
        index,
        size: 0,
        view: 0,
        step: 0,
        at: 0,
        velocity: 0,
        fling: 0,
        drag: null,
        goal: null,
      })
    );

    all.forEach(lane => {
      const { el } = lane;
      let moved = 0;
      el.addEventListener(
        'focusin',
        e => {
          const link = e.target as HTMLElement;
          if (!link.matches(':focus-visible')) return;
          const i = [...lane.run.firstElementChild!.children].indexOf(link);
          if (i >= 0)
            lane.goal = Math.max(
              0,
              i * lane.step - Math.max(0, (lane.view - lane.step) / 2)
            );
        },
        { signal }
      );
      el.addEventListener(
        'pointerdown',
        e => {
          moved = 0;
          if (!phone.matches) return;
          lane.fling = 0;
          lane.goal = null;
          lane.drag = { x: e.clientX, t: e.timeStamp, v: 0 };
        },
        { signal }
      );
      el.addEventListener(
        'pointermove',
        e => {
          if (!lane.drag) return;
          const dx = e.clientX - lane.drag.x;
          const dt = Math.max(1, e.timeStamp - lane.drag.t);
          moved += Math.abs(dx);
          if (moved > 6 && !el.hasPointerCapture(e.pointerId))
            el.setPointerCapture(e.pointerId);
          lane.at -= dx;
          draw(lane);
          lane.drag = {
            x: e.clientX,
            t: e.timeStamp,
            v: 0.7 * ((-dx / dt) * 1000) + 0.3 * lane.drag.v,
          };
        },
        { signal }
      );
      const release = (e: PointerEvent) => {
        if (!lane.drag) return;
        lane.fling =
          still.matches || e.timeStamp - lane.drag.t > 80 ? 0 : lane.drag.v;
        lane.velocity = 0;
        lane.drag = null;
      };
      el.addEventListener('pointerup', release, { signal });
      el.addEventListener('pointercancel', release, { signal });
      el.addEventListener('dragstart', e => e.preventDefault(), { signal });
      el.addEventListener(
        'click',
        e => {
          if (moved > 6) {
            e.preventDefault();
            e.stopPropagation();
          }
          moved = 0;
        },
        { capture: true, signal }
      );
    });

    wall.addEventListener(
      'pointerenter',
      e => {
        if (e.pointerType === 'mouse') hovering = true;
      },
      { signal }
    );
    wall.addEventListener('pointerleave', () => (hovering = false), { signal });

    let frame = 0;
    let last = 0;
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      const focused = !!wall.querySelector('[data-lane] :focus-visible');
      const stop = heldRef.current || hovering || still.matches || focused;
      for (const lane of all) {
        if (lane.drag) continue;
        if (lane.goal !== null && focused) {
          let gap =
            (((lane.goal - lane.at) % lane.size) + lane.size) % lane.size;
          if (gap > lane.size / 2) gap -= lane.size;
          lane.at += still.matches ? gap : gap * Math.min(1, dt * 9);
          if (Math.abs(gap) < 1) {
            lane.at = lane.goal;
            lane.goal = null;
          }
          lane.velocity = 0;
          draw(lane);
          continue;
        }
        const speed = (phone.matches ? PHONE_SPEED : DESKTOP_SPEED)[lane.index];
        lane.velocity +=
          ((stop ? 0 : speed) - lane.velocity) * Math.min(1, dt * 6);
        lane.fling *= Math.exp(-dt * 3.2);
        if (Math.abs(lane.fling) < 4) lane.fling = 0;
        const step = (lane.velocity + lane.fling) * dt;
        if (Math.abs(step) > 0.001) {
          lane.at += step;
          draw(lane);
        }
      }
      frame = requestAnimationFrame(tick);
    };

    phone.addEventListener(
      'change',
      () =>
        all.forEach(lane => {
          lane.size = 0;
          measure(lane);
        }),
      { signal }
    );
    const resize = new ResizeObserver(() => all.forEach(measure));
    resize.observe(wall);
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting)
        frame = requestAnimationFrame(t => {
          last = t;
          tick(t);
        });
    });
    visible.observe(wall);

    return () => {
      listeners.abort();
      resize.disconnect();
      visible.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [lanes]);

  const togglePause = () => {
    heldRef.current = !held;
    setHeld(!held);
  };

  return (
    <div
      ref={wallRef}
      className={styles.wall}
      role='group'
      aria-label='Our cakes'
    >
      {lanes.map((cakes, i) => {
        const copies = Math.max(3, Math.ceil(15 / cakes.length));
        const start = (from: number[]) =>
          `${(-100 * ((from[i] + cakes.length) % cakes.length)) / (copies * cakes.length)}%`;
        return (
          <div key={i} data-lane className={styles.lane}>
            <div
              className={styles.run}
              style={
                {
                  '--start-x': start(PHONE_START),
                  '--start-y': start(DESKTOP_START),
                } as CSSProperties
              }
            >
              {Array.from({ length: copies }, (_, copy) => (
                <div key={copy} className={styles.set} aria-hidden={copy > 0}>
                  {cakes.map((cake, n) => (
                    <Link
                      key={cake.href}
                      href={cake.href}
                      prefetch={false}
                      draggable={false}
                      tabIndex={copy > 0 ? -1 : undefined}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cake.image}
                        alt=''
                        draggable={false}
                        fetchPriority={
                          n > 2 && n < cakes.length - 1 ? 'low' : 'auto'
                        }
                      />
                      <span>
                        <i>{cake.name}</i> <b>{cake.price}</b>
                      </span>
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          </div>
        );
      })}
      <button
        type='button'
        className={styles.pause}
        aria-pressed={held}
        aria-label='Pause the moving photos'
        onClick={togglePause}
      >
        <svg viewBox='0 0 16 16' aria-hidden='true'>
          <path
            d={
              held ? 'M3.5 1.5v13l10.5-6.5z' : 'M3 2h3.5v12H3zM9.5 2H13v12H9.5z'
            }
          />
        </svg>
      </button>
    </div>
  );
}
