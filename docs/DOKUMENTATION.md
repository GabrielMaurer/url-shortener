# Dokumentation URL-Shortener

## Projektueberblick

Dieses Projekt ist ein kleiner URL-Shortener fuer das Modul 210. Die Anwendung besteht aus zwei Services:

- `shorty`: oeffentliche API und einfache Web-Oberflaeche
- `keeper`: interner API-Service fuer Speicherung und Aufloesung der Kurzlinks

Die Daten werden in MariaDB gespeichert. Lokal laeuft das Projekt mit Docker Compose. Fuer Kubernetes und GitOps gibt es ein zweites Repository mit den gewuenschten Manifests und dem Argo-CD-Setup.

## Zielarchitektur

```mermaid
flowchart LR
    U["User im Browser oder via curl"] --> S["Shorty\nPort 3000"]
    S -->|POST /url\nGET /url/:code\nx-api-key| K["Keeper\nPort 3001"]
    K --> DB["MariaDB"]

    subgraph Local Development
      S
      K
      DB
    end

    subgraph GitOps
      G["GitLab Repo\nurl-shortener-gitops"] --> A["Argo CD"]
      A --> C["Minikube / Kubernetes Cluster"]
    end

    C --> S
    C --> K
    C --> DB
```

## Verwendete Komponenten

### Applikation

- `shorty` wurde mit NestJS umgesetzt.
- `keeper` wurde ebenfalls mit NestJS umgesetzt.
- MariaDB speichert die Tabelle `urls` mit `code`, `long_url` und `created_at`.

### Container und lokales Setup

- Dockerfiles fuer `shorty` und `keeper`
- `docker-compose.yml` fuer gemeinsames Starten von App und Datenbank

### CI/CD

- GitLab CI mit Test- und Publish-Stage
- Build und Push der Container in die GitLab Container Registry

### Kubernetes und GitOps

- Namespace, Deployments, Services, Secret, PVC und Ingress
- Argo CD fuer automatische Synchronisation aus dem GitOps-Repository
- Minikube als lokaler Kubernetes-Cluster

## Request-Flow der Anwendung

### URL kuerzen

1. Der User ruft in `shorty` `POST /shorten` auf.
2. `shorty` erzeugt mit `nanoid` einen Kurzcode.
3. `shorty` sendet `code` und `longUrl` an `keeper`.
4. `keeper` speichert die Daten in MariaDB.
5. `shorty` gibt den Kurzcode und den Kurzlink zurueck.

### Kurzlink aufloesen

1. Der User ruft `GET /r/:code` in `shorty` auf.
2. `shorty` fragt `keeper` nach der Original-URL.
3. `keeper` liest den Eintrag aus MariaDB.
4. `shorty` antwortet mit einem `302 Redirect` auf die Original-URL.

## DevOps-Prozess

Der DevOps-Prozess in diesem Projekt ist in zwei Ebenen getrennt:

### 1. Applikations-Repository

Im Repository `url-shortener` liegen:

- Source Code
- Dockerfiles
- Docker Compose
- GitLab CI Pipeline
- technische Dokumentation

Typischer Ablauf:

1. Code aendern
2. lokal mit Docker Compose testen
3. Tests und Lint in GitLab CI ausfuehren
4. Docker Images bauen
5. Images in die GitLab Container Registry publizieren

### 2. GitOps-Repository

Im Repository `url-shortener-gitops` liegen:

- Kubernetes-Manifeste
- Argo-CD-Application und AppProject
- Hilfsskripte fuer Minikube und Argo CD

Typischer Ablauf:

1. Manifest unter `k8s/` aendern
2. Commit und Push ins GitOps-Repository
3. Argo CD erkennt die Aenderung
4. Argo CD synchronisiert automatisch in den Cluster

Dadurch ist klar getrennt:

- App-Code und Build-Prozess im App-Repository
- Deployment-Zustand im GitOps-Repository

## Umsetzung Kriterium 2

### Docker und Docker Compose

Die Applikation ist containerisiert und laeuft lokal mit:

```powershell
docker compose up --build
```

Es werden drei Container gestartet:

- `db`
- `keeper`
- `shorty`

### GitLab CI Pipeline

Die Pipeline ist in zwei Stages aufgebaut:

- `test`
- `publish`

In der Test-Stage werden fuer `keeper` und `shorty` ausgefuehrt:

- `npm ci`
- `npm run lint`
- `npm test`
- `npm run build`

In der Publish-Stage werden die Docker Images gebaut und in die GitLab Container Registry gepusht.

### Kubernetes

Im GitOps-Repository sind folgende Ressourcen vorhanden:

- Namespace
- Secret
- ConfigMap fuer DB-Init-SQL
- PersistentVolumeClaim
- Deployment fuer MariaDB
- Deployment fuer Keeper
- Deployment fuer Shorty
- Services fuer interne Erreichbarkeit
- Ingress fuer den Zugriff auf `shorty`

### Argo CD

Argo CD ist in Minikube installiert und verwaltet die Application `url-shortener`.
Die Application zeigt auf den Ordner `k8s` im GitOps-Repository und synchronisiert den gewuenschten Zustand automatisch.

## Ingress

Fuer die Bewertungskriterien wurde ein richtiges Kubernetes-Ingress umgesetzt.

- Ingress-Host: `shorty.127.0.0.1.nip.io`
- Backend-Service: `shorty`
- Ingress-Class: `nginx`

Fuer lokales Testen in Minikube braucht es:

```powershell
minikube addons enable ingress
minikube tunnel
```

Alternativ kann lokal auf den Ingress-Controller port-forwarded werden.

## Rollenkonzept (IAM / RBAC)

Fuer ein spaeteres Cloud-Setup braucht das Projekt eine klare Trennung zwischen Cloud-IAM und Kubernetes-RBAC.

- IAM regelt den Zugriff auf Cloud-Ressourcen.
- RBAC regelt den Zugriff innerhalb des Kubernetes-Clusters.

### Grundprinzip

Es gilt das Prinzip von `Least Privilege`. Jede Rolle bekommt nur die Rechte, die sie fuer ihre Aufgabe wirklich braucht.

### Rollen

#### 1. Interne Entwicklerinnen und Entwickler

Rechte:

- Lesen und Schreiben im GitLab-Projekt
- Anpassungen an App-Code, CI und Dockerfiles
- Zugriff auf Dev- und Test-Umgebungen
- Deployments neu starten
- Logs und Pod-Status lesen

Keine Rechte:

- keine produktiven Secrets
- keine produktiven Datenbanken
- keine Cloud-Admin-Rechte

#### 2. Externe Entwicklerinnen und Entwickler

Rechte:

- Code lesen
- Mitarbeit ueber Branches und Merge Requests
- Lesen von Pods, Services und Logs im Dev-Namespace

Keine Rechte:

- kein direkter Push auf geschuetzte Branches
- kein Zugriff auf Produktion
- kein Zugriff auf Secrets

#### 3. Operations Team

Rechte:

- Deployments ausrollen
- Logs, Events und Metriken lesen
- Skalierung von produktiven Workloads
- Verwaltung von Services, ConfigMaps und betriebsrelevanten Secrets

Keine Rechte:

- keine fachlichen Code-Aenderungen ausserhalb des Entwicklungsprozesses

#### 4. Plattform-Admins

Rechte:

- Verwaltung von IAM, Netzwerken und Cluster-Erstellung
- Verwaltung von Rollen, Policies und Service Accounts
- Vollzugriff auf zentrale Infrastruktur

Diese Rolle sollte nur sehr wenigen Personen vergeben werden.

## Sicherheitskonzept

### Zugriffe

- GitLab-Zugriffe sollten ueber geschuetzte Branches und Reviews abgesichert sein.
- Cloud- und Cluster-Zugriffe sollten mit MFA abgesichert werden.
- Service Accounts sollen nur minimal noetige Rechte erhalten.

### Secrets

- Im Lernsetup gibt es Demo-Secrets im Kubernetes-Secret.
- Fuer produktive Systeme sollten Secrets nicht direkt im Git gespeichert werden.
- Besser waeren Secret Manager, Sealed Secrets oder External Secrets.

### Netzwerk und Cluster

- Die Datenbank soll nicht oeffentlich erreichbar sein.
- Nur `shorty` soll ueber Ingress nach aussen freigegeben werden.
- `keeper` und `db` bleiben interne Services.
- Umgebungen wie `dev`, `test` und `prod` sollten getrennt werden.

### Anwendung und Container

- kleine, aktuelle Images
- regelmaessige Dependency-Updates
- automatisierte Tests
- moeglichst keine sensitiven Daten in Logs

### Shared Responsibility

In einem spaeteren Cloud-Setup ist die Verantwortung geteilt:

- Cloud-Provider: physische Infrastruktur, Basisdienste, Verfuegbarkeit der Plattform
- Projektteam: Anwendung, Konfiguration, Rollen, Secrets, Daten und Deployments

## Konkretes Problem und Loesung

Ein konkretes Problem war, dass Docker am Anfang nicht sauber funktioniert hat und ich dadurch das Projekt nicht direkt wie geplant starten konnte. Zusaetzlich hatte ich einen Teil der Kubernetes-Aufgabe zuerst im falschen Repository umgesetzt. Dadurch war die Trennung zwischen App-Repository und GitOps-Repository am Anfang nicht sauber.

Ich habe das Problem so debuggt:

1. Pruefen, ob Docker selbst laeuft
2. Pruefen, ob die Container gebaut werden
3. Pruefen, ob die Services erreichbar sind
4. Vergleichen der vorhandenen Struktur mit der geplanten Repo-Trennung

Die Loesung war:

- Docker sauber starten und die Services erneut aufbauen
- Kubernetes-Dateien in das richtige GitOps-Repository verschieben
- die Rollen der beiden Repositories klar trennen

Wichtigste Erkenntnis:

- Die Struktur von App-Repository und GitOps-Repository sollte von Anfang an sauber geplant sein.

## Was ist implementiert und was nicht?

### Implementiert

- URL-Shortener mit zwei Services
- Speicherung in MariaDB
- Docker Compose fuer lokales Starten
- GitLab CI mit Lint, Test, Build und Publish
- GitLab Container Registry
- Kubernetes Deployments, Services, Secret, PVC und Ingress
- Argo CD mit automatischer Synchronisation
- einfache Web-Oberflaeche fuer `shorty`

### Noch nicht oder nur als Lernsetup umgesetzt

- keine echte URL-Validierung
- keine produktive Secret-Verwaltung
- keine produktive Verschluesselung
- kein produktionsnahes Monitoring / Alerting
- kein Backup- und Restore-Prozess
- keine getrennten Umgebungen `dev`, `test` und `prod`
- Ingress fuer lokales Minikube braucht zusaetzlich `minikube tunnel`

## Wichtige Infos fuer den Coach

- Das Projekt besteht aus zwei separaten Repositories:
  - `url-shortener`
  - `url-shortener-gitops`
- Fuer Argo CD wird in diesem Lernsetup kein klassischer SSH-Deploy-Key verwendet.
- Stattdessen liest `bootstrap-argocd.ps1` lokale Git-Credentials und legt daraus ein Repository-Secret fuer Argo CD an.
- Fuer das lokale Argo-CD-UI wurde der Server im Cluster auf `insecure` gestellt, damit die UI ohne Zertifikatswarnung lokal erreichbar ist.

## Screenshots

### Shorty Web-Oberflaeche

![Shorty Web UI](screenshots/shorty-web-ui.png)

### Argo CD Application Tree

![Argo CD Application Tree](screenshots/argocd-application-tree.png)

### GitLab Pipeline

![GitLab Pipeline](screenshots/gitlab-pipeline-overview.png)

### GitLab Container Registry

![GitLab Container Registry](screenshots/gitlab-container-registry.png)

## Naechste Schritte und Optimierungen

- URL-Validierung im `shorty`-Service
- getrennte Umgebungen fuer `dev`, `test` und `prod`
- produktive Secret-Verwaltung
- Health Checks und Monitoring ausbauen
- Security-Scans in der CI Pipeline
- Versionsstrategie fuer Images noch strikter ueber Commit SHA und Releases
- produktive Datenbank ausserhalb des Clusters oder als Managed Service

## Kostenanalyse (theoretisch)

### Annahmen

Fuer die Kostenanalyse wurde ein kleines produktives AWS-Setup in `eu-central-1` angenommen. Preisstand der groben Schaetzung: `17.06.2026`.

Annahmen fuer einen Monat Betrieb:

- 1 Amazon EKS Cluster
- 2 Worker Nodes vom Typ `t3.small`
- 40 GB EBS `gp3`
- 1 Application Load Balancer
- 1 kleine MariaDB auf Amazon RDS (`db.t4g.micro`, Single-AZ)
- 20 GB RDS `gp3` Storage
- 2 GB Container Images in Amazon ECR
- Laufzeit `730` Stunden pro Monat

### Geschaetzte Kosten pro Monat

| Komponente | Annahme | Preis |
| --- | --- | ---: |
| Amazon EKS Control Plane | 1 Cluster x `$0.10/h` x `730h` | `$73.00` |
| EC2 Worker Nodes | 2 x `t3.small` x `$0.024/h` x `730h` | `$35.04` |
| EBS fuer Worker Nodes | 40 GB `gp3` x `$0.0952/GB-Monat` | `$3.81` |
| Application Load Balancer | Basis + 1 LCU | `$22.27` |
| Amazon RDS MariaDB | `db.t4g.micro` x `$0.019/h` x `730h` | `$13.87` |
| RDS Storage | 20 GB `gp3` | `$2.74` |
| Amazon ECR | 2 GB | `$0.20` |
| **Total** |  | **`$150.93 / Monat`** |

### Einordnung

Die Plattform ist fuer ein so kleines Projekt relativ teuer. Besonders ins Gewicht fallen:

- EKS Control Plane
- Application Load Balancer
- die dauerhafte Grundlast der Plattform

Fuer Lernzwecke ist Kubernetes hier sinnvoll. Fuer einen echten kleinen Produktivdienst waere eine einfachere Plattform vermutlich guenstiger.

## Quellen

- [Amazon EKS Pricing](https://aws.amazon.com/eks/pricing/)
- [EC2 On-Demand Pricing](https://aws.amazon.com/ec2/pricing/on-demand/)
- [Elastic Load Balancing Pricing](https://aws.amazon.com/elasticloadbalancing/pricing/)
- [Amazon ECR Pricing](https://aws.amazon.com/ecr/pricing/)
- [Amazon RDS Pricing](https://aws.amazon.com/rds/pricing/)
