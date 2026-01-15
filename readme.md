# 🧬 Oak's Lab Manager

> Une Single Page Application (SPA) robuste et sans framework pour la gestion des données de recherche Pokémon.

![Version](https://img.shields.io/badge/version-4.2.0-blue)
![Tech](https://img.shields.io/badge/vanilla-JS-yellow)
![Style](https://img.shields.io/badge/Tailwind-CSS-38bdf8)
![Status](https://img.shields.io/badge/status-stable-green)

## 📖 Vue d'ensemble

**Oak's Lab Manager** est un tableau de bord centralisé conçu pour digitaliser les opérations du laboratoire du Professeur Chen. Il permet aux administrateurs de gérer des volumes importants de données (Pokémon, Objets, Lieux) via une interface moderne et responsive.

Ce projet a été construit avec une contrainte technique stricte : **Zéro Framework**. Il démontre une maîtrise avancée de la manipulation du DOM, de la Programmation Orientée Objet (POO) en JavaScript, et de la gestion asynchrone des données sans dépendances comme React, Vue ou Angular.

---

## ✨ Fonctionnalités Clés

### 🖥️ Dashboard & Analytique
- **KPIs Temps Réel :** Suivi du total de Pokémon, du stock de baies et des chercheurs actifs.
- **Visualisation de Données :** Intégration de **Chart.js** avec 5 types de graphiques :
  - 🍩 **Doughnut :** Répartition par type.
  - 📊 **Bar :** Taux de capture par génération.
  - 📈 **Line :** Tendances des découvertes.
  - 🕸️ **Radar :** Comparaison des stats de base (PV vs Atq vs Déf).
  - ❄️ **Polar Area :** Distribution des habitats.

### 🛠️ Gestion CRUD Avancée
- **Gestion Universelle :** Création, Lecture, Mise à jour et Suppression pour 5 entités :
  - 🦄 **Pokémon** (avec Attaques & Objets tenus)
  - 🍒 **Baies** (Berries)
  - 🎒 **Objets** (Items)
  - ⚔️ **Capacités** (Moves)
  - 🗺️ **Lieux** (Locations)
- **Architecture de Données Hybride :** Fusion transparente des données "live" de **PokeAPI** avec les données créées par l'utilisateur stockées dans le **LocalStorage**.

### 🌍 Internationalisation (i18n)
- **Support Multi-langues :** Support natif de l'**Anglais**, du **Français** et de l'**Arabe**.
- **Support RTL :** Inversion complète de la mise en page (Droite vers Gauche) lorsque l'Arabe est sélectionné, utilisant l'attribut CSS `dir="rtl"`.

### 🚀 Outils & UX
- **Recherche Instantanée :** Filtrage côté client en temps réel.
- **Export CSV :** Génération de fichiers tableurs téléchargeables pour n'importe quelle liste.
- **Design Responsive :** Entièrement compatible mobile via **Tailwind CSS**.
- **Sécurité :** Système d'authentification simple avec persistance de session.

---

## 🏗️ Architecture Technique

### 1. Conception Orientée Objet
Le code utilise l'héritage de classes ES6 pour maintenir un code DRY (Don't Repeat Yourself) :
```javascript
class Entity { constructor(id, name, url) ... }
class Pokemon extends Entity { ... }
class Item extends Entity { ... }

2. Stratégie de Données Hybride

Pour pallier l'absence de backend, l'application utilise un Pattern Repository :

    Récupération des données mondiales via PokeAPI (Async/Await).

    Chargement des données privées depuis le LocalStorage du navigateur.

    Fusion (Merge) des deux sources en une seule source de vérité via le Spread Operator (...).

3. Routeur SPA

Un routeur personnalisé gère la navigation en injectant dynamiquement le HTML dans le conteneur principal, préservant l'état de l'application (page actuelle, filtres) sans rechargement du navigateur.
🚀 Démarrage
Prérequis

Vous avez seulement besoin d'un navigateur web moderne (Chrome, Edge, Firefox). Aucune installation de Node.js ou de serveur n'est requise.
Installation

    Clonez ce dépôt :
    Bash

    git clone [https://github.com/votre-nom/oaks-lab-manager.git](https://github.com/votre-nom/oaks-lab-manager.git)

    Ouvrez le fichier index.html dans votre navigateur.

Identifiants de Connexion

Pour accéder au tableau de bord, utilisez le compte administrateur par défaut :

    Utilisateur : admin

    Mot de passe : admin

📂 Structure du Projet
Plaintext

oaks-lab-manager/
├── index.html       # Le point d'entrée unique (Vue)
├── main.js          # Toute la logique applicative (Contrôleur & Modèle)
├── css/
│   └── style.css    # Styles personnalisés (scrollbars, animations)
└── README.md        # Documentation du projet

🧪 Tests et Validation
Fonctionnalité	Action	Résultat Attendu
Auth	Login avec admin/admin	Redirection vers le Dashboard.
API	Ouvrir l'onglet Pokémon	Charge 150 éléments depuis PokeAPI.
Persistance	Créer un nouvel Item	L'item reste après rafraîchissement (F5).
i18n	Basculer en Arabe	Le texte se traduit & la Sidebar passe à Droite.
Export	Cliquer "Exporter CSV"	Télécharge le fichier export.csv.
🔮 Améliorations Futures

    [ ] Remplacer le LocalStorage par un backend NodeJS/MongoDB.

    [ ] Ajouter des rôles utilisateurs (Chercheur vs Admin).

    [ ] Implémenter un mode Sombre (Dark Mode).

Projet réalisé pour le module de Développement Web Avancé.