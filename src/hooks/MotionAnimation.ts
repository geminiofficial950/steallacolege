"use client";
import { useEffect } from "react";
import { TweenMax } from "gsap";

const MotionAnimation = () => {
  useEffect(() => {
    let ticking = false;

    const handleMouseMove = (e: MouseEvent) => {
      if (ticking) return;
      ticking = true;

      requestAnimationFrame(() => {
        ticking = false;

        const wraps = document.querySelectorAll(".tg-motion-effects");
        // read every position first, then move things: mixing the two makes the browser recalculate
        // the page layout again and again
        const measured = Array.from(wraps, (wrap) => ({ wrap, rect: wrap.getBoundingClientRect() }));
        measured.forEach(({ wrap, rect }) => {
          if (rect.bottom < 0 || rect.top > window.innerHeight) return; // out of view
          const parallaxIt = (targetClass: string, movement: number) => {
            const target = wrap.querySelector(targetClass) as HTMLElement;
            if (!target) return;

            const relX = e.pageX - rect.left;
            const relY = e.pageY - rect.top;

            TweenMax.to(target, 1, {
              x:
                ((relX - wrap.clientWidth / 2) / wrap.clientWidth) * movement,
              y:
                ((relY - wrap.clientHeight / 2) / wrap.clientHeight) *
                movement,
            });
          };

          parallaxIt(".tg-motion-effects1", 20);
          parallaxIt(".tg-motion-effects2", 5);
          parallaxIt(".tg-motion-effects3", -10);
          parallaxIt(".tg-motion-effects4", 30);
          parallaxIt(".tg-motion-effects5", -50);
          parallaxIt(".tg-motion-effects6", -20);
          parallaxIt(".tg-motion-effects7", 40);
        });
      });
    };

    document.addEventListener("mousemove", handleMouseMove, { passive: true });

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);
};

export default MotionAnimation;
