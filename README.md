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

## 5. Tests d’authentification avec Postman

Le point d’obtention des jetons est `POST http://localhost:8080/realms/ecom-realm/protocol/openid-connect/token`. Les requêtes utilisent `x-www-form-urlencoded` :

| Flux | Paramètres | Résultat observé dans Postman Desktop |
| --- | --- | --- |
| `password` | `client_id=ecom-postman`, `username`, `password`, `scope=openid profile email` | [200 avec Access Token, Refresh Token et ID Token](screenshots/10-postman-auth-password.png) |
| `refresh_token` | `client_id=ecom-postman`, `refresh_token` | [200 avec de nouveaux jetons ; 400 si l’ancien refresh token est réutilisé](screenshots/12-postman-refresh-token.png) |
| `client_credentials` | `client_id=ecom-service`, `client_secret` depuis l’onglet Credentials | [200 avec un Access Token du compte de service, sans Refresh Token](screenshots/13-postman-client-credentials.png) |

Le décodage s’est fait localement. Le header de l’Access Token contient `typ=JWT`, `alg=RS256` et `kid`. Sa signature RSA a été vérifiée avec la clé publique JWKS. Son payload contient notamment `iss` (émetteur), `sub` (identifiant d’utilisateur), `iat` et `exp` (émission et expiration), `azp` (client), `aud=ecom-api`, les scopes et les rôles dans `realm_access.roles`. Pour `user1`, le rôle applicatif observé est `USER`.

Le Refresh Token observé est signé en `HS256` et ne contient pas les rôles applicatifs. Il conserve notamment l’émetteur, le sujet, les dates, le client et les scopes. Il sert uniquement au renouvellement auprès de Keycloak ; l’Access Token sert aux requêtes API et l’ID Token informe le frontend sur l’identité de l’utilisateur. Les API n’acceptent pas l’ID Token.

Le visualiseur de Postman a affiché les claims sans exposer les jetons bruts.

![Décodage de l’Access Token et du Refresh Token dans Postman Desktop](screenshots/11-postman-jwt-decodes.png)

Pour reproduire les requêtes : utiliser **Body → x-www-form-urlencoded** pour les trois flux, puis **Authorization → Bearer Token** avec l’Access Token pour appeler les API. Les captures ont été prises dans le client local de Postman Desktop, sans connexion à un compte.

## 6. Partie 2 : Sécurisation des microservices

| Requête | Autorité requise |
| --- | --- |
| `GET /api/products` | `ADMIN` |
| `GET /api/products/{id}` | `USER` |
| `GET /api/orders` | `USER` |
| `GET /api/orders/{id}` | `USER` |

Les deux services vérifient la signature, l’émetteur, l’expiration et l’audience du JWT. `JwtAuthConverter` transforme les rôles applicatifs de `realm_access.roles` en autorités Spring, sans préfixe `ROLE_`. Les API ne créent pas de session. Le CORS est limité à `http://localhost:4200` et la console H2 n’est activée que dans le profil local `dev`.

Inventory charge trois produits dans H2. Order charge quatre commandes qui référencent les mêmes produits par UUID, sans appel réseau au démarrage. En consultation, OpenFeign appelle le détail produit avec le JWT de l’utilisateur authentifié. Si l’inventaire est indisponible, Order répond `503` sans inventer de données. Le compte de service sert uniquement à la démonstration OAuth2.

Contrôles dans Postman Desktop : [catalogue avec `user2`](screenshots/14-postman-produits.png), [produit par UUID avec `user1`](screenshots/15-postman-produit-par-id.png), [liste des commandes](screenshots/16-postman-commandes.png) et [détail de commande](screenshots/16b-postman-detail-commande.png) (`200`). La liste des produits renvoie [401 sans jeton](screenshots/17-postman-sans-jeton.png), [401 avec un jeton invalide](screenshots/18-postman-jeton-invalide.png) et [403 avec `user1`](screenshots/19-postman-role-insuffisant.png).

## 7. Résultats de l’application

Le frontend initialise Keycloak avec `check-sso`. Le garde redirige vers Keycloak si nécessaire, puis contrôle le rôle. L’intercepteur de la bibliothèque `keycloak-angular` ajoute le Bearer seulement sur les deux API et renouvelle le jeton avant une requête si sa durée restante est courte.

- [Connexion Keycloak](screenshots/20-angular-login.png) et [session Angular ouverte](screenshots/26-angular-session.png).
- [Commandes accessibles avec `user1`](screenshots/21-angular-commandes-user.png), [route Produits refusée](screenshots/23-angular-acces-refuse.png) et [retour à l’accueil après déconnexion](screenshots/24-angular-deconnexion.png).
- [Catalogue accessible avec `user2`](screenshots/25-angular-produits-admin.png), qui voit aussi le menu Commandes.

Le détail affiche les noms obtenus depuis Inventory, les prix de la commande, les quantités et le total.

![Détail d’une commande chargée depuis les deux microservices](screenshots/22-angular-detail-commande.png)

Le flux Authorization Code avec PKCE `S256` a été observé dans le navigateur. Une fois le jeton proche de l’expiration, Angular a obtenu un nouveau jeton via `refresh_token` (`200`) et l’a envoyé sur l’appel suivant au détail. La déconnexion a supprimé la session Keycloak.

## 8. Exécution du projet

Prérequis : Java 17 pour Keycloak 19.0.3, Java 21 pour les services, Maven 3.9 et Node.js 20.9 ou plus récent dans la série 20. Angular 17.3 utilise `keycloak-angular` 15.1.0 et `keycloak-js` 19.0.3. Les versions du TP sont anciennes : ne pas les exposer sur Internet.

1. **Keycloak.** Extraire [Keycloak 19.0.3](https://github.com/keycloak/keycloak/releases/tag/19.0.3) en dehors du projet. Depuis la racine du dépôt, définir `$kc` avec le chemin de la distribution et `JAVA_HOME` avec le chemin du JDK 17 dans ce terminal :

   ```powershell
   New-Item -ItemType Directory -Force "$kc\data\import" | Out-Null
   Copy-Item .\keycloak\realm-export.json "$kc\data\import\ecom-realm-realm.json" -Force
   & "$kc\bin\kc.bat" start-dev --http-host=127.0.0.1 --http-port=8080 --import-realm
   ```

   À la première exécution, créer le compte administrateur sur [localhost:8080](http://localhost:8080/), ouvrir la console et définir les mots de passe de `user1` et `user2`. L’import ne remplace pas un realm qui existe déjà. Le secret client est généré par Keycloak et se lit dans **Clients → ecom-service → Credentials**.

2. **Services.** Depuis la racine, avec Java 21 et Maven, exécuter `mvn clean package`. Dans deux terminaux, lancer dans cet ordre :

   ```powershell
   java -jar inventory-service/target/inventory-service-1.0.0-SNAPSHOT.jar
   java -jar order-service/target/order-service-1.0.0-SNAPSHOT.jar
   ```

   Pour consulter exceptionnellement H2 sur la machine locale, ajouter `--spring.profiles.active=dev` à la commande du service et ouvrir `/h2-console`. Les bases en mémoire sont `jdbc:h2:mem:products` et `jdbc:h2:mem:orders`.

3. **Angular.** Dans `ecom-app-angular`, lancer `npm ci` puis `npm start` et ouvrir [localhost:4200](http://localhost:4200/). `npm run build` compile le frontend.

## 9. Conclusion

Ce TP montre la différence entre authentifier un utilisateur et autoriser une requête. Il montre aussi comment conserver ses droits lors d’un appel entre deux services, sans partager de secret avec Angular.

## 10. Références

- [Dépôt de Mohamed Youssfi](https://github.com/mohamedYoussfi/spring-angular-keycloak-master-IIBDCC) et démonstrations : [Keycloak](https://www.youtube.com/watch?v=GkdfhMiok3c), [Spring Boot et Angular](https://www.youtube.com/watch?v=33B_nQgQaSs), [communication interservices](https://www.youtube.com/watch?v=YQRYMKbfJTA).
- Dépôts complémentaires consultés : [ELHAIDYousef](https://github.com/ELHAIDYousef/spring-angular-keycloak-oauth2-oidc) et [YassineBahadi](https://github.com/YassineBahadi/apps-oauth2-keycloak-angular-springboot). Aucun code ni aucune capture de ces dépôts n’a été repris.
