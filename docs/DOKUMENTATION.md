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

## Sicherheitskonzept (Theoretisch)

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
