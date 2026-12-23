<!--
Copyright 2026 SpinalCom - www.spinalcom.com

This file is part of SpinalCore.

Please read all of the following terms and conditions
of the Free Software license Agreement ("Agreement")
carefully.

This Agreement is a legally binding contract between
the Licensee (as defined below) and SpinalCom that
sets forth the terms and conditions that govern your
use of the Program. By installing and/or using the
Program, you agree to abide by all the terms and
conditions stated or referenced herein.

If you do not agree to abide by these terms and
conditions, do not demonstrate your acceptance and do
not install or use the Program.
You should have received a copy of the license along
with this file. If not, see
<http://resources.spinalcom.com/licenses.pdf>.
-->

<template>
  <div class="card-container">
    <v-card class="card" elevation="4">
      <div class="card-header">
        <div class="card-title">Plateforme d'authentification</div>
        <v-chip small color="success" text-color="white">
          <v-icon x-small left>mdi-check-circle</v-icon>
          Enregistrée
        </v-chip>
      </div>

      <div class="item-list">
        <div class="item">
          <div class="item-label">URL de la plateforme</div>
          <div class="item-value" :title="data.urlAdmin">{{ data.urlAdmin || "—" }}</div>
        </div>

        <div class="item">
          <div class="item-label">Client ID</div>
          <div class="item-value mono" :title="data.clientId">{{ data.clientId || "—" }}</div>
          <v-btn icon small title="Copier le client ID" :disabled="!data.clientId" @click="copyClientId">
            <v-icon small>{{ copied ? "mdi-check" : "mdi-content-copy" }}</v-icon>
          </v-btn>
        </div>

        <div class="item">
          <div class="item-label">Client secret</div>
          <div class="item-value muted">
            {{ data.hasClientSecret === false ? "Non enregistré dans PAM" : "••••••••••••" }}
          </div>
          <v-btn small outlined color="#14202c" @click="openSecretDialog">
            <v-icon small left>mdi-key-change</v-icon>
            Changer
          </v-btn>
        </div>

        <div class="item">
          <div class="item-label">Token de la plateforme</div>
          <div class="item-value muted">Conservé par l'API, jamais affiché</div>
          <v-btn small outlined color="#14202c" @click="updateToken">
            <v-icon small left>mdi-refresh</v-icon>
            Réinitialiser
          </v-btn>
        </div>
      </div>

      <div class="actions">
        <v-btn outlined color="error" @click="deletePlatform">
          <v-icon left>mdi-delete-outline</v-icon>
          Supprimer la plateforme
        </v-btn>

        <v-btn class="button" color="#14202c" dark @click="updatePlatform">
          <v-icon left>mdi-cloud-sync-outline</v-icon>
          Mettre à jour les données
        </v-btn>
      </div>
    </v-card>

    <v-dialog v-model="secretDialog" max-width="480" persistent>
      <v-card class="secret-dialog">
        <v-card-title class="dialog-title">Changer le client secret</v-card-title>
        <v-card-text>
          <p class="dialog-help">
            Entrez le nouveau client secret donné par la plateforme d'authentification pour le client ID
            <span class="mono">{{ data.clientId }}</span>. Elle le vérifie et délivre un nouveau token à PAM.
          </p>
          <v-form ref="secretForm" @submit.prevent="submitSecret">
            <v-text-field v-model="clientSecret"
                          label="Nouveau client secret"
                          outlined
                          autofocus
                          autocomplete="off"
                          :type="showSecret ? 'text' : 'password'"
                          :append-icon="showSecret ? 'mdi-eye' : 'mdi-eye-off'"
                          :error-messages="secretError"
                          @click:append="showSecret = !showSecret"
                          @input="secretError = ''" />
          </v-form>
        </v-card-text>
        <v-card-actions class="dialog-actions">
          <v-btn text :disabled="savingSecret" @click="closeSecretDialog">Annuler</v-btn>
          <!-- dark only when enabled: a dark disabled button is invisible on the white card -->
          <v-btn color="#14202c" :dark="!!clientSecret" :loading="savingSecret" :disabled="!clientSecret" @click="submitSecret">
            Enregistrer
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script lang="ts">
export default {
  name: "PlateformeInfo",
  props: ["data"],
  data() {
    return {
      copied: false,
      secretDialog: false,
      clientSecret: "",
      showSecret: false,
      savingSecret: false,
      secretError: "",
    };
  },
  methods: {
    deletePlatform() {
      this.$emit("delete");
    },
    updatePlatform() {
      this.$emit("update");
    },
    updateToken() {
      this.$emit("updateToken");
    },
    async copyClientId() {
      try {
        await navigator.clipboard.writeText(this.data.clientId);
        this.copied = true;
        setTimeout(() => (this.copied = false), 1500);
      } catch (error) {
        this.copied = false;
      }
    },
    openSecretDialog() {
      this.clientSecret = "";
      this.secretError = "";
      this.showSecret = false;
      this.secretDialog = true;
    },
    closeSecretDialog() {
      this.secretDialog = false;
      this.clientSecret = "";
    },
    // the parent saves it and answers through the callback: the dialog stays open on an error
    submitSecret() {
      if (!this.clientSecret || this.savingSecret) return;
      this.savingSecret = true;
      this.$emit("changeSecret", this.clientSecret, (error?: string) => {
        this.savingSecret = false;
        if (error) {
          this.secretError = error;
          return;
        }
        this.closeSecretDialog();
      });
    },
  },
};
</script>

<style scoped lang="scss">
.card-container {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.card {
  width: 100%;
  max-width: 760px;
  padding: 20px 24px;
  border-radius: 10px !important;

  .card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
  }

  .card-title {
    font-weight: bold;
    font-size: 1.2em;
    text-transform: uppercase;
    color: #14202c;
  }

  .item-list {
    border: 1px solid #e4ecef;
    border-radius: 8px;
    margin-bottom: 24px;
  }

  .item {
    min-height: 56px;
    padding: 8px 16px;
    display: flex;
    align-items: center;
    gap: 12px;

    & + .item {
      border-top: 1px solid #e4ecef;
    }
  }

  .item-label {
    width: 190px;
    flex-shrink: 0;
    font-weight: bold;
    font-size: 0.9em;
    color: #14202c;
  }

  .item-value {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    color: #2c3e50;
  }

  .muted {
    color: #7c8389;
  }

  .actions {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }
}

.mono {
  font-family: monospace;
}

.dialog-title {
  font-weight: bold;
  text-transform: uppercase;
  font-size: 1.05em !important;
}

.dialog-help {
  color: #5e6b78;
}

.dialog-actions {
  justify-content: flex-end;
  padding: 0 24px 16px !important;
}
</style>
