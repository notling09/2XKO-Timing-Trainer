import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { champions } from "../data/champions";
import { comboStore } from "../services/comboStore";

type AppLayoutProps = {
  children: ReactNode;
};

export default function AppLayout({ children }: AppLayoutProps) {
  const location = useLocation();
  const isHomePage = location.pathname === "/";
  const championMatch = location.pathname.match(/^\/champions\/([^/]+)/);
  const championSlug = championMatch?.[1];
  const defaultChampion = champions[0];
  const activeChampion =
    champions.find((champion) => champion.slug === championSlug) ?? defaultChampion;

  async function handleResetData() {
    const confirmed = window.confirm(
      "Reset the combo list to the original project data?",
    );

    if (!confirmed) {
      return;
    }

    await comboStore.resetCombos();
    window.location.assign("/");
  }

  return (
    <div className="site-shell">
      <div className="arcade-bg-layer arcade-bg-scanlines" />
      <div className="arcade-bg-layer arcade-bg-grid" />
      <div className="arcade-bg-layer arcade-bg-radial" />

      <header className="site-header">
        <div className="site-header-inner">
          <Link className="brand-mark" to="/">
            <span className="brand-badge">2X</span>
            <strong>KO</strong>
          </Link>

          <nav className="site-nav" aria-label="Main navigation">
            {isHomePage ? (
              <>
                <Link className="site-nav-link active" to="/">
                  Home
                </Link>
                <Link className="site-nav-link" to={`/champions/${activeChampion.slug}/trainer`}>
                  Trainer
                </Link>
                <Link className="site-nav-link" to={`/champions/${activeChampion.slug}/combos`}>
                  Combos
                </Link>
              </>
            ) : (
              <>
                <Link
                  className={`site-nav-link ${location.pathname === "/" ? "active" : ""}`}
                  to="/"
                >
                  Home
                </Link>
                <Link
                  className={`site-nav-link ${
                    location.pathname.includes("/trainer") ? "active" : ""
                  }`}
                  to={`/champions/${activeChampion.slug}/trainer`}
                >
                  Trainer
                </Link>
                <Link
                  className={`site-nav-link ${
                    location.pathname.includes("/combos") ? "active" : ""
                  }`}
                  to={`/champions/${activeChampion.slug}/combos`}
                >
                  Combos
                </Link>
                <Link
                  className={`site-nav-link ${
                    location.pathname === `/champions/${activeChampion.slug}` ? "active" : ""
                  }`}
                  to={`/champions/${activeChampion.slug}`}
                >
                  Champion Dashboard
                </Link>
                <button
                  className="site-nav-link nav-button"
                  onClick={handleResetData}
                  type="button"
                >
                  Reset Combo Data
                </button>
              </>
            )}
          </nav>
        </div>
      </header>

      {children}
    </div>
  );
}

