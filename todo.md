# Project TODO

## Phase 1 : Configuration de base
- [x] Définir le schéma de base de données (parkings, transactions, tarifs)
- [x] Créer les procédures tRPC pour les fonctionnalités de base
- [x] Configurer le thème et les couleurs de l'application

## Phase 2 : Interface utilisateur client
- [x] Page d'accueil avec présentation de l'application
- [x] Page de recherche de parkings avec carte interactive
- [x] Page de paiement avec intégration Mobile Money
- [x] Génération de tickets numériques (QR code)
- [x] Historique des transactions pour les conducteurs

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
- [x] Créer l'application Parqueur avec clavier numérique géant
- [x] Interface Parqueur: onglets Entrées/Sorties
- [x] Ajouter le paiement cash (géré par le parqueur) - schéma prêt
- [x] Système de PIN à 4 chiffres pour les parqueurs - schéma prêt
- [x] Journal d'actions horodaté pour chaque parqueur - schéma prêt

## Workflow optimisé avec QR code parqueur
- [x] Générer un QR code unique pour chaque parqueur/parking
- [x] Le client scanne le QR code du parqueur pour accéder au paiement
- [x] Le QR code redirige vers la page de paiement du parking spécifique
- [x] Le client paie et reçoit son code à 3 chiffres
- [x] Le parqueur tape le code à 3 chiffres pour valider entrée/sortie
- [x] Page d'administration pour générer et imprimer les QR codes des parkings

## Fonctionnalités futures
- [ ] Mode hors-ligne avec synchronisation automatique
- [ ] SMS de confirmation avec le code ticket
- [ ] Géolocalisation automatique du parking le plus proche
- [ ] Notifications push pour rappels
- [ ] Dashboard analytics pour les administrateurs

## Corrections bugs
- [x] Corriger l'erreur 404 sur la page de profil

## Génération APK Android
- [x] Créer le manifest PWA optimisé
- [x] Générer les icônes pour Android (différentes tailles)
- [x] Configurer les meta tags PWA dans index.html
- [x] Créer le guide de génération d'APK (GUIDE_APK.md)

## Améliorations demandées
- [x] Remplacer "gardiennage" par "parkage" partout dans l'application
- [x] Intégrer Google Maps pour visualiser les parkings
- [x] Permettre d'enregistrer un parking avec position GPS via Google Maps (admin uniquement)
- [x] Afficher tous les parkings sur une carte interactive
- [x] Trouver le parking le plus proche de la position actuelle (bouton Ma position)
