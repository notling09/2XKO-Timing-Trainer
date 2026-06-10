import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import InputBadge from "../components/InputBadge";
import ReturnButton from "../components/ReturnButton";
import { comboStore } from "../services/comboStore";
import type { Champion, Combo, ComboCategory } from "../types";

function isCategory(value: string | null): value is ComboCategory {
  return value === "Easy" || value === "Advanced";
}

export default function ComboListPage() {
  const { championSlug = "" } = useParams();
  const [searchParams] = useSearchParams();
  const [champion, setChampion] = useState<Champion | null>(null);
  const [combos, setCombos] = useState<Combo[]>([]);
  const [loading, setLoading] = useState(true);

  const categoryFilter = isCategory(searchParams.get("category"))
    ? searchParams.get("category")
    : null;

  useEffect(() => {
    let active = true;

    async function loadPage() {
      setLoading(true);
      const [loadedChampion, loadedCombos] = await Promise.all([
        comboStore.getChampion(championSlug),
        comboStore.getCombos(championSlug),
      ]);

      if (!active) {
        return;
      }

      setChampion(loadedChampion);
      setCombos(loadedCombos);
      setLoading(false);
    }

    void loadPage();

    return () => {
      active = false;
    };
  }, [championSlug]);

  const visibleCombos = categoryFilter
    ? combos.filter((combo) => combo.category === categoryFilter)
    : combos;

  return (
    <AppLayout>
      <main className="arcade-page">
        <section className="arcade-list-header">
          <div>
            <p className="arcade-page-kicker">Combo Library</p>
            <h1>{champion ? `${champion.name} Combos` : "Combos"}</h1>
            <p className="arcade-page-copy">
              Browse basic and advanced routes. Each combo shows the input string, a short
              explanation, and its own detail page.
            </p>
          </div>

          <div className="arcade-list-tools">
            <div className="arcade-chip-group" aria-label="Combo category filter">
              <Link
                className={`arcade-chip ${categoryFilter === null ? "active" : ""}`}
                to={`/champions/${championSlug}/combos`}
              >
                All
              </Link>
              <Link
                className={`arcade-chip ${categoryFilter === "Easy" ? "active" : ""}`}
                to={`/champions/${championSlug}/combos?category=Easy`}
              >
                Easy
              </Link>
              <Link
                className={`arcade-chip ${categoryFilter === "Advanced" ? "active" : ""}`}
                to={`/champions/${championSlug}/combos?category=Advanced`}
              >
                Advanced
              </Link>
            </div>

            <Link className="arcade-primary-button" to={`/champions/${championSlug}/combos/new`}>
              Create Combo
            </Link>
          </div>
        </section>

        {loading ? (
          <section className="arcade-empty-state">Loading combos...</section>
        ) : visibleCombos.length === 0 ? (
          <section className="arcade-empty-state">
            <h2>No combos match this filter yet.</h2>
            <p className="arcade-page-copy">
              Create a new combo to test the persistent mock backend flow.
            </p>
          </section>
        ) : (
          <section className="arcade-combo-grid">
            {visibleCombos.map((combo) => (
              <article key={combo.id} className="arcade-combo-card">
                <div className="arcade-combo-card-head">
                  <div>
                    <span className="arcade-combo-tag">{combo.category}</span>
                    <h2>{combo.name}</h2>
                  </div>
                </div>

                <div className="arcade-input-group">
                  {combo.inputs.map((input) => (
                    <InputBadge key={`${combo.id}-${input}`} input={input} />
                  ))}
                </div>

                <p>{combo.description}</p>

                <div className="arcade-link-row">
                  <Link
                    className="arcade-primary-button arcade-small-button"
                    to={`/champions/${championSlug}/combos/${combo.id}`}
                  >
                    View Details
                  </Link>
                  <Link
                    className="arcade-text-link"
                    to={`/champions/${championSlug}/combos/${combo.id}/edit`}
                  >
                    Edit
                  </Link>
                </div>
              </article>
            ))}
          </section>
        )}

        <ReturnButton label="Back To Dashboard" to={`/champions/${championSlug}`} />
      </main>
    </AppLayout>
  );
}

