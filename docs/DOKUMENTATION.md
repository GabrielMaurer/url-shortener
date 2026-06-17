# Dokumentation

Verwende dieses File für die ganze LB1 Dokumentation. Schau dir die Bewertungskriterien und Aufträge genau an, damit du nichts vergisst.

## Architektur

Dokumentiere hier dein Projekt.

- Wie ist der DevOps Prozess aufgebaut?
- Was ist implementiert und was nicht? Gibt es irgendwo Probleme?
- Was muss der Coach zusätzlich wissen, um das Projekt zu bewerten / das Projekt bei sich einzurichten?
- Verwende Screenshots um alle Schritte visuell zu dokumentieren.
- Zeichne ein Diagram mit den wichtigsten Komponenten und deren Verbindungen.
- Dokumentiere mögliche nächste Schritte und Optimierungen für das Projekt.

## Rollenkonzept (Theoretisch)

## Sicherheitskonzept (Theoretisch)

## Kostenanalyse (Theoretisch)

### Annahmen

Für die Kostenanalyse wurde ein kleines produktives AWS-Setup in `eu-central-1` (Frankfurt) angenommen.

Annahmen für einen Monat Betrieb:

- 1 Amazon EKS Cluster
- 2 Worker Nodes vom Typ `t3.small`
- 40 GB EBS `gp3` für die Worker Nodes zusammen
- 1 Application Load Balancer
- 1 kleine MariaDB auf Amazon RDS (`db.t4g.micro`, Single-AZ)
- 20 GB RDS Storage
- 2 GB Container Images in Amazon ECR
- Laufzeit: 730 Stunden pro Monat

### Welche Komponenten braucht das Setup?

Für ein Kubernetes-Setup in der Cloud würde dieses Projekt ungefähr folgende Bausteine brauchen:

- Kubernetes Control Plane
- Worker Nodes für die Pods
- Load Balancer für eingehenden Traffic
- Persistenten Speicher für Datenbank und Node-Volumes
- Datenbank
- Container Registry für die Docker Images
- Netzwerk / ausgehender Traffic

### Grobe AWS-Kostenschätzung pro Monat

| Komponente | Annahme | Preis |
| --- | --- | ---: |
| Amazon EKS Control Plane | 1 Cluster x `$0.10/h` x `730h` | `$73.00` |
| EC2 Worker Nodes | 2 x `t3.small` x `$0.024/h` x `730h` | `$35.04` |
| EBS für Worker Nodes | 40 GB `gp3` x `$0.0952/GB-Monat` | `$3.81` |
| Application Load Balancer | Basis `$0.0225/h` + angenommene `1 LCU` `$0.008/h` x `730h` | `$22.26` |
| Amazon RDS MariaDB | `db.t4g.micro` x `$0.019/h` x `730h` | `$13.87` |
| RDS Storage | 20 GB x `$0.137/GB-Monat` | `$2.74` |
| Amazon ECR | 2 GB x `$0.10/GB-Monat` | `$0.20` |
| **Total** |  | **`$150.92 / Monat`** |

### Was überrascht?

Die größten Überraschungen bei dieser Rechnung:

- Der EKS Control Plane Preis ist für ein so kleines Projekt bereits hoch. Allein der Cluster kostet rund `$73` pro Monat, auch wenn fast keine Last vorhanden ist.
- Der Load Balancer kostet ebenfalls dauerhaft Geld, selbst bei wenig Traffic.
- Die eigentlichen App-Container sind nicht der teuerste Teil. Die Plattform rundherum kostet mehr.
- RDS Storage ist pro GB teurer als normales EBS für die Nodes.

### Wo können weitere Kosten entstehen?

Mögliche Zusatzkosten, die in der obigen Minimalrechnung noch nicht stark ins Gewicht fallen, später aber teuer werden können:

- Data Transfer Out ins Internet
- zusätzliche Load-Balancer-LCUs bei mehr Traffic
- Public IPv4 Charges
- größere Datenbankinstanzen
- Backups, Snapshots und Monitoring

AWS gibt auf der EC2-Pricing-Seite an, dass die ersten `100 GB` Data Transfer Out pro Monat über alle Services zusammen kostenlos sind. Danach können weitere Ausgänge teuer werden. In AWS-Beispielen wird für Data Transfer Out häufig mit `$0.09/GB` gerechnet.

### Fazit

Für einen kleinen URL-Shortener ist Kubernetes in der Cloud technisch interessant, aber wirtschaftlich eher teuer. Ein einfacher einzelner Server oder ein kleiner VM-Setup wäre für dieses Projekt deutlich günstiger.

### Verwendete Quellen

- [Amazon EKS Pricing](https://aws.amazon.com/eks/pricing/)
- [EC2 On-Demand Pricing](https://aws.amazon.com/ec2/pricing/on-demand/)
- [Elastic Load Balancing Pricing](https://aws.amazon.com/elasticloadbalancing/pricing/)
- [Amazon EBS Pricing](https://aws.amazon.com/ebs/pricing/)
- [Amazon RDS Pricing](https://aws.amazon.com/rds/pricing/)
- [Amazon RDS for MariaDB Pricing](https://aws.amazon.com/rds/mariadb/pricing/)
- [Amazon ECR Pricing](https://aws.amazon.com/ecr/pricing/)
- [AWS Public IPv4 Address Charge](https://aws.amazon.com/blogs/aws/new-aws-public-ipv4-address-charge-public-ip-insights/)
