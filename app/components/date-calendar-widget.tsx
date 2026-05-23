"use client";

import { useState, useEffect } from "react";

function formatDateAndTime(value: Date) {
  const date = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric"
  }).format(value);
  const time = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).format(value);
  return `${date}, ${time}`;
}

export default function DateCalendarWidget() {
  const [label, setLabel] = useState(() => formatDateAndTime(new Date()));

  useEffect(() => {
    const tick = () => setLabel(formatDateAndTime(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="date-calendar" aria-label="Tanggal dan waktu">
      <span className="date-text">{label}</span>
    </div>
  );
}
