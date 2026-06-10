import { useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import { champions } from "../data/champions";

type ChampionArtProps = {
  championName: string;
  championSlug: string;
  accent: string;
  hovered: boolean;
};

const championImageExtensions = ["png", "jpg", "jpeg", "webp"];

function ChampionArt({ championName, championSlug, accent, hovered }: ChampionArtProps) {
  const [missing, setMissing] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);

  if (!missing) {
    return (
      <img
        className="arcade-mockup-art"
        src={`/champions/${championSlug}.${championImageExtensions[imageIndex]}`}
        alt={championName}
        onError={() => {
          if (imageIndex < championImageExtensions.length - 1) {
            setImageIndex((current) => current + 1);
            return;
          }

          setMissing(true);
        }}
      />
    );
  }

  return (
    <div
      className="arcade-mockup-placeholder"
      style={{
        borderColor: accent,
        color: hovered ? "#ffffff" : accent,
        transform: hovered ? "translate(-50%, -50%) scale(1.04)" : "translate(-50%, -50%) scale(1)",
      }}
    >
      <span>{championName} artwork</span>
    </div>
  );
}

export default function MainPage() {
  const [hoveredChampion, setHoveredChampion] = useState<number | null>(null);

  return (
    <AppLayout>
      <main className="arcade-home-exact">
        <section className="arcade-home-intro-exact">
          <h1>2XKO COMBO TRAINER</h1>
          <p className="arcade-home-copy-exact">
            Choose your Champion to start training
          </p>
        </section>

        <section className="arcade-home-grid-exact">
          {champions.map((champion) => (
            <Link
              key={champion.id}
              className="arcade-mockup-card"
              to={`/champions/${champion.slug}`}
              onMouseEnter={() => setHoveredChampion(champion.id)}
              onMouseLeave={() => setHoveredChampion(null)}
              style={{
                background: "#1A1D23",
                boxShadow:
                  hoveredChampion === champion.id
                    ? "0 0 40px rgba(183, 227, 90, 0.4), 0 0 80px rgba(183, 227, 90, 0.2), inset 0 0 0 2px #B7E35A"
                    : "0 8px 30px rgba(0, 0, 0, 0.4), inset 0 0 0 1px rgba(183, 227, 90, 0.1)",
                transform:
                  hoveredChampion === champion.id
                    ? "translateY(-8px) scale(1.02)"
                    : "translateY(0) scale(1)",
              }}
            >
              <div
                className="arcade-mockup-gradient"
                style={{
                  background: `linear-gradient(180deg, ${champion.accent} 0%, rgba(26, 29, 35, 0.92) 72%, rgba(18, 21, 27, 1) 100%)`,
                  opacity: hoveredChampion === champion.id ? 0.34 : 0.2,
                }}
              />

              <div className="arcade-mockup-pattern" />

              <div className="arcade-mockup-content">
                <div className="arcade-mockup-corner">
                  <div
                    className="arcade-mockup-corner-dot"
                    style={{
                      background: hoveredChampion === champion.id ? "#B7E35A" : "transparent",
                      boxShadow:
                        hoveredChampion === champion.id ? "0 0 10px #B7E35A" : "none",
                    }}
                  />
                </div>

                <ChampionArt
                  championName={champion.name}
                  championSlug={champion.slug}
                  accent={champion.accent}
                  hovered={hoveredChampion === champion.id}
                />

                <div className="arcade-mockup-footer">
                  <div
                    className="arcade-mockup-line"
                    style={{
                      background:
                        hoveredChampion === champion.id ? "#B7E35A" : champion.accent,
                      boxShadow:
                        hoveredChampion === champion.id ? "0 0 10px #B7E35A" : "none",
                      width: hoveredChampion === champion.id ? "4rem" : "3rem",
                    }}
                  />

                  <h3
                    style={{
                      color: hoveredChampion === champion.id ? "#B7E35A" : "#FFFFFF",
                    }}
                  >
                    {champion.name}
                  </h3>

                  <p
                    style={{
                      opacity: hoveredChampion === champion.id ? 1 : 0.6,
                    }}
                  >
                    Click to train
                  </p>
                </div>
              </div>

              {hoveredChampion === champion.id ? (
                <div className="arcade-mockup-glow" />
              ) : null}

              <div
                className="arcade-mockup-bottom-line"
                style={{
                  background:
                    hoveredChampion === champion.id
                      ? "linear-gradient(90deg, transparent, #B7E35A, transparent)"
                      : `linear-gradient(90deg, transparent, ${champion.accent}, transparent)`,
                  boxShadow:
                    hoveredChampion === champion.id ? "0 0 20px #B7E35A" : "none",
                }}
              />
            </Link>
          ))}
        </section>
      </main>
    </AppLayout>
  );
}

