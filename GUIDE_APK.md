# Guide de Génération d'APK pour ParkBF

Ce guide explique comment transformer l'application web ParkBF en application Android (fichier APK).

## Méthode 1 : PWABuilder (Recommandée - La plus simple)

### Étape 1 : Publier l'application
1. Cliquez sur le bouton **Publish** dans l'interface Manus
2. Notez l'URL publique de votre application (ex: `https://parkbf.manus.space`)

### Étape 2 : Générer l'APK avec PWABuilder
1. Allez sur [https://www.pwabuilder.com](https://www.pwabuilder.com)
2. Entrez l'URL de votre application publiée
3. Cliquez sur **Start**
4. PWABuilder va analyser votre application
5. Cliquez sur l'onglet **Android**
6. Choisissez **Trusted Web Activity (TWA)** (recommandé)
7. Configurez les options :
   - **Package ID** : `com.parkbf.app` (ou votre propre domaine inversé)
   - **App name** : `ParkBF`
   - **Launch URL** : L'URL de votre app
   - **Icon URL** : `https://votre-url.com/icon-512x512.png`
   - **Theme color** : `#dc2626`
   - **Background color** : `#ffffff`
8. Cliquez sur **Generate**
9. Téléchargez le fichier APK généré

### Étape 3 : Tester l'APK
1. Transférez le fichier APK sur votre téléphone Android
2. Activez "Sources inconnues" dans les paramètres Android
3. Installez l'APK
4. Testez toutes les fonctionnalités

---

## Méthode 2 : Capacitor (Pour une app native complète)

### Prérequis
- Node.js installé
- Android Studio installé
- Java JDK 17+ installé

### Étape 1 : Installer Capacitor
```bash
cd /home/ubuntu/parking-burkina
pnpm add @capacitor/core @capacitor/cli
pnpm add @capacitor/android
```

### Étape 2 : Initialiser Capacitor
```bash
npx cap init "ParkBF" "com.parkbf.app" --web-dir=client/dist
```

### Étape 3 : Build l'application web
```bash
pnpm run build
```

### Étape 4 : Ajouter la plateforme Android
```bash
npx cap add android
```

### Étape 5 : Synchroniser les fichiers
```bash
npx cap sync android
```

### Étape 6 : Ouvrir dans Android Studio
```bash
npx cap open android
```

### Étape 7 : Générer l'APK dans Android Studio
1. Dans Android Studio, allez dans **Build** → **Build Bundle(s) / APK(s)** → **Build APK(s)**
2. Attendez la fin de la compilation
3. Cliquez sur **locate** pour trouver l'APK généré
4. L'APK se trouve dans `android/app/build/outputs/apk/debug/app-debug.apk`

### Étape 8 : Générer un APK signé pour production
1. Dans Android Studio : **Build** → **Generate Signed Bundle / APK**
2. Sélectionnez **APK**
3. Créez un nouveau keystore ou utilisez un existant
4. Remplissez les informations de signature
5. Choisissez **release** comme build variant
6. Cliquez sur **Finish**

---

## Méthode 3 : Bubblewrap (CLI Google)

### Installation
```bash
npm install -g @bubblewrap/cli
```

### Génération de l'APK
```bash
bubblewrap init --manifest https://votre-url.com/manifest.json
bubblewrap build
```

---

## Distribution de l'APK

### Option A : Distribution directe (Hors Google Play)
1. Hébergez le fichier APK sur votre serveur
2. Partagez le lien de téléchargement
3. Les utilisateurs doivent activer "Sources inconnues" pour installer

### Option B : Google Play Store
1. Créez un compte développeur Google Play (25$ unique)
2. Créez une nouvelle application
3. Remplissez les informations (description, captures d'écran, etc.)
4. Uploadez l'APK signé (ou AAB)
5. Soumettez pour révision
6. Une fois approuvé, l'app sera disponible sur le Play Store

---

## Fichiers importants déjà configurés

✅ **manifest.json** : Configuré avec toutes les métadonnées PWA  
✅ **Icônes** : Générées dans toutes les tailles (72px à 512px)  
✅ **Meta tags** : Ajoutés dans index.html pour PWA  
✅ **Theme color** : Rouge (#dc2626) - couleurs du Burkina Faso  

---

## Recommandation finale

Pour le Burkina Faso, je recommande la **Méthode 1 (PWABuilder)** car :

1. ✅ **Simplicité** : Génération en quelques clics
2. ✅ **Rapidité** : APK prêt en 5 minutes
3. ✅ **Mises à jour automatiques** : L'APK pointe vers votre site web
4. ✅ **Pas de recompilation** : Chaque modification du site est instantanément dans l'app
5. ✅ **Gratuit** : Pas besoin de compte développeur pour distribuer hors Play Store

---

## Support

Si vous rencontrez des problèmes :
- Vérifiez que l'application est bien publiée et accessible en HTTPS
- Assurez-vous que le manifest.json est accessible à `/manifest.json`
- Testez d'abord l'installation PWA depuis le navigateur Chrome

---

## Notes importantes

- L'APK généré avec PWABuilder est un **wrapper** autour de votre site web
- Toutes les mises à jour du site web sont automatiquement dans l'app
- L'app fonctionne exactement comme le site web (même code, même fonctionnalités)
- Pas besoin de republier l'APK à chaque modification du site
