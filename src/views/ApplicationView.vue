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
  <v-container class="appLoadContainer" fluid>
    <div class="appFrame" :class="{ 'appFrame-with-sidebar': !isMobile }">
      <iframe v-if="appPath" class="iframeContainer" :class="{ 'disabled-event': inDrag }" :src="appPath"></iframe>

      <div v-else class="iframeContainer notFoundDiv">
        <h1 class="code">404</h1>
        <h1>No app found</h1>
      </div>
    </div>

    <NavBar class="navbar" :isMobile="isMobile" />
    <LeftSidebar v-if="!isMobile" :categories="categories" @select-app="goToApp" />
  </v-container>
</template>

<script lang="ts">
import NavBar from "../components/nav.vue";
import LeftSidebar from "../components/LeftSidebar.vue";
import { categoriesFromFormatted, openApp } from "../utils/appNavigation";
import { getAppById } from "../requests/userData";
import { SET_SELECTED_APP } from "../store/appDataStore";
import { Vue, Component, Watch } from "vue-property-decorator";
import ViewerIFrame from "./ViewerIframe.vue";
import { IApp } from "micro-apps/spinal-env-pam-apps-manager/src/types/interfaces";
@Component({
  components: {
    NavBar,
    LeftSidebar,
    ViewerIFrame,
  },
})
class ApplicationView extends Vue {
  appSelected: IApp = null;
  showViewer = false;
  appPath: any = null;
  inDrag = false;

  async mounted() {
    window.router = this.$route;
    await this.initApp();
  }

  async initApp() {
    // console.log("initApp");
    const { appId, portofolioId, buildingId } = this.getAppInfo();
    console.log(appId, portofolioId, buildingId)
    // this.appPath = this.getAppPath();

    if (!appId) return;

    await this.$store.dispatch(`appDataStore/selectSpace`, { portofolioId, buildingId });

    console.log("hello from appView")
    this.appSelected = this.getAppSelected(appId);


    this.$store.commit(`appDataStore/${SET_SELECTED_APP}`, this.appSelected);
    this.appPath = this.getAppPath();
    // await this.$store.dispatch(
    //   `appDataStore/selectSpace`,
    //   (<any>this.appSelected).parent
    // );
    // this.$store.commit(`appDataStore/${SET_SELECTED_APP}`, this.appSelected);
  }

  getAppInfo() {
    try {
      const { query } = this.$route;
      const appId: any = query.app;
      const portofolioId = localStorage.getItem("idPortofolio")
      const buildingId = localStorage.getItem("idBuilding")
      return { appId, portofolioId, buildingId };
    } catch (error) { }
  }

  getAppPath() {
    if (!this.appSelected) return;

    if (this.appSelected.hasViewer) {
      this.showViewer = true;
      return `/micro-apps/spinal-env-pam-dataview`;
    }
    return `/micro-apps/${this.appSelected.packageName}`;
  }

  getAppSelected(appId) {
    const appsDisplayed = this.$store.state.appDataStore.appsDisplayed;
    console.log("mes application", appsDisplayed)
    return appsDisplayed.find(app => app.name === appId)
  }

  @Watch("$route")
  watchRoute() {
    this.initApp();
  }

  get categories() {
    return categoriesFromFormatted(this.$store.state.appDataStore.appsFormatted).filter(
      (category) => category.apps.length > 0
    );
  }

  goToApp(app) {
    openApp(this.$router, app);
  }

  get isMobile() {
    const breakpoint = this.$vuetify.breakpoint.name;
    if (["xs", "sm"].indexOf(breakpoint) !== -1) return true;
    return false;
  }
}

export default ApplicationView;
</script>

<style lang="scss">
.appLoadContainer {
  position: relative;
  width: 100%;
  height: 100%;
  padding: 0px !important;

  .navbar {
    position: absolute;
    top: 0;
    left: 0;
    z-index: 2600;
  }

  // below the navigation bar, beside the category icons
  .appFrame {
    position: absolute;
    top: 70px;
    right: 0;
    bottom: 0;
    left: 0;
  }

  .appFrame.appFrame-with-sidebar {
    left: 70px;
  }

  .iframeContainer {
    width: 100%;
    height: 100%;
    border: 0;
  }

  .disabled-event {
    pointer-events: none;
  }

  .iframeContainer.notFoundDiv {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;

    .code {
      font-size: 5em;
    }
  }
}
</style>
