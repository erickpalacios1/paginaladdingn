"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const endpoint = "https://www.thecocktaildb.com/api/json/v1/1/search.php?s=eggnog";

type Drink = Record<string, string | null | undefined> & {
  idDrink: string;
  strDrink: string;
};

type Recipes =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; drinks: Drink[] };

const ingredientNames: Record<string, string> = {
  Sherry: "Jerez",
  "Powdered sugar": "Azúcar glas",
  Egg: "Huevo",
  Milk: "Leche",
  Nutmeg: "Nuez moscada",
};

export function ChristmasCocktails() {
  const [recipes, setRecipes] = useState<Recipes>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const request = new AbortController();
    const timeout = window.setTimeout(() => request.abort(), 8000);
    let active = true;

    async function loadRecipes() {
      try {
        const response = await fetch(endpoint, { signal: request.signal });
        if (!response.ok) throw new Error("Error de TheCocktailDB");
        const data = await response.json() as { drinks: Drink[] | null };
        if (active) setRecipes({ status: "ready", drinks: data.drinks ?? [] });
      } catch {
        if (active) setRecipes({ status: "error" });
      } finally {
        window.clearTimeout(timeout);
      }
    }

    void loadRecipes();
    return () => {
      active = false;
      window.clearTimeout(timeout);
      request.abort();
    };
  }, [attempt]);

  return (
    <section id="cocteles" className="festive-section" aria-labelledby="cocktails-title">
      <div className="festive-inner">
        <span className="ornament" aria-hidden="true">✦</span>
        <h2 id="cocktails-title">Cócteles navideños</h2>
        <p>Recetas de eggnog, el ponche de huevo tradicional de las fiestas.</p>

        {recipes.status === "loading" && <p role="status">Cargando recetas…</p>}
        {recipes.status === "error" && (
          <div className="cocktail-status">
            <p role="status">No se pudieron cargar las recetas.</p>
            <button className="gold-button" type="button" onClick={() => {
              setRecipes({ status: "loading" });
              setAttempt((current) => current + 1);
            }}>Reintentar</button>
          </div>
        )}
        {recipes.status === "ready" && (
          recipes.drinks.length === 0
            ? <p role="status">No se encontraron recetas de eggnog.</p>
            : <div className="cocktail-list">{recipes.drinks.map((drink) => <CocktailCard key={drink.idDrink} drink={drink} />)}</div>
        )}
        <a className="back-top" href="#title">Volver al contador</a>
      </div>
    </section>
  );
}

function CocktailCard({ drink }: { drink: Drink }) {
  const ingredients = Array.from({ length: 15 }, (_, index) => {
    const name = drink[`strIngredient${index + 1}`]?.trim();
    const measure = drink[`strMeasure${index + 1}`]?.trim();
    return name ? [{ name: ingredientNames[name] ?? name, measure }] : [];
  }).flat();

  return (
    <article className="cocktail-card">
      {drink.strDrinkThumb && (
        <Image src={drink.strDrinkThumb} width={560} height={560} alt={drink.strDrink} unoptimized />
      )}
      <div className="cocktail-details">
        {drink.strAlcoholic === "Alcoholic" && <span className="cocktail-label">Con alcohol</span>}
        <h3>{drink.strDrink}</h3>
        <h4>Ingredientes</h4>
        <ul>
          {ingredients.map(({ name, measure }, index) => (
            <li key={index}><span>{name}</span>{measure && <span>{measure}</span>}</li>
          ))}
        </ul>
        <h4>Preparación</h4>
        <p lang={drink.strInstructionsES ? "es" : "en"}>{drink.strInstructionsES || drink.strInstructions}</p>
      </div>
    </article>
  );
}
