import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import ReturnButton from "../components/ReturnButton";
import { comboStore } from "../services/comboStore";
import type { Champion, Combo } from "../types";

type DashboardCardProps = {
  title: string;
  description: string;
  buttonText: string;
  delay: number;
  to: string;
};

function DashboardCard({ title, description, buttonText, delay, to }: DashboardCardProps) {
  return (
    <Link className="arcade-training-card" style={{ animationDelay: `${delay}s` }} to={to}>
      <div className="arcade-card-pattern" />
      <div className="arcade-training-card-inner">
        <div>
          <div className="arcade-training-copy">
            <div className="arcade-training-line" />
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
        </div>
        <span className="arcade-training-action">{buttonText}</span>
      </div>
    </Link>
  );
}

export default function ChampionPage() {
  const { championSlug = "" } = useParams();
  const [champion, setChampion] = useState<Champion | null>(null);
  const [combos, setCombos] = useState<Combo[]>([]);
  const [loading, setLoading] = useState(true);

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

  if (loading) {
    return (
      <AppLayout>
        <main className="page-wrap">
          <section className="panel loading-panel">Loading champion dashboard...</section>
        </main>
      </AppLayout>
    );
  }

  if (!champion) {
    return (
      <AppLayout>
        <main className="page-wrap">
          <section className="panel">
            <p className="eyebrow">Champion not found</p>
            <h1>This route does not exist.</h1>
            <p className="section-subtitle">
              Check the URL or return to the homepage to choose a valid champion.
            </p>
            <Link className="primary-button" to="/">
              Back to homepage
            </Link>
          </section>
        </main>
      </AppLayout>
    );
  }

  const easyCombos = combos.filter((combo) => combo.category === "Easy").length;
  const advancedCombos = combos.filter((combo) => combo.category === "Advanced").length;

  return (
    <AppLayout>
      <main className="arcade-page arcade-dashboard-page">
        <section className="arcade-champion-title-wrap">
          <h1
            className="arcade-champion-page-title"
            style={{
              fontFamily: '"AAttackGraffiti", Impact, Haettenschweiler, "Arial Black", sans-serif',
              fontSize: "6.4rem",
              lineHeight: "0.8",
              display: "inline-block",
              transform: "scale(1.536) rotate(-1deg)",
              transformOrigin: "center center",
            }}
          >
            {champion.name}
          </h1>
        </section>

        <section className="arcade-dashboard-grid">
          <DashboardCard
            title="Easy Combos"
            description="Learn basic confirms and launchers."
            buttonText="View Combos"
            delay={0.1}
            to={`/champions/${champion.slug}/combos?category=Easy`}
          />
          <DashboardCard
            title="Advanced Combos"
            description="Master harder routes with tighter timing."
            buttonText="View Combos"
            delay={0.2}
            to={`/champions/${champion.slug}/combos?category=Advanced`}
          />
          <DashboardCard
            title="Timing Trainer"
            description="Improve your execution and rhythm."
            buttonText="Start Training"
            delay={0.3}
            to={`/champions/${champion.slug}/trainer`}
          />
        </section>

        <section className="arcade-manage-panel">
          <div>
            <h3>Manage Combos</h3>
            <p>Create, edit, or remove your custom combo routes.</p>
          </div>

          <div className="arcade-manage-actions">
            <Link className="arcade-outline-button" to={`/champions/${champion.slug}/combos/new`}>
              Create Combo
            </Link>
            <Link className="arcade-primary-button" to={`/champions/${champion.slug}/combos`}>
              Edit / Delete Combos
            </Link>
          </div>
        </section>

        <section className="arcade-dashboard-metrics">
          <article className="arcade-mini-metric">
            <span className="arcade-mini-label">Saved Combos</span>
            <strong>{combos.length}</strong>
          </article>
          <article className="arcade-mini-metric">
            <span className="arcade-mini-label">Easy</span>
            <strong>{easyCombos}</strong>
          </article>
          <article className="arcade-mini-metric">
            <span className="arcade-mini-label">Advanced</span>
            <strong>{advancedCombos}</strong>
          </article>
        </section>

        <ReturnButton label="Back To Home" to="/" />
      </main>
    </AppLayout>
  );
}

