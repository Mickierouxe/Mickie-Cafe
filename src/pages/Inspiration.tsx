
import { useState, useEffect } from "react";

import {
  Link,
  Plus,
  Trash2,
  ExternalLink,
  BookOpen,
  Sparkles,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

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

export default function Inspiration() {
  const navigate = useNavigate();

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
    if (!title.trim() || !url.trim()) return;

    try {
      const parsed = new URL(url);

      if (!["https:", "http:"].includes(parsed.protocol)) return;
    } catch {
      return;
    }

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
        <h2>The Inspiration Board</h2>
        <p>Turn things you love into things you can cook.</p>
      </header>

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

      <div className="quick-food-banner">
        <Sparkles size={30} />

        <div>
          <h3>AI recipe generation</h3>
          <p>
            Coming soon. Generate meals from your saved
            inspiration and adapt them to your kitchen inventory.
          </p>
        </div>
      </div>

      <div className="cafe-grid">
        {items.map((item) => (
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

            <button
              className="primary-button"
              onClick={() => createRecipe(item)}
            >
              <BookOpen size={16} />
              Create recipe from inspiration
            </button>
          </article>
        ))}
      </div>

      {items.length === 0 && (
        <div className="cafe-empty">
          Your inspiration library is waiting to be filled.
        </div>
      )}
    </div>
  );
}
