# Dokumentation

Verwende dieses File für die ganze LB1 Dokumentation. Schau dir die Bewertungskriterien und Aufträge genau an, damit du nichts vergisst.

## Architektur

Dokumentiere hier dein Projekt.

- Wie ist der DevOps Prozess aufgebaut?
- Was ist implementiert und was nicht? Gibt es irgendwo Probleme?
- Was muss der Coach zusätzlich wissen, um das Projekt zu bewerten / das Projekt bei sich einzurichten?
- Verwende Screenshots, um alle Schritte visuell zu dokumentieren.
- Zeichne ein Diagramm mit den wichtigsten Komponenten und deren Verbindungen.
- Dokumentiere mögliche nächste Schritte und Optimierungen für das Projekt.

## Rollenkonzept (Theoretisch)

Für ein zukünftiges Cloud-Setup mit Kubernetes braucht dieses Projekt ein klares Rollenkonzept, damit nicht jede Person überall Vollzugriff hat. Sinnvoll ist dabei die Trennung zwischen Cloud-IAM und Kubernetes-RBAC:

- IAM regelt, wer in der Cloud überhaupt auf Infrastruktur zugreifen darf.
- RBAC regelt, wer im Kubernetes-Cluster welche Aktionen ausführen darf.

### Grundidee

Es gilt das Prinzip von `Least Privilege`. Jede Rolle erhält nur die Rechte, die sie für ihre Aufgabe wirklich braucht. Dadurch sinkt das Risiko von Fehlkonfigurationen, versehentlichen Löschungen und unnötig breiten Zugriffen.

### Vorgeschlagene Rollen

#### 1. Interne Entwickler*innen

Diese Personen entwickeln die Anwendung aktiv weiter.

Rechte:

- Lesen und Schreiben im GitLab-Projekt
- Pushen von Änderungen in App-Code, CI und Dockerfiles
- Zugriff auf Dev- und Test-Namespaces im Kubernetes-Cluster
- Deployments neu starten
- Logs und Pod-Status lesen

Keine Rechte:

- Keine Änderungen an produktiven Infrastruktur-Ressourcen in der Cloud
- Kein Zugriff auf produktive Secrets
- Kein Löschen von produktiven Namespaces oder Datenbanken

#### 2. Externe Entwickler*innen

Externe Entwickler*innen sollen mitarbeiten können, aber mit stärker eingeschränkten Rechten.

Rechte:

- Lesen des Codes und Mitarbeit über Branches / Merge Requests
- Zugriff auf Entwicklungsumgebungen
- Pods, Logs und Services im Dev-Namespace lesen

Keine Rechte:

- Kein direkter Push auf geschützte Branches
- Kein Zugriff auf Produktion
- Kein Zugriff auf Secrets, Datenbanken oder Cloud-Admin-Funktionen

#### 3. Operations Team

Das Operations Team betreibt die Plattform und sorgt dafür, dass die Anwendung läuft.

Rechte:

- Zugriff auf den produktiven Kubernetes-Cluster
- Deployen neuer Versionen
- Lesen von Logs, Events und Metriken
- Skalieren von Deployments
- Verwalten von Ingress, Services, ConfigMaps und produktionsnahen Secrets
- Zugriff auf Monitoring, Backups und Restore-Prozesse

Keine Rechte:

- Keine inhaltlichen Änderungen am Anwendungscode ohne Entwicklungsprozess
- Keine unnötigen Cloud-Admin-Rechte ausserhalb des Betriebs

#### 4. Admins / Plattform-Admins

Admins verwalten die grundlegende Cloud- und Sicherheitsstruktur.

Rechte:

- Vollzugriff auf IAM, Netzwerke, Cluster-Erstellung und zentrale Sicherheitsrichtlinien
- Verwalten von Rollen, Policies, Service Accounts und Zugriffsmodellen
- Verwalten von produktiven Datenbank- und Infrastruktur-Ressourcen

Besonderheit:

- Diese Rolle sollte nur wenige Personen haben, weil sie die höchste Macht im System besitzt.

### Beispiel für die Trennung in Kubernetes

Ein mögliches RBAC-Modell im Cluster könnte so aussehen:

- `developer`: Darf Pods, Deployments, Services und Logs im Dev-Namespace lesen und bearbeiten
- `external-developer`: Darf hauptsächlich lesen und nur in klar abgegrenzten Test-Umgebungen arbeiten
- `operator`: Darf produktive Workloads deployen, skalieren und überwachen
- `admin`: Darf ClusterRoles, Namespaces, Secrets und zentrale Policies verwalten

### Umgang mit Secrets

Secrets sollten nicht frei für alle Rollen lesbar sein.

- Entwickler*innen brauchen meist nur Zugriff auf Dev-Secrets
- Externe Entwickler*innen sollten produktive Secrets gar nicht sehen
- Operations erhält nur Zugriff auf die Secrets, die für Deployment und Betrieb nötig sind
- Admins verwalten die grundlegende Secret-Strategie

Zusätzlich wäre es sinnvoll, sensible Werte nicht direkt im Git-Repository zu speichern, sondern über Secret-Management oder Cloud-Dienste wie z. B. einen Secret Manager einzubinden.

### Fazit

Für dieses Projekt ist eine klare Rollentrennung sinnvoll, auch wenn die Anwendung klein ist. Besonders wichtig ist die Trennung zwischen Entwicklung, Betrieb und Administration. So lässt sich die Anwendung sicherer betreiben und besser skalieren, wenn später mehr Personen daran arbeiten.

## Sicherheitskonzept (Theoretisch)

Für den Betrieb des URL-Shorteners in einer Public Cloud ist ein Sicherheitskonzept wichtig, auch wenn die Anwendung funktional klein ist. Gerade in einem Setup mit mehreren Rollen, Kubernetes und Cloud-Ressourcen muss klar geregelt sein, wie Zugriffe, Daten und Deployments geschützt werden.

### Grundprinzipien

Das Sicherheitskonzept sollte auf einigen einfachen Grundprinzipien basieren:

- `Least Privilege`: Jede Person und jeder Dienst erhält nur die minimal nötigen Rechte.
- `Separation of Duties`: Entwicklung, Betrieb und Administration werden sauber getrennt.
- `Defence in Depth`: Sicherheit nicht nur an einer Stelle, sondern auf mehreren Ebenen.
- `Secure by Default`: Neue Ressourcen sollten standardmässig eher geschlossen als offen sein.

### Schutz der Zugriffe

Zugriffe auf Cloud, GitLab und Kubernetes sollten möglichst stark abgesichert werden.

- Für Benutzerkonten sollte Multi-Faktor-Authentifizierung aktiviert sein.
- Admin- und Operations-Zugänge sollten besonders geschützt werden.
- Geschützte Branches in GitLab sollten direkte Pushes auf `main` einschränken.
- Externe Entwickler*innen sollten nur die Zugriffe erhalten, die sie für ihre Arbeit wirklich brauchen.
- Service Accounts in Kubernetes sollten eigene, klar begrenzte Rechte erhalten.

### Schutz von Secrets und Konfiguration

Secrets sind besonders kritisch, weil dort Passwörter, API-Keys und andere sensible Werte liegen.

- Produktive Secrets dürfen nicht direkt im Git-Repository gespeichert werden.
- Für Entwicklung und Produktion sollten getrennte Secrets verwendet werden.
- Zugriff auf Secrets sollte nur für die jeweils benötigten Rollen möglich sein.
- Wo möglich, sollten Secrets über einen Secret Manager oder eine ähnliche zentrale Lösung verwaltet werden.
- ConfigMaps dürfen keine sensiblen Werte enthalten, sondern nur normale Konfigurationsdaten.

### Sicherheit im Kubernetes-Cluster

Auch innerhalb des Clusters sollte das Projekt abgesichert sein.

- Namespaces für `dev`, `test` und `prod` sollten getrennt werden.
- RBAC sollte verhindern, dass jede Rolle alle Ressourcen bearbeiten oder löschen kann.
- Pods sollten möglichst nicht privilegiert laufen.
- Container sollten nach Möglichkeit als nicht-root Benutzer ausgeführt werden.
- Netzwerkregeln sollten den Traffic zwischen Komponenten auf das Nötige beschränken.
- Nur die öffentlich nötigen Services sollten von aussen erreichbar sein.

### Sicherheit der Anwendung und Container

Nicht nur die Infrastruktur, sondern auch die Anwendung selbst muss geschützt werden.

- Docker Images sollten klein und aktuell gehalten werden.
- Abhängigkeiten sollten regelmässig aktualisiert werden.
- Die CI-Pipeline sollte Tests und möglichst auch Security-Scans enthalten.
- Container Images sollten aus einer vertrauenswürdigen Registry kommen.
- Logs sollten keine Passwörter, API-Keys oder andere sensible Inhalte enthalten.

### Sicherheit der Datenbank

Die Datenbank ist ein besonders wichtiger Bestandteil, weil dort die URL-Daten liegen.

- Die Datenbank sollte nicht direkt aus dem Internet erreichbar sein.
- Zugriff sollte nur aus dem Cluster oder aus klar definierten Netzen erlaubt sein.
- Es sollten regelmässige Backups eingeplant werden.
- Für Produktion sollten starke Passwörter und getrennte Benutzer verwendet werden.
- Wenn sensible Daten gespeichert würden, müsste zusätzlich über Verschlüsselung im Ruhezustand und bei der Übertragung nachgedacht werden.

### Logging, Monitoring und Nachvollziehbarkeit

Sicherheit bedeutet auch, Vorfälle erkennen und nachvollziehen zu können.

- Zugriffe und wichtige Änderungen sollten protokolliert werden.
- Deployments und Änderungen an produktiven Ressourcen sollten nachvollziehbar sein.
- Fehler, ungewöhnliche Login-Versuche oder auffällige API-Zugriffe sollten sichtbar gemacht werden.
- Monitoring sollte nicht nur Verfügbarkeit, sondern auch sicherheitsrelevante Ereignisse umfassen.

### Umgang mit externen Entwickler*innen

Externe Mitarbeit bringt zusätzlichen Nutzen, aber auch zusätzliches Risiko.

- Externe Entwickler*innen sollten nur Zugriff auf Entwicklungsumgebungen erhalten.
- Produktive Secrets und produktive Cluster-Rechte sollten ausgeschlossen sein.
- Zusammenarbeit sollte über Merge Requests und Reviews laufen.
- Zugänge sollten zeitlich und fachlich begrenzt vergeben werden.

### Fazit

Für dieses Projekt ist kein übertrieben komplexes Sicherheitskonzept nötig, aber ein sauberes Grundniveau ist wichtig. Besonders relevant sind starke Zugriffskontrollen, der Schutz von Secrets, die Trennung von Umgebungen und eine klare Rechtevergabe in IAM und RBAC. So bleibt das Projekt auch in einer Public Cloud mit mehreren beteiligten Personen kontrollierbar und sicherer betreibbar.

## Kostenanalyse (Theoretisch)

### Annahmen

Für die Kostenanalyse wurde ein kleines produktives AWS-Setup in `eu-central-1` (Frankfurt) angenommen. Preisstand der groben Schätzung: `17.06.2026`.

Annahmen für einen Monat Betrieb:

- 1 Amazon EKS Cluster
- 2 Worker Nodes vom Typ `t3.small`
- 40 GB EBS `gp3` für die Worker Nodes zusammen
- 1 Application Load Balancer
- 1 kleine MariaDB auf Amazon RDS (`db.t4g.micro`, Single-AZ)
- 20 GB RDS `gp3` Storage
- 2 GB Container Images in Amazon ECR
- Laufzeit: `730` Stunden pro Monat
- Keine Hochverfügbarkeit über mehrere Availability Zones

### Welche Komponenten braucht das Setup?

Für ein Kubernetes-Setup in der Cloud würde dieses Projekt ungefähr folgende Bausteine brauchen:

- Kubernetes Control Plane
- Worker Nodes für die Pods
- Load Balancer für eingehenden Traffic
- Persistenten Speicher für Datenbank und Node-Volumes
- Eine Datenbank
- Eine Container Registry für die Docker Images
- Netzwerk / ausgehenden Traffic

### Grobe AWS-Kostenschätzung pro Monat

| Komponente | Annahme | Preis |
| --- | --- | ---: |
| Amazon EKS Control Plane | 1 Cluster x `$0.10/h` x `730h` | `$73.00` |
| EC2 Worker Nodes | 2 x `t3.small` x `$0.024/h` x `730h` | `$35.04` |
| EBS für Worker Nodes | 40 GB `gp3` x `$0.0952/GB-Monat` | `$3.81` |
| Application Load Balancer | Basis `$0.0225/h` + angenommene `1 LCU` x `$0.008/h` x `730h` | `$22.27` |
| Amazon RDS MariaDB | `db.t4g.micro` x `$0.019/h` x `730h` | `$13.87` |
| RDS Storage | 20 GB `gp3` x `$0.137/GB-Monat` | `$2.74` |
| Amazon ECR | 2 GB x `$0.10/GB-Monat` | `$0.20` |
| **Total** |  | **`$150.93 / Monat`** |

### Was überrascht?

Die größten Überraschungen bei dieser Rechnung:

- Der EKS Control Plane Preis ist für ein so kleines Projekt bereits sehr hoch. Allein der Cluster kostet rund `$73` pro Monat, auch wenn fast keine Last vorhanden ist.
- Der Load Balancer kostet ebenfalls dauerhaft Geld, selbst wenn nur wenig Traffic auf die Anwendung kommt.
- Die eigentliche Anwendung ist nicht der teuerste Teil. Die Plattform rundherum kostet mehr als die beiden kleinen App-Container.
- Auch eine kleine Datenbank ist nicht gratis, obwohl die Anwendung funktional sehr klein ist.

### Wo können weitere Kosten entstehen?

Mögliche Zusatzkosten, die in dieser Minimalrechnung noch nicht stark ins Gewicht fallen, später aber teuer werden können:

- Data Transfer Out ins Internet
- Zusätzliche Load-Balancer-LCUs bei mehr Traffic
- Public IPv4 Charges
- Größere oder hochverfügbare Datenbankinstanzen
- Backups, Snapshots, Monitoring und Logs

AWS gibt auf der EC2-Pricing-Seite an, dass die ersten `100 GB` Data Transfer Out pro Monat über alle unterstützten AWS-Services und Regionen zusammen kostenlos sind. Danach können weitere Ausgänge teuer werden. In den ECR-Pricing-Beispielen wird für Data Transfer Out mit `$0.09/GB` gerechnet.

### Fazit

Für einen kleinen URL-Shortener ist Kubernetes in der Cloud technisch spannend, aber wirtschaftlich eher teuer. Für Lernzwecke ist das Setup sinnvoll, für einen so kleinen produktiven Dienst wäre ein einzelner Server oder ein kleines VM-Setup wahrscheinlich deutlich günstiger.

### Verwendete Quellen

- [Amazon EKS Pricing](https://aws.amazon.com/eks/pricing/)
- [EC2 On-Demand Pricing](https://aws.amazon.com/ec2/pricing/on-demand/)
- [Elastic Load Balancing Pricing](https://aws.amazon.com/elasticloadbalancing/pricing/)
- [Amazon ECR Pricing](https://aws.amazon.com/ecr/pricing/)
- [Amazon RDS Pricing](https://aws.amazon.com/rds/pricing/)
- [Amazon EC2 Bulk Price List für eu-central-1](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonEC2/current/eu-central-1/index.json)
- [Amazon RDS Bulk Price List für eu-central-1](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonRDS/current/eu-central-1/index.json)
