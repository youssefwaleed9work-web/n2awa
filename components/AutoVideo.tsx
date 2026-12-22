"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";

/**
 * Autoplaying muted loop. It only plays while on screen; `lazy` also withholds the download until it is near the viewport.
 * `stillIfBlocked`: if the browser refuses playback (iOS Low Power Mode, data saver…), remove the <video> entirely so the
 * container's own poster background shows through as a deliberate still: no native play button, no controls.
 * `preloadPoster`: the poster is the page's LCP element, fetch it first. The link is rendered here, in a client component, on
 * purpose: from a server component (or with react-dom's preload()) it also travels in the page's prefetch data, so every page
 * linking home, and /admin after it, would fetch the poster without using it.
 * iOS refuses autoplay unless autoPlay, muted, loop and playsInline are all present (camelCase in JSX). Never set `controls`.
 */
export default function AutoVideo(props: { src: string; poster: string; style?: CSSProperties; className?: string; lazy?: boolean; stillIfBlocked?: boolean; preloadPoster?: boolean; "aria-hidden"?: "true"; "aria-label"?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [blocked, setBlocked] = useState(false);
  const { stillIfBlocked } = props;
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true; // belt and braces: the property, not just the attribute, is what autoplay policy checks
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) { v.pause(); return; }
      v.play().catch((err: unknown) => {
        // AbortError just means a pause() (scrolled away) interrupted play(): not a refusal
        if (!stillIfBlocked || (err instanceof DOMException && err.name === "AbortError")) return;
        io.disconnect();
        setBlocked(true);
      });
    }, { rootMargin: "200px 0px" });
    io.observe(v);
    return () => io.disconnect();
  }, [stillIfBlocked]);
  const poster = props.preloadPoster && <link rel="preload" href={props.poster} as="image" fetchPriority="high" />;
  if (blocked) return poster || null;
  return <>{poster}<video ref={ref} src={props.src} poster={props.poster} preload={props.lazy ? "none" : "auto"} autoPlay={!props.lazy} muted loop playsInline aria-hidden={props["aria-hidden"]} aria-label={props["aria-label"]} className={props.className} style={props.style} /></>;
}
