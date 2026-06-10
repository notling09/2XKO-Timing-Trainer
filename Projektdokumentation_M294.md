# Projektdokumentation M294

## 1. Projektübersicht

### Projekttitel
2XKO Combo Trainer

### Kurzbeschreibung
Im Rahmen des Moduls 294 wurde eine interaktive Webapplikation mit React erstellt. Die Anwendung richtet sich an Spielerinnen und Spieler des Fighting Games 2XKO und soll das Üben von Combos strukturieren. Benutzer können einen Champion auswählen, vorhandene Combos ansehen, Details zu einzelnen Combos öffnen, neue Combos erfassen, bestehende Combos bearbeiten und löschen sowie einen einfachen Timing-Trainer verwenden.

Die vorliegende Dokumentation beschreibt den technischen Aufbau, die eingesetzten Technologien, die umgesetzten Funktionen sowie die Einordnung des aktuellen Projektstands in Bezug auf die geforderten Handlungsziele.

## 2. Ausgangslage und Ziel

Gemäss Aufgabenstellung soll eine interaktive Website mit modernem Frontend-Framework entwickelt werden, die mit einem Backend kommunizieren kann. Zusätzlich sollen Frontend und Backend in einer Dokumentation nachvollziehbar beschrieben werden. Bewertet werden vor allem die Implementierungsqualität, Validierung und Sicherheit sowie die Vollständigkeit der geplanten Features.

Das Ziel dieses Projekts ist die Entwicklung eines übersichtlichen Combo-Trainers mit klarer Benutzerführung. Die Anwendung soll eine Champion-Auswahl bieten, verschiedene Combo-Ansichten anzeigen und CRUD-Funktionalität für Combo-Daten bereitstellen.

## 3. Verwendeter Technologie-Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS beziehungsweise Utility-Klassen im importierten UI-Bundle
- Lucide Icons

### Entwicklungswerkzeuge
- Visual Studio Code oder vergleichbare IDE
- Git für Versionierung
- npm für Paketverwaltung

### Backend
Im untersuchten Projektstand ist keine echte Backend-Anbindung implementiert. Die Datenhaltung erfolgt aktuell ausschliesslich im Frontend über lokalen React-State. Damit wird CRUD funktional simuliert, jedoch nicht mit einer persistenten externen Datenquelle verbunden.

## 4. Projektstruktur

Die vollständigere Projektversion befindet sich im gelieferten ZIP-Archiv. Zentrale Dateien und Komponenten:

- [App.tsx](C:/Users/Miaum/OneDrive/Dokumente/New%20project/.import_tmp/zip_preview/unz/src/app/App.tsx)
- [ChampionDashboard.tsx](C:/Users/Miaum/OneDrive/Dokumente/New%20project/.import_tmp/zip_preview/unz/src/app/components/ChampionDashboard.tsx)
- [ComboListPage.tsx](C:/Users/Miaum/OneDrive/Dokumente/New%20project/.import_tmp/zip_preview/unz/src/app/components/ComboListPage.tsx)
- [ComboDetailPage.tsx](C:/Users/Miaum/OneDrive/Dokumente/New%20project/.import_tmp/zip_preview/unz/src/app/components/ComboDetailPage.tsx)
- [ComboEditorPage.tsx](C:/Users/Miaum/OneDrive/Dokumente/New%20project/.import_tmp/zip_preview/unz/src/app/components/ComboEditorPage.tsx)
- [TimingTrainerPage.tsx](C:/Users/Miaum/OneDrive/Dokumente/New%20project/.import_tmp/zip_preview/unz/src/app/components/TimingTrainerPage.tsx)

Architektonisch ist die Anwendung komponentenbasiert aufgebaut. Die zentrale Applikationslogik liegt in `App.tsx`. Dort werden die global relevanten Zustände verwaltet:

- ausgewählter Champion
- aktueller Bildschirmzustand
- vorhandene Combo-Daten

Die Anzeige wechselt abhängig vom Zustand zwischen Startseite, Dashboard, Listenansicht, Detailansicht, Editor und Timing-Trainer.

## 5. Funktionsbeschreibung des Frontends

### 5.1 Startseite und Champion-Auswahl
Beim Start der Anwendung wird eine Übersicht mit mehreren Champions angezeigt. Jede Champion-Karte kann ausgewählt werden. Nach der Auswahl wird die Benutzerin oder der Benutzer zum champion-spezifischen Dashboard weitergeleitet.

Zweck dieser Seite:

- klarer Einstieg in die Anwendung
- Auswahl des Trainingskontexts
- visuell ansprechende erste Benutzerführung

### 5.2 Champion-Dashboard
Nach der Auswahl eines Champions erscheint ein Dashboard mit den Hauptfunktionen:

- einfache Combos anzeigen
- fortgeschrittene Combos anzeigen
- Timing-Trainer starten
- neue Combo erstellen
- bestehende Combos verwalten

Damit dient das Dashboard als zentrale Navigationsseite pro Champion.

### 5.3 Combo-Liste
In der Listenansicht werden alle Combos des gewählten Champions angezeigt. Optional kann nach Schwierigkeit gefiltert werden (`Easy`, `Advanced`). Zu jeder Combo werden Name, Kategorie, Input-Sequenz und Kurzbeschreibung dargestellt.

Diese Ansicht erfüllt die Read-Funktion innerhalb der CRUD-Anforderungen.

### 5.4 Detailansicht einer Combo
Die Detailansicht zeigt zusätzliche Informationen zu einer ausgewählten Combo:

- Input-Sequenz
- Schritt-für-Schritt-Anleitung
- Notizen
- visuelle Einschätzung des Timing-Fensters

Zusätzlich kann von dort aus direkt in den Bearbeitungsmodus gewechselt oder die Combo gelöscht werden.

### 5.5 Combo erstellen und bearbeiten
Für das Erstellen und Bearbeiten von Combos existiert ein Formular mit folgenden Feldern:

- Combo-Name
- Kategorie
- Input-Sequenz
- Kurzbeschreibung
- Trainingsnotizen

Die Eingaben werden über kontrollierte React-Komponenten verarbeitet. Beim Speichern wird aus den Formularwerten ein neues Combo-Objekt erzeugt oder ein vorhandenes Objekt aktualisiert.

Diese Funktion deckt Create und Update ab.

### 5.6 Combo löschen
In der Detailansicht kann eine Combo entfernt werden. Die Löschfunktion filtert den entsprechenden Eintrag aus dem aktuellen State heraus. Anschliessend wird wieder zur Listenansicht navigiert.

Diese Funktion deckt Delete ab.

### 5.7 Timing-Trainer
Der Timing-Trainer ist eine interaktive Übungsansicht. Dort wird ein vereinfachtes Timing-Fenster grafisch dargestellt. Durch wiederholte Benutzerinteraktion werden Feedback-Zustände wie `Perfect`, `Too Early` oder `Too Late` simuliert. Zusätzlich wird eine Beispielgenauigkeit angezeigt.

Die Funktion zeigt, wie interaktive Trainingslogik in das Frontend eingebunden werden kann.

## 6. Datenmodell

Im Projekt werden zwei zentrale Datentypen verwendet:

### Champion
- `id`
- `name`
- `color`

### Combo
- `id`
- `champion`
- `category`
- `name`
- `inputs`
- `description`
- `steps`
- `notes`

Die Daten sind momentan direkt im Frontend definiert. Eine Persistenz über Datenbank oder REST-API ist in diesem Stand noch nicht umgesetzt.

## 7. CRUD-Umsetzung

Die CRUD-Anforderungen sind im Frontend wie folgt umgesetzt:

- Create: neue Combo wird über das Formular erstellt
- Read: vorhandene Combos werden in Listen- und Detailansicht angezeigt
- Update: bestehende Combo kann im Editor angepasst werden
- Delete: bestehende Combo kann in der Detailansicht gelöscht werden

Wichtig ist dabei die fachliche Einschränkung: Technisch handelt es sich aktuell nur um eine lokale In-Memory-Verwaltung mit React-State. Nach einem Reload der Seite gehen alle neu erfassten oder geänderten Daten verloren.

## 8. Kommunikation mit dem Backend

Die Aufgabenstellung verlangt, dass das Frontend mit einem lokalen oder entfernten Backend kommunizieren kann. Im untersuchten Projekt ist diese Kommunikation noch nicht umgesetzt.

Aktueller Stand:

- keine API-Requests mit `fetch` oder `axios`
- keine persistente Speicherung
- keine Authentifizierung
- keine serverseitige Validierung

Fachliche Bewertung:

Die Applikation zeigt bereits eine sinnvolle Oberfläche für eine spätere Backend-Anbindung, weil die CRUD-Prozesse im Frontend logisch vorbereitet sind. Für eine vollständige Erfüllung der Vorgabe müsste jedoch ein Backend integriert werden, zum Beispiel über eine REST-API mit Endpunkten für Combos und Champions.

## 9. Validierung und Sicherheit

### Bereits vorhanden
- kontrollierte Formularfelder mit React-State
- Trennung der Ansichten in einzelne Komponenten
- typisierte Datenstrukturen durch TypeScript

### Noch ungenügend oder fehlend
- keine Pflichtfeldprüfung vor dem Speichern
- keine Längen- oder Formatvalidierung
- keine Fehlermeldungen für ungültige Eingaben
- keine serverseitige Validierung
- keine Sanitization von Benutzereingaben
- keine Zugriffskontrolle oder Rollenverwaltung

Bewertung:

Im Bereich Validierung und Sicherheit ist eine Basis vorhanden, aber die Umsetzung genügt noch nicht vollständig den typischen Anforderungen eines produktiven CRUD-Systems. Vor allem bei echter Backend-Anbindung wären Client- und Servervalidierung zwingend notwendig.

## 10. Permanente Links und Navigation

Eines der Handlungsziele verlangt, dass die einzelnen CRUD-Elemente über permanente Links erreichbar sind. Im aktuellen Projektstand wird die Navigation intern über einen React-State `screen` gesteuert.

Das bedeutet:

- es gibt keine URL-basierten Routen
- keine direkte Verlinkung auf Detail- oder Bearbeitungsansichten
- kein Reload-sicheres Wiederöffnen einer bestimmten Ansicht

Fachliche Konsequenz:

Das Handlungsziel 294.3 ist aktuell noch nicht erfüllt. Für die vollständige Umsetzung wäre ein Routing-System wie `react-router` notwendig, zum Beispiel mit Pfaden wie:

- `/champions`
- `/champions/akali`
- `/champions/akali/combos`
- `/champions/akali/combos/3`
- `/champions/akali/combos/3/edit`

## 11. Codequalität und Architektur

Positiv aufgefallen sind folgende Punkte:

- klare Aufteilung in wiederverwendbare Komponenten
- nachvollziehbare Zustandsverwaltung
- saubere Typisierung mit TypeScript
- logisch strukturierte CRUD-Abläufe
- visuell konsistentes Interface

Verbesserungspotenzial:

- Routing fehlt
- Backend fehlt
- Formularvalidierung ist minimal
- State-Logik liegt stark zentral in `App.tsx`
- keine automatisierten Tests sichtbar

## 12. Entwicklungsumgebung und Ausführung

Gemäss Projektdateien wird das Projekt lokal mit Vite entwickelt.

Typischer Ablauf:

```bash
npm install
npm run dev
```

Für die aktuelle lokale Arbeitskopie konnte Build und Lint nicht direkt ausgeführt werden, weil die ausführbaren Pakete aus `node_modules` nicht vorhanden waren. Die Befehle `npm run build` und `npm run lint` scheiterten daher an fehlenden lokalen Tools wie `tsc` und `eslint`.

## 13. Versionierung

Für das Projekt ist Git als Versionsverwaltung vorgesehen. Die Aufgabenstellung verlangt eine saubere und zuverlässige Ablage von Änderungen. Sinnvoll ist eine Arbeit in kleinen, nachvollziehbaren Commits, zum Beispiel:

- Projekt-Setup
- Champion-Auswahl
- Dashboard
- Combo-CRUD
- Timing-Trainer
- Styling und Feinschliff

Damit kann die Entwicklung transparent dokumentiert und bei Problemen leichter nachvollzogen werden.

## 14. Bewertung der Handlungsziele

### 294.1 Lokale Entwicklungs- und Laufzeitumgebung einrichten
Teilweise erfüllt. Die Projektdateien für ein React/Vite-Projekt sind vorhanden. Für die tatsächliche Ausführung müssen jedoch die Abhängigkeiten installiert sein.

### 294.2 Interaktives Frontend mit dokumentiertem Backend und CRUD
Teilweise erfüllt. CRUD ist im Frontend logisch umgesetzt, jedoch nur lokal im State. Eine dokumentierte Backend-Anbindung fehlt aktuell.

### 294.3 CRUD-Elemente über permanente Links erreichbar machen
Nicht erfüllt. Es gibt keine URL-basierte Navigation.

### 294.5 Coderichtlinien einhalten und überprüfen
Teilweise erfüllt. Die Struktur wirkt sauber und typisiert. Eine nachweisbare laufende Prüfung über funktionierendes Linting konnte lokal noch nicht verifiziert werden.

### 294.6 Änderungen übersichtlich in einem Versionsverwaltungssystem ablegen
Grundsätzlich erfüllbar. Git ist vorhanden, die Qualität hängt jedoch von der tatsächlichen Commit-Historie ab.

## 15. Fazit

Der 2XKO Combo Trainer zeigt einen soliden Zwischenstand einer modernen Frontend-Applikation mit React. Besonders positiv sind die visuelle Qualität, die komponentenbasierte Struktur und die logisch vorbereitete CRUD-Funktionalität. Für die Schule ist das Projekt als Frontend-Demo gut präsentierbar.

Für eine vollständige Erfüllung der Modulanforderungen fehlen jedoch noch zwei zentrale Punkte:

- echte Backend-Kommunikation mit persistenter Datenspeicherung
- Routing mit permanenten Links für die einzelnen CRUD-Ansichten

Wenn diese beiden Punkte ergänzt werden, kann das Projekt die Anforderungen deutlich besser erfüllen und sowohl funktional als auch dokumentarisch überzeugender bewertet werden.

## 16. Empfohlene nächste Schritte

1. `react-router` integrieren und alle Ansichten über URLs erreichbar machen.
2. Ein Backend oder eine Mock-API anbinden, damit CRUD-Daten persistent gespeichert werden.
3. Formularvalidierung ergänzen, zum Beispiel mit Pflichtfeldern und Fehleranzeigen.
4. Linting und Build lokal lauffähig machen und dokumentieren.
5. Testfälle für zentrale Benutzerabläufe ergänzen.
