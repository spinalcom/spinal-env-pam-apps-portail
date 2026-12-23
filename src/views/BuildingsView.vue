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


<template>
  <div class="buildings-page" :class="{ mobile: isMobile }">
    <div v-if="!portofolios" class="page-state">
      <template v-if="portofoliosError">
        <v-icon size="40" color="#14202c60">mdi-cloud-alert-outline</v-icon>
        <span>La liste des bâtiments n'a pas pu être lue.</span>
        <button type="button" class="state-btn" @click="getPortofolios">Réessayer</button>
      </template>
      <v-progress-circular v-else indeterminate color="#14202c" />
    </div>

    <template v-else>
      <div class="panel">
        <div class="panel-top">
          <div class="title-row">
            <h3>Mes bâtiments <span class="count">{{ allBuildings.length }}</span></h3>
            <CategoryTabs v-model="view" :items="views" />
          </div>
          <div class="filters">
            <label class="search-box">
              <v-icon small color="#5e6b78">mdi-magnify</v-icon>
              <input v-model="search" type="search" placeholder="Rechercher un nom ou une adresse"
                aria-label="Rechercher un bâtiment" />
            </label>
            <v-select v-if="groups.length > 1" v-model="portofolioId" class="portofolio-filter"
              :items="portofolioItems" outlined dense hide-details aria-label="Filtrer par portefeuille" />
          </div>
        </div>

        <div class="panel-content">
          <div v-if="allBuildings.length === 0" class="page-state">
            <v-icon size="40" color="#14202c60">mdi-office-building-outline</v-icon>
            <span>Aucun bâtiment ne vous est attribué pour l'instant.</span>
          </div>
          <div v-else-if="filteredGroups.length === 0" class="page-state">
            <span>Aucun bâtiment ne correspond à votre recherche.</span>
            <button type="button" class="state-btn" @click="resetFilters">Effacer les filtres</button>
          </div>
          <BuildingMap v-else-if="view === 'map'" :buildings="filteredBuildings" :selectedId="selectedId"
            @select="selectedId = $event" />
          <BuildingList v-else :groups="filteredGroups" :liveInfo="liveInfo" :selectedId="selectedId"
            :openingId="openingId" @select="selectedId = $event.id" @open="openPortal" />
        </div>
      </div>

      <div v-if="!isMobile || selectedBuilding" class="details">
        <BuildingDetails :building="selectedBuilding" :status="selectedStatus" :indicators="selectedIndicators"
          :opening="!!selectedBuilding && openingId === selectedBuilding.id" :isMobile="isMobile" @open="openPortal"
          @refresh="refresh" @close="selectedId = ''" />
      </div>
    </template>

    <v-snackbar v-model="notice.show" :color="notice.color" :timeout="8000">{{ notice.message }}</v-snackbar>
  </div>
</template>

<script>
import { mapActions, mapState } from "vuex";
import { CategoryTabs } from "../../global-components/CategoryTabs";
import BuildingDetails from "../components/buildings/BuildingDetails.vue";
import BuildingList from "../components/buildings/BuildingList.vue";
import { getBuildingIndicators, getBuildingInfo, openBuildingPortal } from "../requests/building";
import { filterGroups, forEachLimited, groupBuildings, statusFromDetail, uniqueBuildings } from "../utils/buildings";

const SIMULTANEOUS_READS = 5;
const NO_INDICATORS = { status: "ready", items: [] };

export default {
  name: "BuildingsView",
  components: {
    BuildingDetails,
    BuildingList,
    // the map library is heavy: loaded only when the map is shown
    BuildingMap: () => import("../components/buildings/BuildingMap.vue"),
    CategoryTabs,
  },
  props: {
    isMobile: { type: Boolean, default: false },
  },
  data() {
    return {
      views: [
        { id: "list", name: "Liste", icon: "mdi-format-list-bulleted" },
        { id: "map", name: "Carte", icon: "mdi-map-outline" },
      ],
      view: "list",
      search: "",
      portofolioId: "",
      selectedId: "",
      openingId: "",
      liveInfo: {}, // { [buildingId]: { status, info } }
      indicators: {}, // { [buildingId]: { status, items } }
      notice: { show: false, message: "", color: "" },
    };
  },
  computed: {
    ...mapState("appDataStore", ["portofolios", "portofoliosError"]),
    groups() {
      return groupBuildings(this.portofolios);
    },
    allBuildings() {
      return uniqueBuildings(this.groups);
    },
    filteredGroups() {
      return filterGroups(this.groups, this.search, this.portofolioId);
    },
    filteredBuildings() {
      return uniqueBuildings(this.filteredGroups);
    },
    portofolioItems() {
      return [
        { text: "Tous les portefeuilles", value: "" },
        ...this.groups.map(({ id, name }) => ({ text: name, value: id })),
      ];
    },
    selectedBuilding() {
      const building = this.allBuildings.find(({ id }) => id === this.selectedId);
      if (!building) return null;
      const live = this.liveInfo[building.id];
      return { ...building, ...(live && live.info) };
    },
    selectedStatus() {
      const live = this.liveInfo[this.selectedId];
      return live ? live.status : "loading";
    },
    selectedIndicators() {
      if (this.selectedStatus === "loading") return { status: "loading", items: [] };
      return this.indicators[this.selectedId] || NO_INDICATORS;
    },
  },
  watch: {
    allBuildings: {
      immediate: true,
      handler(buildings) {
        const toRead = buildings.filter(({ id }) => !this.liveInfo[id]);
        toRead.forEach(({ id }) => this.$set(this.liveInfo, id, { status: "loading", info: null }));
        forEachLimited(toRead, SIMULTANEOUS_READS, this.readBuilding);
      },
    },
    selectedId: "readIndicators",
    selectedStatus: "readIndicators",
  },
  methods: {
    ...mapActions("appDataStore", ["getPortofolios"]),
    async readBuilding({ id }) {
      try {
        const info = await getBuildingInfo(id);
        this.$set(this.liveInfo, id, { status: statusFromDetail(info.detail), info });
      } catch (error) {
        this.$set(this.liveInfo, id, { status: "offline", info: null });
      }
    },
    /** the indicators of the selected building, read once, and only when it answers */
    async readIndicators() {
      const building = this.selectedBuilding;
      if (!building || this.selectedStatus !== "online" || this.indicators[building.id]) return;

      this.$set(this.indicators, building.id, { status: "loading", items: [] });
      try {
        const items = await getBuildingIndicators(building);
        this.$set(this.indicators, building.id, { status: "ready", items });
      } catch (error) {
        this.$set(this.indicators, building.id, { status: "error", items: [] });
      }
    },
    refresh(building) {
      this.$delete(this.indicators, building.id);
      this.$set(this.liveInfo, building.id, { status: "loading", info: null });
      return this.readBuilding(building);
    },
    async openPortal(building) {
      if (this.openingId) return;
      this.openingId = building.id;
      this.notice.show = false;
      try {
        const signedIn = await openBuildingPortal(building.id);
        if (!signedIn) this.notify(`Connectez-vous sur le portail de ${building.name} : votre session PAM ne peut pas y être ouverte.`, "#14202c");
      } catch (error) {
        const reason = error?.response?.data?.message;
        this.notify(reason ? `${building.name} : ${reason}.` : `Le portail de ${building.name} n'a pas pu être ouvert.`, "#b3261e");
      } finally {
        this.openingId = "";
      }
    },
    notify(message, color) {
      this.notice = { show: true, message, color };
    },
    resetFilters() {
      this.search = "";
      this.portofolioId = "";
    },
  },
};
</script>

<style scoped>
.buildings-page {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  gap: 10px;
  padding: 0 10px 10px;
  color: #14202c;
}

.panel {
  flex: 1 1 50%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  border-radius: 7px;
  background-color: #ffffff;
  box-shadow: 0px 1px 3px rgba(20, 32, 44, 0.1), 0px 1px 2px rgba(20, 32, 44, 0.06);
  overflow: hidden;
}

.details {
  flex: 1 1 50%;
  min-width: 0;
}

.panel-top {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  border-bottom: 1px solid #14202c1a;
}

.title-row,
.filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.title-row {
  justify-content: space-between;
}

.title-row h3 {
  font-size: 1.2em;
  font-weight: bold;
}

.count {
  margin-left: 4px;
  color: #5e6b78;
  font-weight: 500;
}

.search-box {
  flex: 1 1 200px;
  height: 40px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
  border: 1px solid #d9e1e5;
  border-radius: 7px;
}

.search-box:focus-within {
  border-color: #6aa0ad;
  box-shadow: 0 0 0 3px rgba(106, 160, 173, 0.15);
}

.search-box input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  color: #14202c;
  font-size: 14px;
}

.portofolio-filter {
  flex: 1 1 180px;
  max-width: 260px;
}

.panel-content {
  position: relative;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 12px;
}

.page-state {
  width: 100%;
  height: 100%;
  min-height: 200px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #5e6b78;
  text-align: center;
}

.state-btn {
  height: 38px;
  padding: 0 16px;
  border: 1px solid #14202c;
  border-radius: 5px;
  background-color: #ffffff;
  color: #14202c;
  font-weight: 500;
}

.mobile .portofolio-filter {
  max-width: none;
}

/* on a phone, the details cover the list */
.mobile .details {
  position: absolute;
  inset: 0 10px 10px;
  z-index: 2;
}
</style>
