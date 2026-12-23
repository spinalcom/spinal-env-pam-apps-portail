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
  <div class="_container">
    <div class="header">
      <CategoryTabs :items="categoryItems"
                    :value="categorySelected.id"
                    @select="selectCategory" />
    </div>

    <v-card class="myCard">
      <Home :headers="headers"
            :apis="apis"
            @upload="uploadFile"
            @importUrl="importFromUrl"
            @delete="deleteItems" />
    </v-card>
  </div>
</template>


<script lang="ts">
import Vue from "vue";
import { Component } from "vue-property-decorator";
import { CategoryTabs } from "../../../../global-components/CategoryTabs";
import Home from "../components/Home.vue";
import categories from "../store/categories";
import { Action, Getter, State } from "vuex-class";
import { IApiRoute } from "@/interfaces";

type updateFunc = (param: { id: string; data: IApiRoute }) => Promise<void>;

@Component({
  components: {
    CategoryTabs,
    Home,
  },
})
class TableComponent extends Vue {
  @State bosApis!: any;
  @State portofolioApis!: any;

  @Getter bosApisGet!: any;
  @Getter portofolioApisGet!: any;

  @Action createBosApiRoute!: (api: IApiRoute) => Promise<void>;
  @Action updateBosApiRoute!: updateFunc;
  @Action getAllBosApiRoute!: () => Promise<void>;
  @Action deleteBosApiRoute!: (id: string) => Promise<void>;
  @Action uploadBosSwaggerFile!: (data: FormData) => Promise<void>;

  @Action createPortofolioApiRoute!: (api: IApiRoute) => Promise<void>;
  @Action updatePortofolioApiRoute!: updateFunc;
  @Action getAllPortofolioApiRoute!: () => Promise<void>;
  @Action deletePortofolioApiRoute!: (id: string) => Promise<void>;
  @Action uploadPortofolioSwaggerFile!: (data: FormData) => Promise<void>;
  @Action importBosSwaggerFromUrl!: (url: string) => Promise<any[]>;
  @Action importPortofolioSwaggerFromUrl!: (url: string) => Promise<any[]>;

  async importFromUrl(url: string, done: (error?: string) => void) {
    try {
      const routes = this.categorySelected.id === categories.portofolio.id
        ? await this.importPortofolioSwaggerFromUrl(url)
        : await this.importBosSwaggerFromUrl(url);
      done();
      this.$swal({
        toast: true,
        position: "bottom-end",
        showConfirmButton: false,
        timer: 3000,
        icon: "success",
        text: `${(routes || []).length} route(s) importée(s)`,
      });
    } catch (error) {
      done(error?.response?.data?.message || "oups, une erreur s'est produite !");
    }
  }

  headers = [
    { text: "Nom", value: "name" },
    { text: "Scope", value: "scope" },
    { text: "Methodes", value: "method" },
  ];

  categoryItems = [
    { ...categories.building, icon: "mdi-office-building-outline" },
    { ...categories.portofolio, icon: "mdi-briefcase-outline" },
  ];
  categorySelected: any = categories.building;

  // the routes of the selected category, kept in step with the store (upload, delete...)
  get apis(): any[] {
    return this.categorySelected.id === categories.portofolio.id ? this.portofolioApisGet : this.bosApisGet;
  }

  async mounted() {
    await Promise.all([
      this.getAllBosApiRoute(),
      this.getAllPortofolioApiRoute(),
    ]);

    this.selectCategory(categories.building);
  }

  async uploadFile(formData: FormData) {
    let isSuccess;
    try {
      switch (this.categorySelected.id) {
        case categories.building.id:
          await this.uploadBosSwaggerFile(formData);
          break;

        case categories.portofolio.id:
          await this.uploadPortofolioSwaggerFile(formData);
          break;
      }
      isSuccess = true;
    } catch (error) {
      isSuccess = false;
    }

    this.$swal({
      toast: true,
      position: "bottom-end",
      showConfirmButton: false,
      timer: 3000,
      icon: isSuccess ? "success" : "error",
      text: isSuccess ? "fichier ajouté" : "oups, une erreur s'est produite !",
    });
  }

  selectCategory(item: { name: string; id: string }) {
    this.categorySelected = categories[item.id] || item;
  }

  async deleteItems(items: IApiRoute[]) {
    return this.$swal({
      title: "Supprimer",
      text: `Êtes-vous sûre de vouloir supprimer ${items.length} routes ?`,
      type: "warning",
      showCancelButton: true,
      confirmButtonClass: "successBtn",
      cancelButtonClass: "errorBtn",
      confirmButtonText: "Oui",
      cancelButtonText: "Annuler",
      buttonsStyling: false,
      icon: "warning",
    }).then(async ({ isConfirmed }) => {
      if (!isConfirmed) return;

      const isSuccess = await this.removeCallback(items);

      this.$swal({
        toast: true,
        position: "bottom-end",
        showConfirmButton: false,
        timer: 3000,
        icon: isSuccess ? "success" : "error",
        text: isSuccess
          ? "api(s) supprimée(s)"
          : "oups, une erreur s'est produite !",
      });
    });
  }

  async removeCallback(items: IApiRoute[]) {
    let isSuccess;
    try {
      switch (this.categorySelected.id) {
        case categories.building.id:
          await Promise.all(
            items.map((el) => this.deleteBosApiRoute(<any>el.id))
          );
          break;

        case categories.portofolio.id:
          await Promise.all(
            items.map((el) => this.deletePortofolioApiRoute(<any>el.id))
          );
          break;
      }
      isSuccess = true;
    } catch (error) {
      isSuccess = false;
    }

    return isSuccess;
  }

}

export default TableComponent;
</script>

<style lang="scss">
$header-height: 70px;
._container {
  width: 100vw;
  height: 100vh;

  .header {
    height: $header-height;
    margin-bottom: 10px;
    padding: 0 1.5%;
    display: flex;
    align-items: center;
  }

  .myCard {
    width: 97%;
    height: calc(100vh - 90px);
    background: #f5f3f3;
    border-radius: 10px !important;
    margin: auto;
  }
}
</style>

<style>
.successBtn {
  width: 60px !important;
  height: 40px;
  border: 1px solid green;
  color: green;
  border-radius: 5px;
  margin: 5px;
}

.errorBtn {
  width: 75px !important;
  height: 40px;
  border: 1px solid #ff5252;
  color: #ff5252;
  border-radius: 5px;
  margin: 5px;
}
</style>