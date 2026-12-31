import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { PING_WINDOW_LENGTH } from "../config";
import { LAST_SLOT } from "../lib/chartGeometry";

/** Decides which part of the history the chart shows: the newest pings, or where the user scrolled to. */
export function useChartScroll(historyLength: number) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const followedLeft = useRef(0);
  // Undefined while the chart follows the newest ping.
  const [scrolledTo, setScrolledTo] = useState<number>();

  const newestStart = Math.max(0, historyLength - PING_WINDOW_LENGTH);
  const windowStart = Math.min(scrolledTo ?? newestStart, newestStart);
  const isFollowing = scrolledTo === undefined;

  useLayoutEffect(() => {
    const scroller = scrollerRef.current!;
    // The scroll event comes a frame late, so check that the user did not just scroll back.
    const hasScrolledBack = scroller.scrollLeft < followedLeft.current - 1;
    if (isFollowing && !hasScrolledBack) {
      scroller.scrollLeft = scroller.scrollWidth;
      followedLeft.current = scroller.scrollLeft;
    }
  }, [isFollowing, historyLength]);

  // React's onWheel cannot stop the page from scrolling along, so the listener is added by hand.
  useEffect(() => {
    const scroller = scrollerRef.current!;
    const handleWheel = (event: WheelEvent) => {
      const isSideways = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      if (isSideways || event.shiftKey || event.ctrlKey) {
        return;
      }
      const previousLeft = scroller.scrollLeft;
      scroller.scrollLeft += event.deltaY;
      // At either end the chart cannot move further, so the page scrolls instead.
      if (scroller.scrollLeft !== previousLeft) {
        event.preventDefault();
      }
    };

    scroller.addEventListener("wheel", handleWheel, { passive: false });
    return () => scroller.removeEventListener("wheel", handleWheel);
  }, []);

  const handleScroll = () => {
    const { scrollLeft, clientWidth } = scrollerRef.current!;
    // Safari reports a negative position while it bounces at the left edge.
    const start = Math.max(
      0,
      Math.round((scrollLeft / clientWidth) * LAST_SLOT),
    );
    if (start >= newestStart) {
      followedLeft.current = scrollLeft;
      setScrolledTo(undefined);
    } else {
      setScrolledTo(start);
    }
  };

  return { scrollerRef, windowStart, newestStart, isFollowing, handleScroll };
}
