<!--
Copyright 2022 SpinalCom - www.spinalcom.com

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

<!-- Form of a building of the portfolio: a building is a bos_config. Before one is added, PAM checks that it exists in the
     auth platform and reads its information, which fills the other fields. -->
<template>
  <v-card class="building-card" elevation="4">
    <div class="card-header">
      <v-btn rounded outlined color="#14202c" :disabled="saving" @click="$emit('cancel')">
        <v-icon left>mdi-arrow-left-thin</v-icon>
        Retour
      </v-btn>
      <div class="card-title">{{ edit ? "Modifier le bâtiment" : "Ajouter un bâtiment" }}</div>
      <div class="card-subtitle" v-if="portofolioSelected">{{ portofolioSelected.name }}</div>
    </div>

    <v-form ref="form" class="card-content" @submit.prevent="save">
      <section>
        <h3>bos_config</h3>
        <div class="fields">
          <v-text-field dense outlined hide-details="auto" class="wide" label="URL de l'API *" placeholder="https://…"
                        :autofocus="!edit" v-model.trim="building.apiUrl" :rules="[required, validUrl]" :disabled="saving"
                        @input="resetConnection" @keydown.enter.prevent="check" />

          <div class="stored-token wide" v-if="usesStoredToken">
            <v-icon small color="#2e7d32">mdi-key-variant</v-icon>
            <span>Token enregistré</span>
            <v-btn small outlined color="#14202c" @click="startTokenReplacement">Remplacer</v-btn>
          </div>
          <div class="wide" v-else-if="readWithToken">
            <v-textarea ref="token" dense outlined hide-details="auto" no-resize rows="2" autocomplete="off" label="Token"
                        :hint="tokenHint" persistent-hint v-model.trim="token" @input="resetConnection" />
            <a href="#" class="keep-token" v-if="replacingToken && !apiChanged" @click.prevent="keepStoredToken">
              Garder le token enregistré
            </a>
          </div>

          <div class="connection wide">
            <v-btn small outlined color="#14202c" :loading="testing" :disabled="testing || validUrl(building.apiUrl) !== true"
                   @click="check">
              <v-icon small left>mdi-lan-connect</v-icon>
              {{ edit ? "Tester la connexion" : "Vérifier le bâtiment" }}
            </v-btn>
            <div class="connection-result" role="status" aria-live="polite">
              <template v-if="connection">
                <span class="dot" :class="connection.status"></span>
                <span>{{ connectionText }}</span>
              </template>
              <span class="check-hint" v-else-if="!edit && !testing">
                Le bâtiment doit exister dans la plateforme d'auth : ses informations rempliront les champs.
              </span>
            </div>
          </div>
        </div>
      </section>

      <section>
        <h3>Bâtiment</h3>
        <div class="fields">
          <v-text-field dense outlined hide-details="auto" label="Nom *" v-model.trim="building.name"
                        :rules="[required]" :disabled="locked" />
          <v-text-field dense outlined hide-details="auto" label="Alias" v-model.trim="building.aliasName" :disabled="locked" />
          <v-combobox dense outlined no-filter hide-details="auto" append-icon="" class="wide" :label="label('Adresse', 'address')"
                      placeholder="Numéro, rue, ville" :value="building.address" :items="addressLabels" :rules="rules('address')"
                      :disabled="locked" :loading="searchingAddress" :hint="addressHint" persistent-hint
                      :menu-props="{ offsetY: true, maxHeight: 340 }" @input="setAddress" @focus="searchTypedAddress"
                      @update:search-input="onAddressTyped">
            <template #prepend-inner>
              <v-icon small :color="addressPosition ? '#2e9e5b' : '#5e6b78'">{{ addressPosition ? "mdi-map-marker-check" : "mdi-map-marker-outline" }}</v-icon>
            </template>
            <template #no-data>
              <div class="no-address">{{ noAddressText }}</div>
            </template>
            <template #append-item>
              <v-list-item v-if="canSearchWorldwide" class="worldwide" @mousedown.prevent @click="searchAddress(true)">
                <v-icon small left color="#14202c">mdi-earth</v-icon>
                Chercher dans le monde entier
              </v-list-item>
            </template>
          </v-combobox>
          <v-text-field dense outlined hide-details="auto" class="wide" :label="label('URL du portail', 'bosUrl')"
                        placeholder="https://…" v-model.trim="building.bosUrl" :rules="rules('bosUrl', validUrl)"
                        :disabled="locked" />
          <v-textarea dense outlined hide-details="auto" class="wide" no-resize rows="2" label="Description"
                      v-model.trim="building.description" :disabled="locked" />
        </div>
      </section>

      <section>
        <h3>Indicateurs</h3>
        <div class="fields">
          <v-text-field v-if="edit" dense outlined hide-details="auto" label="Profil d'indicateur"
                        v-model.trim="building.cpProfileName" />
          <v-select v-else dense outlined clearable hide-details="auto" label="Profil d'indicateur"
                    :items="indicatorProfiles" v-model="building.cpProfileName"
                    :disabled="locked || indicatorProfiles.length === 0" :hint="profileHint" persistent-hint />
        </div>
      </section>
    </v-form>

    <div class="card-footer">
      <div class="save-error" role="alert">
        <template v-if="error">
          <v-icon small color="#b3261e">mdi-alert-circle-outline</v-icon>
          {{ error }}
        </template>
      </div>
      <v-btn outlined color="#14202c" :disabled="saving" @click="$emit('cancel')">Annuler</v-btn>
      <v-btn class="button" color="#14202c" :dark="!locked" :disabled="locked" :loading="saving" @click="save">
        <v-icon left>{{ edit ? "mdi-content-save-outline" : "mdi-plus" }}</v-icon>
        {{ edit ? "Enregistrer" : "Ajouter" }}
      </v-btn>
    </div>
  </v-card>
</template>

<script lang="ts">
import Vue from "vue";
import { Component, Prop } from "vue-property-decorator";
import { IBuildingConnection, IFoundAddress, IPortofolio } from "../../interfaces/IBuilding";
import { findBuildingRequest, searchAddressRequest, testBuildingConnectionRequest } from "../../requests/portofolioRequest";

const FOUND_FIELDS = ["name", "address", "bosUrl"]; // filled by the check of the building
const ADDRESS_MIN_LENGTH = 3;
const TYPING_DELAY = 300;
const FIELDS = ["name", "aliasName", "address", "description", "bosUrl", "apiUrl", "cpProfileName"];

@Component({})
class AddBuilding extends Vue {
  @Prop() portofolioSelected!: IPortofolio;
  @Prop() buildingSelected!: any;
  @Prop() edit!: boolean;
  @Prop() saving!: boolean;
  @Prop() error!: string;

  building: any = FIELDS.reduce((fields, key) => ({ ...fields, [key]: "" }), {});
  found: any = {}; // the values filled by the last check
  indicatorProfiles: string[] = [];

  token: string = "";
  replacingToken: boolean = false;

  testing: boolean = false;
  connection: IBuildingConnection | { status: "error"; message: string } = null;
  testNumber: number = 0; // the answer of a test made before the last change is ignored

  addresses: IFoundAddress[] = []; // the last ones proposed
  chosenAddress: IFoundAddress = null;
  searchingAddress: boolean = false;
  searchedWorldwide: boolean = false;
  addressError: string = "";
  addressSearchNumber: number = 0; // as testNumber
  typingTimer: any = null;

  created() {
    if (this.edit) FIELDS.forEach((key) => (this.building[key] = this.buildingSelected[key] || ""));
  }

  beforeDestroy() {
    clearTimeout(this.typingTimer);
  }

  required(value: string) {
    return Boolean(value && value.trim()) || "Ce champ est obligatoire";
  }

  validUrl(value: string): true | string {
    try {
      if (["http:", "https:"].includes(new URL(value).protocol)) return true;
    } catch (error) {}
    return "L'URL doit commencer par http:// ou https://";
  }

  // nothing else can be typed, nor the building added, before the check
  get locked(): boolean {
    return !this.edit && this.connection?.status !== "connected";
  }

  get profileHint(): string {
    if (this.locked) return "";
    if (this.indicatorProfiles.length === 0) return "Ce bâtiment n'a pas d'indicateur.";
    return this.building.cpProfileName ? "" : `Sans choix : « ${this.indicatorProfiles[0]} ».`;
  }

  // what PAM could not find can stay empty
  isRequired(key: string): boolean {
    return Boolean(this.edit ? this.buildingSelected[key] : this.found[key]);
  }

  label(text: string, key: string): string {
    return this.isRequired(key) ? `${text} *` : text;
  }

  rules(key: string, format: (value: string) => true | string = () => true) {
    return this.isRequired(key) ? [this.required, format] : [(value: string) => !value || format(value)];
  }

  // a building that auth does not know is read with a token; the others need none
  get readWithToken(): boolean {
    return this.edit && !this.buildingSelected.authPlatformId;
  }

  get apiChanged(): boolean {
    const clean = (url: string) => (url || "").replace(/\/+$/, "");
    return this.edit && clean(this.building.apiUrl) !== clean(this.buildingSelected.apiUrl);
  }

  // the stored token is the one of the bos_config at the stored URL: PAM does not send it anywhere else
  get usesStoredToken(): boolean {
    return this.edit && this.buildingSelected.hasToken && !this.replacingToken && !this.apiChanged;
  }

  get tokenHint(): string {
    return "Inutile si ce bos_config est connecté à la plateforme d'auth.";
  }

  get connectionText(): string {
    const result: any = this.connection;
    switch (result.status) {
      case "connected":
        return `${this.edit ? "Connecté" : "Bâtiment trouvé"} : ${result.floors} étage${result.floors > 1 ? "s" : ""}, ${Math.round(result.area || 0).toLocaleString("fr-FR")} m²`;
      case "denied":
        if (result.reason === "not-allowed") return "Accès refusé : dans la plateforme d'auth, un administrateur doit donner à PAM le type « PAM ».";
        if (result.reason === "not-registered") return "Accès refusé : ce bos_config n'est plus connecté à la plateforme d'auth.";
        if (result.reason === "auth-link") return "Ce bos_config répond, mais il n'est pas relié à la plateforme d'auth ou n'arrive pas à la joindre.";
        if (result.reason === "refused") return "Accès refusé : ce bos_config n'est peut-être pas à jour.";
        return "Accès refusé : le token est absent, expiré ou n'est pas accepté par ce bos_config.";
      case "unreachable":
        return "Ne répond pas : vérifiez l'URL de l'API, ou que ce bos_config est démarré.";
      default:
        return result.message;
    }
  }

  get typedAddress(): string {
    return this.building.address.trim();
  }

  get addressLabels(): string[] {
    return this.addresses.map(({ label }) => label);
  }

  // the position saved with the address: the chosen one, or the stored one while the address is the same
  get addressPosition(): { lat: number; lng: number } | null {
    const address = this.typedAddress;
    if (this.chosenAddress && this.chosenAddress.label === address) return { lat: this.chosenAddress.lat, lng: this.chosenAddress.lng };
    const stored = this.edit && address === this.buildingSelected.address && this.buildingSelected.location;
    return stored && stored.lat && stored.lng ? stored : null;
  }

  get canSearchWorldwide(): boolean {
    return !this.searchedWorldwide && this.typedAddress.length >= ADDRESS_MIN_LENGTH;
  }

  get noAddressText(): string {
    if (this.searchingAddress) return "Recherche…";
    if (this.typedAddress.length < ADDRESS_MIN_LENGTH) return "Tapez le numéro, la rue et la ville.";
    return this.searchedWorldwide ? "Aucune adresse trouvée." : "Aucune adresse trouvée en France.";
  }

  get addressHint(): string {
    if (this.locked) return "";
    if (this.addressError) return this.addressError;
    if (this.addressPosition) return "Position connue : le bâtiment apparaît sur la carte.";
    if (!this.typedAddress) return "Sans adresse, le bâtiment n'apparaît pas sur la carte.";
    return "Choisissez une adresse proposée pour placer le bâtiment au bon endroit sur la carte.";
  }

  setAddress(address: string) {
    this.building.address = address || "";
    this.chosenAddress = this.addresses.find(({ label }) => label === address) || this.chosenAddress;
  }

  // the field gives its value only on Enter or Tab: what is typed is kept at once, so that it can be saved
  onAddressTyped(text: string | null) {
    if (typeof text !== "string" || text === this.building.address) return; // chosen, or filled by the check
    this.building.address = text;
    clearTimeout(this.typingTimer);
    this.typingTimer = setTimeout(() => this.searchAddress(), TYPING_DELAY);
  }

  searchTypedAddress() {
    if (!this.addressPosition && this.addresses.length === 0) this.searchAddress();
  }

  async searchAddress(worldwide: boolean = false) {
    clearTimeout(this.typingTimer);
    const address = this.typedAddress;
    const searchNumber = ++this.addressSearchNumber;
    this.addressError = "";
    if (address.length < ADDRESS_MIN_LENGTH) {
      this.addresses = [];
      this.searchingAddress = false;
      return;
    }

    this.searchingAddress = true;
    let addresses = [];
    let addressError = "";
    try {
      addresses = (await searchAddressRequest(address, worldwide)).data;
      if (worldwide && addresses.length === 0) addressError = "Aucune adresse trouvée : vérifiez le numéro, la rue et la ville.";
    } catch (error) {
      addressError = error?.response?.data?.message || "Les adresses n'ont pas pu être cherchées : PAM ne répond pas.";
    }

    if (searchNumber !== this.addressSearchNumber) return;
    this.addresses = addresses;
    this.addressError = addressError;
    this.searchedWorldwide = worldwide;
    this.searchingAddress = false;
  }

  startTokenReplacement() {
    this.replacingToken = true;
    this.resetConnection();
    this.$nextTick(() => (this.$refs.token as any)?.focus());
  }

  keepStoredToken() {
    this.replacingToken = false;
    this.token = "";
    this.resetConnection();
  }

  resetConnection() {
    this.testNumber++;
    this.testing = false;
    this.connection = null;
  }

  // edit: tests the connection; add: checks the building in auth and fills the fields with its information
  async check() {
    if (this.testing || this.validUrl(this.building.apiUrl) !== true) return;

    this.resetConnection();
    const testNumber = this.testNumber;
    this.testing = true;

    let result;
    try {
      result = this.edit ? await this.testConnection() : { status: "connected", ...(await findBuildingRequest(this.building.apiUrl)).data };
    } catch (error) {
      result = { status: "error", message: error?.response?.data?.message || "La vérification n'a pas pu être faite : PAM ne répond pas." };
    }

    if (testNumber !== this.testNumber) return;
    if (!this.edit && result.status === "connected") this.fill(result);
    this.connection = result;
    this.testing = false;
  }

  async testConnection() {
    const { data } = await testBuildingConnectionRequest({
      apiUrl: this.building.apiUrl,
      ...(this.token && { tokenToUse: this.token }),
      ...(this.usesStoredToken && { buildingId: this.buildingSelected.id }),
    });
    return data;
  }

  // what the administrator typed is kept, the values of a former check are replaced
  fill(result: any) {
    for (const key of FOUND_FIELDS) {
      if (!this.building[key] || this.building[key] === this.found[key]) this.building[key] = result[key];
    }
    this.found = result;
    this.building.apiUrl = result.apiUrl;
    this.indicatorProfiles = result.indicatorProfiles;
    if (!this.indicatorProfiles.includes(this.building.cpProfileName)) this.building.cpProfileName = "";
  }

  save() {
    if (this.saving || this.locked || !(this.$refs.form as any).validate()) return;

    const location = this.addressPosition && { location: this.addressPosition };
    if (!this.edit) {
      const data = { ...this.building, ...location, cpProfileName: this.building.cpProfileName || "" }; // null once cleared
      return this.$emit("save", { portofolioId: this.portofolioSelected.id, data });
    }

    const data = { ...this.building, ...location, ...(this.token && { tokenToUse: this.token }) };
    this.$emit("edit", { portofolioId: this.portofolioSelected.id, buildingId: this.buildingSelected.id, data });
  }
}

export default AddBuilding;
</script>

<style scoped lang="scss">
.building-card {
  width: calc(100% - 24px);
  height: calc(100% - 24px);
  margin: 12px;
  padding: 16px;
  border-radius: 10px !important;
  display: flex;
  flex-direction: column;
  color: #14202c;
}

.card-header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 16px;
  padding-bottom: 16px;
}

.card-title {
  font-weight: bold;
  font-size: 1.2em;
  text-transform: uppercase;
}

.card-subtitle {
  color: #5e6b78;
}

.card-content {
  flex: 1;
  min-height: 0;
  overflow: auto;

  section {
    max-width: 900px;
    margin: 0 auto 24px;
  }

  h3 {
    font-size: 1em;
    margin-bottom: 12px;
  }
}

.fields {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
  gap: 16px;
  padding-top: 4px;

  .wide {
    grid-column: 1 / -1;
  }
}

.stored-token,
.connection {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 12px;
}

.keep-token {
  font-size: 0.85em;
}

.check-hint {
  color: #5e6b78;
  font-size: 0.85em;
}

.no-address {
  padding: 8px 16px;
  color: #5e6b78;
}

.connection-result {
  display: flex;
  align-items: center;
  gap: 8px;
}

.dot {
  width: 8px;
  height: 8px;
  flex-shrink: 0;
  border-radius: 50%;
  background: #c62828;

  &.connected {
    background: #2e9e5b;
  }

  &.denied {
    background: #d97706;
  }
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid #e4ecef;
}

.button.v-btn--disabled {
  opacity: 0.4;
}

.save-error {
  flex: 1;
  min-width: 200px;
  color: #b3261e;
}
</style>
