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
  <v-container class="homeContainer" fluid>
    <div class="header">
      <div class="nav">
        <NavBar :isMobile="isMobile" />
      </div>

      <CategoryTabs class="home-tabs" :class="{ compact: isMobile }" :items="tabs" :value="currentTab" @input="goToTab" />
    </div>

    <router-view class="content" :isMobile="isMobile"></router-view>
  </v-container>
</template>

<script lang="ts">
import { mapActions, mapState } from "vuex";
import NavBar from "../components/nav.vue";
import { CategoryTabs } from "../../global-components/CategoryTabs";
import { SET_SELECTED_APP } from "../store/appDataStore";
import { HOME_TABS, homeLocation, homeTab } from "../utils/appNavigation";

export default {
  components: {
    NavBar,
    CategoryTabs,
  },

  created() {
    this.$store.commit(`appDataStore/${SET_SELECTED_APP}`, undefined);
  },

  methods: {
    ...mapActions("appDataStore", ["selectPortofolio"]),

    goToTab(tab) {
      this.$router.push(homeLocation(tab)).catch(() => undefined);
    },
  },
  computed: {
    ...mapState("appDataStore", ["portofolios", "selectedPortofolio"]),
    tabs() {
      const tabs = [
        { id: HOME_TABS.buildings, name: "Bâtiments", icon: "mdi-office-building-outline" },
        { id: HOME_TABS.applications, name: "Applications", icon: "mdi-apps" },
      ];
      // no room for the icons beside the navigation of a phone
      return this.isMobile ? tabs.map(({ id, name }) => ({ id, name })) : tabs;
    },
    currentTab() {
      return homeTab(this.$route);
    },
    isMobile() {
      const breakpoint = this.$vuetify.breakpoint.name;
      if (["xs", "sm"].indexOf(breakpoint) !== -1) return true;
      return false;
    },
  },
  watch: {
    // the menu lists the applications of the current portfolio: the last one used, or the first that has some
    portofolios: {
      immediate: true,
      handler(portofolios) {
        if (!portofolios || portofolios.length === 0) return;
        const currentId = this.selectedPortofolio?.staticId || localStorage.getItem("idPortofolio");
        const current =
          portofolios.find((el) => el.id === currentId) ||
          portofolios.find((el) => el.apps?.length > 0) ||
          portofolios[0];
        this.selectPortofolio(current.id);
      },
    },
  },
};
</script>

<style lang="scss">
.homeContainer {
  width: 100%;
  height: 100%;
  padding: 0px;

  .header {
    width: 100%;
    height: 70px;
    margin-bottom: 10px;
    display: flex;
    justify-content: space-between;
    align-items: center;

    .nav {
      width: 40%;
      height: 100%;
      display: flex;
      align-items: center;
    }

    .home-tabs {
      margin-right: 10px;
      flex-wrap: nowrap;
    }

    .home-tabs.compact .category-tab {
      padding: 0 8px;
      white-space: nowrap;
    }
  }

  .content {
    width: 100%;
    padding: 0;
    height: calc(100vh - 80px);
    max-height: calc(100vh - 80px);
  }
}
</style>
