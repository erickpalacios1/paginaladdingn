"use client";

import Image from "next/image";
import { type FormEvent, useEffect, useState } from "react";

const base = "https://www.thecocktaildb.com/api/json/v1/1/";
const filters = [["Rum", "Ron"], ["Cinnamon", "Canela"], ["Coffee", "Café"]];

type Drink = {
  idDrink: string;
  strDrink: string;
  strDrinkThumb: string | null;
  strInstructionsES?: string | null;
  strInstructions?: string | null;
};

type Result<T> =
  | { status: "loading" | "error" }
  | { status: "ready"; data: T };

async function fetchDrinks(path: string, signal?: AbortSignal): Promise<Drink[]> {
  const timeout = AbortSignal.timeout(8000);
  const response = await fetch(base + path, {
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  if (!response.ok) throw new Error("TheCocktailDB no respondió correctamente");
  const data = await response.json() as { drinks: Drink[] | null | "None Found" };
  if (data.drinks === null || data.drinks === "None Found") return [];
  if (!Array.isArray(data.drinks)) throw new Error("Respuesta inesperada");
  return data.drinks;
}

function useDrinks(path: string, enabled = true) {
  const [result, setResult] = useState<Result<Drink[]>>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    const request = new AbortController();
    fetchDrinks(path, request.signal).then(
      (data) => { if (!request.signal.aborted) setResult({ status: "ready", data }); },
      () => { if (!request.signal.aborted) setResult({ status: "error" }); },
    );
    return () => request.abort();
  }, [attempt, enabled, path]);

  return {
    result,
    reload() {
      setResult({ status: "loading" });
      setAttempt((value) => value + 1);
    },
  };
}

export function ChristmasCocktails() {
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState("name");
  const [selection, setSelection] = useState({ path: "search.php?s=eggnog", label: "Eggnog" });

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = query.trim();
    if (!term || (mode === "letter" && !/^[a-z]$/i.test(term))) return;
    const parameter = mode === "letter" ? "f" : "s";
    setSelection({
      path: `search.php?${parameter}=${encodeURIComponent(term)}`,
      label: mode === "letter" ? `Inicial ${term.toUpperCase()}` : term,
    });
  }

  return (
    <main className="menu">
      <header className="menu-header">
        <div className="menu-spark" aria-hidden="true">✦</div>
        <h1>Carta de Bebidas <em>Navideñas</em></h1>
        <a href="#carta">Explorar la carta</a>
      </header>

      <DailyDrink />

      <section className="catalog" id="carta" aria-labelledby="catalog-title">
        <div className="catalog-header">
          <h2 id="catalog-title">Explora la carta</h2>
          <form onSubmit={search} className="search">
            <select aria-label="Modo de búsqueda" value={mode} onChange={(event) => {
              setMode(event.target.value);
              setQuery("");
            }}>
              <option value="name">Por nombre</option>
              <option value="letter">Por inicial</option>
            </select>
            <input type="search" aria-label={mode === "letter" ? "Inicial de la bebida" : "Nombre de la bebida"}
              placeholder={mode === "letter" ? "Ej. A" : "Ej. Eggnog"}
              value={query} onChange={(event) => setQuery(event.target.value)}
              maxLength={mode === "letter" ? 1 : 80} pattern={mode === "letter" ? "[A-Za-z]" : undefined} required />
            <button className="primary" type="submit">Buscar</button>
          </form>
          <div className="filters" aria-label="Filtrar por ingrediente" role="group">
            {filters.map(([ingredient, label]) => {
              const path = `filter.php?i=${ingredient}`;
              return <button key={ingredient} type="button" aria-pressed={selection.path === path}
                onClick={() => setSelection({ path, label })}>{label}</button>;
            })}
          </div>
        </div>
        <Results key={selection.path} path={selection.path} label={selection.label} />
      </section>

      <footer>Recetas y fotos de <a href="https://www.thecocktaildb.com/">TheCocktailDB</a></footer>
    </main>
  );
}

function DailyDrink() {
  const [result, setResult] = useState<Result<Drink>>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const request = new AbortController();
    const now = new Date();
    const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()].join("-");
    const storageKey = "christmas-daily-drink";

    async function loadDailyDrink() {
      try {
        let cached: { date: string; drink: Drink } | undefined;
        try {
          cached = JSON.parse(localStorage.getItem(storageKey) ?? "null") ?? undefined;
        } catch {}
        const drink = cached?.date === date && cached.drink?.idDrink
          ? cached.drink
          : (await fetchDrinks("random.php", request.signal))[0];

        if (!drink) throw new Error("Bebida del día no disponible");
        if (request.signal.aborted) return;
        setResult({ status: "ready", data: drink });
        try {
          localStorage.setItem(storageKey, JSON.stringify({ date, drink }));
        } catch {}
      } catch {
        if (!request.signal.aborted) setResult({ status: "error" });
      }
    }

    const start = window.setTimeout(() => void loadDailyDrink(), 0);
    return () => {
      window.clearTimeout(start);
      request.abort();
    };
  }, [attempt]);

  return (
    <section className="daily" aria-labelledby="daily-title">
      {result.status === "ready" && <DrinkPhoto drink={result.data} />}
      <div className="daily-copy">
        <h2 id="daily-title">La bebida del día</h2>
        {result.status === "ready" ? (
          <>
            <h3>{result.data.strDrink}</h3>
            <Preparation drink={result.data} />
          </>
        ) : <LoadStatus status={result.status} retry={() => {
          setResult({ status: "loading" });
          setAttempt((value) => value + 1);
        }} />}
      </div>
    </section>
  );
}

function Results({ path, label }: { path: string; label: string }) {
  const { result, reload } = useDrinks(path);
  return (
    <div className="results">
      <h3>{label}</h3>
      {result.status === "ready" ? (
        result.data.length ? (
          <div className="drink-grid">
            {result.data.map((drink) => <DrinkCard key={drink.idDrink} drink={drink} />)}
          </div>
        ) : <p role="status">No encontramos bebidas. Prueba otra búsqueda.</p>
      ) : <LoadStatus status={result.status} retry={reload} />}
    </div>
  );
}

function DrinkCard({ drink }: { drink: Drink }) {
  const [open, setOpen] = useState(false);
  const hasInstructions = Boolean(drink.strInstructionsES || drink.strInstructions);
  const { result, reload } = useDrinks(`lookup.php?i=${encodeURIComponent(drink.idDrink)}`, open && !hasInstructions);

  return (
    <article className="drink-card">
      <DrinkPhoto drink={drink} />
      <div className="drink-copy">
        <h4>{drink.strDrink}</h4>
        <details onToggle={(event) => { if (event.currentTarget.open) setOpen(true); }}>
          <summary>Ver preparación</summary>
          {hasInstructions ? <Preparation drink={drink} /> :
            result.status === "ready" ? <Preparation drink={result.data[0]} /> :
            open && <LoadStatus status={result.status} retry={reload} />}
        </details>
      </div>
    </article>
  );
}

function DrinkPhoto({ drink }: { drink: Drink }) {
  return drink.strDrinkThumb
    ? <Image src={drink.strDrinkThumb} width={560} height={560} alt={drink.strDrink} unoptimized />
    : null;
}

function Preparation({ drink }: { drink?: Drink }) {
  const spanish = drink?.strInstructionsES?.trim();
  return <p lang={spanish || !drink?.strInstructions ? "es" : "en"}>
    {spanish || drink?.strInstructions || "Preparación no disponible."}
  </p>;
}

function LoadStatus({ status, retry }: { status: "loading" | "error"; retry: () => void }) {
  return status === "loading" ? <p role="status">Cargando…</p> : (
    <div>
      <p role="status">No se pudo cargar el contenido.</p>
      <button type="button" className="primary" onClick={retry}>Reintentar</button>
    </div>
  );
}
