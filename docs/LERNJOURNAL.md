# Lernjournal / LB2 Notizen

## Kurzbeschreibung des Projekts

Ich habe einen kleinen URL-Shortener mit zwei Services gebaut:

- `shorty` fuer die oeffentliche API und Web-Oberflaeche
- `keeper` fuer das Speichern und Aufloesen der Links

Lokal laeuft alles mit Docker Compose. Fuer Kubernetes und GitOps gibt es ein eigenes Repository mit Argo CD.

## Konkretes Problem

Ein konkretes Problem war, dass Docker am Anfang nicht sauber funktioniert hat und ich einen Teil der Kubernetes-Aufgabe zuerst im falschen Repository gemacht habe.

So habe ich es geloest:

1. Docker-Umgebung pruefen
2. Container und Services testen
3. Repo-Struktur mit der geplanten Architektur vergleichen
4. Kubernetes-Dateien in das richtige GitOps-Repository verschieben

Wichtigste Erkenntnis:

- Die Trennung zwischen App-Repository und GitOps-Repository sollte von Anfang an klar sein.

## Drei Best Practices aus dem Kurs

1. Infrastruktur und Konfiguration als Code verwalten
2. Tests, Lint und Builds automatisieren
3. Verantwortlichkeiten sauber trennen, zum Beispiel App-Code, Deployment und Betrieb

## Was ich naechstes Mal anders machen wuerde

- die Repo-Struktur frueher sauber festlegen
- frueher an Ingress, Secrets und Teststrategie denken
- die Doku laufend statt erst am Schluss gross ueberarbeiten

## Was ich bei der CI/CD-Pipeline anders machen wuerde

Wenn ich noch einmal von vorne anfangen wuerde, wuerde ich die Pipeline noch klarer trennen:

1. `lint`
2. `test`
3. `build`
4. Docker Image bauen
5. Docker Image pushen
6. Deployment ueber GitOps

Zusaetzlich wuerde ich spaeter noch Security-Scans und eventuell einen manuellen Freigabeschritt fuer Produktion einbauen.

## Wichtige Begriffe, die ich erklaeren koennen sollte

- Docker Compose
- Container Registry
- GitLab CI Pipeline
- Kubernetes Deployment
- Service
- Ingress
- Argo CD
- GitOps
- RBAC
- IAM
- Least Privilege
