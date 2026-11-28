
import { useState, useEffect } from "react";

import {
  Link,
  Plus,
  Trash2,
  ExternalLink,
  BookOpen,
  Sparkles,
  Shuffle,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { useKitchen } from "../context/KitchenContext";
import { useRecipes } from "../context/RecipeContext";
import type { MealCategory, Recipe } from "../data/recipes";
import { importRecipe, inferMealType, parseRecipeText, recipeLinkKey, splitRecipeLinks } from "../utils/recipeImport";

import "../styles/cafe.css";
import "../styles/kitchen-upgrades.css";

interface InspirationItem {
  id: string;
  title: string;
  url: string;
  type: "Board" | "Pin" | "Recipe website";
  notes: string;
  imageUrl: string;
}

interface LinkResult {
  url: string;
  draft?: Omit<Recipe, "id">;
  message?: string;
  saved?: boolean;
}

export default function Inspiration() {
  const navigate = useNavigate();
  const { ingredients } = useKitchen();
  const { recipes, addRecipe, updateRecipe } = useRecipes();
  const [links, setLinks] = useState("");
  const urls = splitRecipeLinks(links);
  const tooManyLinks = urls.length > 20;
  const [results, setResults] = useState<LinkResult[]>([]);
  const [remaining, setRemaining] = useState(0);
  const savedLinks = new Set(recipes.filter((recipe) => recipe.ingredients.length > 0).map((recipe) => recipeLinkKey(recipe.sourceUrl ?? "")).filter(Boolean));
  const [importUrl, setImportUrl] = useState("");
  const [recipeText, setRecipeText] = useState("");
  const [textError, setTextError] = useState("");
  const [importError, setImportError] = useState("");
  const [importing, setImporting] = useState(false);

  async function handleImport(source: string) {
    if (importing || remaining > 0) return;
    setImportUrl(source);
    setImportError("");
    setImporting(true);
    try {
      const draft = await importRecipe(source, ingredients);
      navigate("/menu/manual", { state: { importedRecipe: draft } });
    } catch (error) {
      setImportError(error instanceof Error ? error.message : "Recipe import failed.");
    } finally {
      setImporting(false);
    }
  }


  async function readLinks() {
    if (remaining || importing) return;
    if (!urls.length) return;
    if (urls.length > 20) return;
    setResults([]);
    setRemaining(urls.length);
    const queue = await Promise.all(urls.map(async (url): Promise<LinkResult> => {
      const key = recipeLinkKey(url);
      try {
        if (key && savedLinks.has(key)) return { url, saved: true };
        return { url, draft: await importRecipe(url, ingredients) };
      } catch (error) {
        return { url, message: error instanceof Error ? error.message : "Recipe import failed." };
      } finally {
        setRemaining((count) => count - 1);
      }
    }));
    setResults(queue);
    setRemaining(0);
  }

  function saveReadyLinks() {
    const keys = new Set(savedLinks);
    for (const result of results) {
      if (!result.draft?.instructions?.trim()) continue;
      const key = recipeLinkKey(result.url);
      if (!key || keys.has(key)) continue;
      const linkIdea = recipes.find((recipe) => recipe.ingredients.length === 0 && recipeLinkKey(recipe.sourceUrl ?? "") === key);
      if (linkIdea) updateRecipe(linkIdea.id, result.draft);
      else addRecipe(result.draft);
      keys.add(key);
    }
    setResults((previous) => previous.map((result) =>
      result.draft && keys.has(recipeLinkKey(result.url)) ? { ...result, saved: true } : result
    ));
  }

  const [items, setItems] = useState<InspirationItem[]>(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("mickie-cafe-inspiration") ?? "[]"
      );

      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const [savedLinkStatus, setSavedLinkStatus] = useState("");
  const [pickedId, setPickedId] = useState<string | null>(null);
  const recipeBookmarks = items.filter((item) => item.type !== "Board" && recipeLinkKey(item.url));
  const picked = recipeBookmarks.find((item) => item.id === pickedId);

  function saveLinkIdea(item: InspirationItem, category: MealCategory) {
    const key = recipeLinkKey(item.url);
    if (!key) return;
    const existing = recipes.find((recipe) => recipeLinkKey(recipe.sourceUrl ?? "") === key);
    if (existing) {
      if (existing.ingredients.length === 0) updateRecipe(existing.id, { category });
      return;
    }
    addRecipe({ name: item.title, category, section: "Link Ideas", ingredients: [], sourceUrl: item.url, imageUrl: item.imageUrl });
  }

  function reviewPastedRecipe() {
    try {
      const draft = parseRecipeText(recipeText, importUrl, ingredients);
      navigate("/menu/manual", { state: { importedRecipe: draft } });
    } catch (error) {
      setTextError(error instanceof Error ? error.message : "Could not read pasted recipe.");
    }
  }

  function pickLink() {
    const alternatives = recipeBookmarks.filter((item) => item.id !== pickedId);
    const pool = alternatives.length ? alternatives : recipeBookmarks;
    setPickedId(pool[Math.floor(Math.random() * pool.length)]?.id ?? null);
  }

  function saveRecipeLinks(sources: string[]) {
    const known = new Set(items.map((item) => recipeLinkKey(item.url)));
    const bookmarks: InspirationItem[] = [];

    for (const source of sources) {
      const key = recipeLinkKey(source);
      if (!key || known.has(key)) continue;

      const parsed = new URL(key);
      const site = parsed.hostname.replace(/^www\./, "");
      const pinterest = /(^|\.)pinterest\.[a-z.]+$/.test(site);
      const type = pinterest
        ? parsed.pathname.startsWith("/pin/") ? "Pin" : "Board"
        : site === "pin.it" ? "Pin" : "Recipe website";
      const readableSlug = parsed.pathname.split("/").filter(Boolean).at(-1)?.replace(/[-_]+/g, " ");
      const bookmarkTitle = type === "Recipe website" && readableSlug && /[a-z]/i.test(readableSlug)
        ? readableSlug.replace(/^./, (letter) => letter.toUpperCase())
        : site;

      bookmarks.push({ id: crypto.randomUUID(), title: bookmarkTitle, url: source.trim(), type, notes: "", imageUrl: "" });
      known.add(key);
    }

    if (bookmarks.length) {
      setItems((previous) => [...bookmarks, ...previous]);
      setSavedLinkStatus(bookmarks.length === 1 ? "Saved the link." : "Saved " + bookmarks.length + " links.");
    } else {
      setSavedLinkStatus(sources.some((source) => recipeLinkKey(source)) ? "Those links are already saved." : "Enter a valid web link.");
    }
  }

  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [type, setType] =
    useState<InspirationItem["type"]>("Board");

  const [notes, setNotes] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  useEffect(() => {
    localStorage.setItem(
      "mickie-cafe-inspiration",
      JSON.stringify(items)
    );
  }, [items]);

  function saveInspiration() {
    if (!title.trim() || !recipeLinkKey(url)) return;

    setItems((previous) => [
      {
        id: crypto.randomUUID(),
        title: title.trim(),
        url: url.trim(),
        type,
        notes,
        imageUrl,
      },
      ...previous,
    ]);

    setTitle("");
    setUrl("");
    setNotes("");
    setImageUrl("");
  }

  function createRecipe(item: InspirationItem) {
    const params = new URLSearchParams({
      title: item.type === "Board" ? "" : item.title,
      source: item.url,
    });

    navigate(`/menu/manual?${params.toString()}`);
  }

  return (
    <div className="cafe-page">
      <header className="cafe-header">
        <span className="eyebrow">A LITTLE FOOD INSPIRATION</span>
        <h2>Pinterest Made Me Do It</h2>
        <p>Turn things you love into things you can cook.</p>
      </header>

      <section id="bulk-recipe-import" className="cafe-card inspiration-form">
        <div className="kitchen-heading">
          <h3>Feed Fridge Roulette your recipe links</h3>
          <Sparkles size={22} />
        </div>
        <p>Save links for later, or read the original recipe sites to add full recipes to Fridge Roulette.</p>
        <form onSubmit={(event) => { event.preventDefault(); void readLinks(); }}>
          <label className="kitchen-field">
            Recipe links
            <textarea rows={4} value={links} onChange={(event) => {
              setLinks(event.target.value);
              setSavedLinkStatus("");
            }} disabled={remaining > 0} />
          </label>
          {tooManyLinks && <p className="kitchen-error">Paste up to 20 links per batch.</p>}
          <div className="generated-actions">
            <button className="primary-button" type="button" disabled={!links.trim() || tooManyLinks || remaining > 0} onClick={() => saveRecipeLinks(urls)}>
              Save links only
            </button>
            <button className="cafe-secondary-button" type="submit" disabled={!links.trim() || tooManyLinks || remaining > 0 || importing}>
              {remaining ? "Reading " + remaining + " links..." : "Read recipe links"}
            </button>
          </div>
        </form>
        {savedLinkStatus && <p role="status">{savedLinkStatus}</p>}
        {recipeBookmarks.length > 0 && (
          <div className="generated-actions">
            <button className="cafe-secondary-button" type="button" onClick={pickLink}>
              <Shuffle size={17} />
              {picked ? "Pick another link" : "Pick a saved link"}
            </button>
            {picked && (
              <div aria-live="polite">
                <a href={picked.url} target="_blank" rel="noreferrer">{picked.title}</a>
                <p>Open the link for the recipe and check your stash before cooking.</p>
              </div>
            )}
          </div>
        )}
        {results.length > 0 && (
          <>
            <ul className="recipe-link-results">
              {results.map((result) => {
                const key = recipeLinkKey(result.url);
                const saved = result.saved || savedLinks.has(key);
                return (
                  <li key={result.url}>
                    <strong>{result.draft?.name ?? result.url}</strong>
                    <p>{saved ? "In your café menu" : result.message ?? (result.draft?.instructions ? "Ready to add" : "Review and add cooking instructions")}</p>
                    {!saved && result.draft && (
                      <label className="kitchen-field">
                        Meal type
                        <select value={result.draft.category} onChange={(event) => {
                          const category = event.target.value as MealCategory;
                          setResults((previous) => previous.map((entry) =>
                            entry.url === result.url && entry.draft ? { ...entry, draft: { ...entry.draft, category } } : entry
                          ));
                        }}>
                          <option>Breakfast</option><option>Lunch</option><option>Dinner</option>
                        </select>
                      </label>
                    )}
                    {!saved && key && result.message && (
                      <button className="cafe-secondary-button" type="button" disabled={items.some((item) => recipeLinkKey(item.url) === key)} onClick={() => saveRecipeLinks([result.url])}>
                        {items.some((item) => recipeLinkKey(item.url) === key) ? "Link saved" : "Save link only"}
                      </button>
                    )}
                    {!saved && key && (
                      <button className="cafe-secondary-button" type="button" onClick={() => {
                        if (result.draft) navigate("/menu/manual", { state: { importedRecipe: result.draft } });
                        else navigate("/menu/manual?" + new URLSearchParams({ source: result.url }));
                      }}>
                        {result.draft ? "Review recipe" : "Start a manual draft"}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="generated-actions">
              <button className="primary-button" type="button" disabled={remaining > 0 || !results.some((result) =>
                result.draft?.instructions?.trim() && !result.saved && !savedLinks.has(recipeLinkKey(result.url))
              )} onClick={saveReadyLinks}>Add ready recipes to the menu</button>
              <button className="cafe-secondary-button" type="button" onClick={() => navigate("/menu/new?source=links")}>Roll from my links</button>
            </div>
          </>
        )}
      </section>

      <form
        className="cafe-card inspiration-form"
        onSubmit={(event) => {
          event.preventDefault();
          saveInspiration();
        }}
      >
        <div className="kitchen-heading">
          <h3>Save some inspiration</h3>
          <Link size={22} />
        </div>

        <div className="kitchen-form-grid">
          <label className="kitchen-field">
            Name
            <input
              required
              placeholder="My cozy dinner ideas..."
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </label>

          <label className="kitchen-field">
            Inspiration type
            <select
              value={type}
              onChange={(event) =>
                setType(event.target.value as InspirationItem["type"])
              }
            >
              <option>Board</option>
              <option>Pin</option>
              <option>Recipe website</option>
            </select>
          </label>
        </div>

        <label className="kitchen-field">
          Pinterest or recipe URL
          <input
            type="url"
            required
            placeholder="https://www.pinterest.com/..."
            value={url}
            onChange={(event) => setUrl(event.target.value)}
          />
        </label>

        <label className="kitchen-field">
          Cover image URL (optional)
          <input
            type="url"
            value={imageUrl}
            onChange={(event) => setImageUrl(event.target.value)}
          />
        </label>

        <label className="kitchen-field">
          Notes
          <textarea
            rows={3}
            placeholder="What do you love about this?"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
        </label>

        <button className="primary-button" type="submit">
          <Plus size={18} />
          Save inspiration
        </button>
      </form>

      <form id="recipe-import" className="cafe-card inspiration-form" onSubmit={(event) => {
        event.preventDefault();
        void handleImport(importUrl);
      }}>
        <div className="kitchen-heading">
          <h3>Steal the dinner idea</h3>
          <Sparkles size={22} />
        </div>
        <label className="kitchen-field">
          Recipe website URL
          <input type="url" required value={importUrl} disabled={importing || remaining > 0} onChange={(event) => {
            setImportUrl(event.target.value);
            setImportError("");
          }} />
          <small>For a Pinterest pin, open its original recipe website and paste that link.</small>
        </label>
        {importError && <p className="kitchen-error" role="alert">{importError}</p>}
        <div className="generated-actions">
          <button type="submit" className="primary-button" disabled={importing}>
            {importing ? "Reading recipe..." : "Import recipe draft"}
          </button>
          {importError && (
            <button className="cafe-secondary-button" type="button" disabled={items.some((item) => recipeLinkKey(item.url) === recipeLinkKey(importUrl))} onClick={() => saveRecipeLinks([importUrl])}>
              {items.some((item) => recipeLinkKey(item.url) === recipeLinkKey(importUrl)) ? "Link saved" : "Save link only"}
            </button>
          )}
          {importError && (
            <button type="button" className="cafe-secondary-button" onClick={() =>
              navigate("/menu/manual?" + new URLSearchParams({ source: importUrl.trim() }))
            }>
              Start a manual draft
            </button>
          )}
        </div>
      </form>

      <details className="cafe-card inspiration-form">
        <summary>Paste recipe text if the site blocks import</summary>
        <label className="kitchen-field">
          Copy the title and the sections labeled Ingredients and Instructions or Directions
          <textarea rows={7} value={recipeText} onChange={(event) => { setRecipeText(event.target.value); setTextError(""); }} />
        </label>
        {textError && <p className="kitchen-error" role="alert">{textError}</p>}
        <button className="primary-button" type="button" disabled={!recipeText.trim()} onClick={reviewPastedRecipe}>Fill a recipe draft</button>
      </details>

      <div className="cafe-grid">
        {items.map((item) => {
          const key = recipeLinkKey(item.url);
          const linked = key ? recipes.find((recipe) => recipeLinkKey(recipe.sourceUrl ?? "") === key) : undefined;
          const suggested = inferMealType(item.title, item.url);
          return (
          <article className="cafe-card" key={item.id}>
            {item.imageUrl && (
              <img
                className="recipe-cover-image"
                src={item.imageUrl}
                alt={item.title}
              />
            )}

            <div className="kitchen-heading">
              <span className="eyebrow">{item.type}</span>

              <button
                className="kitchen-icon-button danger"
                aria-label={`Delete ${item.title}`}
                onClick={() =>
                  setItems((previous) =>
                    previous.filter((entry) => entry.id !== item.id)
                  )
                }
              >
                <Trash2 size={16} />
              </button>
            </div>

            <h3>{item.title}</h3>

            {item.notes && (
              <p className="meal-description">{item.notes}</p>
            )}

            <a
              className="cafe-secondary-button"
              href={item.url}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink size={16} />
              Open inspiration
            </a>

            {item.type !== "Board" && key && !linked?.ingredients.length && (
              <label className="kitchen-field">
                {linked ? "Roulette meal type" : "Add to Roulette as"}
                <select
                  value={linked?.category ?? ""}
                  onChange={(event) => {
                    if (event.target.value) saveLinkIdea(item, event.target.value as MealCategory);
                  }}
                >
                  <option value="" disabled>{suggested ? "Suggested: " + suggested : "Choose a meal type"}</option>
                  <option>Breakfast</option><option>Lunch</option><option>Dinner</option>
                </select>
                <small>Link-only ideas appear in From My Links when missing ingredients are allowed.</small>
              </label>
            )}

            {item.type === "Board" && <a className="cafe-secondary-button" href="#bulk-recipe-import">Paste recipe links from this board</a>}

            <button
              className="primary-button"
              onClick={() => createRecipe(item)}
            >
              <BookOpen size={16} />
              Create recipe from inspiration
            </button>
            {item.type === "Recipe website" && (
              <button className="cafe-secondary-button" disabled={importing} onClick={() => {
                document.getElementById("recipe-import")?.scrollIntoView();
                void handleImport(item.url);
              }}>
                Import recipe details
              </button>
            )}
          </article>
          );
        })}
      </div>

      {items.length === 0 && (
        <div className="cafe-empty">
          Your inspiration library is waiting to be filled.
        </div>
      )}
    </div>
  );
}
