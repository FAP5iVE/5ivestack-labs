"use client";

import { useSyncExternalStore } from "react";

/*
  The current time in Malawi (D-63). It tells a visitor in another time zone whether it is
  morning or night for us, which sets the right expectation for a reply. Empty on the server
  and on first paint so the page never mismatches, then filled in and refreshed every 30 seconds.
*/
const format = () =>
  new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Africa/Blantyre",
  }).format(new Date());

const subscribe = (onChange: () => void) => {
  const id = window.setInterval(onChange, 30_000);
  return () => window.clearInterval(id);
};

export function MalawiClock() {
  const time = useSyncExternalStore(subscribe, format, () => "");
  return (
    <p className="flex items-center gap-3 text-small text-sky">
      <span aria-hidden className="h-2 w-2 bg-orange" />
      <span>
        Time in Malawi{" "}
        <span className="min-w-[3.5ch] font-mono tabular-nums text-paper">{time || "--:--"}</span>
      </span>
    </p>
  );
}
