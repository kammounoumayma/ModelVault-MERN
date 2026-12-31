
# ModelVault | AI Management Platform

## 1. Présentation du projet

ModelVault est une application web full-stack développée avec la stack MERN, destinée à la gestion centralisée des projets d'intelligence artificielle au sein d'une entreprise.

La plateforme permet de gérer les utilisateurs, les projets IA, les datasets, les expérimentations et les versions des modèles, tout en assurant la traçabilité des activités et le suivi des performances.

Ce projet a été réalisé dans le cadre du module MERN de la cinquième année du cycle ingénieur en Data Science et Intelligence Artificielle.

## 2. Liens de déploiement

| Ressource | URL |
|---|---|
| Application web | https://modelvault-frontend.vercel.app |
| Backend API | https://modelvault-backend.onrender.com |
| Dépôt GitHub | https://github.com/kammounoumayma/ModelVault-MERN |

## 3. Objectifs

- Centraliser la gestion des projets d'intelligence artificielle.
- Organiser les datasets et leurs métadonnées.
- Assurer le suivi des expérimentations.
- Comparer les métriques de performance.
- Gérer les versions des modèles IA.
- Sécuriser les accès selon les rôles utilisateurs.
- Fournir un tableau de bord dynamique.

## 4. Fonctionnalités principales

### Authentification et sécurité

- Inscription et connexion.
- Authentification par JSON Web Token (JWT).
- Hachage des mots de passe avec bcrypt.
- Protection des routes frontend et backend.
- Gestion des rôles et des autorisations.
- Gestion de la session utilisateur.
- Déconnexion.

### Gestion des utilisateurs

- Consultation des utilisateurs.
- Création, modification et suppression.
- Attribution des rôles.
- Accès réservé aux administrateurs.

### Gestion des projets IA

- Création, consultation, modification et suppression.
- Affectation de plusieurs Data Scientists.
- Association de plusieurs datasets.
- Gestion des statuts des projets.

### Gestion des datasets

- Gestion des métadonnées.
- Identification de la source et du format.
- Nombre de lignes et de colonnes.
- Gestion des versions.
- Protection contre la suppression des datasets utilisés.

### Gestion des expérimentations

- Association à un projet et à un dataset.
- Identification de l'algorithme utilisé.
- Enregistrement des hyperparamètres.
- Suivi des métriques : Accuracy, Precision, Recall et F1-score.
- Consultation et comparaison des performances.

### Gestion des versions des modèles

- Association à une expérimentation.
- Gestion des numéros de version.
- Référencement des artefacts.
- Gestion des statuts : brouillon, validé et archivé.

### Tableau de bord

- Indicateurs clés de performance.
- Statistiques dynamiques.
- Répartition des projets par statut.
- Visualisation des performances des expérimentations.
- Affichage adapté au rôle utilisateur.

## 5. Rôles utilisateurs

| Fonctionnalité | Administrateur | Data Scientist |
|---|---|---|
| Tableau de bord | Global | Personnalisé |
| Gestion des utilisateurs | Oui | Non |
| Création des projets | Oui | Non |
| Consultation des projets | Tous | Projets affectés |
| Modification des projets | Oui | Non |
| Gestion des datasets | Oui | Selon autorisations |
| Gestion des expérimentations | Oui | Selon autorisations |
| Gestion des modèles | Oui | Selon autorisations |
| Consultation du profil | Oui | Oui |

Le rôle Data Scientist correspond au rôle `user` dans la base de données.

## 6. Technologies utilisées

### Frontend

- React.js
- Vite
- React Router DOM
- Redux Toolkit
- Axios
- Recharts
- Lucide React
- CSS

### Backend

- Node.js
- Express.js
- Mongoose
- JSON Web Token
- bcrypt
- dotenv
- CORS

### Base de données

- MongoDB Atlas

### Outils de développement et déploiement

- Visual Studio Code
- Postman
- Git
- GitHub
- Render
- Vercel

## 7. Architecture de l'application

L'application repose sur une architecture MERN organisée en trois couches :

- Couche présentation : React et Redux Toolkit.
- Couche métier : Node.js et Express.js.
- Couche persistance : MongoDB Atlas et Mongoose.

```mermaid
flowchart TD
    U[Utilisateur] --> F[Frontend React - Vercel]
    F --> A[Axios - JWT]
    A --> B[API REST Express - Render]
    B --> M[Middlewares de sécurité]
    M --> C[Controllers]
    C --> D[Modèles Mongoose]
    D --> DB[(MongoDB Atlas)]
```

## 8. Modèles de données

L'application utilise cinq modèles Mongoose distincts.

| Modèle | Description |
|---|---|
| User | Gestion des utilisateurs et des rôles |
| AIProject | Gestion des projets IA |
| Dataset | Gestion des métadonnées des datasets |
| Experiment | Gestion des expérimentations |
| ModelVersion | Gestion des versions des modèles |

### Relations entre les modèles

```mermaid
erDiagram
    USER }o--o{ AIPROJECT : participe
    AIPROJECT }o--o{ DATASET : utilise
    AIPROJECT ||--o{ EXPERIMENT : contient
    DATASET ||--o{ EXPERIMENT : alimente
    EXPERIMENT ||--o{ MODELVERSION : produit
    USER ||--o{ DATASET : cree
    USER ||--o{ EXPERIMENT : cree
```

Les relations Many-to-Many sont implémentées à l'aide de tableaux d'ObjectId et de références Mongoose.

La méthode `populate()` permet de récupérer les informations associées aux documents référencés.

## 9. Structure du projet

```text
ModelVault-MERN/
|
|-- backend/
|   |-- config/
|   |-- controllers/
|   |-- middlewares/
|   |-- models/
|   |-- routes/
|   |-- scripts/
|   |-- .env.example
|   |-- package.json
|   |-- server.js
|
|-- frontend/
|   |-- public/
|   |-- src/
|   |   |-- api/
|   |   |-- components/
|   |   |-- features/
|   |   |-- layouts/
|   |   |-- pages/
|   |   |-- routes/
|   |   |-- store/
|   |   |-- styles/
|   |   |-- App.jsx
|   |   |-- main.jsx
|   |-- .env.example
|   |-- package.json
|   |-- vercel.json
|
|-- .gitignore
|-- README.md
```

## 10. API REST

| Méthode | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Inscription |
| POST | /api/auth/login | Connexion |
| GET | /api/auth/profile | Profil utilisateur |
| GET, POST | /api/users | Gestion des utilisateurs |
| GET, PUT, DELETE | /api/users/:id | Opérations sur un utilisateur |
| GET, POST | /api/projects | Gestion des projets |
| GET, PUT, DELETE | /api/projects/:id | Opérations sur un projet |
| GET, POST | /api/datasets | Gestion des datasets |
| GET, PUT, DELETE | /api/datasets/:id | Opérations sur un dataset |
| GET, POST | /api/experiments | Gestion des expérimentations |
| GET, PUT, DELETE | /api/experiments/:id | Opérations sur une expérimentation |
| GET, POST | /api/models | Gestion des versions |
| GET, PUT, DELETE | /api/models/:id | Opérations sur une version |
| GET | /api/dashboard | Statistiques |

Les routes protégées nécessitent un token JWT valide :

```http
Authorization: Bearer <token>
```

## 11. Installation locale

### Prérequis

- Node.js 22 LTS
- npm
- Git
- Un compte MongoDB Atlas

### Cloner le projet

```bash
git clone https://github.com/kammounoumayma/ModelVault-MERN.git
cd ModelVault-MERN
```

L'accès au dépôt nécessite une autorisation s'il est privé.

### Configuration du backend

```bash
cd backend
npm ci
```

Créer un fichier `.env` à partir de `.env.example` et renseigner les variables suivantes :

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

MONGO_URI=
JWT_SECRET=
JWT_EXPIRES_IN=1d

ADMIN_NAME=
ADMIN_EMAIL=
ADMIN_PASSWORD=
```

Renseigner une URI MongoDB valide, une clé JWT sécurisée et les informations du compte administrateur.

### Initialisation de l'administrateur

```bash
node scripts/seedAdmin.js
```

### Démarrage du backend

```bash
npm run dev
```

Le backend est accessible à l'adresse :

http://localhost:5000

### Configuration du frontend

Dans un deuxième terminal, depuis la racine du projet :

```bash
cd frontend
npm ci
```

Créer le fichier `.env` :

```env
VITE_API_URL=http://localhost:5000/api
```

Démarrer le frontend :

```bash
npm run dev
```

L'application est accessible à l'adresse :

http://localhost:5173

### Compilation pour la production

```bash
npm run build
```

## 12. Déploiement

| Composant | Plateforme |
|---|---|
| Frontend React | Vercel |
| Backend Express | Render |
| Base de données | MongoDB Atlas |
| Code source | GitHub |

Le déploiement utilise des variables d'environnement pour séparer les configurations locales et de production.

La communication entre le frontend et le backend est sécurisée par HTTPS, JWT et une configuration CORS adaptée.

## 13. Tests et validation

Les tests réalisés pendant le développement couvrent notamment :

- Authentification et gestion des sessions.
- Contrôle des rôles utilisateurs.
- Opérations CRUD sur les cinq modèles.
- Relations entre les documents MongoDB.
- Validation des formulaires.
- Protection des routes.
- Gestion des erreurs HTTP.
- Intégrité des données.
- Affichage dynamique du tableau de bord.
- Compilation du frontend.
- Déploiement et connexion à la base de données distante.

## 14. Limites et perspectives

ModelVault est une plateforme de gestion et de traçabilité des projets IA.

Les métriques, les hyperparamètres et les liens d'artefacts actuellement utilisés sont des données de démonstration. L'application ne réalise pas directement l'entraînement des modèles.

Les évolutions possibles sont :

- Intégration avec MLflow.
- Importation automatique des métriques.
- Stockage des fichiers datasets.
- Gestion automatisée des artefacts.
- Exportation des rapports de performance.
- Historique détaillé des modifications.

L'hébergement gratuit du backend Render peut entraîner un délai lors de la première requête après une période d'inactivité.


## 15. Auteur

**Oumayma Kammoun**

- Étudiante en cinquième année du cycle ingénieur.
- Spécialité : Data Science et Intelligence Artificielle.
- Établissement : École Polytechnique de Sousse.
- Module : MERN.
- Enseignant : Dr. Abdelweheb Gueddes.
- Année universitaire : 2026-2027.
- GitHub : https://github.com/kammounoumayma

---

ModelVault - AI Management Platform
