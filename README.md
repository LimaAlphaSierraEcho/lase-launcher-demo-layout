# Exemple de Layout Dynamique pour LASE Launcher

Ce projet est un exemple complet de **layout d'interface personnalisé (custom layout)** pour le LASE Launcher, développé en **Vue 3 + TypeScript + Vite**.

Il illustre comment créer, compiler et distribuer un layout sous la forme d'un script JavaScript autonome qui peut être hébergé à distance (ou en local), téléchargé et **automatiquement mis en cache** par le launcher, avec **support complet du système de plugins et des points d'injection de composants**.

---

## 🚀 Fonctionnement du système de layout dynamique

Le lanceur supporte le chargement de layouts de deux façons :
1. **Mode Local (`"local"`)** : Conserve le layout classique intégré (`DefaultLayout.vue`).
2. **Mode Custom / Distant (URL vers un script JS)** :
   - Télécharge le script JS compilé depuis l'URL fournie (ex: `http://localhost:3512/custom-layout.iife.js` ou `https://cdn.monsite.fr/layout.js`).
   - Le stocke dans le cache persistant (**IndexedDB** du launcher avec fallback localStorage).
   - Valide les modifications réseau avec les en-têtes HTTP conditionnels (`ETag`, `If-Modified-Since`, code 304).
   - En cas d'indisponibilité du réseau (mode hors-ligne ou serveur distant injoignable), le layout en cache est exécuté instantanément.
   - Instancie et monte le composant Vue avec le contexte complet du launcher et l'intégration des plugins.

---

## 🧩 Compatibilité avec le Système de Plugins

Un layout personnalisé peut intégrer les plugins du LASE Launcher de deux manières simples :

### 1. Composant `<PluginSlot>`
Importez et insérez le composant `<PluginSlot>` à l'endroit désiré :

```vue
<script setup lang="ts">
import { PluginSlot } from "@lase-launcher/layout-utils";
</script>

<template>
  <!-- Slot standard ou personnalisé -->
  <PluginSlot name="layout:top" />
  <PluginSlot name="instance:actions" :slot-props="{ selectedInstance: currentInstance }" />
  <PluginSlot name="custom-layout:sidebar" />
</template>
```

Vous pouvez également utiliser `launcher.views.PluginSlot` directement :
```vue
<component :is="launcher.views.PluginSlot" name="instance:actions" />
```

### 2. Accès programmatique via `LauncherUtils`
```typescript
import { LauncherUtils } from "@lase-launcher/layout-utils";

const launcherUtils = new LauncherUtils(launcher);

// Obtenir la liste des composants injectés pour un slot donné
const injections = launcherUtils.getInjections("instance:actions");

// Exécuter un hook de plugin depuis le layout
await launcherUtils.executeHook("onCustomLayoutEvent", data);
```

---

## 🛠️ Instructions d'installation et de compilation

### 1. Installation des dépendances
Depuis ce dossier (`examples/custom-layout`) :
```bash
pnpm install
```

### 2. Compilation du script JS du layout
Pour compiler le layout en un fichier JS autonome :
```bash
pnpm build
```
Les fichiers générés se trouvent dans `dist/` :
- `dist/custom-layout.iife.js` (Recommandé, format IIFE autonome avec CSS injecté)
- `dist/custom-layout.umd.js` (Format UMD)

> **Note sur le CSS** : Grâce au plugin inline `vite-plugin-css-injected-by-js` configuré dans `vite.config.ts`, tout le CSS des composants `<style scoped>` est automatiquement injecté dans le bundle JS. Aucun fichier CSS externe n'est requis !

### 3. Démarrer le serveur de test local
Pour servir le layout compilé avec les en-têtes CORS nécessaires :
```bash
pnpm serve
```
Le layout sera accessible sur :
`http://localhost:3512/custom-layout.iife.js`

---

## 🧪 Comment tester dans le LASE Launcher

### Méthode 1 : Via la variable dans `src/config.ts` (Dev)
Dans le projet principal du launcher (`lase-launcher`), ouvrez `src/config.ts` :

```typescript
// Pour tester votre layout custom :
export const DEV_LAYOUT_VARIABLE: string = "http://localhost:3512/custom-layout.iife.js";
```

### Méthode 2 : Directement depuis l'interface du Launcher (Paramètres)
1. Lancez le launcher (`pnpm dev`).
2. Ouvrez l'onglet **Paramètres**.
3. Dans la section **Layout d'interface (Dynamique)**, collez l'URL `http://localhost:3512/custom-layout.iife.js` et cliquez sur **Appliquer**.
4. Vous pouvez revenir en un clic au layout classique avec le bouton **Rétablir layout local**.
