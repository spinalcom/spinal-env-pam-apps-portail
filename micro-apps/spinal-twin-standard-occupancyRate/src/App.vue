<template>
  <v-app class="spinal-font">
    <div class="selectors">
      <div class="Hx2">
        <space-selector
          :edge="false"
          v-if="defaultSelectedTime.name && defaultSelectedTime.name !=''"
          ref="space-selector2"
          :open.sync="openTimeSelector"
          :maxDepth="0"
          :GetChildrenFct="onTimeSelectOpen"
          v-model="selectedTime"
          label="TEMPORALITÉ"
        />
      </div>
      <div class="DB">
        <DownloadButton :fileName="config.labels.downloadFileName" :data="table"/>      </div>
    </div>
    <MicroApp @chart-sent="handleChart" :temporality="selectedTime" :space="defaultSelected" v-if="defaultSelected.dynamicId !== 0"/>
  </v-app>
</template>

<script lang="ts">
import { config } from './config'; // Import correct de config
import {
  ISpaceSelectorItem,
  SpaceSelector,
} from './components/SpaceSelector/index';
import { Vue } from 'vue-property-decorator';
import Component from 'vue-class-component';
import MicroApp from './components/MainComponent.vue';
import DownloadButton from './components/DownloadButton.vue';
import { Store } from 'vuex';
/* import { getBuilding } from './services/index';
 */
@Component({
  components: {
    SpaceSelector,
    DownloadButton,
    MicroApp,
  },
})
class App extends Vue {
  config = config;
  table = [];
   time = { name: "JOURNÉE", value: 'day' }
/*   selectedFloor = '';*/ 
  openSpaceSelector = false;
  openTimeSelector = false;
  $refs!: { spaceSelector: any };
/*   timedata = { name: 'JOURNÉE', value: 'day' }; */
  defaultSelected = {
    platformId: '',
    name: '',
    staticId: '1',
    color: '',
    dynamicId: 0,
    type: 'building',
    level: 0,
    isOpen: true,
    loading: false,
    patrimoineId: 'patrimoineId',
    parents: [],
    isLastInGrp: true,
    drawLink: [],
    haveChildren: true,
    area: 0,
    cp: 0
  } as ISpaceSelectorItem;
  defaultSelectedTime = {
    name: 'Journée',
    loading: false,
    parents: [],
    haveChildren: false
  }

  selectedTime = {
    name: 'Journée',
    next: 'Jour suivant',
    prev: 'Jour précédent',
    staticId: 'Journée',
    dynamicId: 1,
    level: 1,
    isOpen: true,
    loading: false,
    patrimoineId: 'Journée',
    parents: [],
    isLastInGrp: true,
    drawLink: [],
    haveChildren: false,
  };
  $store: any;

    async mounted() {
    await this.$store.dispatch('GET_BUILDINGS'); // Appel à l'action Vuex
    const building = this.$store.state.appDataStore.selectedBuilding; // Récupère le bâtiment sélectionné
    if (building) {
      this.defaultSelected.area = building.area;
      this.defaultSelected.cp = building.cp;
      this.defaultSelected.dynamicId = Number(building.dynamicId);
    }
  }
  onTimeSelectOpen(item?: any): { name: string; staticId: string; dynamicId: number; level: number; isOpen: boolean; loading: boolean; patrimoineId: string; parents: never[]; isLastInGrp: boolean; drawLink: never[]; haveChildren: boolean; }[] {
    if (item) {
      if (item.name == 'Journée' || item.name == 'Valeur Courante') {
        this.selectedTime.next = item.name === 'Valeur Courante' ? '' : 'Jour suivant';
        this.selectedTime.prev = item.name === 'Valeur Courante' ? '' : 'Jour précédent';
      }
      if (item.name == 'Semaine') {
        this.selectedTime.next = 'Semaine suivante';
        this.selectedTime.prev = 'Semaine précédente';
      }
      if (item.name == 'Mois') {
        this.selectedTime.next = 'Mois suivant';
        this.selectedTime.prev = 'Mois précédent';
      }
      else if (item.name == 'Trimestre') {
        this.selectedTime.next = 'Trimestre suivant';
        this.selectedTime.prev = 'Trimestre précédent';
      }
      else if (item.name == 'Année') {
        this.selectedTime.next = 'Année suivante';
        this.selectedTime.prev = 'Année précédente';
      }
      return [];
    }
    let timeOptions: any[] = [];
    timeOptions.push({
      name: 'Valeur Courante',
      next: '',
      prev: '',
      staticId: 'Valeur Courante',
      dynamicId: 2,
      level: 0,
      isOpen: true,
      loading: false,
      patrimoineId: 'Valeur Courante',
      parents: [],
      isLastInGrp: true,
      drawLink: [],
      haveChildren: false,
    });
    timeOptions.push({
      name: 'Journée',
      next: 'Jour suivant',
      prev: 'Jour précédent',
      staticId: 'Jour',
      dynamicId: 2,
      level: 0,
      isOpen: true,
      loading: false,
      patrimoineId: 'Jour',
      parents: [],
      isLastInGrp: true,
      drawLink: [],
      haveChildren: false,
    });
    timeOptions.push({
      name: 'Semaine',
      next: 'Semaine suivante',
      prev: 'Semaine précédente',
      staticId: 'Semaine',
      dynamicId: 2,
      level: 0,
      isOpen: true,
      loading: false,
      patrimoineId: 'Semaine',
      parents: [],
      isLastInGrp: true,
      drawLink: [],
      haveChildren: false,
    });
    timeOptions.push({
      name: 'Mois',
      next: 'Mois suivant',
      prev: 'Mois précédent',
      staticId: 'Mois',
      dynamicId: 1,
      level: 1,
      isOpen: true,
      loading: false,
      patrimoineId: 'Mois',
      parents: [],
      isLastInGrp: true,
      drawLink: [],
      haveChildren: false,
    });
    timeOptions.push({
      name: 'Trimestre',
      staticId: 'Trimestre',
      dynamicId: 2,
      level: 0,
      isOpen: true,
      loading: false,
      patrimoineId: '3derniersmois',
      parents: [],
      isLastInGrp: true,
      drawLink: [],
      haveChildren: false,
    });
    timeOptions.push({
      name: 'Année',
      next: 'Année suivante',
      prev: 'Année précédente',
      staticId: 'Annee',
      dynamicId: 3,
      level: 0,
      isOpen: true,
      loading: false,
      patrimoineId: 'Annee',
      parents: [],
      isLastInGrp: true,
      drawLink: [],
      haveChildren: false,
    });
    timeOptions.push({
      name: 'Décennie',
      staticId: 'Decennie',
      dynamicId: 4,
      level: 0,
      isOpen: true,
      loading: false,
      patrimoineId: 'Decennie',
      parents: [],
      isLastInGrp: true,
      drawLink: [],
      haveChildren: false,
    });
      return timeOptions;
  }


  handleChart(chart) {
    this.table = chart;
  }
}

export default App;
</script>

<style>
@import './assets/css/styles.css';

.Hx2 {
  position: absolute;
  width: 34%;
  right: calc(66%);
  top: -1px;
  height: 60px;
}

.selectors {
  position:absolute;
  display: flex;
  top: 10px;
  right: 10px;
  height: 60px;
  width: 50%;
  background: #14202c;
  border: 1px solid #f5f5f5;
  border-radius: 12px;
}
html, body, .spinal-font, .v-application--wrap {
  font-family: 'Charlevoix Pro' !important;
  font-size: 16px;
  letter-spacing: 1.1px;
  color: #000000DE;
  overflow: hidden !important;
}

.DB {
  position: absolute;
  left: -70px;
}
@font-face{font-family:'Charlevoix Pro';src:url('./assets/font/CharlevoixPro-Regular.woff2') format('woff2'),url('./assets/font/CharlevoixPro-Regular.woff') format('woff'),url('./assets/font/CharlevoixPro-Regular.ttf') format('truetype');font-weight:normal;font-style:normal}
</style>