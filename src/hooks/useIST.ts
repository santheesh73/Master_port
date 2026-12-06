import { useEffect, useState } from 'react';
import { profile } from '@/content';

const fmt = new Intl.DateTimeFormat('en-IN', {
  timeZone: profile.location.timezone,
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});
const fmt24 = new Intl.DateTimeFormat('en-GB', {
  timeZone: profile.location.timezone,
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

export function formatIST(d: Date, h24 = false): string {
  return (h24 ? fmt24 : fmt).format(d).replace(/\s?(am|pm)$/i, (m) => ' ' + m.trim().toLowerCase());
}

/** Live clock in the profile's timezone, updated on the minute. */
export function useIST(h24 = false): string {
  const [now, setNow] = useState(() => formatIST(new Date(), h24));
  useEffect(() => {
    let t: number;
    const tick = () => {
      setNow(formatIST(new Date(), h24));
      t = window.setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50);
    };
    tick();
    return () => window.clearTimeout(t);
  }, [h24]);
  return now;
}
