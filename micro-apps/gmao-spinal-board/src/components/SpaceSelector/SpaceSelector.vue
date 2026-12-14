<!--
Copyright 2025 SpinalCom - www.spinalcom.com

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
  <div class="space-selector-container" :class="{ isopen: open }">
    <!-- <div
      class="backdrop-handler"
      v-show="open"
      @click="$emit('update:open', !open)"
    ></div> -->
    <v-card
      color="#14202C"
      :class="{ 'space-selector-open': open }"
      class="space-selector"
<<<<<<<< HEAD:micro-apps/gmao-spinal-board/src/components/SpaceSelector/SpaceSelector.vue
      style="border: 1px solid #f5f5f5; border-left: 2px solid #f5f5f5; border-bottom: none !important; overflow: hidden;"
      :style="[{height: open ? selectorHeight+'px !important' : '59px'},
      {'overflow-y': !isFill},
      { 'border-right': edge ? '' : 'none' },
      { 'border-top-right-radius': edge ? '' : '0 !important' },
      { 'border-bottom-right-radius': (edge || (!edge && open)) ? '' : '0 !important' }]"
    >
      <div
        @click="$emit('update:open', !open);showSign()"
        ref="SpaceSelectorTitleContainer"
        class="space-selector-header"
      >
        <p class="space-selector-header-title"
          >{{ selectedZoneName }}
          <v-icon
            :style="[{color: maxDepth !== -1 ? '#f5f5f5' : '#14202c'}]"
            class="rotate-disabled space-selector-header-title-icon"
            :class="{ 'rotate-enabled': open }"
            >mdi-chevron-down</v-icon
          >
========
      style="
        border: 1px solid #f5f5f5;
        border-left: 2px solid #f5f5f5;
        border-bottom: none !important;
        overflow: hidden;
      "
      :style="[
        { height: open ? selectorHeight + 'px !important' : '59px' },
        { 'overflow-y': !isFill },
        { 'border-right': edge ? '' : 'none' },
        { 'border-top-right-radius': edge ? '' : '0 !important' },
        {
          'border-bottom-right-radius':
            edge || (!edge && open) ? '' : '0 !important',
        },
      ]"
    >
      <div
        ref="SpaceSelectorTitleContainer"
        @click.stop="
          $emit('update:open', !open);
          showSign();
        "
        class="space-selector-header"
        :style="{ cursor: maxDepth !== -1 ? 'pointer' : 'default' }"
      >
        <span class="legend">{{ label }}</span>
        <p class="space-selector-header-title">
          <v-icon
            :style="[
              { color: maxDepth !== -1 ? '#f5f5f5' : '#14202c' },
              { width: maxDepth !== -1 ? 'auto' : '0 !important' },
              { color: maxDepth !== -1 ? '#f5f5f5' : '#14202c' },
            ]"
            class="rotate-disabled space-selector-header-title-icon"
            :class="{ 'rotate-enabled': open }"
          >
            mdi-chevron-down
          </v-icon>

          {{ selectedZoneName.toUpperCase() }}
>>>>>>>> origin/merge-viewer:micro-apps/spinal-pam-viewer-network/src/components/SpaceSelector/SpaceSelector.vue
        </p>
      </div>
      <transition-group
        id="myDiv"
        name="staggered-fade"
        class="card-list spinal-scrollbar"
<<<<<<<< HEAD:micro-apps/gmao-spinal-board/src/components/SpaceSelector/SpaceSelector.vue
        :style="[{'overflow-y': isFill + ' !important'},]"
========
        :style="[{ 'overflow-y': 'auto' + ' !important' }]"
>>>>>>>> origin/merge-viewer:micro-apps/spinal-pam-viewer-network/src/components/SpaceSelector/SpaceSelector.vue
        tag="div"
        v-bind:css="false"
        v-on:before-enter="beforeEnter"
        v-on:enter="enter"
      >
        <SpaceSelectorItem
          class="staggered-fade-item"
          v-for="(item, index) in buildingStructure"
          :key="`${index}-${item.staticId}-${item.platformId}-${item.patrimoineId}`"
          :item="item"
          v-bind:data-index="index"
          :maxDepth="maxDepth"
          @onSelect="select(item)"
          :selected="selectedZone"
          @onOpenClose="expandCollapse(item, index)"
<<<<<<<< HEAD:micro-apps/gmao-spinal-board/src/components/SpaceSelector/SpaceSelector.vue
========
          :spaceSelectorItemButtons="spaceSelectorItemButtons"
          :viewButtonsType="viewButtonsType"
          @onActionClick="onActionClick"
>>>>>>>> origin/merge-viewer:micro-apps/spinal-pam-viewer-network/src/components/SpaceSelector/SpaceSelector.vue
        ></SpaceSelectorItem>
      </transition-group>
    </v-card>
  </div>
</template>

<script lang="ts">
<<<<<<<< HEAD:micro-apps/gmao-spinal-board/src/components/SpaceSelector/SpaceSelector.vue
import Velocity from 'velocity-animate';
import { Vue, Component, Prop, VModel, Watch } from 'vue-property-decorator';
import type { IZoneItem } from './interfaces/IBuildingItem';
import type { ISpaceSelectorItem } from './interfaces/ISpaceSelectorItem';
import SpaceSelectorItem from './SpaceSelectorItem.vue';
import { convertZonesToISpaceSelectorItems } from './convertZonesToISpaceSelectorItems';
import { computed } from 'vue';
========
import Velocity from "velocity-animate";
import { Vue, Component, Prop, VModel, Watch } from "vue-property-decorator";
import type { IZoneItem, IButton } from "./interfaces/IBuildingItem";
import type { ISpaceSelectorItem } from "./interfaces/ISpaceSelectorItem";
import SpaceSelectorItem from "./SpaceSelectorItem.vue";
import { convertZonesToISpaceSelectorItems } from "./convertZonesToISpaceSelectorItems";
import { ActionTypes } from "../../interfaces/vuexStoreTypes";
>>>>>>>> origin/merge-viewer:micro-apps/spinal-pam-viewer-network/src/components/SpaceSelector/SpaceSelector.vue

@Component({
  components: {
    SpaceSelectorItem,
  },
})
class SpaceSelector extends Vue {
  @Prop({ type: Function, required: false })
GetChildrenFct!: (
item?: ISpaceSelectorItem
) => Promise<IZoneItem[]>;

  @Prop({
    type: Number,
    required: false,
    default: -1,
  })
  maxDepth!: number;

  @VModel({ type: Object }) selectedZone!: ISpaceSelectorItem;

  @Prop({
    type: Boolean,
    required: true,
  })
  open!: boolean;

  @Prop({
    type: Boolean,
    required: false,
    default: true
  })
  edge!: boolean;
<<<<<<<< HEAD:micro-apps/gmao-spinal-board/src/components/SpaceSelector/SpaceSelector.vue
========

  @Prop({ type: String, required: true })
  label: string;

>>>>>>>> origin/merge-viewer:micro-apps/spinal-pam-viewer-network/src/components/SpaceSelector/SpaceSelector.vue
  selectorHeight = 0;

  get selectedZoneName() {
    return this.selectedZone?.name || 'Sélectionnez une zone';
  }
  
  isFill = 'hidden';

  buildingStructure: ISpaceSelectorItem[] = [];

<<<<<<<< HEAD:micro-apps/gmao-spinal-board/src/components/SpaceSelector/SpaceSelector.vue
  @Watch('selectedZone')
========
  @Watch("selectedZone")
>>>>>>>> origin/merge-viewer:micro-apps/spinal-pam-viewer-network/src/components/SpaceSelector/SpaceSelector.vue
  async onSelectedChange() {
    for (let idx = 0; idx < this.buildingStructure.length; idx++) {
      const item = this.buildingStructure[idx];
      let found = false;
      if (
        item.platformId === this.selectedZone.platformId &&
        item.dynamicId === this.selectedZone.dynamicId &&
        item.staticId === this.selectedZone.staticId
      ) {
        found = true;
        if (!item.isOpen) {
          await this.openItem(item, idx);
        }
      } else {
<<<<<<<< HEAD:micro-apps/gmao-spinal-board/src/components/SpaceSelector/SpaceSelector.vue
        for (const parentId of this.selectedZone.parents) {
          if (
            parentId === item.staticId &&
            (this.selectedZone.platformId === item.platformId ||
              item.type === 'patrimoine')
          ) {
            found = true;
            if (!item.isOpen) {
              await this.openItem(item, idx);
              idx = 0;
========
        if (Array.isArray(this.selectedZone.parents)) {
          for (const parentId of this.selectedZone.parents) {
            if (
              parentId === item.staticId &&
              (this.selectedZone.platformId === item.platformId ||
                item.type === "patrimoine")
            ) {
              found = true;
              if (!item.isOpen) {
                await this.openItem(item, idx);
                idx = 0;
              }
              break;
>>>>>>>> origin/merge-viewer:micro-apps/spinal-pam-viewer-network/src/components/SpaceSelector/SpaceSelector.vue
            }
          }
        }
        if (found === false) {
          // await this.closeItem(item);
        }
      }
    }
    this.checkingOverflow();
  }

  select(item?: ISpaceSelectorItem) {
<<<<<<<< HEAD:micro-apps/gmao-spinal-board/src/components/SpaceSelector/SpaceSelector.vue
    this.$emit('update:open', !this.open);
    this.$emit('input', item);
========
    this.$emit("update:open", !this.open);
    this.$emit("input", item);
>>>>>>>> origin/merge-viewer:micro-apps/spinal-pam-viewer-network/src/components/SpaceSelector/SpaceSelector.vue
  }
  private myDiv!: HTMLDivElement;
  checkingOverflow() {
    const myDiv = document.getElementById('myDiv');
    const windowHeight = window.innerHeight;
    const divHeight = myDiv!.offsetHeight;

    if (divHeight >= windowHeight - 421) {
      this.isFill = 'auto';
    } else {
      this.isFill = 'hidden';
    }
  }
  async mounted() {
    const children = await this.GetChildrenFct();
    this.buildingStructure = convertZonesToISpaceSelectorItems(children);

    if (this.buildingStructure.length === 1) {
      await this.expandCollapse(this.buildingStructure[0], 0);
    }
    this.onSelectedChange();
  }

  // on click the righht button open / close
  async expandCollapse(
    
    item: ISpaceSelectorItem,
    index: number,
    forceOpen = false
  ) {
    if (item.isOpen === true && !forceOpen) {
      this.closeItem(item);
    } else {
      await this.openItem(item, index);
    }

<<<<<<<< HEAD:micro-apps/gmao-spinal-board/src/components/SpaceSelector/SpaceSelector.vue
    this.selectorHeight = (this.buildingStructure.length * 56) + 60 + 30;
========
    this.selectorHeight = this.buildingStructure.length * 56 + 60 + 30;
>>>>>>>> origin/merge-viewer:micro-apps/spinal-pam-viewer-network/src/components/SpaceSelector/SpaceSelector.vue
    this.checkingOverflow();
  }
  
  private async openItem(item: ISpaceSelectorItem, index: number) {
    item.isOpen = true;
    item.loading = true;
    try {
      const children = await this.GetChildrenFct(item);
      this.buildingStructure.splice(
        index + 1,
        0,
        ...convertZonesToISpaceSelectorItems(children, item)
      );
    } catch (error) {
      console.error('error fetch childrens.', error);
    }
    item.loading = false;
    this.checkingOverflow();
  }

  private closeItem(item: ISpaceSelectorItem) {
    item.isOpen = false;
    const toRm: typeof this.buildingStructure = [];
    for (const it of this.buildingStructure) {
      if (
<<<<<<<< HEAD:micro-apps/gmao-spinal-board/src/components/SpaceSelector/SpaceSelector.vue
        (it.platformId === item.platformId || item.type === 'patrimoine') &&
========
        (it.platformId === item.platformId || item.type === "patrimoine") &&
>>>>>>>> origin/merge-viewer:micro-apps/spinal-pam-viewer-network/src/components/SpaceSelector/SpaceSelector.vue
        it.parents.includes(item.staticId)
      ) {
        toRm.push(it);
      }
    }
    for (const it of toRm) {
      const idx = this.buildingStructure.findIndex((struct) => {
        return (
          struct.patrimoineId === it.patrimoineId &&
          struct.platformId === it.platformId &&
          struct.staticId === it.staticId
        );
      });
      this.buildingStructure.splice(idx, 1);
    }
  }

  // used in parent compoment for back button
  public getParentOfSelected(): ISpaceSelectorItem | undefined {
    for (let idx = 0; idx < this.buildingStructure.length; idx++) {
      const item = this.buildingStructure[idx];
      if (
        item.platformId === this.selectedZone.platformId &&
        item.dynamicId === this.selectedZone.dynamicId &&
        item.staticId === this.selectedZone.staticId
      ) {
        const level = item.level;
        for (let i = idx; i >= 0; i--) {
          const it = this.buildingStructure[i];
          if (level > it.level) return it;
        }
        break;
      }
    }
  }

  showSign(): void{
    this.selectorHeight = (this.buildingStructure.length * 56) + 60 + 30;
  }

  // animation methods
  beforeEnter(el: { style: { opacity: number; height: number; }; }) {
    el.style.opacity = 0;
    el.style.height = 0;
  }
  enter(el: { dataset: { index: number; }; }, done: any) {
    var delay = el.dataset.index * 5;
    setTimeout(function () {
      Velocity(el, { opacity: 1, height: '50px' }, { complete: done });
    }, delay);
  }

<<<<<<<< HEAD:micro-apps/gmao-spinal-board/src/components/SpaceSelector/SpaceSelector.vue
========
  onActionClick(data) {
    this.$emit("onActionClick", data);
  }
>>>>>>>> origin/merge-viewer:micro-apps/spinal-pam-viewer-network/src/components/SpaceSelector/SpaceSelector.vue
}
export default SpaceSelector;
</script>

<style scoped>
.staggered-fade-item {
  transition-timing-function: cubic-bezier(0.57, 0.06, 0, 1);
  transition-duration: 500ms;
  transition-property: transform;
  opacity: 0;
}

.staggered-fade-enter,
.staggered-fade-leave-to {
  opacity: 0;
  transform: translateY(-50px);
}

.card-list {
  max-height: calc(100% - 64px);
  padding-top: 10px;
  padding-bottom: 10px;
  overflow: auto;
}

.space-selector {
  z-index: 1000;
  width: calc(100% - 0px);
  /* max-width: 500px; */
  height: 59px;
  float: right;
  border-radius: 10px !important;
  overflow: hidden;
  transition: height 0.3s ease-in;
  box-shadow: none !important;
}
.space-selector-container {
  position: absolute;
  max-height: calc(100vh - 10px);
  width: 100%;
  right: 0;
  overflow: hidden;
}
.space-selector-container.isopen {
  width: 100%;
}

.space-selector-header {
  border-radius: 0px;
  height: 60px;
  background-color: #14202c;
  cursor: pointer;
}

.space-selector-header-title {
  margin: 0;
  font-weight: 300;
  padding: 8px;
  font-size: 26px;
  color: #f5f5f5;
}

.space-selector-header-title-icon {
  float: left;
  padding: 10px;
  font-size: 30px;
}
.space-selector-open {
  /* padding-bottom: 10px; */
  overflow-y: auto;
  max-height: calc(100vh - 20px);
}

.rotate-enabled {
  transform: rotate(-180deg);
  transition: transform 0.3s ease-in;
}

.card-hover:hover {
  background-color: #444;
}

::v-deep .v-btn--fab.v-size--default {
  height: 49px;
  width: 50px;
}

::v-deep .v-application p {
  margin-bottom: 0px !important;
}

.spinal-scrollbar::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}
.spinal-scrollbar::-webkit-scrollbar-thumb {
  -webkit-border-radius: 5px;
  border-radius: 5px;
  background: rgba(169, 169, 169, 0.9);
}
.spinal-scrollbar::-webkit-scrollbar-track {
  /* -webkit-box-shadow: inset 0 0 3px rgba(0, 0, 0, 0.3);
  box-shadow: inset 0 0 3px rgba(0, 0, 0, 0.3); */
  -webkit-border-radius: 5px;
  border-radius: 5px;
}

/* .backdrop-handler {
  color: #bfbfbf;
  position: absolute;
  top: 0px;
  width: 100vw;
  left: 0px;
  height: calc(100vh - 10px);
  background-color: #fff;
  z-index: 999;
  background: rgba(215, 215, 215, 0.1);
  box-shadow: 0 4px 30px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(1px);
  -webkit-backdrop-filter: blur(1px);
} */
</style>

<style>
html {
  overflow: auto;
}
</style>
