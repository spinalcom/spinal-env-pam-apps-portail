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
  <div class="building-list">
    <section v-for="group in groups" :key="group.id" class="building-group">
      <h4 class="group-name">
        <v-icon small color="#14202C">mdi-briefcase-outline</v-icon>
        <span>{{ group.name }}</span>
        <span class="group-count">{{ group.rows.length }}</span>
      </h4>

      <div v-for="row in group.rows" :key="row.key" class="building-row"
        :class="{ selected: row.building.id === selectedId }">
        <button type="button" class="row-main" :aria-pressed="row.building.id === selectedId ? 'true' : 'false'"
          @click="$emit('select', row.building)">
          <span class="row-icon"><v-icon size="20" color="#14202C">mdi-office-building-outline</v-icon></span>
          <span class="row-text">
            <span class="row-name">{{ row.building.name }}</span>
            <span class="row-address">{{ row.building.address || "Adresse non renseignée" }}</span>
          </span>
          <BuildingStatus :status="statusOf(row.building)" />
        </button>
        <button type="button" class="row-open" :title="`Ouvrir le portail de ${row.building.name}`"
          :aria-label="`Ouvrir le portail de ${row.building.name}`" :disabled="openingId === row.building.id || !row.building.bosUrl"
          @click="$emit('open', row.building)">
          <v-icon small color="#14202C">mdi-open-in-new</v-icon>
        </button>
      </div>
    </section>
  </div>
</template>

<script>
import BuildingStatus from "./BuildingStatus.vue";

export default {
  name: "BuildingList",
  components: { BuildingStatus },
  props: {
    /** IBuildingGroup[] */
    groups: { type: Array, default: () => [] },
    /** { [buildingId]: { status, info } } */
    liveInfo: { type: Object, default: () => ({}) },
    selectedId: { type: String, default: "" },
    openingId: { type: String, default: "" },
  },
  methods: {
    statusOf(building) {
      const live = this.liveInfo[building.id];
      return live ? live.status : "loading";
    },
  },
};
</script>

<style scoped>
.building-group + .building-group {
  margin-top: 16px;
}

.group-name {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 4px;
  color: #14202c;
  font-size: 0.8em;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.group-count {
  padding: 1px 8px;
  border-radius: 20px;
  background-color: #e8f4f6;
  color: #3a7a87;
  font-size: 12px;
}

.building-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 6px;
  padding-right: 10px;
  border: 1px solid #e3e9ec;
  border-radius: 7px;
  background-color: #ffffff;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.building-row:hover {
  border-color: #b9cdd3;
  box-shadow: 0 4px 12px rgba(20, 32, 44, 0.07);
}

.building-row.selected {
  border-color: #14202c;
  background-color: #f6f9f9;
}

.row-main {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 0 10px 10px;
  text-align: left;
  background: transparent;
}

.row-icon {
  width: 38px;
  height: 38px;
  flex: 0 0 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 7px;
  background-color: #e4fefebb;
}

.row-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.row-name,
.row-address {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.row-name {
  color: #14202c;
  font-weight: 600;
}

.row-address {
  color: #5e6b78;
  font-size: 13px;
}

.row-open {
  width: 34px;
  height: 34px;
  flex: 0 0 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #d9e1e5;
  border-radius: 5px;
  background-color: #ffffff;
}

.row-open:hover:not(:disabled) {
  background-color: #eef3f5;
}

.row-open:disabled {
  opacity: 0.5;
}

.row-main:focus-visible,
.row-open:focus-visible {
  outline: 2px solid #6aa0ad;
  outline-offset: 2px;
}
</style>
