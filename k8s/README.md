# Minikube Deployment

## Voraussetzungen

- Docker Desktop laeuft
- Minikube ist installiert
- kubectl ist installiert

## Cluster starten

```bash
minikube start --driver=docker
```

## Images vorbereiten

Die Docker Images muessen lokal vorhanden sein. Falls noetig:

```bash
docker compose build
docker tag url-shortener-keeper:latest url-shortener-keeper:minikube
docker tag url-shortener-shorty:latest url-shortener-shorty:minikube
minikube image load url-shortener-keeper:minikube
minikube image load url-shortener-shorty:minikube
```

## Deployment anwenden

```bash
kubectl apply -k k8s
kubectl wait --for=condition=available deployment/db deployment/keeper deployment/shorty -n url-shortener --timeout=300s
```

## Testen

```bash
kubectl port-forward -n url-shortener svc/shorty 18080:3000
```

In einem zweiten Terminal:

```bash
curl --request POST \
  --url http://127.0.0.1:18080/shorten \
  --header "content-type: application/json" \
  --data "{\"longUrl\":\"https://duckduckgo.com/\"}"
```

## Aufraeumen

```bash
kubectl delete -k k8s
minikube stop
```
