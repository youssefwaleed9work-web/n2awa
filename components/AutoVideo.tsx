"use client";
import { useEffect, useRef, type CSSProperties } from "react";

/** Autoplaying muted loop. It only plays while on screen; `lazy` also withholds the download until it is near the viewport. */
export default function AutoVideo(props: { src: string; poster: string; style?: CSSProperties; className?: string; lazy?: boolean; "aria-hidden"?: "true"; "aria-label"?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true; // React doesn't reliably reflect the muted attribute; autoplay needs it
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { rootMargin: "200px 0px" });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} src={props.src} poster={props.poster} preload={props.lazy ? "none" : undefined} autoPlay={!props.lazy} muted loop playsInline aria-hidden={props["aria-hidden"]} aria-label={props["aria-label"]} className={props.className} style={props.style} />;
}
