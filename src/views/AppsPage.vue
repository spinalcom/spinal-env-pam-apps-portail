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
  <v-container class="appContainer" fluid>
    <CategoryTabs v-if="spaces.length > 1" class="spaces" :items="spaces" :value="currentSpaceId"
      @input="selectPortofolio" />
    <div class="apps-container" :class="{ 'apps-container-mobile': isMobile }">
      <GridComponent :categories="categories" :favoriteApps="favoriteApps" :selectedApp="appExplored"
        :isMobile="isMobile" @select-app="appExplored = $event" @addAppToFavoris="addAppToFavoris" />
      <div v-if="!isMobile" class="app-info">
        <AppInfo :appInfo="appExplored" />
      </div>
    </div>

    <v-bottom-sheet v-model="showHelp">
      <template v-slot:activator="{ on, attrs }">
        <v-btn v-bind="attrs" v-on="on" elevation="2" outlined fab small color="#6aa0ad" class="help-btn">
          <v-icon>mdi-help</v-icon>
        </v-btn>
      </template>
      <v-sheet class="help-content text-center" height="200px">
        <p>Consultez toutes les données de vos bâtiments connectés.</p>
        <p>
          Vous pouvez garder en favoris une application en cliquant sur
          <span class="favorite-hint">
            <svg width="14" height="14" viewBox="0 0 8 8" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M5.54 5.54L8 4L5.54 2.46L4 0L2.46 2.46L0 4L2.46 5.54L4 8L5.54 5.54Z" fill="#ffa83d" />
            </svg>
          </span>
        </p>
      </v-sheet>
    </v-bottom-sheet>
  </v-container>
</template>

<script>
import GridComponent from "../components/gridComponent.vue";
import AppInfo from "../components/AppInfo.vue";
import { CategoryTabs } from "../../global-components/CategoryTabs";
import { mapState, mapActions } from "vuex";
import { categoriesFromFormatted } from "../utils/appNavigation";
import { isAdministration } from "../utils/buildings";

export default {
  name: "AppsPage",
  components: { GridComponent, AppInfo, CategoryTabs },
  props: {
    isMobile: { type: Boolean, default: false },
  },
  data() {
    return { appExplored: null, showHelp: false };
  },
  computed: {
    ...mapState("appDataStore", ["appsFormatted", "favoriteApps", "portofolios", "selectedPortofolio"]),
    /** the portfolios that have applications, and the administration */
    spaces() {
      return (this.portofolios || [])
        .filter((portofolio) => portofolio.apps && portofolio.apps.length > 0)
        .map((portofolio) => ({
          id: portofolio.id,
          name: portofolio.name,
          icon: isAdministration(portofolio) ? "mdi-shield-crown-outline" : "mdi-briefcase-outline",
        }));
    },
    currentSpaceId() {
      return this.selectedPortofolio ? this.selectedPortofolio.staticId : "";
    },
    categories() {
      return categoriesFromFormatted(this.appsFormatted);
    },
  },
  watch: {
    categories(categories) {
      // the application explored stays only while it is still listed (space changed)
      if (!this.appExplored) return;
      const stillListed = categories.some((category) => category.apps.some((app) => app.id === this.appExplored.id));
      if (!stillListed) this.appExplored = null;
    },
  },
  methods: {
    ...mapActions("appDataStore", ["addToFavoriteApps", "deleteFavoriteApps", "selectPortofolio"]),
    addAppToFavoris({ item, isFavorite }) {
      const ids = [item.id];
      if (isFavorite) return this.deleteFavoriteApps(ids);
      return this.addToFavoriteApps(ids);
    },
  },
};
</script>

<style scoped>
.appContainer {
  width: 100%;
  height: 100%;
  padding: 0 10px 10px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
}

.apps-container {
  width: 100%;
  flex: 1;
  min-height: 0;
  display: flex;
  gap: 10px;
  overflow: auto;
}

.app-info {
  flex: 1;
  min-width: 0;
  height: 100%;
  border-radius: 7px;
}

.help-btn {
  position: fixed;
  bottom: 20px;
  right: 20px;
  background-color: #ffffff;
}

.help-content {
  display: flex;
  flex-direction: column;
  height: 100%;
  justify-content: center;
}

.favorite-hint {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: 1px solid #d9e1e5;
  border-radius: 5px;
  vertical-align: middle;
}
</style>
