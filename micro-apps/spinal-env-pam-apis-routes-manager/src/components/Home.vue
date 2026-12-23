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
  <v-container class="container"
               fluid>
    <!-- <div class="header">
      <v-card class="btnCard">

      
      </v-card>
    </div> -->

    <div class="tableCard">
      <div class="toolbar">
        <div class="left">
          <div class="_title">liste des apis </div>
          <div class="searchDiv">
            <v-text-field solo
                          prepend-inner-icon="mdi-magnify"
                          flat
                          label="rechercher"
                          hide-details="auto"
                          v-model.trim="searchQuery"></v-text-field>
          </div>
        </div>

        <div class="right">
          <v-btn class="button"
                 @click="uploadApiFile"
                 color="#14202c">
            <v-icon class="btnIcon">
              mdi-file-upload
            </v-icon>

            Importer un fichier swagger
          </v-btn>

          <v-btn class="button url-button"
                 @click="openUrlDialog"
                 color="#14202c">
            <v-icon class="btnIcon">
              mdi-link-variant
            </v-icon>

            Importer depuis une URL
          </v-btn>
        </div>

      </div>
      <v-divider></v-divider>

      <div class="table-container">
        <table-component :items="searchedData"
                         :headers="headers"
                         @delete="deleteItems"></table-component>
      </div>

    </div>

    <v-dialog v-model="urlDialog" max-width="560" persistent>
      <v-card>
        <v-card-title class="url-dialog-title">Importer les routes depuis une URL</v-card-title>
        <v-card-text>
          <p class="url-dialog-help">
            Adresse du fichier swagger (OpenAPI, JSON) de l'API, par exemple
            <code>https://mon-api.example.com/swagger.json</code>. L'API PAM le récupère et crée ses routes.
          </p>
          <v-form @submit.prevent="submitUrl">
            <v-text-field v-model.trim="swaggerUrl"
                          label="URL du fichier swagger"
                          placeholder="https://…/swagger.json"
                          outlined
                          autofocus
                          :error-messages="urlError"
                          @input="urlError = ''" />
          </v-form>
        </v-card-text>
        <v-card-actions class="url-dialog-actions">
          <v-btn text :disabled="importingUrl" @click="urlDialog = false">Annuler</v-btn>
          <!-- dark only when enabled: a dark disabled button is invisible on the white card -->
          <v-btn color="#14202c" :dark="isUrlValid" :loading="importingUrl" :disabled="!isUrlValid" @click="submitUrl">
            Importer
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script lang="ts">
import Vue from "vue";
import { Component, Prop, Watch } from "vue-property-decorator";
import TableComponent from "./tableComponent.vue";
import { Getter, Action } from "vuex-class";
import Fuse from "fuse.js";
import { IApiRoute } from "@/interfaces";

@Component({
  components: {
    TableComponent,
  },
})
class HomeComponent extends Vue {
  @Prop() headers!: { text: string; value: string }[];
  @Prop() apis!: any;

  searchedData: any[] = [];
  fuseSearch: any;
  searchQuery: string = "";
  urlDialog: boolean = false;
  swaggerUrl: string = "";
  urlError: string = "";
  importingUrl: boolean = false;

  get isUrlValid(): boolean {
    return /^https?:\/\/\S+$/i.test(this.swaggerUrl || "");
  }

  openUrlDialog() {
    this.swaggerUrl = "";
    this.urlError = "";
    this.urlDialog = true;
  }

  // the parent imports it and answers through the callback: the dialog stays open on an error
  submitUrl() {
    if (!this.isUrlValid || this.importingUrl) return;
    this.importingUrl = true;
    this.$emit("importUrl", this.swaggerUrl, (error?: string) => {
      this.importingUrl = false;
      if (error) {
        this.urlError = error;
        return;
      }
      this.urlDialog = false;
    });
  }
  debounce: any = undefined;

  async mounted() {
    // this.fuseSearch = new Fuse(Object.assign([], this.apis), {
    //   isCaseSensitive: false,
    //   keys: ["name", "children.route"],
    // });
    this.searchedData = this.filterApisData(this.searchQuery);
  }

  uploadApiFile() {
    const maxSize = 25000000;
    const input = document.createElement("input");
    input.type = "file";
    input.multiple = false;
    input.click();
    input.addEventListener(
      "change",
      (event: any) => {
        const [file] = event.target.files;

        if (file.size >= maxSize) {
          alert(
            "The selected file is too large. The maximum size must not exceed 25 MB"
          );
          return;
        }

        if (!/.*\.json$/.test(file.name)) {
          alert("The selected file must be a json file");
          return;
        }

        var formData = new FormData();
        formData.append("file", file);
        this.$emit("upload", formData);

        // const reader = new FileReader();

        // reader.onload = (res) => {
        //   const data = this.parseSwaggerJson(JSON.parse(res.target.result));
        //   this.uploadDialogData.requests = data;
        //   this.uploadDialogData.show = true;
        // };
        // reader.onerror = (err) => console.log(err);
        // reader.readAsText(file);
      },
      false
    );
  }

  deleteItems(items: IApiRoute[]) {
    this.$emit("delete", items);
  }

  @Watch("searchQuery")
  watchSearchText(value: string) {
    clearTimeout(this.debounce);
    this.debounce = setTimeout(() => {
      if (value.trim().length === 0) {
        this.searchedData = Object.assign([], this.apis);
      } else {
        this.searchedData = this.filterApisData(value);
      }
      // console.log(this.fuseSearch.search(value.trim().toLocaleLowerCase()));
    }, 400);
  }

  @Watch("apis")
  watchApis() {
    this.searchedData = this.filterApisData(this.searchQuery);
  }

  filterApisData(value: string) {
    if (!this.apis) return [];

    return this.apis.reduce((liste: any, item: any) => {
      const temp = Object.assign({}, item);
      temp.children = item.children.filter((el: any) =>
        el.route.toLocaleLowerCase().includes(value.toLocaleLowerCase())
      );

      if (temp.children.length > 0) liste.push(temp);
      return liste;
    }, []);
  }
}

export default HomeComponent;
</script>

<style lang="scss">
.url-button {
  margin-left: 8px;
}

.url-dialog-title {
  font-weight: bold;
  text-transform: uppercase;
  font-size: 1.05em !important;
}

.url-dialog-help {
  color: #5e6b78;
}

.url-dialog-actions {
  justify-content: flex-end;
  padding: 0 24px 16px !important;
}

$toolbar-height: 120px;

.container {
  width: 100%;
  height: 100%;

  // .header {
  //   width: 100%;
  //   height: $header-height;
  //   margin-bottom: $header-margin-bottom;
  //   display: flex;
  //   justify-content: flex-end;

  //   .btnCard {
  //     min-width: 250px;
  //     height: $header-height;
  //     border-radius: 7px;
  //     padding: 10px;
  //     background-color: $page-background !important;
  //     display: flex;
  //     justify-content: center;
  //     align-items: center;

  //     .button {
  //       height: 100%;
  //       color: #fff;

  //       .btnIcon {
  //         margin-right: 5px;
  //       }
  //     }
  //   }
  // }

  .tableCard {
    width: 100%;
    padding: 10px;

    .toolbar {
      width: 100%;
      height: $toolbar-height !important;
      display: flex;
      justify-content: space-between;

      .left {
        width: 49%;
        display: flex;
        flex-direction: column;
        justify-content: space-around;

        ._title {
          text-transform: uppercase;
        }
      }

      .right {
        display: flex;
        align-items: center;
        .button {
          // height: 100%;
          color: #fff;

          .btnIcon {
            margin-right: 5px;
          }
        }
      }

      .table-container {
        height: calc(100% - #{$toolbar-height}) !important;
      }
    }
  }
}
</style>