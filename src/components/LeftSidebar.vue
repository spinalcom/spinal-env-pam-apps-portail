<!--
Copyright 2026 SpinalCom - www.spinalcom.com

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
  <div class="left-side-bar">
    <ul>
      <li v-for="(category, index) in categories" :key="category.id">
        <div class="icon-cat" :class="{ active: activeIndex === index }" :title="categoryLabel(category)"
          @click="onIconClick($event, index, category)">
          <v-icon size="24" :color="activeIndex === index ? '#ffffff' : '#14202C'">
            {{ categoryIcon(category) }}
          </v-icon>
        </div>
      </li>
    </ul>

    <transition name="bounce-fade">
      <div v-if="activeCategory" ref="details" class="right-details" :class="{ 'right-details--from-bottom': useBottom }"
        :style="{ '--arrow-top': arrowTop + 'px', '--details-top': detailsTop + 'px', '--details-bottom': detailsBottom + 'px' }">
        <div class="details-app">
          <div class="head-app-info">
            <v-icon size="18" color="#14202C">{{ categoryIcon(activeCategory, "mdi-folder-outline") }}</v-icon>
            <span>{{ categoryLabel(activeCategory) }}</span>
          </div>
          <ul v-if="activeCategory.apps.length > 0" class="app-list">
            <li v-for="app in activeCategory.apps" :key="app.id" class="app-item" @click.stop="selectApp(app)">
              <div class="app-item-icon">
                <v-icon size="18" :color="app.iconColor || '#14202C'">{{ app.icon || "mdi-apps" }}</v-icon>
              </div>
              <div class="app-item-info">
                <span class="app-item-name">{{ app.name }}</span>
              </div>
            </li>
          </ul>
          <div v-else class="app-list-empty">
            <v-icon size="24" color="#9e9e9e">mdi-inbox-outline</v-icon>
            <span>Aucune application</span>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
import { FAVORITE_CATEGORY_ID, splitName } from "../utils/appNavigation";

export default {
  name: "LeftSidebar",
  props: {
    /** [{ id, name, apps }] */
    categories: { type: Array, default: () => [] },
  },
  data() {
    return { activeIndex: null, arrowTop: 0, detailsTop: 0, detailsBottom: 0, useBottom: false };
  },
  computed: {
    activeCategory() {
      return this.activeIndex === null ? null : this.categories[this.activeIndex] || null;
    },
  },
  mounted() {
    document.addEventListener("click", this.onDocumentClick);
  },
  beforeDestroy() {
    document.removeEventListener("click", this.onDocumentClick);
  },
  methods: {
    categoryLabel(category) {
      return splitName(category.name).label;
    },
    categoryIcon(category, fallback) {
      const { icon } = splitName(category.name);
      if (icon) return `mdi-${icon}`;
      if (category.id === FAVORITE_CATEGORY_ID) return "mdi-star-outline";
      if (fallback) return fallback;
      return (category.apps[0] && category.apps[0].icon) || "mdi-apps";
    },
    close() {
      this.activeIndex = null;
    },
    selectApp(app) {
      this.close();
      this.$emit("select-app", app);
    },
    onIconClick(event, index) {
      if (this.activeIndex === index) return this.close();
      this.activeIndex = index;

      // the panel opens beside the icon, upward for the icons in the lower half
      const icon = event.currentTarget;
      const sidebar = icon.closest(".left-side-bar");
      const iconRect = icon.getBoundingClientRect();
      const sidebarRect = sidebar.getBoundingClientRect();
      const iconCenterY = iconRect.top - sidebarRect.top + iconRect.height / 2;
      const arrowOffset = 10;
      if (iconCenterY > sidebar.clientHeight / 2) {
        this.useBottom = true;
        this.detailsBottom = Math.max(0, sidebar.clientHeight - iconCenterY - arrowOffset);
        this.detailsTop = 0;
        this.$nextTick(() => {
          const panel = this.$refs.details;
          if (panel) this.arrowTop = iconCenterY - (panel.getBoundingClientRect().top - sidebarRect.top) - arrowOffset;
        });
      } else {
        this.useBottom = false;
        this.detailsTop = Math.max(0, iconCenterY - arrowOffset);
        this.detailsBottom = 0;
        this.arrowTop = iconCenterY - this.detailsTop - arrowOffset;
      }
    },
    onDocumentClick(event) {
      if (this.activeIndex === null) return;
      if (event.target.closest(".left-side-bar")) return;
      this.close();
    },
  },
};
</script>

<style scoped>
.left-side-bar {
  position: fixed;
  top: 50%;
  transform: translateY(-50%);
  left: 0;
  width: 70px;
  height: 80%;
  z-index: 1100;
}

.left-side-bar > ul {
  list-style: none;
  padding: 14px;
  margin: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100%;
  gap: 20px;
}

.left-side-bar li {
  width: 100%;
  display: flex;
  justify-content: center;
}

.left-side-bar .icon-cat {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #ffffff;
  border: 1px solid #ecebeb;
  transition: background-color 200ms ease;
  cursor: pointer;
}

.left-side-bar .icon-cat.active {
  background-color: #14202c;
}

.right-details {
  position: absolute;
  top: var(--details-top, 0px);
  left: 100%;
  margin-left: 8px;
  width: 260px;
  max-height: calc(100% - var(--details-top, 0px));
  display: flex;
  border-radius: 7px;
  z-index: 5;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.12);
}

.right-details--from-bottom {
  top: auto;
  bottom: var(--details-bottom, 0px);
  max-height: calc(100% - var(--details-bottom, 0px));
}

.right-details::before {
  content: "";
  position: absolute;
  top: var(--arrow-top, 0px);
  left: -8px;
  border-top: 10px solid transparent;
  border-bottom: 10px solid transparent;
  border-right: 8px solid #ffffff;
}

.details-app {
  width: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background-color: #ffffff;
  border-radius: 7px;
  min-height: 100px;
}

.head-app-info {
  width: 100%;
  height: 40px;
  flex: 0 0 40px;
  display: flex;
  padding-left: 12px;
  align-items: center;
  gap: 8px;
  background-color: #f8f9fb;
  border-bottom: 1px solid #cacaca;
  font-size: 13px;
  font-weight: 600;
  color: #14202c;
}

.app-list {
  list-style: none;
  margin: 0;
  padding: 4px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow-y: auto;
  flex: 1;
  min-height: 0;
}

.app-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 150ms ease;
}

.app-item:hover {
  background-color: #f0f2f5;
}

.app-item-icon {
  width: 32px;
  height: 32px;
  flex: 0 0 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #e9eef6;
}

.app-item-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.app-item-name {
  font-size: 13px;
  font-weight: 500;
  color: #14202c;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.app-list-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #9e9e9e;
  font-size: 13px;
}

.bounce-fade-enter-active,
.bounce-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.bounce-fade-enter,
.bounce-fade-leave-to {
  opacity: 0;
  transform: translateX(-6px);
}
</style>
