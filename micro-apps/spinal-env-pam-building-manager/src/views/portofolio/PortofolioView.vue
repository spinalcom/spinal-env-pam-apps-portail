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

<!--
List of all the portfolios of PAM, in the style of the bos_config portal: one card, a search, and for
each portfolio its buildings, the number of its API routes and applications, and its actions.
-->
<template>
  <v-card class="portofolio-card" elevation="4">
    <div class="card-header">
      <div class="card-title">Liste des portefeuilles</div>

      <div class="card-tools">
        <div class="searchDiv">
          <v-text-field v-model.trim="searchText"
                        solo
                        flat
                        dense
                        hide-details
                        clearable
                        prepend-inner-icon="mdi-magnify"
                        label="Rechercher un portefeuille ou un bâtiment" />
        </div>

        <v-btn class="button" color="#14202c" dark @click="addPortofolio">
          <v-icon left>mdi-plus</v-icon>
          Ajouter un portefeuille
        </v-btn>
      </div>
    </div>

    <div class="card-content">
      <v-expansion-panels v-if="filteredPortofolios.length > 0"
                          v-model="openPanels"
                          multiple
                          accordion
                          flat
                          class="portofolio-panels">
        <v-expansion-panel v-for="portofolio in filteredPortofolios" :key="portofolio.id" class="portofolio-panel">
          <v-expansion-panel-header>
            <div class="portofolio-row">
              <div class="portofolio-icon">
                <v-icon>mdi-briefcase-outline</v-icon>
              </div>

              <div class="portofolio-text">
                <div class="portofolio-name">{{ portofolio.name }}</div>

                <div class="portofolio-counts">
                <span class="count" title="Bâtiments">
                  <v-icon small>mdi-office-building-outline</v-icon>
                  {{ (portofolio.buildings || []).length }} bâtiment(s)
                </span>
                <span class="count" title="Routes d'API disponibles">
                  <v-icon small>mdi-api</v-icon>
                  {{ (portofolio.apis || []).length }} route(s)
                </span>
                <span class="count" title="Applications">
                  <v-icon small>mdi-apps</v-icon>
                  {{ (portofolio.apps || []).length }} application(s)
                </span>
                </div>
              </div>

              <div class="portofolio-actions" @click.stop>
                <v-btn small outlined color="#14202c" title="Ajouter un bâtiment à ce portefeuille"
                       @click="addBuilding(portofolio)">
                  <v-icon small left>mdi-office-building-plus-outline</v-icon>
                  Bâtiment
                </v-btn>
                <v-btn small outlined color="#14202c" title="Choisir ou importer les routes de ce portefeuille"
                       @click="editRoutes(portofolio)">
                  <v-icon small left>mdi-api</v-icon>
                  Routes
                </v-btn>
                <v-btn icon small title="Modifier ce portefeuille" @click="editPortofolio(portofolio)">
                  <v-icon small>mdi-pencil</v-icon>
                </v-btn>
                <v-btn icon small color="error" title="Supprimer ce portefeuille" @click="deletePortofolio(portofolio)">
                  <v-icon small>mdi-delete-outline</v-icon>
                </v-btn>
              </div>
            </div>
          </v-expansion-panel-header>

          <v-expansion-panel-content>
            <div class="building-list" v-if="(portofolio.buildings || []).length > 0">
              <div class="building-row" v-for="building in portofolio.buildings" :key="building.id">
                <v-icon class="building-icon">mdi-office-building-outline</v-icon>
                <div class="building-text">
                  <div class="building-name">{{ building.name }}</div>
                  <div class="building-detail">{{ building.address || building.apiUrl || "—" }}</div>
                </div>
                <div class="building-actions">
                  <v-btn icon small title="Modifier ce bâtiment" @click="editBuilding(portofolio, building)">
                    <v-icon small>mdi-pencil</v-icon>
                  </v-btn>
                  <v-btn icon small color="error" title="Retirer ce bâtiment" @click="deleteBuilding(portofolio, building)">
                    <v-icon small>mdi-delete-outline</v-icon>
                  </v-btn>
                </div>
              </div>
            </div>

            <div class="empty-buildings" v-else>
              Aucun bâtiment dans ce portefeuille.
              <a href="#" @click.prevent="addBuilding(portofolio)">Ajouter un bâtiment</a>
            </div>
          </v-expansion-panel-content>
        </v-expansion-panel>
      </v-expansion-panels>

      <div class="empty-portofolios" v-else>
        <v-icon large>mdi-briefcase-outline</v-icon>
        <template v-if="searchText">
          <div class="empty-title">Aucun portefeuille ne correspond à « {{ searchText }} ».</div>
        </template>
        <template v-else>
          <div class="empty-title">Aucun portefeuille pour l'instant.</div>
          <div>Créez-en un avec le bouton « Ajouter un portefeuille ».</div>
        </template>
      </div>
    </div>
  </v-card>
</template>

<script lang="ts">
import Vue from "vue";
import { Component, Prop } from "vue-property-decorator";
import { IBuilding, IPortofolio } from "../../interfaces/IBuilding";

@Component({})
class PortofolioView extends Vue {
  @Prop() portofolios!: IPortofolio[];

  searchText: string = "";
  openPanels: number[] = [];

  // a portfolio shows when its name or one of its buildings' names matches
  get filteredPortofolios(): IPortofolio[] {
    const list = this.portofolios || [];
    const text = (this.searchText || "").toLowerCase();
    if (!text) return list;
    return list.filter((portofolio) =>
      (portofolio.name || "").toLowerCase().includes(text) ||
      (portofolio.buildings || []).some((building: any) => (building.name || "").toLowerCase().includes(text))
    );
  }

  addPortofolio() {
    this.$emit("createPortofolio");
  }

  editPortofolio(item: IPortofolio) {
    this.$emit("editPortofolio", item);
  }

  editRoutes(item: IPortofolio) {
    this.$emit("editRoutes", item);
  }

  deletePortofolio(item: IPortofolio) {
    this.$emit("deletePortofolio", item);
  }

  addBuilding(portofolio: IPortofolio) {
    this.$emit("addBuilding", portofolio);
  }

  editBuilding(portofolio: IPortofolio, building: IBuilding) {
    this.$emit("editBuilding", { building, portofolio });
  }

  deleteBuilding(portofolio: IPortofolio, building: IBuilding) {
    this.$emit("deleteBuilding", { portofolio, building });
  }
}

export default PortofolioView;
</script>

<style scoped lang="scss">
.portofolio-card {
  width: 100%;
  height: 100%;
  padding: 16px;
  border-radius: 10px !important;
  display: flex;
  flex-direction: column;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}

.card-title {
  font-weight: bold;
  font-size: 1.2em;
  text-transform: uppercase;
  color: #14202c;
}

.card-tools {
  display: flex;
  align-items: center;
  gap: 12px;

  .searchDiv {
    width: 340px;
  }
}

.card-content {
  flex: 1;
  min-height: 0;
  overflow: auto;
}

.portofolio-panel {
  border: 1px solid #e4ecef;
  border-radius: 8px !important;
  margin-bottom: 8px;

  &::before {
    box-shadow: none !important;
  }
}

.portofolio-row {
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
}

.portofolio-icon {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  border-radius: 8px;
  background: #e4fefebb;
  display: flex;
  align-items: center;
  justify-content: center;
}

.portofolio-text {
  flex: 1;
  min-width: 0;
}

.portofolio-name {
  font-weight: bold;
  color: #14202c;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.portofolio-counts {
  display: flex;
  flex-wrap: wrap;
  column-gap: 16px;
  margin-top: 2px;
  color: #5e6b78;
  font-size: 0.85em;
  white-space: nowrap;

  .count .v-icon {
    margin-right: 4px;
  }
}

.portofolio-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-right: 8px;
}

.building-list {
  border-top: 1px solid #e4ecef;
}

.building-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 8px 10px 56px;

  & + .building-row {
    border-top: 1px solid #f0f4f5;
  }
}

.building-text {
  flex: 1;
  min-width: 0;

  .building-name {
    font-weight: 600;
    color: #14202c;
  }

  .building-detail {
    font-size: 0.85em;
    color: #7c8389;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
}

.empty-buildings {
  padding: 12px 8px 4px 56px;
  color: #5e6b78;

  a {
    margin-left: 6px;
  }
}

.empty-portofolios {
  padding: 64px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  color: #5e6b78;

  .empty-title {
    font-weight: bold;
    color: #14202c;
  }
}

</style>
