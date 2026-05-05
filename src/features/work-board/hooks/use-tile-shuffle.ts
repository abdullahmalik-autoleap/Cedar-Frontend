"use client";

import { useState, useEffect, useRef, useCallback } from "react";

import type { WorkboardOrderCard } from "../types";

const SHUFFLE_INTERVAL_MS = 10_000;
const SWAPS_PER_TICK = 2;

function swapRandom<T>(arr: T[]): T[] {
  if (arr.length < 2) return arr;
  const next = [...arr];
  for (let i = 0; i < SWAPS_PER_TICK; i++) {
    const a = Math.floor(Math.random() * next.length);
    let b = Math.floor(Math.random() * (next.length - 1));
    if (b >= a) b++;
    const tmp = next[a]!;
    next[a] = next[b]!;
    next[b] = tmp;
  }
  return next;
}

/**
 * Maintains a shuffled copy of the orders array that periodically swaps
 * random pairs, producing the slow "aquarium" rearrangement effect.
 * Pauses when the browser tab is hidden.
 */
export function useTileShuffle(orders: WorkboardOrderCard[]): WorkboardOrderCard[] {
  const [arranged, setArranged] = useState(orders);
  const ordersRef = useRef(orders);

  useEffect(() => {
    ordersRef.current = orders;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional baseline reset when `orders` updates
    setArranged(orders);
  }, [orders]);

  const tick = useCallback(() => {
    setArranged((prev) => {
      if (prev.length !== ordersRef.current.length) return ordersRef.current;
      return swapRandom(prev);
    });
  }, []);

  useEffect(() => {
    if (orders.length < 2) return;

    let id: ReturnType<typeof setInterval> | null = null;

    function start() {
      if (!id) id = setInterval(tick, SHUFFLE_INTERVAL_MS);
    }
    function stop() {
      if (id) {
        clearInterval(id);
        id = null;
      }
    }
    function handleVisibility() {
      if (document.hidden) stop();
      else start();
    }

    start();
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      stop();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [orders.length, tick]);

  return arranged;
}
