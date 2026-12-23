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
  <div class="app-card-main" :class="{ 'app-card-selected': isSelected }" @click="$emit('select', data)">
    <div class="app-card-content">
      <div class="app-card-left">
        <div class="app-card-icon">
          <v-icon :color="data.iconColor || '#000000'">{{ data.icon || "mdi-application" }}</v-icon>
        </div>
      </div>
      <div class="app-card-right">
        <div class="app-card-name-actions">
          <div class="box-icon" title="Ouvrir l'application" @click.stop="open">
            <v-icon color="#8AA7B4" size="18">mdi-open-in-app</v-icon>
          </div>
          <div class="box-icon" :title="isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'"
            @click.stop.prevent="toggleFavorite">
            <svg width="20" height="20" viewBox="0 0 8 8" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M5.54 5.54L8 4L5.54 2.46L4 0L2.46 2.46L0 4L2.46 5.54L4 8L5.54 5.54Z"
                :fill="isFavorite ? '#ffa83d' : '#8AA7B4'" />
            </svg>
          </div>
        </div>
        <div class="app-card-name" :title="data.name">
          <span class="app-card-name-text">{{ data.name }}</span>
        </div>
        <div class="app-card-tags" :title="tagsTitle">
          <span v-for="(tag, index) in tags" :key="index" class="app-card-tag-chip"
            :style="tag.color ? { backgroundColor: tag.color, borderColor: tag.color, color: '#fff' } : {}">
            {{ tag.name }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { formatTag, openApp } from "../utils/appNavigation";

export default {
  name: "ApplicationCard",
  props: {
    data: { type: Object, required: true },
    isSelected: { type: Boolean, default: false },
    isFavorite: { type: Boolean, default: false },
    /** the open button opens a new tab (in the menu) instead of the portal's page */
    openActionInNewTab: { type: Boolean, default: false },
  },
  computed: {
    tags() {
      return (this.data.tags || []).map((tag) => {
        const { name, color } = formatTag(tag);
        return { name: (name || "").toUpperCase(), color };
      });
    },
    tagsTitle() {
      return this.tags.map((tag) => tag.name).join(", ");
    },
  },
  methods: {
    open() {
      openApp(this.$router, this.data, this.openActionInNewTab);
    },
    toggleFavorite() {
      this.$emit("addAppToFavoris", { item: this.data, isFavorite: this.isFavorite });
    },
  },
};
</script>

<style scoped>
.app-card-main {
  width: 100%;
  min-height: max-content;
  display: flex;
  flex-direction: column;
  cursor: pointer;
  background-color: #ffffff;
  border-radius: 7px;
  border: 1px solid rgb(242, 242, 242);
  border-left-color: #f9f9f9;
  transition: background-color 0.2s ease, box-shadow 0.22s ease, border-color 0.22s ease;
}

.app-card-main.app-card-selected {
  background-color: #ccd1d527;
  border-color: #14202c;
}

.app-card-content {
  width: 100%;
  height: 100%;
  display: flex;
}

.app-card-left {
  width: 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.app-card-icon {
  height: 30px;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 5px;
  margin-top: 5px;
  border-radius: 4px;
  background-color: #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.app-card-right {
  position: relative;
  width: calc(100% - 40px);
  height: 100%;
  padding: 5px;
}

.app-card-name {
  width: 100%;
  height: 30px;
  color: #000000;
  text-transform: uppercase;
  display: flex;
  align-items: center;
}

.app-card-name-text {
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
  width: 100%;
  padding-right: 66px;
  box-sizing: border-box;
  font-size: 13px;
  font-weight: 500;
  line-height: normal;
}

.app-card-name-actions {
  position: absolute;
  top: 50%;
  right: 5px;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  gap: 5px;
  z-index: 1;
}

.app-card-tags {
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  padding-right: 66px;
  box-sizing: border-box;
  line-height: normal;
}

.app-card-tag-chip {
  display: inline-flex;
  align-items: center;
  padding: 2px 10px;
  font-size: 10px;
  font-weight: 500;
  color: #3a7a87;
  background-color: #e8f4f6;
  border: 1px solid #c5e0e4;
  border-radius: 20px;
  white-space: nowrap;
}

.box-icon {
  width: 28px;
  height: 28px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #ffffff;
  border: 1px solid #d9e1e5;
  padding: 4px;
  border-radius: 5px;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}

.box-icon:hover {
  background-color: #f6f9fa;
  border-color: #c6d4da;
}
</style>
