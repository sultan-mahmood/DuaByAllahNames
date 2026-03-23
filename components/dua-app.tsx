"use client";

import { useEffect, useMemo, useState } from "react";
import type { Dua, DuaDataset, Theme } from "@/lib/types";
import { normalizeSearch } from "@/lib/search";

const AYAH_ARABIC = "وَلِلَّهِ ٱلْأَسْمَاءُ ٱلْحُسْنَىٰ فَٱدْعُوهُ بِهَا ۖ";
const AYAH_TRANSLATION =
  "And to Allah belong the most beautiful names, so call upon Him by them.";

type TabMode = "home" | "themes" | "favorites";

function getDuaOfDay(duas: Dua[]) {
  const now = new Date();
  const dateKey = `${now.getUTCFullYear()}-${now.getUTCMonth() + 1}-${now.getUTCDate()}`;
  const seed = Array.from(dateKey).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return duas[seed % duas.length];
}

function buildThemeLookup(themes: Theme[]) {
  return new Map(themes.map((theme) => [theme.title, theme]));
}

export default function DuaApp({ data }: { data: DuaDataset }) {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<TabMode>("home");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [selectedDua, setSelectedDua] = useState<Dua | null>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem("dua-by-names:favorites");
    if (saved) {
      try {
        setFavorites(JSON.parse(saved));
      } catch {
        window.localStorage.removeItem("dua-by-names:favorites");
      }
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem("dua-by-names:favorites", JSON.stringify(favorites));
  }, [favorites]);

  const themeLookup = useMemo(() => buildThemeLookup(data.themes), [data.themes]);
  const normalizedQuery = useMemo(() => normalizeSearch(query), [query]);
  const duaOfDay = useMemo(() => getDuaOfDay(data.duas), [data.duas]);

  const filteredDuas = useMemo(() => {
    if (!normalizedQuery) {
      return data.duas;
    }

    return data.duas.filter((dua) => {
      const haystack = normalizeSearch(
        [dua.theme, dua.nameArabic, dua.transliteration, dua.meaning, dua.duaArabic].join(" ")
      );
      return haystack.includes(normalizedQuery);
    });
  }, [data.duas, normalizedQuery]);

  const filteredThemes = useMemo(() => {
    const byTheme = new Map<string, Dua[]>();

    filteredDuas.forEach((dua) => {
      const existing = byTheme.get(dua.theme) ?? [];
      existing.push(dua);
      byTheme.set(dua.theme, existing);
    });

    return Array.from(byTheme.entries()).map(([themeTitle, duas]) => ({
      theme: themeLookup.get(themeTitle)!,
      duas
    }));
  }, [filteredDuas, themeLookup]);

  const favoriteDuas = useMemo(
    () => data.duas.filter((dua) => favorites.includes(dua.id)),
    [data.duas, favorites]
  );

  const visibleFavoriteDuas = useMemo(() => {
    if (!normalizedQuery) {
      return favoriteDuas;
    }

    return favoriteDuas.filter((dua) => {
      const haystack = normalizeSearch(
        [dua.theme, dua.nameArabic, dua.transliteration, dua.meaning, dua.duaArabic].join(" ")
      );
      return haystack.includes(normalizedQuery);
    });
  }, [favoriteDuas, normalizedQuery]);

  const searchMatches = useMemo(() => filteredDuas.slice(0, 8), [filteredDuas]);

  const toggleFavorite = (duaId: string) => {
    setFavorites((current) =>
      current.includes(duaId) ? current.filter((id) => id !== duaId) : [...current, duaId]
    );
  };

  const shareDua = async (dua: Dua) => {
    const text = [dua.nameArabic, dua.meaning, "", dua.duaArabic, "", `Theme: ${dua.theme}`].join(
      "\n"
    );

    if (navigator.share) {
      try {
        await navigator.share({
          title: "Dua with Asma ul Husma",
          text
        });
        return;
      } catch {
        return;
      }
    }

    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    }
  };

  const renderNamePill = (dua: Dua) => {
    const isFavorite = favorites.includes(dua.id);

    return (
      <button
        key={dua.id}
        className="name-pill"
        onClick={() => setSelectedDua(dua)}
        type="button"
      >
        <div className="name-pill-arabic arabic">{dua.nameArabic}</div>
        <div className="name-pill-meaning">{dua.meaning}</div>
        <span
          aria-label={isFavorite ? "Favorited" : "Not favorited"}
          className={`pill-star ${isFavorite ? "active" : ""}`}
        >
          {isFavorite ? "★" : "☆"}
        </span>
      </button>
    );
  };

  return (
    <main className="app-shell">
      <header className="top-search">
        <div className="top-search-inner">
          <input
            className="search"
            type="search"
            placeholder="Search themes, Arabic names, or transliteration..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {normalizedQuery ? (
            <div className="search-results panel">
              {searchMatches.length > 0 ? (
                searchMatches.map((dua) => (
                  <button
                    key={dua.id}
                    className="search-result"
                    onClick={() => setSelectedDua(dua)}
                    type="button"
                  >
                    <div className="search-result-top">
                      <span className="arabic search-result-name">{dua.nameArabic}</span>
                      <span className="search-result-theme">{dua.theme}</span>
                    </div>
                    <span className="search-result-copy">{dua.meaning}</span>
                  </button>
                ))
              ) : (
                <div className="search-empty">No matches found.</div>
              )}
            </div>
          ) : null}
        </div>
      </header>

      <section className="content-shell">
        {tab === "home" ? (
          <div className="content-stack">
            <section className="panel content-panel">
              <div className="ayah">
                <div className="ayah-text arabic">{AYAH_ARABIC}</div>
                <div className="ayah-meta">{AYAH_TRANSLATION}</div>
                <div className="ayah-meta">Surah Al-A&apos;raf 7:180</div>
              </div>
            </section>

            <section className="panel content-panel">
              <span className="eyebrow">Dua of the day</span>
              <button className="daily-card" onClick={() => setSelectedDua(duaOfDay)} type="button">
                <div className="daily-name arabic">{duaOfDay.nameArabic}</div>
                <div className="daily-meaning">{duaOfDay.meaning}</div>
                <div className="daily-theme">{duaOfDay.theme}</div>
              </button>
            </section>

            <section className="credit-card" id="credits">
              <span className="eyebrow">Credit</span>
              <h2 className="section-title" style={{ marginTop: 12 }}>
                Inspired by Sheikh Omar Suleiman&apos;s series
              </h2>
              <p className="section-copy">
                This collection was organized from the Yaqeen Institute course materials for{" "}
                <a
                  className="credit-link"
                  href="https://yaqeeninstitute.org/curriculum/discussion-guides/the-name-I-need"
                  rel="noreferrer"
                  target="_blank"
                >
                  The Name I Need
                </a>
                .
              </p>
            </section>
          </div>
        ) : null}

        {tab === "themes" ? (
          <div className="content-stack">
            {filteredThemes.length > 0 ? (
              filteredThemes.map(({ theme, duas }) => (
                <section key={theme.id} className="theme-card">
                  <h2 className="theme-title">{theme.title}</h2>
                  <div className="pill-grid">
                    {duas.map((dua) => renderNamePill(dua))}
                  </div>
                </section>
              ))
            ) : (
              <div className="panel empty-state">No themes match your search yet.</div>
            )}
          </div>
        ) : null}

        {tab === "favorites" ? (
          <div className="content-stack">
            {visibleFavoriteDuas.length > 0 ? (
              <section className="theme-card">
                <h2 className="theme-title">Favorites</h2>
                <div className="pill-grid">
                  {visibleFavoriteDuas.map((dua) => renderNamePill(dua))}
                </div>
              </section>
            ) : (
              <div className="panel empty-state">No favorite duas match your search yet.</div>
            )}
          </div>
        ) : null}
      </section>

      <nav className="bottom-tabs" aria-label="Bottom navigation">
        <button
          className={`tab-button ${tab === "home" ? "active" : ""}`}
          onClick={() => setTab("home")}
          type="button"
        >
          Home
        </button>
        <button
          className={`tab-button ${tab === "themes" ? "active" : ""}`}
          onClick={() => setTab("themes")}
          type="button"
        >
          Themes
        </button>
        <button
          className={`tab-button ${tab === "favorites" ? "active" : ""}`}
          onClick={() => setTab("favorites")}
          type="button"
        >
          Favorites
        </button>
      </nav>

      {selectedDua ? (
        <div
          aria-modal="true"
          className="modal"
          onClick={() => setSelectedDua(null)}
          role="dialog"
        >
          <article className="modal-card" onClick={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span className="eyebrow">{selectedDua.theme}</span>
                <div className="name-row name-row-centered modal-name-row">
                  <p className="name-arabic arabic modal-arabic-name">{selectedDua.nameArabic}</p>
                </div>
              </div>
              <button
                aria-label="Close dua details"
                className="close"
                onClick={() => setSelectedDua(null)}
                type="button"
              >
                ×
              </button>
            </div>
            <p className="meaning">{selectedDua.meaning}</p>
            <div className="dua-arabic">{selectedDua.duaArabic}</div>
            <div className="modal-actions modal-actions-bottom">
              <button
                aria-label="Share dua"
                className="action-button icon-button"
                onClick={() => void shareDua(selectedDua)}
                type="button"
              >
                Share
              </button>
              <button
                aria-label="Toggle favorite"
                className={`action-button icon-button ${
                  favorites.includes(selectedDua.id) ? "favorite active" : "favorite"
                }`}
                onClick={() => toggleFavorite(selectedDua.id)}
                type="button"
              >
                {favorites.includes(selectedDua.id) ? "★ Favorite" : "☆ Favorite"}
              </button>
            </div>
          </article>
        </div>
      ) : null}
    </main>
  );
}
