<!-- Form of an application profile: the buildings and the API routes it gives access to, chosen in each portfolio. -->
<template>
  <v-card class="profile-card" elevation="4">
    <div class="card-header">
      <v-btn rounded outlined color="#14202c" :disabled="saving" @click="$emit('goBack')">
        <v-icon left>mdi-arrow-left-thin</v-icon>
        Retour
      </v-btn>
      <div class="card-title">{{ edit ? "Modifier le profil d'application" : "Ajouter un profil d'application" }}</div>
    </div>

    <div class="filters">
      <v-text-field dense outlined hide-details label="Nom du profil *" :autofocus="!edit" v-model.trim="profileName" :disabled="saving" />
      <v-text-field dense outlined clearable hide-details label="Rechercher un bâtiment ou une route" prepend-inner-icon="mdi-magnify"
                    v-model="search" />
    </div>

    <div class="card-content">
      <div class="empty" v-if="allPortofolios.length === 0">Aucun portefeuille : créez-en un dans la gestion des bâtiments.</div>
      <div class="empty" v-else-if="visiblePortofolios.length === 0">Aucun bâtiment ni aucune route ne correspond à votre recherche.</div>

      <section v-for="portofolio in visiblePortofolios" :key="portofolio.id" class="portofolio">
        <div class="portofolio-header">
          <v-icon small color="#14202c">mdi-briefcase-outline</v-icon>
          <span class="portofolio-name">{{ portofolio.name }}</span>
        </div>

        <template v-if="!searched || portofolio.buildings.length > 0">
          <div class="section-header">
            <v-checkbox hide-details class="check" color="#14202c" :input-value="isWhole(portofolio.id, 'buildings', portofolio.buildings)"
                        :indeterminate="isPartial(portofolio.id, 'buildings', portofolio.buildings)" :disabled="saving || portofolio.buildings.length === 0"
                        :aria-label="`Tous les bâtiments de ${portofolio.name}`" @change="toggle(portofolio.id, 'buildings', portofolio.buildings)" />
            <span class="section-name">Bâtiments</span>
            <span class="count" :class="{ some: selection[portofolio.id].buildings.length > 0 }">
              {{ selection[portofolio.id].buildings.length }} / {{ portofolio.buildingsCount }}
            </span>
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
          <div class="nothing" v-if="portofolio.buildingsCount === 0">Ce portefeuille n'a pas de bâtiment.</div>
        </template>

        <template v-if="!searched || portofolio.apis.length > 0">
          <div class="section-header">
            <v-checkbox hide-details class="check" color="#14202c" :input-value="isWhole(portofolio.id, 'apis', portofolio.apis)"
                        :indeterminate="isPartial(portofolio.id, 'apis', portofolio.apis)" :disabled="saving || portofolio.apis.length === 0"
                        :aria-label="`Toutes les routes d'API de ${portofolio.name}`" @change="toggle(portofolio.id, 'apis', portofolio.apis)" />
            <span class="section-name">Routes d'API du portefeuille</span>
            <span class="count" :class="{ some: selection[portofolio.id].apis.length > 0 }">
              {{ selection[portofolio.id].apis.length }} / {{ portofolio.apisCount }}
            </span>
          </div>
          <div class="nothing" v-if="portofolio.apisCount === 0">
            Ce portefeuille n'a pas de route d'API utilisable par une application.
          </div>

          <div v-for="group in portofolio.groups" :key="group.name" class="group">
            <div class="group-header">
              <v-checkbox hide-details class="check" color="#14202c" :input-value="isWhole(portofolio.id, 'apis', group.apis)"
                          :indeterminate="isPartial(portofolio.id, 'apis', group.apis)" :disabled="saving"
                          :aria-label="`Toutes les routes ${group.name} de ${portofolio.name}`" @change="toggle(portofolio.id, 'apis', group.apis)" />
              <button type="button" class="group-button" :aria-expanded="String(isOpen(portofolio.id, group.name))"
                      @click="openOrClose(portofolio.id, group.name)">
                <span class="group-name">{{ group.name }}</span>
                <span class="group-count">{{ countChosen(portofolio.id, "apis", group.apis) }} / {{ group.apis.length }}</span>
                <v-icon small color="#5e6b78">{{ isOpen(portofolio.id, group.name) ? "mdi-chevron-up" : "mdi-chevron-down" }}</v-icon>
              </button>
            </div>
            <template v-if="isOpen(portofolio.id, group.name)">
              <v-checkbox v-for="api in group.apis" :key="api.id" hide-details class="choice route" color="#14202c"
                          :value="api.id" v-model="selection[portofolio.id].apis" :disabled="saving">
                <template #label>
                  <span class="method">{{ api.method }}</span>
                  <span class="route-path">{{ api.route || api.name }}</span>
                </template>
              </v-checkbox>
            </template>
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
import { initialSelection, ISelection, offeredRoutes, routeGroups, toAuthorize } from "../utils/authorization";

type Kind = "buildings" | "apis";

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
  openGroups: string[] = [];

  created() {
    this.profileName = this.edit ? this.profileSelected.name : "";
    this.selection = initialSelection(this.allPortofolios, this.edit ? this.profileSelected : undefined);
  }

  get allPortofolios(): any[] {
    return this.portofolios || [];
  }

  get searched(): string {
    return searchable(this.search).trim();
  }

  // buildings, apis and groups: those that match the search
  get visiblePortofolios(): any[] {
    return this.allPortofolios
      .map((portofolio) => {
        const allBuildings = portofolio.buildings || [];
        const allApis = offeredRoutes(portofolio.apis);
        const buildings = allBuildings.filter(({ name, address }: any) => searchable(`${name} ${address}`).includes(this.searched));
        const apis = allApis.filter(({ method, route, name, tag }: any) => searchable(`${method} ${route || name} ${tag}`).includes(this.searched));
        return {
          id: portofolio.id,
          name: portofolio.name,
          buildings,
          buildingsCount: allBuildings.length,
          apis,
          apisCount: allApis.length,
          groups: routeGroups(apis),
        };
      })
      .filter(({ buildings, apis }) => !this.searched || buildings.length + apis.length > 0);
  }

  countChosen(portofolioId: string, kind: Kind, items: any[]): number {
    const chosen = new Set(this.selection[portofolioId][kind]);
    return items.filter(({ id }) => chosen.has(id)).length;
  }

  isWhole(portofolioId: string, kind: Kind, items: any[]): boolean {
    return items.length > 0 && this.countChosen(portofolioId, kind, items) === items.length;
  }

  isPartial(portofolioId: string, kind: Kind, items: any[]): boolean {
    return this.countChosen(portofolioId, kind, items) > 0 && !this.isWhole(portofolioId, kind, items);
  }

  // ticks or unticks the items shown: with a search, the others keep their state
  toggle(portofolioId: string, kind: Kind, items: any[]) {
    const shown = items.map(({ id }) => id);
    const others = this.selection[portofolioId][kind].filter((id) => !shown.includes(id));
    this.selection[portofolioId][kind] = this.isWhole(portofolioId, kind, items) ? others : [...others, ...shown];
  }

  isOpen(portofolioId: string, group: string): boolean {
    return this.searched.length > 0 || this.openGroups.includes(`${portofolioId}/${group}`);
  }

  openOrClose(portofolioId: string, group: string) {
    const key = `${portofolioId}/${group}`;
    this.openGroups = this.openGroups.includes(key) ? this.openGroups.filter((el) => el !== key) : [...this.openGroups, key];
  }

  count(kind: Kind): number {
    return Object.values(this.selection).reduce((total, chosen) => total + chosen[kind].length, 0);
  }

  get hasSelection(): boolean {
    return this.count("buildings") + this.count("apis") > 0;
  }

  // an existing profile may lose all its accesses, a new one needs at least one
  get canSave(): boolean {
    return this.profileName.length > 0 && (this.edit || this.hasSelection);
  }

  get summary(): string {
    if (!this.profileName) return "Donnez un nom au profil.";
    if (!this.hasSelection) return this.edit ? "Ce profil n'aura plus aucun accès." : "Choisissez au moins un bâtiment ou une route.";

    return `${plural(this.count("buildings"), "bâtiment")} et ${plural(this.count("apis"), "route")} d'API dans ce profil`;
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
.nothing {
  color: #5e6b78;
  font-size: 0.85em;
}

.nothing {
  padding: 10px 12px 10px 44px;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-top: 1px solid #e4ecef;
}

.section-name {
  flex: 1;
  min-width: 0;
  color: #5e6b78;
  font-size: 0.9em;
  font-weight: bold;
}

// under their section, whose checkbox they are aligned after
.choice,
.group-header {
  padding-left: 36px;
}

.group-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-right: 12px;
  border-top: 1px solid #e4ecef;
}

.group-button {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 0;
  text-align: left;
}

.group-name {
  flex: 1;
  min-width: 0;
}

.group-count {
  color: #5e6b78;
  font-size: 0.85em;
}

.choice.route {
  padding-left: 60px;
}

.method {
  width: 62px;
  flex-shrink: 0;
  color: #5e6b78;
  font-size: 0.8em;
  font-weight: bold;
}

.route-path {
  min-width: 0;
  overflow-wrap: anywhere;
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
