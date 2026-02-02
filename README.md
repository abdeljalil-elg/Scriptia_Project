Parfait. Voici un **README professionnel, complet et clair**, prêt à être **exporté en PDF** ou placé tel quel dans ton dossier Google Drive.
(Il est volontairement **académique**, **structuré**, et conforme à un projet de *Prompt Engineering*.)

---

# 📘 Scriptia – Générateur Intelligent de Documents LaTeX

## 📌 1. Présentation générale

**Scriptia** est une application web intelligente de génération automatique de documents académiques en **LaTeX**, destinée principalement aux étudiants (rapports de stage, PFA, PFE, mémoires).

L’objectif principal de l’application est de **simplifier la rédaction académique** :
👉 l’utilisateur fournit uniquement les **données du projet**, et l’application génère automatiquement :

* un **document LaTeX complet et structuré**
* un **PDF prêt à l’utilisation**, sans manipulation manuelle

Ce projet s’inscrit dans le cadre du **module de Prompt Engineering**.

---

## 🎯 2. Objectifs du projet

* Mettre en pratique les concepts avancés de **Prompt Engineering**
* Concevoir un **prompt système robuste** capable de :

  * contrôler la structure
  * imposer des règles strictes
  * garantir un format académique valide
* Automatiser totalement la génération de documents LaTeX
* Séparer clairement :

  * **logique métier**
  * **prompt**
  * **interface utilisateur**

---

## 🧠 3. Principe de fonctionnement global

1. L’utilisateur saisit une description du projet (titre, filière, encadrant, etc.)
2. Le backend envoie ces données à un **LLM** accompagné d’un **prompt système**
3. Le LLM génère uniquement du **code LaTeX valide**
4. Le document est :

   * affiché
   * téléchargeable en `.tex`
   * compilé automatiquement en **PDF**

---

## 🏗️ 4. Architecture du projet

```
project/
│
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── app.js
│
├── backend/
│   ├── server.js
│   ├── .env
│   └── config/
│       ├── aiService.js
│       └── ensaoPrompt.js
│
└── README.pdf
```

---

## 🎨 5. Frontend

### 🔧 Technologies utilisées

* HTML5
* CSS3
* JavaScript (Vanilla)

### 📄 Rôle des fichiers

#### `index.html`

* Structure de l’interface utilisateur
* Pages :

  * accueil
  * authentification
  * générateur LaTeX
  * paramètres API
* Intégration des boutons d’actions (générer, télécharger PDF, etc.)

#### `css/style.css`

* Design moderne et responsive
* Mise en page professionnelle
* Styles cohérents avec une application académique

#### `js/app.js`

* Gestion de l’interface utilisateur
* Communication avec le backend via `fetch`
* Affichage du code LaTeX généré
* Téléchargement des fichiers `.tex` et `.pdf`

---

## ⚙️ 6. Backend

### 🔧 Technologies utilisées

* Node.js
* Express.js
* Axios
* Variables d’environnement (`dotenv`)

---

### 📄 `server.js` – Rôle principal

Le fichier `server.js` est le **cœur du backend**.
Il assure :

* le lancement du serveur Express
* la gestion des routes API
* la communication avec le service IA
* la compilation LaTeX → PDF

Principales routes :

* `/api/generate-latex` : génération du code LaTeX
* `/api/compile-pdf` : compilation du LaTeX en PDF
* `/api/test-connection` : test des clés API
* `/api/health` : vérification de l’état du serveur

---

### 🔐 `.env` – Variables d’environnement

Ce fichier permet de :

* stocker les clés API (Groq, HuggingFace, etc.)
* définir le provider IA actif
* sécuriser les données sensibles

👉 Il n’est **jamais partagé publiquement**.

---

## 🧩 7. Dossier `config/`

### 🧠 `aiService.js`

Ce fichier joue le rôle d’**abstraction des APIs IA**.

Fonctions principales :

* choisir dynamiquement le provider IA
* envoyer le prompt + données utilisateur au LLM
* récupérer la réponse générée
* gérer les erreurs API

Providers supportés :

* Groq (recommandé)
* Hugging Face
* Cohere
* Together AI
* Mistral AI

---

### ✍️ `ensaoPrompt.js` – Le cœur du Prompt Engineering

Ce fichier contient le **prompt système principal**.

#### 🎯 Rôle du prompt

* Imposer des règles strictes au LLM
* Garantir :

  * LaTeX pur (aucun texte hors code)
  * structure ENSAO
  * zéro placeholder vide
  * génération longue et cohérente (60–80 pages)
* Forcer le style académique (usage du “nous”)

#### 🧠 Pourquoi ce prompt est essentiel ?

Sans ce prompt :

* le LLM génère du texte libre
* la structure n’est pas fiable
* le document peut ne pas compiler

Avec ce prompt :

* le LLM devient un **générateur académique contrôlé**
* la sortie est déterministe et exploitable

👉 C’est l’élément central du **projet de Prompt Engineering**.

---

## 🤖 8. Rôle du bot IA dans l’application

Le bot IA :

* n’est pas un simple chatbot
* agit comme un **moteur de génération spécialisé**
* suit des règles strictes définies par le prompt système

### Programmation du bot :

* séparation claire :

  * prompt système
  * données utilisateur
* aucun raisonnement libre autorisé
* contrôle du format, du style et de la longueur

---


## ✅ 9. Conclusion

Ce projet démontre :

* une maîtrise avancée du **Prompt Engineering**
* une architecture claire frontend / backend
* une application réelle et fonctionnelle
* un contrôle précis du comportement d’un LLM

**Scriptia** n’est pas un simple générateur, mais une **preuve concrète de l’efficacité du Prompt Engineering dans une application professionnelle**.

---
