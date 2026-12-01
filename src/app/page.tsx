"use client";

import { useEffect, useState } from "react";
import { Advent, ChristmasJokes } from "./christmas-extras";

function getCountdown(now: Date) {
  const year = now.getFullYear();
  const christmas = new Date(year, 11, 25);
  const isChristmas = now.getMonth() === 11 && now.getDate() === 25;
  const target = now > christmas && !isChristmas
    ? new Date(year + 1, 11, 25)
    : christmas;
  const seconds = isChristmas ? 0 : Math.max(0, Math.ceil((target.getTime() - now.getTime()) / 1000));

  return {
    year: target.getFullYear(),
    isChristmas,
    values: [
      Math.floor(seconds / 86400),
      Math.floor(seconds / 3600) % 24,
      Math.floor(seconds / 60) % 60,
      seconds % 60,
    ],
  };
}

const labels = ["Días", "Horas", "Minutos", "Segundos"];
const trees = [
  [1, 21, 145], [7, 3, 192], [13, 28, 103], [19, -5, 124],
  [25, 43, 73], [31, 20, 58], [68, 34, 64], [75, 14, 97],
  [82, 45, 88], [88, 9, 152], [95, 30, 174], [100, -9, 212],
];

export default function Home() {
  const [countdown, setCountdown] = useState<ReturnType<typeof getCountdown>>();
  const [snow, setSnow] = useState(true);

  useEffect(() => {
    const update = () => setCountdown(getCountdown(new Date()));
    const initial = window.setTimeout(update, 0);
    const timer = window.setInterval(update, 1000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(timer);
    };
  }, []);

  return (
    <main>
      <div className="scene">
        <div className="sky" aria-hidden="true">
          {Array.from({ length: 60 }, (_, index) => (
            <i className="star" key={index} style={{
              left: `${(index * 67.31) % 100}%`,
              top: `${(index * 29.37) % 93}%`,
              opacity: 0.25 + (index % 5) * 0.15,
              width: index % 9 === 0 ? 4 : 2,
            }} />
          ))}
        </div>
        {snow && <div className="snow" aria-hidden="true" />}
        <div className="landscape" aria-hidden="true">
          {trees.map(([left, bottom, height]) => (
            <i className="tree" key={left} style={{ left: `${left}%`, bottom, height }} />
          ))}
          <div className="hill" />
        </div>

        <header className="top">
          <span className="brand"><span aria-hidden="true">✷</span> Navidad</span>
          <nav className="section-nav" aria-label="Secciones de Navidad">
            <a href="#chistes">Chistes</a>
            <a href="#calendario">Calendario</a>
          </nav>
          <button type="button" className="snow-toggle" aria-pressed={snow} onClick={() => setSnow(!snow)}>
            <span aria-hidden="true">❄</span> Nieve
          </button>
        </header>

        <section className="countdown" aria-labelledby="title">
          <div className="emblem" aria-hidden="true">✦</div>
          <p className="date">
            <time dateTime={countdown ? `${countdown.year}-12-25` : undefined}>
              25 de diciembre{countdown ? ` de ${countdown.year}` : ""}
            </time>
          </p>
          <h1 id="title">{countdown?.isChristmas ? "¡Feliz" : "Cuenta regresiva"} <em>{countdown?.isChristmas ? "Navidad!" : "para Navidad"}</em></h1>
          <ul className="timer" aria-label="Tiempo restante">
            {labels.map((label, index) => (
              <li className="tile" key={label}>
                <span className="number">{countdown ? String(countdown.values[index]).padStart(2, "0") : "–"}</span>
                <span className="label">{label}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <ChristmasJokes />
      <Advent />
    </main>
  );
}
