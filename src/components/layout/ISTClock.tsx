"use client";

import { useEffect, useState } from "react";

const istTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

const ISTClock = ({ className = "" }: { className?: string }) => {
  const [time, setTime] = useState("--:--:--");

  useEffect(() => {
    const updateTime = () => setTime(istTimeFormatter.format(new Date()));

    updateTime();
    const intervalId = window.setInterval(updateTime, 1000);

    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-white/80 tabular-nums ${className}`.trim()}
    >
      <span>IST</span>
      <time>{time}</time>
    </span>
  );
};

export default ISTClock;
