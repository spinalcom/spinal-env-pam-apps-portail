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
  <div class="nav-container">
    <div v-if="showMenu" class="spinal-backdrop" @click="showMenu = false"></div>

    <v-navigation-drawer v-model="showMenu" class="navPickerApp-drawer" fixed temporary hide-overlay
      :width="drawerWidth">
      <template v-slot:prepend>
        <div class="drawer-header">
          <div class="drawer-user-row">
            <div class="drawer-avatar">
              <v-icon color="#8AA7B4">mdi-account</v-icon>
            </div>
            <div class="drawer-user-info">
              <div class="drawer-user-name">{{ userName }}</div>
              <div class="drawer-user-email">{{ userInfo && userInfo.email }}</div>
            </div>
          </div>
          <div class="nav-home-card" title="Mes bâtiments" @click="goHome('buildings')">
            <v-icon color="#D9D9D9">mdi-city-variant-outline</v-icon>
            <span>Mes bâtiments</span>
          </div>
          <div class="nav-home-card" title="Toutes les applications" @click="goHome('applications')">
            <v-icon color="#D9D9D9">mdi-apps</v-icon>
            <span>Toutes les applications</span>
          </div>
          <div class="drawer-search-box">
            <v-icon class="drawer-search-icon">mdi-magnify</v-icon>
            <input v-model="searchQuery" class="drawer-search-input" type="text"
              placeholder="Rechercher une application..." />
            <v-icon v-if="searchQuery" class="drawer-search-clear" small @click.stop="searchQuery = ''">
              mdi-close
            </v-icon>
          </div>
        </div>
      </template>

      <div class="nav-menu-body">
        <div v-for="category in filteredCategories" :key="category.id" class="nav-category-container"
          :class="{ 'nav-category-opened': isOpened(category.id) }">
          <div class="nav-category-header" :class="{ 'selected-group': selectedCategory === category.id }"
            :title="categoryLabel(category)" @click="toggleCategory(category.id)">
            <v-icon size="22" :color="isFavoriteCategory(category) ? '#D9D9D9' : '#8aa7b4'">
              {{ categoryIcon(category) }}
            </v-icon>
            <span>{{ categoryLabel(category) }}</span>
            <v-icon class="nav-category-header-chevron" :class="{ collapsed: isOpened(category.id) }">
              mdi-chevron-up
            </v-icon>
          </div>
          <div v-show="isOpened(category.id)" class="nav-category-items">
            <div v-for="app in category.apps" :key="category.id + '_' + app.id" class="nav-app-card">
              <ApplicationCard :data="app" :isSelected="isActive(app)" :isFavorite="isFavorite(app)"
                openActionInNewTab @select="goToApp" @addAppToFavoris="addAppToFavoris" />
            </div>
          </div>
        </div>
      </div>

      <template v-slot:append>
        <div class="btn-disconnect">
          <button class="disconnect-button" type="button" @click="logOut">
            <v-icon color="#ffffff" small>mdi-logout</v-icon>
            <span>Déconnexion</span>
          </button>
        </div>
      </template>
    </v-navigation-drawer>

    <nav>
      <div ref="navPickerApp" v-ripple class="navPickerApp" :class="{ 'navPickerApp-open': showMenu }"
        @click="showMenu = !showMenu">
        <div class="navPickerApp-container">
          <div class="navPickerApp-menuIcon">
            <v-icon color="#14202C">{{ showMenu ? "mdi-close" : "mdi-menu" }}</v-icon>
          </div>
          <div class="navPickerApp-companyLogo">
            <img :src="logoSvg" alt="SpinalCom" />
          </div>
          <div v-if="!isMobile" class="navPickerApp-appView" :title="currentAppName">
            <v-icon color="#14202C" :style="{ color: currentAppIconColor }">{{ currentAppIcon }}</v-icon>
            <span class="navPickerApp-appView-title">{{ currentAppName }}</span>
          </div>
        </div>
      </div>
    </nav>
  </div>
</template>

<script>
import { mapActions, mapState } from "vuex";
import logoSvg from "../../assets/img/logo.jpg";
import ApplicationCard from "./applicationCard.vue";
import { logoutRequest } from "../requests/login";
import {
  FAVORITE_CATEGORY_ID,
  HOME_TABS,
  categoriesFromFormatted,
  homeLocation,
  homeTab,
  isFavoriteApp,
  openApp,
  splitName,
} from "../utils/appNavigation";

export default {
  name: "NavBar",
  components: { ApplicationCard },
  props: {
    isMobile: { type: Boolean, default: false },
  },
  data() {
    return {
      logoSvg,
      showMenu: false,
      searchQuery: "",
      openedCategories: [],
      drawerWidth: 460,
    };
  },
  computed: {
    ...mapState("appDataStore", ["appsFormatted", "favoriteApps", "userInfo", "appSelected"]),
    categories() {
      return categoriesFromFormatted(this.appsFormatted).filter(
        (category) => category.id !== FAVORITE_CATEGORY_ID || category.apps.length > 0
      );
    },
    normalizedQuery() {
      return this.searchQuery.trim().toLowerCase();
    },
    filteredCategories() {
      const query = this.normalizedQuery;
      if (!query) return this.categories;
      return this.categories
        .map((category) => ({
          ...category,
          apps: category.apps.filter((app) =>
            `${category.name} ${app.name} ${(app.tags || []).join(" ")}`.toLowerCase().includes(query)
          ),
        }))
        .filter((category) => category.apps.length > 0);
    },
    selectedCategory() {
      if (!this.appSelected) return null;
      const category = this.categories.find(
        (item) => item.id !== FAVORITE_CATEGORY_ID && item.apps.some((app) => this.isActive(app))
      );
      return category ? category.id : null;
    },
    userName() {
      return (this.userInfo && (this.userInfo.name || this.userInfo.userName)) || "Utilisateur";
    },
    currentAppName() {
      if (this.appSelected) return this.appSelected.name;
      return homeTab(this.$route) === HOME_TABS.applications ? "Toutes les applications" : "Mes bâtiments";
    },
    currentAppIcon() {
      return (this.appSelected && this.appSelected.icon) || "mdi-domain";
    },
    currentAppIconColor() {
      return (this.appSelected && this.appSelected.iconColor) || undefined;
    },
  },
  watch: {
    showMenu() {
      this.$nextTick(this.updateDrawerWidth);
    },
    $route() {
      this.showMenu = false;
    },
    selectedCategory: {
      immediate: true,
      handler(categoryId) {
        if (categoryId && !this.openedCategories.includes(categoryId)) {
          this.openedCategories = [...this.openedCategories, categoryId];
        }
      },
    },
    "categories.length": {
      immediate: true,
      handler() {
        // the favorites are open by default, as in bos
        if (this.categories.some((category) => category.id === FAVORITE_CATEGORY_ID)
          && !this.openedCategories.includes(FAVORITE_CATEGORY_ID)) {
          this.openedCategories = [...this.openedCategories, FAVORITE_CATEGORY_ID];
        }
      },
    },
  },
  async mounted() {
    window.addEventListener("resize", this.updateDrawerWidth);
    this.updateDrawerWidth();
    await Promise.all([this.getPortofolios(), this.getUserInfo()]);
  },
  beforeDestroy() {
    window.removeEventListener("resize", this.updateDrawerWidth);
  },
  methods: {
    ...mapActions("logingStore", ["clearLocalStorage", "clearAllCookies"]),
    ...mapActions("appDataStore", ["getUserInfo", "getPortofolios", "addToFavoriteApps", "deleteFavoriteApps"]),
    updateDrawerWidth() {
      const nav = this.$refs.navPickerApp;
      const width = nav && nav.getBoundingClientRect().width;
      this.drawerWidth = width ? Math.round(width) : this.isMobile ? 150 : 460;
    },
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
    isFavoriteCategory(category) {
      return category.id === FAVORITE_CATEGORY_ID;
    },
    categoryLabel(category) {
      return splitName(category.name).label;
    },
    categoryIcon(category) {
      const { icon } = splitName(category.name);
      return icon ? `mdi-${icon}` : "mdi-folder";
    },
    isActive(app) {
      return !!this.appSelected && this.appSelected.name === app.name;
    },
    isFavorite(app) {
      return isFavoriteApp(app, this.favoriteApps);
    },
    addAppToFavoris({ item, isFavorite }) {
      const ids = [item.id];
      if (isFavorite) return this.deleteFavoriteApps(ids);
      return this.addToFavoriteApps(ids);
    },
    goHome(tab) {
      this.showMenu = false;
      this.$router.push(homeLocation(tab)).catch(() => undefined);
    },
    goToApp(app) {
      this.showMenu = false;
      openApp(this.$router, app);
    },
    async logOut() {
      await logoutRequest(); // the API removes the httpOnly session cookie, which the browser cannot do
      this.clearLocalStorage();
      this.clearAllCookies();
      this.$router.push({ name: "Login" });
    },
  },
};
</script>

<style scoped>
.nav-container .navPickerApp {
  position: absolute;
  top: 5px;
  left: 0;
  width: 25%;
  min-width: 460px;
  height: 60px;
  background: #ffffff;
  border-radius: 0 8px 8px 0;
  border: 1px solid #dce3ec;
  box-shadow: rgba(0, 0, 0, 0.1) 0px 4px 12px;
  display: flex;
  align-items: center;
  padding: 0 10px;
  cursor: pointer;
  z-index: 2401;
}

.nav-container .navPickerApp.navPickerApp-open {
  border-bottom-color: transparent;
  border-bottom-right-radius: 0;
  box-shadow: rgba(0, 0, 0, 0.08) 0px 2px 8px;
}

.nav-container .navPickerApp-container {
  display: flex;
  width: 100%;
  min-width: 0;
  align-items: center;
  overflow: hidden;
}

.nav-container .navPickerApp-menuIcon {
  width: 40px;
  height: 40px;
  flex: 0 0 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #ecebeb;
  border-radius: 6px;
}

.nav-container .navPickerApp-companyLogo {
  width: 125px;
  height: 48px;
  flex: 0 0 125px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.nav-container .navPickerApp-companyLogo img {
  max-height: 100%;
  max-width: 100%;
  object-fit: contain;
}

.nav-container .navPickerApp-appView {
  flex: 1 1 auto;
  min-width: 0;
  height: 40px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 16px;
  background-color: #ffffff;
  border: thin solid rgb(217 217 217 / 87%);
  border-radius: 4px;
  user-select: none;
}

.nav-container .navPickerApp-appView-title {
  font-size: 1rem;
  color: #14202c;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nav-container .spinal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 2399;
}

.nav-container .navPickerApp-drawer {
  z-index: 2400 !important;
  top: 65px !important;
  height: calc(100vh - 77px) !important;
  max-height: calc(100vh - 77px) !important;
  background: #ffffff;
  border-bottom-right-radius: 8px;
  border: 1px solid #dce3ec;
  border-top: 0;
  box-shadow: rgba(0, 0, 0, 0.1) 0px 8px 18px;
}

.nav-container .navPickerApp-drawer ::v-deep .v-navigation-drawer__border {
  display: none;
}

.nav-container .navPickerApp-drawer ::v-deep .v-navigation-drawer__prepend {
  padding: 10px;
}

.nav-container .drawer-header {
  color: #14202c;
}

.nav-container .drawer-user-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
  padding: 10px;
  border-radius: 7px;
  background-color: #f6f9f9;
}

.nav-container .drawer-avatar {
  width: 40px;
  height: 40px;
  flex: 0 0 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ffffff;
  border: 1px solid #d9e1e5;
}

.nav-container .drawer-user-info {
  min-width: 0;
  flex: 1;
}

.nav-container .drawer-user-name {
  font-size: 14px;
  font-weight: 700;
  line-height: 1.2;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nav-container .drawer-user-email {
  margin-top: 2px;
  font-size: 12px;
  opacity: 0.85;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nav-container .nav-home-card,
.nav-container .nav-category-header {
  text-transform: uppercase;
  font-size: 0.8em;
  font-weight: bolder;
  color: #14202c;
  padding: 20px 10px;
  white-space: nowrap;
  overflow: hidden;
  background-color: #f6f9f9;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 15px;
  user-select: none;
  border-bottom: 1px solid #f0f0f0;
  transition: background-color 0.2s ease;
}

.nav-container .nav-home-card:hover,
.nav-container .nav-category-header:hover {
  background-color: #eef4f4;
}

.nav-container .nav-home-card {
  border-radius: 5px;
  margin-bottom: 10px;
}

.nav-container .nav-category-header {
  border-radius: 8px;
}

.nav-container .nav-home-card span,
.nav-container .nav-category-header span {
  overflow: hidden;
  text-overflow: ellipsis;
}

.nav-container .selected-group {
  background-color: #f6f9f9;
}

.nav-container .nav-category-header-chevron {
  margin-left: auto;
  transition: transform 0.3s ease;
}

.nav-container .nav-category-header-chevron.collapsed {
  transform: rotate(180deg);
}

.nav-container .drawer-search-box {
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

.nav-container .drawer-search-box:focus-within {
  border-color: #6aa0ad;
  box-shadow: 0 0 0 3px rgba(106, 160, 173, 0.15);
}

.nav-container .drawer-search-icon {
  color: #9eadb4;
  font-size: 20px;
}

.nav-container .drawer-search-input {
  flex: 1;
  min-width: 0;
  padding: 8px 0;
  border: none;
  background: transparent;
  font-size: 13px;
  color: #14202c;
  outline: none;
}

.nav-container .drawer-search-input::placeholder {
  color: #9eadb4;
}

.nav-container .drawer-search-clear {
  color: #9eadb4;
  cursor: pointer;
}

.nav-container .nav-menu-body {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 0 10px 16px;
}

.nav-container .nav-category-container {
  width: 100%;
  border-radius: 10px;
  transition: box-shadow 0.25s ease, background-color 0.25s ease;
}

.nav-container .nav-category-container.nav-category-opened {
  background: linear-gradient(135deg, #f8fbfc 0%, #eef4f6 100%);
  box-shadow: 0 2px 8px rgba(20, 32, 44, 0.06);
  border: 1px solid #e4ecef;
}

.nav-container .nav-category-items {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 6px 8px 6px 18px;
  gap: 4px;
  margin-left: 14px;
  margin-bottom: 8px;
}

.nav-container .nav-category-items::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 2px;
  border-radius: 2px;
  background: #b9d2d6;
}

.nav-container .nav-app-card {
  position: relative;
  width: 100%;
  padding: 2px 0;
  cursor: pointer;
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}

.nav-container .nav-app-card::before {
  content: "";
  position: absolute;
  left: -18px;
  top: 50%;
  width: 14px;
  height: 2px;
  border-radius: 2px;
  background: #b9d2d6;
  pointer-events: none;
}

.nav-container .nav-app-card:hover {
  transform: translateY(-2px);
}

.nav-container .nav-app-card:hover ::v-deep .app-card-main {
  box-shadow: 0 8px 18px rgba(20, 32, 44, 0.08), 0 2px 6px rgba(20, 32, 44, 0.06);
}

.nav-container .btn-disconnect {
  margin: 8px 12px 14px;
}

.nav-container .disconnect-button {
  width: 100%;
  height: 45px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-radius: 5px;
  background-color: #14202c;
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  transition: background-color 0.2s ease;
}

.nav-container .disconnect-button:hover {
  background-color: #d32f2f;
}

@media (max-width: 960px) {
  .nav-container .navPickerApp {
    width: 150px;
    min-width: 150px;
  }

  .nav-container .navPickerApp-companyLogo {
    width: 92px;
    flex-basis: 92px;
  }

  .nav-container .navPickerApp-drawer {
    max-width: 92vw;
  }
}

@media (prefers-reduced-motion: reduce) {
  .nav-container .nav-app-card {
    transition: none;
  }
}
</style>
