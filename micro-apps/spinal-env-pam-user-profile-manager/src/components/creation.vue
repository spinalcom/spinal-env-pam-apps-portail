<!-- Form of a user profile: the buildings (and applications) it gives access to, chosen in each portfolio. -->
<template>
  <v-card class="profile-card" elevation="4">
    <div class="card-header">
      <v-btn rounded outlined color="#14202c" :disabled="saving" @click="$emit('goBack')">
        <v-icon left>mdi-arrow-left-thin</v-icon>
        Retour
      </v-btn>
      <div class="card-title">{{ edit ? "Modifier le profil d'utilisateur" : "Ajouter un profil d'utilisateur" }}</div>
    </div>

    <div class="filters">
      <v-text-field dense outlined hide-details label="Nom du profil *" :autofocus="!edit" v-model.trim="profileName" :disabled="saving" />
      <v-text-field dense outlined clearable hide-details label="Rechercher un bâtiment" prepend-inner-icon="mdi-magnify"
                    v-model="search" />
    </div>

    <div class="card-content">
      <div class="empty" v-if="allPortofolios.length === 0">Aucun portefeuille : créez-en un dans la gestion des bâtiments.</div>
      <div class="empty" v-else-if="visiblePortofolios.length === 0">Aucun bâtiment ne correspond à votre recherche.</div>

      <section v-for="portofolio in visiblePortofolios" :key="portofolio.id" class="portofolio">
        <div class="portofolio-header">
          <v-checkbox hide-details class="check" color="#14202c" :input-value="isWhole(portofolio)" :indeterminate="isPartial(portofolio)"
                      :disabled="saving || portofolio.all.length === 0"
                      :aria-label="`Tous les bâtiments de ${portofolio.name}`" @change="toggleAll(portofolio)" />
          <v-icon small color="#14202c">mdi-briefcase-outline</v-icon>
          <span class="portofolio-name">{{ portofolio.name }}</span>
          <span class="count" :class="{ some: selection[portofolio.id].buildings.length > 0 }">{{ countText(portofolio) }}</span>
        </div>

        <v-checkbox v-for="building in portofolio.buildings" :key="building.id" hide-details class="choice" color="#14202c"
                    :value="building.id" v-model="selection[portofolio.id].buildings" :disabled="saving">
          <template #label>
            <span class="choice-text">
              <span>{{ building.name }}</span>
              <span class="choice-address" v-if="building.address">{{ building.address }}</span>
            </span>
          </template>
        </v-checkbox>
        <div class="no-building" v-if="portofolio.all.length === 0">Ce portefeuille n'a pas de bâtiment.</div>

        <template v-if="portofolio.apps.length > 0">
          <div class="apps-title">Applications du portefeuille</div>
          <div class="apps">
            <v-checkbox v-for="app in portofolio.apps" :key="app.id" hide-details class="choice" color="#14202c" :label="app.name"
                        :value="app.id" v-model="selection[portofolio.id].apps" :disabled="saving" />
          </div>
        </template>
      </section>
    </div>

    <div class="card-footer">
      <div class="summary" :class="{ failed: error }" role="status" aria-live="polite">{{ error || summary }}</div>
      <v-btn outlined color="#14202c" :disabled="saving" @click="$emit('goBack')">Annuler</v-btn>
      <v-btn class="button" color="#14202c" :dark="canSave" :disabled="!canSave" :loading="saving" @click="save">
        <v-icon left>mdi-content-save-outline</v-icon>
        Enregistrer
      </v-btn>
    </div>
  </v-card>
</template>

<script lang="ts">
import Vue from "vue";
import { Component, Prop } from "vue-property-decorator";
import { State } from "vuex-class";
import { initialSelection, ISelection, toAuthorize } from "../utils/authorization";

const plural = (count: number, word: string) => `${count} ${word}${count > 1 ? "s" : ""}`;
const searchable = (text: string) => (text || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

@Component({})
class CreationComponent extends Vue {
  @Prop() edit!: boolean;
  @Prop() profileSelected!: any;
  @Prop() saving!: boolean;
  @Prop() error!: string;

  @State portofolios!: any[];

  profileName: string = "";
  search: string = "";
  selection: ISelection = {};

  created() {
    this.profileName = this.edit ? this.profileSelected.name : "";
    this.selection = initialSelection(this.allPortofolios, this.edit ? this.profileSelected : undefined);
  }

  get allPortofolios(): any[] {
    return this.portofolios || [];
  }

  // all: every building of the portfolio; buildings: those that match the search
  get visiblePortofolios(): any[] {
    const search = searchable(this.search).trim();
    return this.allPortofolios
      .map((portofolio) => {
        const all = portofolio.buildings || [];
        const buildings = all.filter(({ name, address }: any) => searchable(`${name} ${address}`).includes(search));
        return { id: portofolio.id, name: portofolio.name, all, buildings, apps: search ? [] : portofolio.apps || [] };
      })
      .filter(({ buildings }) => !search || buildings.length > 0);
  }

  isWhole({ id, all }: any): boolean {
    return all.length > 0 && all.every((building: any) => this.selection[id].buildings.includes(building.id));
  }

  isPartial(portofolio: any): boolean {
    return this.selection[portofolio.id].buildings.length > 0 && !this.isWhole(portofolio);
  }

  toggleAll(portofolio: any) {
    this.selection[portofolio.id].buildings = this.isWhole(portofolio) ? [] : portofolio.all.map(({ id }: any) => id);
  }

  countText({ id, all }: any): string {
    return `${this.selection[id].buildings.length} / ${plural(all.length, "bâtiment")}`;
  }

  get hasSelection(): boolean {
    return Object.values(this.selection).some(({ buildings, apps }) => buildings.length + apps.length > 0);
  }

  // an existing profile may lose all its accesses, a new one needs at least one
  get canSave(): boolean {
    return this.profileName.length > 0 && (this.edit || this.hasSelection);
  }

  get summary(): string {
    if (!this.profileName) return "Donnez un nom au profil.";
    if (!this.hasSelection) return this.edit ? "Ce profil n'aura plus accès à aucun bâtiment." : "Choisissez au moins un bâtiment.";

    const chosen = Object.values(this.selection).filter(({ buildings }) => buildings.length > 0);
    const count = chosen.reduce((total, { buildings }) => total + buildings.length, 0);
    return `${plural(count, "bâtiment")} autorisé${count > 1 ? "s" : ""} dans ${plural(chosen.length, "portefeuille")}`;
  }

  save() {
    if (this.saving || !this.canSave) return;

    const profile = this.edit ? this.profileSelected : undefined;
    const data = { name: this.profileName, authorize: toAuthorize(this.allPortofolios, this.selection, profile) };
    if (this.edit) this.$emit("edit", { profileId: profile.id, data });
    else this.$emit("create", data);
  }
}

export default CreationComponent;
</script>

<style lang="scss" scoped>
.profile-card {
  width: 100%;
  height: calc(100vh - 24px); // the page without its margins: the list scrolls, the buttons stay in view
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

.filters {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
  gap: 12px 16px;
  padding: 4px 0 16px;
}

.card-content {
  flex: 1;
  min-height: 0;
  overflow: auto;
}

.empty {
  padding: 40px 0;
  text-align: center;
  color: #5e6b78;
}

.portofolio {
  margin-bottom: 16px;
  border: 1px solid #e4ecef;
  border-radius: 8px;
  overflow: hidden;
}

.portofolio-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: #f3f6f7;
}

.portofolio-name {
  flex: 1;
  min-width: 0;
  font-weight: bold;
}

.count {
  padding: 2px 10px;
  border-radius: 20px;
  background: #e4ecef;
  color: #5e6b78;
  font-size: 0.85em;
  white-space: nowrap;

  &.some {
    background: #d9f2f5;
    color: #14202c;
    font-weight: bold;
  }
}

.choice {
  margin: 0;
  padding: 8px 12px;
  border-top: 1px solid #e4ecef;

  &:hover {
    background: #f8fbfb;
  }

  // the whole line can be clicked
  ::v-deep .v-input__slot,
  ::v-deep .v-label {
    margin: 0;
    color: #14202c;
  }

  ::v-deep .v-label {
    flex: 1;
  }
}

.choice-text {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.choice-address,
.no-building {
  color: #5e6b78;
  font-size: 0.85em;
}

.no-building {
  padding: 10px 12px;
}

.apps-title {
  padding: 10px 12px 4px;
  border-top: 1px solid #e4ecef;
  color: #5e6b78;
  font-size: 0.85em;
  font-weight: bold;
}

.apps {
  display: flex;
  flex-wrap: wrap;
  padding-bottom: 6px;

  .choice {
    border-top: none;
    padding: 4px 12px;
  }
}

.check {
  margin: 0;
  padding: 0;
  flex-shrink: 0;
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

.summary {
  flex: 1;
  min-width: 200px;
  color: #5e6b78;

  &.failed {
    color: #b3261e;
  }
}

.button.v-btn--disabled {
  opacity: 0.4;
}
</style>
