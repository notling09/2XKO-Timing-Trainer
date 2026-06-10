# 2XKO Combo Trainer

Dieses Projekt ist eine Webanwendung zum Erstellen, Verwalten und Trainieren von 2XKO-Combos.
Die Anwendung wurde mit React, TypeScript und Vite umgesetzt.

## Funktionen

- Champion-Auswahl mit visuell gestalteter Startseite
- Combo-Verwaltung pro Champion
- Eigener Combo-Builder mit Richtungen und Button-Notation
- Input-Trainer mit Tastaturbelegung, Countdown und Timing-Bewertung
- Trainings-Vorschauseite mit einstellbarer Geschwindigkeit

## Projekt starten

```bash
npm install
npm run dev
```

## Produktions-Build

```bash
npm run build
```

## Code-Qualität prüfen

```bash
npm run lint
npx tsc -b
```

## Projektstruktur

- `src/pages`: Seiten der Anwendung
- `src/components`: Wiederverwendbare UI-Komponenten
- `src/data`: Statische Champion-Daten
- `src/services`: Datenzugriff für gespeicherte Combos
- `src/utils`: Hilfsfunktionen für Notation und Darstellung
- `public/champions`: Bilddateien der Champions

## KI-Nutzung / Reflexion

Für die Mockups haben wir Figma verwendet.

Zusätzlich haben wir ChatGPT und Claude als Hilfe genutzt. Die KI hat uns vor allem bei Ideen für den Aufbau der Webseite, bei Erklärungen und bei kleineren Problemen im Code geholfen. Auch bei Fragen zu localStorage haben wir sie teilweise verwendet.

Einige Vorschläge von der KI haben wir übernommen, aber wir haben nichts einfach kopiert. Alles wurde von uns selbst geprüft, verstanden und angepasst.

Die wichtigen Entscheidungen und die Umsetzung des Projekts haben wir selbst gemacht. Die KI war nur eine Unterstützung und nicht die Hauptquelle.