"use client";

import { useEffect, useState } from "react";

const jokeUrl = "https://v2.jokeapi.dev/joke/Christmas?lang=es&safe-mode";
const localJokes = [
  ["¿Por qué el abeto nunca llega tarde?", "Porque siempre sale con tiempo de sobra para echar raíces."],
  ["¿Qué pidió el muñeco de nieve para Navidad?", "Un abrazo… pero a distancia."],
  ["¿Qué hace un reno cuando se pierde?", "Activa el GPS de su nariz."],
];

type Joke = { lines: string[]; local?: boolean };

export function ChristmasJokes() {
  const [joke, setJoke] = useState<Joke>();
  const [loading, setLoading] = useState(false);
  const [fallbackIndex, setFallbackIndex] = useState(0);

  async function loadJoke() {
    setLoading(true);
    try {
      const response = await fetch(jokeUrl, { signal: AbortSignal.timeout(6000), cache: "no-store" });
      if (!response.ok) throw new Error("JokeAPI no respondió correctamente");

      const result = await response.json();
      if (result.error !== false || result.lang !== "es") throw new Error("Chiste no disponible");
      if (result.type === "single" && typeof result.joke === "string") {
        setJoke({ lines: [result.joke] });
      } else if (result.type === "twopart" && typeof result.setup === "string" && typeof result.delivery === "string") {
        setJoke({ lines: [result.setup, result.delivery] });
      } else {
        throw new Error("Formato de chiste desconocido");
      }
    } catch {
      setJoke({ lines: localJokes[fallbackIndex], local: true });
      setFallbackIndex((fallbackIndex + 1) % localJokes.length);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="chistes" className="festive-section" aria-labelledby="jokes-title">
      <div className="festive-inner">
        <span className="ornament" aria-hidden="true">✷</span>
        <h2 id="jokes-title">Chistes navideños</h2>
        <div className="joke-card">
          <div role="status" className="joke-text">
            {loading ? <p>Buscando un chiste…</p> : joke ? (
              <>
                {joke.lines.map((line, index) => <p key={index}>{line}</p>)}
                {joke.local && <small>Chiste de reserva · No se obtuvo un chiste de JokeAPI</small>}
              </>
            ) : <p>¿Te cuento un chiste de Navidad?</p>}
          </div>
          <button className="gold-button" type="button" onClick={loadJoke} disabled={loading}>
            {joke ? "Otro chiste" : "Cuéntame un chiste"}
          </button>
        </div>
      </div>
    </section>
  );
}

const surprises = [
  "Pon tu villancico favorito para inaugurar diciembre.",
  "Prepara chocolate caliente con canela.",
  "Escribe una tarjeta para alguien que extrañas.",
  "Recorta un copo de nieve de papel y ponlo en la ventana.",
  "Sal a ver las luces de tu barrio.",
  "Busca una foto de otra Navidad y cuéntale a alguien su historia.",
  "Hornea galletas y guarda unas para regalar.",
  "Envuelve un regalo con papel que ya tengas en casa.",
  "Elige una película navideña para ver en familia.",
  "Dale las gracias a alguien por algo que hizo este año.",
  "Haz una estrella de papel para el árbol.",
  "Comparte tu mejor chiste navideño con un amigo.",
  "Escoge un juguete o libro en buen estado para donar.",
  "Arma una lista de canciones para la cena de Navidad.",
  "Dibuja cómo sería un muñeco de nieve en tu ciudad.",
  "Prepara una merienda para compartir.",
  "Aprende un villancico nuevo y cántalo a tu manera.",
  "Escribe tres cosas buenas que te pasaron este año.",
  "Inventa un adorno con lo que tengas a mano.",
  "Llama a alguien con quien hace tiempo no hablas.",
  "Elige una receta familiar y pregunta por su historia.",
  "Sorprende a alguien con una nota amable.",
  "Deja lista una canción para mañana por la noche.",
  "¡Feliz Nochebuena! Comparte un deseo para el año que viene.",
];

export function Advent() {
  const [today, setToday] = useState<Date>();
  const [selected, setSelected] = useState<number>();

  useEffect(() => {
    const update = () => setToday(new Date());
    const initial = window.setTimeout(update, 0);
    const clock = window.setInterval(update, 30_000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(clock);
    };
  }, []);

  const december = today?.getMonth() === 11;
  const openThrough = december && today ? Math.min(today.getDate(), 24) : 0;
  const selectedDay = selected !== undefined && selected <= openThrough ? selected : undefined;

  return (
    <section id="calendario" className="festive-section advent-section" aria-labelledby="advent-title">
      <div className="festive-inner">
        <span className="ornament" aria-hidden="true">✦</span>
        <h2 id="advent-title">Calendario de Adviento</h2>
        <p>Una sorpresa cada día, del 1 al 24 de diciembre.</p>
        <div className="advent-grid" aria-label="Días de diciembre">
          {surprises.map((_, index) => {
            const day = index + 1;
            const unlocked = day <= openThrough;
            return (
              <button
                key={day}
                type="button"
                disabled={!unlocked}
                aria-label={`${day} de diciembre${unlocked ? "" : ", cerrado"}`}
                aria-pressed={selectedDay === day}
                onClick={() => setSelected(day)}
              >
                <span aria-hidden="true">{unlocked ? "✦" : "·"}</span>
                {day}
              </button>
            );
          })}
        </div>
        <div className="advent-message" role="status">
          {selectedDay ? (
            <><strong>{selectedDay} de diciembre</strong><p>{surprises[selectedDay - 1]}</p></>
          ) : (
            <p>{today && !december ? "Las casillas se abren a partir del 1 de diciembre." : "Elige una casilla disponible para ver su sorpresa."}</p>
          )}
        </div>
        <a className="back-top" href="#title">Volver al contador</a>
      </div>
    </section>
  );
}
