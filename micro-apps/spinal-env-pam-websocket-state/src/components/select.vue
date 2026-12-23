<!--
Copyright 2023 SpinalCom - www.spinalcom.com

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
Choice of the building whose websocket is monitored: a list of the buildings, grouped by portfolio.
It replaces the space selector, removed from the PAM micro-apps.
-->
<template>
  <div class="building-select" v-if="portofolios">
    <v-autocomplete v-model="selectedId"
                    :items="items"
                    item-text="name"
                    item-value="id"
                    label="Bâtiment"
                    placeholder="Sélectionnez un bâtiment"
                    prepend-inner-icon="mdi-office-building-outline"
                    no-data-text="Aucun bâtiment dans les portefeuilles"
                    outlined
                    dense
                    hide-details
                    background-color="#ffffff"
                    @change="selectBuilding" />
  </div>
</template>

<script>
import { SELECT_BUILDING } from '../store/constants';

export default {
  props: {
    portofolios: {},
    isMobile: { type: Boolean, default: false },
  },
  data() {
    return { selectedId: null };
  },
  computed: {
    // [{ header: portfolio }, building, building, { header: portfolio }, ...]
    items() {
      return (this.portofolios || []).reduce((items, portofolio) => {
        const buildings = portofolio.buildings || [];
        if (buildings.length === 0) return items;
        items.push({ header: portofolio.name });
        for (const building of buildings) {
          items.push({ name: building.name, id: building.id, portofolioId: portofolio.id });
        }
        return items;
      }, []);
    },
  },
  watch: {
    // the store selects the first building on load: the list shows the building the store holds
    '$store.state.selectedBuilding': {
      immediate: true,
      handler(building) {
        this.selectedId = building ? building.id || building.staticId : null;
      },
    },
  },
  methods: {
    selectBuilding(id) {
      const building = this.items.find((item) => item.id === id);
      if (!building) return;
      this.$store.commit(SELECT_BUILDING, {
        name: building.name,
        id: building.id,
        staticId: building.id,
        parents: [building.portofolioId],
        type: 'building',
      });
    },
  },
};
</script>

<style scoped>
.building-select {
  width: 420px;
  max-width: 100%;
}
</style>
