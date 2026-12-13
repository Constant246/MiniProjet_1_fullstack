# MiniProjet Full Stack : Authentification et tableau de bord

Application web Full Stack permettant aux utilisateurs de créer un compte, de se connecter de manière sécurisée et d'accéder à un tableau de bord personnalisé.

Le projet met en œuvre une architecture séparant l'interface utilisateur du serveur Backend, avec une base de données PostgreSQL pour la gestion des utilisateurs et des sessions.

## Fonctionnalités principales

### Authentification et gestion des utilisateurs
- Création de compte utilisateur.
- Connexion et déconnexion.
- Validation des champs des formulaires.
- Vérification de la confirmation du mot de passe.
- Indicateur de robustesse du mot de passe.
- Hachage des mots de passe avec Argon2.
- Gestion des sessions utilisateur.

### Tableau de bord
- Interface utilisateur responsive.
- Navigation entre les différentes sections.
- Affichage de statistiques.
- Visualisation de données sous forme de graphiques.
- Gestion des accès aux pages protégées.

### Sécurité
- Hachage des mots de passe avec Argon2.
- Utilisation de variables d'environnement pour les informations sensibles.
- Gestion des sessions avec Express Session.
- Stockage des sessions dans PostgreSQL.
- Protection des cookies de session avec `httpOnly`.
- Validation des données côté client et côté serveur.

## Technologies utilisées

| Domaine | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Node.js, Express.js |
| Base de données | PostgreSQL |
| Hachage des mots de passe | Argon2 |
| Gestion des sessions | Express Session |
| Stockage des sessions | Connect PG Simple |
| Variables d'environnement | dotenv |
| Contrôle de version | Git et GitHub |

## Architecture du projet

```text
MiniProjet_fullStack/
│
├── backend/
│   ├── private/
│   │   └── dashboard.html
│   │
│   ├── db.js
│   ├── server.js
│   ├── package.json
│   ├── package-lock.json
│   ├── test-db.js
│   ├── test-register.js
│   └── .gitignore
│
├── public/
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   ├── dashboard.css
│   └── dashboard.js
│
└── .gitignore
```

## Prérequis

Avant de commencer, assurez-vous de disposer des éléments suivants :

- Node.js (version 18 ou supérieure recommandée).
- npm (installé avec Node.js).
- PostgreSQL.
- Git.

## Installation et configuration

### 1. Cloner le dépôt

```bash
git clone https://github.com/Constant246/MiniProjet_1_fullstack.git
```

### 2. Accéder au dossier Backend

```bash
cd MiniProjet_fullstack/backend
```

### 3. Installer les dépendances

```bash
npm install
```

### 4. Configurer les variables d'environnement

Créer un fichier `.env` dans le dossier `backend/`.

Ajouter les variables suivantes en adaptant les valeurs à votre environnement :

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=your_postgres_user
DB_PASSWORD=your_postgres_password
DB_NAME=your_database_name

SESSION_SECRET=replace_with_a_long_random_secret
```

**Important :** le fichier `.env` contient des informations confidentielles. Il ne doit jamais être publié sur GitHub.

### 5. Configurer PostgreSQL

- Démarrer le serveur PostgreSQL.
- Créer une base de données.
- Renseigner les informations de connexion dans le fichier `.env`.

Les tables nécessaires à l'application doivent être initialisées conformément à la configuration du Backend.

## Lancement de l'application

Depuis le dossier `backend/`, exécuter :

```bash
node server.js
```

Le serveur démarre sur le port `3000`.

Accéder ensuite à l'application depuis un navigateur :

```text
http://localhost:3000
```

Par défaut, le serveur utilise le port 3000.
Il est également possible de définir un port personnalisé à l'aide
de la variable d'environnement PORT.

## Structure technique

### Frontend

Le dossier `public/` contient les fichiers responsables de l'interface utilisateur :

- `index.html` : interface principale.
- `style.css` : styles de l'interface.
- `script.js` : interactions et validation des formulaires.
- `dashboard.css` : styles du tableau de bord.
- `dashboard.js` : fonctionnalités JavaScript du tableau de bord.

### Backend

Le dossier `backend/` contient la logique serveur :

- `server.js` : configuration du serveur Express et gestion des routes.
- `db.js` : configuration de la connexion PostgreSQL.
- `private/dashboard.html` : page du tableau de bord.
- `test-db.js` : vérification de la connexion à PostgreSQL.
- `test-register.js` : test de l'inscription.

## Perspectives d'amélioration

Les évolutions envisagées pour le projet comprennent :

- Amélioration de la gestion des profils utilisateurs.
- Renforcement de la sécurité des sessions.
- Ajout de fonctionnalités de gestion des comptes.
- Amélioration des statistiques du tableau de bord.
- Mise en place de tests automatisés.
- Automatisation du processus CI/CD avec GitHub Actions.
- Déploiement de l'application sur une plateforme Cloud.

## Auteur

**Constant246**

GitHub : https://github.com/Constant246

## Licence

Projet personnel à vocation pédagogique et de démonstration technique.