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

La [console d’administration](screenshots/01-keycloak-admin.png) confirme la version 19.0.3. On y retrouve le [realm](screenshots/02-keycloak-realm.png), les [utilisateurs](screenshots/04-keycloak-users.png) et les [rôles](screenshots/05-keycloak-roles.png), avec les affectations de [user1](screenshots/06-keycloak-roles-user1.png) et [user2](screenshots/07-keycloak-roles-user2.png).

![Liste des clients du realm ecom-realm](screenshots/03-keycloak-clients.png)

L’Access Token passe de 5 à 2 minutes. La durée d’inactivité SSO passe de 30 à 15 minutes et la durée maximale de 10 heures à 1 heure. La rotation est activée sans réutilisation du refresh token. Voir les réglages [Tokens](screenshots/08-keycloak-tokens.png) et [Sessions](screenshots/09-keycloak-sessions.png).

## 5. Tests d’authentification

Le point d’obtention des jetons est `POST http://localhost:8080/realms/ecom-realm/protocol/openid-connect/token`. Les requêtes utilisent `x-www-form-urlencoded` :

| Flux | Paramètres | Résultat observé au terminal |
| --- | --- | --- |
| `password` | `client_id=ecom-postman`, `username`, `password`, `scope=openid profile email` | `200` avec Access Token, Refresh Token et ID Token |
| `refresh_token` | `client_id=ecom-postman`, `refresh_token` | `200` avec de nouveaux jetons ; `400 invalid_grant` si l’ancien refresh token est rejoué après rotation |
| `client_credentials` | `client_id=ecom-service`, `client_secret` depuis l’onglet Credentials | `200` avec un Access Token du compte de service, sans Refresh Token |

Le décodage s’est fait localement. Le header de l’Access Token contient `typ=JWT`, `alg=RS256` et `kid`. Sa signature RSA a été vérifiée avec la clé publique JWKS. Son payload contient notamment `iss` (émetteur), `sub` (identifiant d’utilisateur), `iat` et `exp` (émission et expiration), `azp` (client), `aud=ecom-api`, les scopes et les rôles dans `realm_access.roles`. Pour `user1`, le rôle applicatif observé est `USER`.

Le Refresh Token observé est signé en `HS256` et ne contient pas les rôles applicatifs. Il conserve notamment l’émetteur, le sujet, les dates, le client et les scopes. Il sert uniquement au renouvellement auprès de Keycloak ; l’Access Token sert aux requêtes API et l’ID Token informe le frontend sur l’identité de l’utilisateur. Les API n’acceptent pas l’ID Token.
