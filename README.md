# Sécurisation d'une architecture microservices avec Spring Boot, Angular et Keycloak

## 1. Objectif du TP

Sécuriser la consultation d’un catalogue et de commandes. Le navigateur s’authentifie auprès de Keycloak ; les API et les appels entre services utilisent un jeton JWT.

## 2. Technologies utilisées

Java 21, Spring Boot 3.2.2, Spring Security OAuth2 Resource Server, Spring Data JPA, H2, Lombok, Maven et Spring Cloud OpenFeign. Le frontend utilise Angular 17.3, Bootstrap et l’adaptateur Keycloak. Keycloak 19.0.3 est réservé à ce TP local.

## 3. Architecture du projet

Angular (`4200`) redirige le navigateur vers Keycloak (`8080`) pour la connexion. Le frontend appelle Inventory Service (`8087`) et Order Service (`8088`) avec un jeton Bearer. Order Service appelle Inventory Service avec OpenFeign et relaie le même jeton. Il n’y a ni Gateway, ni Eureka, ni Config Server dans cette séance.

## 4. Partie 1 : Configuration de Keycloak

Le fichier [`keycloak/realm-export.json`](keycloak/realm-export.json) permet d’importer le realm `ecom-realm`. Il ne contient ni mot de passe ni secret client.

| Client | Type | Flux activé |
| --- | --- | --- |
| `ecom-client-ang` | Public | Authorization Code avec PKCE S256 ; origine `http://localhost:4200` |
| `ecom-postman` | Public | Direct Access Grants et renouvellement, uniquement pour la démonstration locale |
| `ecom-service` | Confidentiel | Client Credentials via le compte de service, sans droits sur les API |

Le realm contient `user1` (`USER`) et `user2` (`USER`, `ADMIN`). Après l’import, définir un mot de passe local pour chaque compte dans **Users → Credentials**, avec **Temporary** désactivé pour permettre la démonstration du flux `password`. Le compte d’administration Keycloak est distinct de `user2` et du rôle `ADMIN` de l’application.
