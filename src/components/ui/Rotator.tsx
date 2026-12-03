import { Children, useEffect, useRef, useState, type ReactNode } from 'react';

interface RotatorProps {
  children: ReactNode;
  label: string;
  /** Must set the list height: exactly one row is visible at a time. */
  className: string;
  interval?: number;
}

// The trailing copy of the first row makes the wrap seamless: once it is reached, swap to the real one.
// Measured from the copy itself: with fractional row heights, snapping can stop short of the scroll end.
function rewind(list: HTMLElement) {
  const rows = list.children as HTMLCollectionOf<HTMLElement>;
  if (list.scrollTop >= rows[rows.length - 1].offsetTop - rows[0].offsetTop - 2) list.scrollTop = 0;
}

/** One-row list that advances by itself while idle; scrolling or swiping browses it by hand. */
export default function Rotator({ children, label, className, interval = 3000 }: RotatorProps) {
  const ref = useRef<HTMLUListElement>(null);
  const [hovered, setHovered] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const rows = Children.toArray(children);
  const loops = rows.length > 1;
  const paused = hovered || keyboardFocus;

  useEffect(() => {
    if (paused || !loops) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const timer = setInterval(() => {
      const list = ref.current!;
      if (document.hidden || reducedMotion.matches) return;
      rewind(list);
      list.scrollBy({ top: list.clientHeight, behavior: 'smooth' });
    }, interval);
    return () => clearInterval(timer);
  }, [paused, loops, interval]);

  return (
    <ul
      ref={ref}
      aria-label={label}
      className={`snap-y snap-mandatory overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${className}`}
      onScroll={loops ? event => rewind(event.currentTarget) : undefined}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={event => setKeyboardFocus(event.target.matches(':focus-visible'))}
      onBlur={() => setKeyboardFocus(false)}
    >
      {rows.map((row, index) => <li key={index} className="h-full snap-start">{row}</li>)}
      {loops && <li inert className="h-full snap-start">{rows[0]}</li>}
    </ul>
  );
}
