import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import InputBadge from "../components/InputBadge";
import ReturnButton from "../components/ReturnButton";
import { comboStore } from "../services/comboStore";
import type { Champion, Combo } from "../types";

export default function ComboDetailPage() {
  const { championSlug = "", comboId = "" } = useParams();
  const navigate = useNavigate();
  const comboNumber = Number(comboId);
  const hasValidComboId = Number.isFinite(comboNumber);
  const [champion, setChampion] = useState<Champion | null>(null);
  const [combo, setCombo] = useState<Combo | null>(null);
  const [loading, setLoading] = useState(hasValidComboId);

  useEffect(() => {
    if (!hasValidComboId) {
      return;
    }

    let active = true;

    async function loadPage() {
      setLoading(true);
      const [loadedChampion, loadedCombo] = await Promise.all([
        comboStore.getChampion(championSlug),
        comboStore.getCombo(championSlug, comboNumber),
      ]);

      if (!active) {
        return;
      }

      setChampion(loadedChampion);
      setCombo(loadedCombo);
      setLoading(false);
    }
    void loadPage();

    return () => {
      active = false;
    };
  }, [championSlug, comboNumber, hasValidComboId]);

  async function handleDelete() {
    if (!combo) {
      return;
    }

    const confirmed = window.confirm(`Delete combo "${combo.name}"?`);
    if (!confirmed) {
      return;
    }

    await comboStore.deleteCombo(championSlug, combo.id);
    navigate(`/champions/${championSlug}/combos`);
  }

  return (
    <AppLayout>
      <main className="arcade-page arcade-detail-page">
        {loading ? (
          <section className="arcade-empty-state">Loading combo details...</section>
        ) : !hasValidComboId || !champion || !combo ? (
          <section className="arcade-empty-state">
            <p className="arcade-page-kicker">Combo not found</p>
            <h1>The requested combo could not be loaded.</h1>
            <Link className="arcade-primary-button" to={`/champions/${championSlug}/combos`}>
              Back to combo library
            </Link>
          </section>
        ) : (
          <section className="arcade-detail-card">
            <div className="arcade-detail-header">
              <div>
                <p className="arcade-page-kicker">
                  {champion.name} / {combo.category}
                </p>
                <h1>{combo.name}</h1>
                <p className="arcade-page-copy">{combo.notes}</p>
              </div>

              <div className="arcade-detail-actions">
                <Link
                  className="arcade-primary-button arcade-small-button"
                  to={`/champions/${championSlug}/combos/${combo.id}/edit`}
                >
                  Edit combo
                </Link>
                <button className="arcade-danger-button" onClick={handleDelete}>
                  Delete combo
                </button>
              </div>
            </div>

            <div className="arcade-detail-section">
                <h2>Input sequence</h2>
                <div className="arcade-input-group">
                  {combo.inputs.map((input) => (
                    <InputBadge key={`${combo.id}-${input}`} input={input} size="lg" />
                  ))}
                </div>
                <p>{combo.description}</p>
            </div>

            <div className="arcade-detail-grid">
              <article>
                <h2 className="arcade-subheading">Step by Step</h2>
                <div className="arcade-step-stack">
                  {combo.steps.map((step, index) => (
                    <div key={step} className="arcade-step-card">
                      <div className="arcade-step-index">{index + 1}</div>
                      <p>{step}</p>
                    </div>
                  ))}
                </div>
              </article>

              <aside>
                <h2 className="arcade-subheading">Timing Window</h2>
                <div className="arcade-timing-box">
                  <div className="arcade-timing-meter">
                    <div className="arcade-timing-fill" />
                  </div>
                  <div className="arcade-timing-labels">
                    <span>Early</span>
                    <span>Perfect</span>
                    <span>Late</span>
                  </div>
                  <p>
                    This route rewards a steady rhythm. Focus on the dash cancel before
                    the finisher to stay consistent.
                  </p>
                </div>
              </aside>
            </div>
          </section>
        )}

        {!loading && champion && combo ? (
          <ReturnButton label="Back To Combo Library" to={`/champions/${championSlug}/combos`} />
        ) : null}
      </main>
    </AppLayout>
  );
}

