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
  <div class="grid-component-container" :class="{ 'grid-component-mobile': isMobile }">
    <div class="grid-component-top">
      <div class="header-topBar">
        <h3>Liste des applications</h3>
        <button v-if="appsManager" class="add-app-btn" type="button" title="Ajouter une application"
          @click="openAppsManager">
          <v-icon color="#14202C" small>mdi-plus</v-icon>
        </button>
      </div>
      <div class="search-container">
        <div class="search-box">
          <v-icon class="search-icon">mdi-magnify</v-icon>
          <input v-model="searchQuery" type="text" placeholder="Rechercher une application..."
            class="search-input" />
          <v-icon v-if="searchQuery" class="search-clear" small @click="searchQuery = ''">mdi-close</v-icon>
        </div>
      </div>
    </div>

    <div class="categories-app">
      <div v-for="category in filteredCategories" :key="category.id" class="grid-component-item-container">
        <div class="grid-component-item-header" @click="toggleCategory(category.id)">
          <div class="category-icon">
            <v-icon :color="isOpened(category.id) ? '#14202C' : '#14202c98'">
              {{ categoryIcon(category) }}
            </v-icon>
          </div>
          <span class="category-name">{{ categoryLabel(category) }}</span>
          <v-icon class="grid-component-item-header-chevron" :class="{ collapsed: isOpened(category.id) }">
            mdi-chevron-right
          </v-icon>
        </div>
        <div v-show="isOpened(category.id)" class="grid-component-item">
          <div v-for="app in category.apps" :key="category.id + '_' + app.id" class="grid-component-item-card">
            <ApplicationCard :data="app" :isSelected="!!selectedApp && selectedApp.id === app.id"
              :isFavorite="isFavorite(app)" @select="$emit('select-app', app)"
              @addAppToFavoris="$emit('addAppToFavoris', $event)" />
          </div>
          <div v-if="category.apps.length === 0" class="empty-category">Aucune application</div>
        </div>
      </div>
      <div v-if="filteredCategories.length === 0" class="empty-category">Aucune application</div>
    </div>
  </div>
</template>

<script>
import ApplicationCard from "./applicationCard.vue";
import { FAVORITE_CATEGORY_ID, isFavoriteApp, openApp, splitName } from "../utils/appNavigation";

export default {
  name: "GridComponent",
  components: { ApplicationCard },
  props: {
    /** [{ id, name, apps }] */
    categories: { type: Array, default: () => [] },
    favoriteApps: { type: Array, default: () => [] },
    selectedApp: { type: Object, default: null },
    isMobile: { type: Boolean, default: false },
  },
  data() {
    return { searchQuery: "", openedCategories: [] };
  },
  computed: {
    normalizedQuery() {
      return this.searchQuery.trim().toLowerCase();
    },
    filteredCategories() {
      const query = this.normalizedQuery;
      const categories = this.categories.filter(
        (category) => category.id !== FAVORITE_CATEGORY_ID || category.apps.length > 0
      );
      if (!query) return categories;
      return categories
        .map((category) => ({
          ...category,
          apps: category.apps.filter((app) =>
            `${category.name} ${app.name} ${(app.tags || []).join(" ")}`.toLowerCase().includes(query)
          ),
        }))
        .filter((category) => category.apps.length > 0);
    },
    appsManager() {
      for (const category of this.categories) {
        const app = category.apps.find((item) => /apps-manager$/.test(item.packageName || ""));
        if (app) return app;
      }
      return null;
    },
  },
  methods: {
    isOpened(categoryId) {
      return !!this.normalizedQuery || this.openedCategories.includes(categoryId);
    },
    toggleCategory(categoryId) {
      if (this.openedCategories.includes(categoryId)) {
        this.openedCategories = this.openedCategories.filter((id) => id !== categoryId);
      } else {
        this.openedCategories = [...this.openedCategories, categoryId];
      }
    },
    isFavorite(app) {
      return isFavoriteApp(app, this.favoriteApps);
    },
    categoryLabel(category) {
      return splitName(category.name).label;
    },
    categoryIcon(category) {
      const { icon } = splitName(category.name);
      if (icon) return `mdi-${icon}`;
      return category.id === FAVORITE_CATEGORY_ID ? "mdi-star-outline" : "mdi-folder-outline";
    },
    openAppsManager() {
      openApp(this.$router, this.appsManager);
    },
  },
};
</script>

<style scoped>
.grid-component-container {
  display: flex;
  flex-direction: column;
  background: linear-gradient(to bottom, #ffffff, #e9eff1);
  border-radius: 7px;
  width: 30%;
  min-width: 300px;
  height: 100%;
  overflow: hidden;
  box-shadow: 0px 1px 3px rgba(20, 32, 44, 0.1), 0px 1px 2px rgba(20, 32, 44, 0.06);
}

.grid-component-container.grid-component-mobile {
  width: 100%;
  min-width: 0;
}

.grid-component-top {
  display: flex;
  flex-direction: column;
  width: 100%;
  padding-bottom: 10px;
  gap: 10px;
}

.header-topBar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  padding: 10px;
  background-color: #ffffff;
  border-bottom: 1px solid #14202c1a;
}

.header-topBar h3 {
  font-size: 1.2em;
  font-weight: bold;
  color: #14202c;
}

.add-app-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #14202c;
  border-radius: 5px;
  background-color: #ffffff;
}

.add-app-btn:hover {
  background-color: #f6f9f9;
}

.search-container {
  padding-inline: 10px;
  width: 100%;
}

.search-box {
  width: 100%;
  min-height: 42px;
  display: flex;
  align-items: center;
  border-radius: 8px;
  background-color: #ffffff;
  border: 1.5px solid #f6f9f9;
  padding: 0 12px;
  gap: 8px;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.search-box:focus-within {
  border-color: #6aa0ad;
  box-shadow: 0 0 0 3px rgba(106, 160, 173, 0.15);
}

.search-box .search-icon {
  color: #9eadb4;
  font-size: 20px;
}

.search-box .search-input {
  flex: 1;
  min-width: 0;
  padding: 8px 0;
  border: none;
  background: transparent;
  font-size: 13px;
  color: #14202c;
  outline: none;
}

.search-box .search-input::placeholder {
  color: #9eadb4;
}

.search-box .search-clear {
  color: #9eadb4;
  cursor: pointer;
}

.categories-app {
  width: 100%;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 10px;
  background-color: #ffffff;
}

.grid-component-item-container {
  border-radius: 7px;
}

.grid-component-item-header {
  width: 100%;
  min-height: 58px;
  text-transform: uppercase;
  font-size: 0.8em;
  font-weight: bolder;
  color: #14202c;
  padding: 5px 14px;
  white-space: nowrap;
  overflow: hidden;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 12px;
  user-select: none;
  background-color: #ffffff;
  border-bottom: 1px solid #e3e3e3;
  transition: background-color 0.2s ease;
}

.grid-component-item-header:hover {
  background-color: rgba(106, 160, 173, 0.08);
}

.category-icon {
  width: 32px;
  height: 32px;
  flex: 0 0 32px;
  padding: 5px;
  background-color: #e4fefebb;
  border-radius: 7px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.category-name {
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
}

.grid-component-item-header-chevron {
  margin-left: auto;
  transition: transform 0.3s ease;
}

.grid-component-item-header-chevron.collapsed {
  transform: rotate(180deg);
}

.grid-component-item {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 6px 8px 6px 18px;
  gap: 15px;
  margin-left: 20px;
  margin-bottom: 8px;
  background-color: #ffffff;
}

.grid-component-item::before {
  content: "";
  position: absolute;
  left: 7px;
  top: 0;
  bottom: 0;
  width: 2px;
  border-radius: 2px;
  background: #14202c25;
}

.grid-component-item-card {
  width: 100%;
  margin: 0;
  padding: 2px 0;
  position: relative;
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}

.grid-component-item-card::before {
  content: "";
  position: absolute;
  left: -11px;
  top: 40%;
  width: 14px;
  height: 2px;
  background-color: #14202c25;
  pointer-events: none;
}

.grid-component-item-card:hover {
  transform: translateY(-2px);
}

.grid-component-item-card:hover ::v-deep .app-card-main {
  box-shadow: 0 8px 18px rgba(20, 32, 44, 0.08), 0 2px 6px rgba(20, 32, 44, 0.06);
}

.grid-component-item-card:hover ::v-deep .app-card-main:not(.app-card-selected) {
  border-color: #d0dee2;
}

.empty-category {
  padding: 10px;
  font-size: 13px;
  color: #9e9e9e;
}

@media (prefers-reduced-motion: reduce) {
  .grid-component-item-card {
    transition: none;
  }
}
</style>
