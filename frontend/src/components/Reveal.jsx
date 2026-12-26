import { useRef, useState, useEffect } from "react";

/** Fraction of the element that must be visible before it enters. */
const REVEAL_THRESHOLD = 0.2;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * Fades + lifts its children in once, the first time they scroll into view.
 * Wrap a whole section (not each card) so only one thing moves at a time.
 * `delay` is accepted for old call sites but ignored on purpose.
 */
// eslint-disable-next-line no-unused-vars
function Reveal({ children, className = "", delay, as = "div", style, ...rest }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(prefersReducedMotion);

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return undefined;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: REVEAL_THRESHOLD }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [visible]);

  const Tag = as;
  return (
    <Tag
      ref={ref}
      className={`${className} ${visible ? "reveal-in" : "reveal-out"}`}
      style={style}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export default Reveal;
