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
  <div class="content">
    <div class="app_header">
      <div class="head">
        <CategoryTabs :items="categoryItems"
                      :value="categorySelected && categorySelected.id"
                      @select="selectCategory" />
      </div>
    </div>

    <v-card class="cardContent">
      <app-list-component :apps="apps"
                          :category="categorySelected"
                          @create="createApp"
                          @upload="uploadApp"
                          @edit="editApp"
                          @delete="deleteApp" />
    </v-card>
  </div>
</template>
  
  <script lang="ts">
import { IApp } from "../types/interfaces";
import { Component, Prop, Vue } from "vue-property-decorator";
import AppListComponent from "../components/appList.vue";
import { CategoryTabs } from "../../../../global-components/CategoryTabs";
import categories from "../store/data";

@Component({
  components: {
    AppListComponent,
    CategoryTabs,
  },
})
class HomeView extends Vue {
  @Prop() categorySelected!: { name: string; id: string };
  @Prop() apps!: IApp[];

  categoryItems = [
    { ...categories.portofolio, icon: "mdi-briefcase-outline" },
    { ...categories.bos, icon: "mdi-office-building-outline" },
    { ...categories.admin, icon: "mdi-shield-account-outline" },
  ];

  selectCategory(item: { name: string; id: string }) {
    this.$emit("select", categories[item.id]);
  }

  createApp() {
    this.$emit("create");
  }

  uploadApp() {
    this.$emit("upload");
  }

  editApp(app: IApp) {
    this.$emit("edit", app);
  }

  deleteApp(app: IApp) {
    this.$emit("delete", app);
  }
}

export default HomeView;
</script>
  
  <!-- Add "scoped" attribute to limit CSS to this component only -->
  <style lang="scss">
$header-height: 70px;
$header-margin: 10px;
$card-background: #f8f9f9;

.content {
  width: 100%;
  height: 100%;

  .app_header {
    height: $header-height;
    margin: $header-margin;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    .head {
      display: flex;
      align-items: center;
      height: 100%;
    }
  }

  .cardContent {
    width: 99%;
    height: calc(
      100% - #{$header-height+ $header-margin + $header-margin + 10px}
    );
    margin: auto;
    background: $card-background !important;
    border-radius: 10px;
    padding: 10px;
  }
}
</style>
  