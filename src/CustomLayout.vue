<script setup lang="ts">
import {inject, computed} from "vue";
import {LauncherUtils, TauriUtils, PluginSlot, type LauncherContext} from "@lase-launcher/layout-utils";
import './style.css';

const props = defineProps<{
  launcher: LauncherContext;
}>();


const injectedLauncher = inject<LauncherContext>("launcher");
const launcher = props.launcher || injectedLauncher;

const tauriUtils = new TauriUtils(launcher);
const launcherUtils = new LauncherUtils(launcher);

const playButtonText = computed(() => {
  if (launcherUtils.minecraft?.installing?.value) return "Installation...";
  if (launcherUtils.minecraft?.isLaunching?.value) return "Lancement...";
  if (launcherUtils.minecraft?.isGameRunning?.value) return "Jeu en cours";
  if (!launcherUtils.currentInstanceStatus || !launcherUtils.currentInstanceStatus.is_installed) return "Installer & Jouer";
  return "JOUER";
});
</script>

<template>
  <div class="custom-layout-root" :class="{ 'is-maximized': tauriUtils.isMaximized.value }">
    <div class="custom-drag-region" data-tauri-drag-region>
      <p>Mon super launcher | {{ launcher.instancesState.launcherConfig.value?.name || "LASE Launcher" }}</p>
      <div>
        <button @click="tauriUtils.minimizeWindow()">-</button>
        <button @click="tauriUtils.toggleMaximizeWindow()">
          {{ tauriUtils.isMaximized.value ? 'O' : 'o' }}
        </button>
        <button @click="tauriUtils.closeWindow()">X</button>
      </div>
    </div>

    <!-- Slot pour les bandeaux de plugins au sommet du layout -->
    <PluginSlot name="layout:top" />

    <div class="main-pane">
      <div class="left">
        <img
            v-if="launcherUtils.getCurrentLogo()"
            :src="launcherUtils.getCurrentLogo()"
            class="launcher-logo"
            alt="Logo"
            style="width: 50px"
        />


        <div
            v-for="inst in launcherUtils.getInstances()"
            :key="inst.id || inst.slug"
            class="instance-item"
            :class="{ 'is-active': launcherUtils.isInstanceActive(inst) }"
            @click="launcherUtils.handleSelectInstance(inst)"
        >
          <img v-if="inst.imgurl" :src="inst.imgurl" alt="" style="width: 50px"/>
          <span>{{ inst.name }}</span>
          <span> v{{ inst.currentVersion || "1.0.0" }}</span>
        </div>


        <button
            type="button"
            class="nav-button"
            :class="{ 'is-active': launcherUtils.activeTab === 'settings' }"
            @click="launcherUtils.activeTab = 'settings'"
        >
          Paramètres
        </button>

        <button
            type="button"
            class="nav-button"
            :class="{ 'is-active': launcherUtils.activeTab === 'instances' }"
            @click="launcherUtils.activeTab = 'instances'"
        >
          Jouer
        </button>

        <button
            type="button"
            class="nav-button"
            :class="{ 'is-active': launcherUtils.activeTab === 'account' }"
            @click="launcherUtils.activeTab = 'account'"
        >
          Compte
        </button>

        <span style="color: white;" @click="launcherUtils.activeTab = 'account'">{{
            launcherUtils.getCurrentPlayerProfile()?.name || "Non connecté"
          }}</span>

        <PluginSlot name="custom-layout:sidebar" />
      </div>

      <div class="right">

        <main v-if="launcherUtils.activeTab === 'instances'" class="custom-stage">
                <span class="instance-tag">MINECRAFT {{
                    launcherUtils.getSelectedInstance()?.mcVer || "1.20.1"
                  }}</span>
          <h1 class="hero-title">{{
              launcherUtils.getSelectedInstance()?.name || "Sélectionnez une instance"
            }}</h1>
          <p class="hero-desc">{{
              launcherUtils.getSelectedInstance()?.description || "Ceci est une description par défaut"
            }}</p>

          <div v-if="launcherUtils.mcUtils.isMCInstalling()">
            <div class="progress-info">
              <span class="progress-stage">{{ launcherUtils.mcUtils.getAssetStage() || "Téléchargement..." }}</span>
              <span class="progress-pct">{{ Math.round(launcherUtils.mcUtils.getInstallProgress() || 0) }}%</span>
            </div>
            <div v-if="launcherUtils.mcUtils.getInstallLog()" class="install-log-terminal">
              {{ launcherUtils.mcUtils.getInstallLog() }}
            </div>
          </div>

          <button
              type="button"
              class="btn-hero-play"
              :class="{ 'is-loading': launcherUtils.shouldPlayButtonBeDisabled }"
              :disabled="launcherUtils.shouldPlayButtonBeDisabled"
              @click="launcherUtils.handlePlayOnSelectedInstance()"
          >
                  <span v-if="!launcherUtils.mcUtils.isMCInstalling() && launcherUtils.mcUtils.isMCLaunching()">
                    Jouer
                  </span>
            <span v-else>
                    Chargement...
                  </span>
            <span>{{ playButtonText }}</span>
          </button>

          <button
              v-if="launcherUtils.getSelectedInstance()"
              type="button"
              class="btn-hero-folder"
              title="Ouvrir le dossier d'installation"
              @click="launcherUtils.minecraft?.handleOpenFolder(launcherUtils.getSelectedInstance()!.slug, launcherUtils.getSelectedInstance()!.launchDir)"
          >
            <span>Dossier</span>
          </button>

          <PluginSlot name="instance:actions" :slot-props="{ selectedInstance: launcherUtils.getSelectedInstance() }" />
        </main>

        <main v-else-if="launcherUtils.activeTab === 'settings'" class="custom-stage-full">
          <component
              :is="launcher.views.SettingsView"
              v-model:allocated-ram="launcher.settings.allocatedRam.value"
              v-model:custom-jvm-args="launcher.settings.customJvmArgs.value"
              :current-app-version="launcher.updater.currentAppVersion.value"
              :is-checking-app-update="launcher.updater.isCheckingAppUpdate.value"
              :is-installing-app-update="launcher.updater.isInstallingAppUpdate.value"
              :app-update-result="launcher.updater.appUpdateResult.value"
              :app-update-progress="launcher.updater.appUpdateProgress.value"
              :app-update-error="launcher.updater.appUpdateError.value"
              :launcher-config="launcher.instancesState.launcherConfig.value"
              :is-key-locked="launcher.instancesState.isKeyLocked.value"
              :active-launcher-key="launcher.instancesState.inputLauncherKey.value || launcher.instancesState.launcherConfig.value?.key || ''"
              :default-launcher-name="launcher.instancesState.defaultLauncherName"
              :resolved-launch-dir="launcher.instancesState.resolvedLaunchDir.value"
              :max-ram-available="launcher.settings.maxRamAvailable.value"
              :ram-presets="launcher.settings.ramPresets.value"
              @close="launcherUtils.activeTab = 'instances'"
              @check-for-updates="launcher.updater.handleCheckForUpdates(false)"
              @apply-update="launcher.updater.handleApplyUpdate"
              @open-key-modal="launcher.instancesState.openKeyModal"
              @open-folder="launcher.minecraft.handleOpenFolder"
          />
        </main>

        <main v-else-if="launcherUtils.activeTab === 'account'" class="custom-stage-full">
          <component
              :is="launcher.views.AccountView"
              :is-silent-logging-in="launcher.auth.isSilentLoggingIn.value"
              :auth-step="launcher.auth.authStep.value"
              :player-profile="launcher.auth.playerProfile.value"
              :player-email="launcher.auth.playerEmail.value"
              :instances-count="launcher.instancesState.instances.value.length"
              @close="launcherUtils.activeTab = 'instances'"
              @login="launcher.auth.startAuth"
              @logout="launcher.auth.logout"
          />
        </main>
      </div>
    </div>
    <component
        :is="launcher.views.UpdateModal"
        :show="launcher.updater.showUpdateModal.value"
        :app-update-result="launcher.updater.appUpdateResult.value"
        :app-update-progress="launcher.updater.appUpdateProgress.value"
        :app-update-error="launcher.updater.appUpdateError.value"
        :is-installing-app-update="launcher.updater.isInstallingAppUpdate.value"
        :current-app-version="launcher.updater.currentAppVersion.value"
        @close="launcher.updater.showUpdateModal.value = false"
        @apply-update="launcher.updater.handleApplyUpdate"
    />

    <!-- Slot de bas de page pour les plugins -->
    <PluginSlot name="layout:bottom" />
  </div>
</template>