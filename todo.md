# Project TODO

## Phase 1 : Configuration et Structure de Base
- [x] Définir le schéma de base de données (parkings, transactions, tarifs)
- [x] Créer les procédures tRPC pour les fonctionnalités de base
- [x] Configurer le thème et les couleurs de l'application

## Phase 2 : Interface Utilisateur pour Conducteurs
- [x] Page d'accueil avec présentation de l'application
- [x] Page de recherche de parkings avec carte interactive
- [x] Page de paiement avec intégration Mobile Money
- [x] Génération de tickets numériques (QR code)
- [x] Historique des transactions pour les conducteurs

## Phase 3 : Interface pour Parqueurs
- [ ] Page de connexion/inscription pour parqueurs
- [ ] Scanner de QR code pour validation des tickets
- [ ] Tableau de bord pour parqueurs (statistiques)

## Phase 4 : Interface d'Administration
- [ ] Tableau de bord administrateur avec statistiques
- [ ] Gestion des tarifs officiels
- [ ] Gestion des parqueurs (approbation, suspension)
- [ ] Rapports et analyses

## Phase 5 : Fonctionnalités Avancées
- [ ] Notifications push (expiration de stationnement)
- [ ] Système d'abonnements
- [ ] Support multilingue (Français/Anglais)
- [ ] Mode hors ligne (PWA)

## Améliorations demandées
- [x] Adapter les couleurs de l'application aux couleurs nationales du Burkina Faso (rouge, vert, jaune)

## Corrections du concept
- [x] Adapter le système pour le gardiennage de véhicules (dépôt et récupération)
- [x] Ajouter un numéro de ticket unique pour récupérer le véhicule
- [x] Modifier l'interface pour refléter le processus de dépôt/récupération
- [x] Ajouter un champ pour les informations du véhicule (plaque d'immatriculation, description)

## Simplification pour parqueurs
- [x] Retirer les champs optionnels (plaque, description) pour accélérer le processus
- [x] Mettre en avant uniquement le numéro de ticket (4 chiffres)
- [x] Simplifier l'interface pour un processus ultra-rapide

## Amélioration visuelle pour accessibilité
- [x] Ajouter de gros pictogrammes pour les types de véhicules
- [x] Pictogrammes colorés pour les méthodes de paiement
- [x] Interface plus visuelle et moins textuelle

## MVP Terrain - Sprint 1
- [x] Réduire le code ticket de 4 à 3 chiffres
- [ ] Ajouter le scan QR pour sélection automatique du parking
- [x] Créer l'application Parqueur avec clavier numérique géant
- [x] Interface Parqueur: onglets Entrées/Sorties
- [ ] Mode hors-ligne avec synchronisation automatique
- [x] Ajouter le paiement cash (géré par le parqueur) - schéma prêt
- [ ] SMS de confirmation avec le code ticket
- [x] Système de PIN à 4 chiffres pour les parqueurs - schéma prêt
- [x] Journal d'actions horodaté pour chaque parqueur - schéma prêt
