"use client";
import { useEffect } from "react";

// Reference-counted scroll lock. position:fixed + negative top keeps the page visually where it was and the scroll
// offset is restored on release. The width the page loses when the root scrollbar disappears is given back through
// an inset on the (fixed) body, so nothing behind an overlay shifts sideways while it fades in.
let count = 0;
let saved = { y: 0, pos: "", top: "", left: "", right: "" };

function lock() {
  if (count++ > 0) return;
  const b = document.body, h = document.documentElement;
  const y = window.scrollY;
  const sbw = window.innerWidth - h.clientWidth;
  const rtlRoot = getComputedStyle(h).direction === "rtl";
  saved = { y, pos: b.style.position, top: b.style.top, left: b.style.left, right: b.style.right };
  h.style.setProperty("--sbw", sbw + "px");
  h.classList.add("scrollLocked");
  b.style.position = "fixed"; b.style.top = `-${y}px`;
  b.style.left = rtlRoot ? sbw + "px" : "0";
  b.style.right = rtlRoot ? "0" : sbw + "px";
}
function unlock() {
  if (count === 0 || --count > 0) return;
  const b = document.body, h = document.documentElement;
  b.style.position = saved.pos; b.style.top = saved.top; b.style.left = saved.left; b.style.right = saved.right;
  h.style.removeProperty("--sbw");
  h.classList.remove("scrollLocked");
  // instant: a lock handed straight to the next overlay (size picker → cart drawer) re-reads scrollY on the same tick
  window.scrollTo({ top: saved.y, left: 0, behavior: "instant" });
}

export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    lock();
    return unlock;
  }, [active]);
}
