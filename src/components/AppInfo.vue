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
  <div v-if="appInfo" class="wrapp">
    <div class="head-app-info">
      <div class="head-left">
        <div class="icon-box">
          <v-icon size="32" :color="appInfo.iconColor || '#000000'">{{ appInfo.icon || "mdi-application" }}</v-icon>
        </div>
        <div class="head-text">
          <h2>{{ appInfo.name }}</h2>
          <div v-if="appInfo.description" class="desc">
            <div ref="desc" class="desc-text" :class="{ expanded: descExpanded }">{{ appInfo.description }}</div>
            <span v-if="descClamped || descExpanded" class="desc-toggle" @click="descExpanded = !descExpanded">
              {{ descExpanded ? "Voir moins" : "Voir plus" }}
            </span>
          </div>
          <div v-if="tags.length" class="tag-app">
            <span v-for="tag in tags" :key="tag.name" class="tag-item"
              :style="tag.color ? { backgroundColor: tag.color, color: '#fff' } : {}">
              {{ tag.name }}
            </span>
          </div>
        </div>
      </div>
      <div class="head-actions">
        <span class="status-chip">{{ appInfo.isExternalApp ? "application externe" : categoryLabel }}</span>
        <a v-if="appInfo.documentationLink" class="doc-btn" :href="appInfo.documentationLink" target="_blank"
          rel="noopener noreferrer" title="Documentation">
          <v-icon color="#14202C" small>mdi-information-variant</v-icon>
        </a>
        <button class="open-btn" type="button" title="Ouvrir l'application" @click="open($event)">
          Ouvrir
        </button>
      </div>
    </div>

    <div class="content-app-info">
      <div class="empty-img">
        <v-icon size="32" color="#14202C25">mdi-image-off</v-icon>
        <span>Aucune image disponible</span>
      </div>
    </div>
  </div>

  <div v-else class="emptyApplication">
    <v-icon color="#14202C">mdi-application-outline</v-icon>
    <p>Aucune application sélectionnée.</p>
  </div>
</template>

<script>
import { formatTag, openApp, splitName } from "../utils/appNavigation";

export default {
  name: "AppInfo",
  props: {
    appInfo: { type: Object, default: null },
  },
  data() {
    return { descExpanded: false, descClamped: false };
  },
  computed: {
    tags() {
      return ((this.appInfo && this.appInfo.tags) || []).map((tag) => formatTag(tag));
    },
    categoryLabel() {
      return splitName(this.appInfo && this.appInfo.categoryName).label || "application";
    },
  },
  watch: {
    appInfo() {
      this.descExpanded = false;
      this.$nextTick(this.measureDescription);
    },
  },
  mounted() {
    this.measureDescription();
  },
  methods: {
    measureDescription() {
      const desc = this.$refs.desc;
      this.descClamped = !!desc && desc.scrollHeight > desc.clientHeight + 1;
    },
    open(event) {
      openApp(this.$router, this.appInfo, !!(event && (event.ctrlKey || event.metaKey)));
    },
  },
};
</script>

<style scoped>
.emptyApplication {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  color: #14202c;
}

.emptyApplication p {
  margin: 0;
}

.wrapp {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  gap: 10px;
  padding-inline: 10px;
}

.head-app-info {
  padding: 30px;
  width: 100%;
  min-height: 80px;
  display: flex;
  justify-content: space-between;
  gap: 20px;
  border-bottom: 1px solid #14202c25;
  background-color: #ffffff;
  border-top-left-radius: 7px;
  border-top-right-radius: 7px;
}

.head-left {
  display: flex;
  gap: 10px;
  min-width: 0;
}

.icon-box {
  width: 80px;
  height: 80px;
  flex: 0 0 80px;
  background-color: #e4fefebb;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 10px;
}

.head-text {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.head-text h2 {
  color: #14202c;
  font-size: 24px;
  font-weight: bold;
  line-height: 1.2;
}

.desc {
  font-size: 14px;
  color: #14202c;
  font-weight: 500;
  max-width: 400px;
}

.desc-text {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.5;
  word-break: break-word;
}

.desc-text.expanded {
  -webkit-line-clamp: unset;
  overflow: visible;
}

.desc-toggle {
  display: inline-block;
  margin-top: 4px;
  color: #3a7a87;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  user-select: none;
}

.desc-toggle:hover {
  text-decoration: underline;
}

.tag-app {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.tag-item {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 600;
  color: #3a7a87;
  background-color: #e8f4f6;
  border-radius: 20px;
  white-space: nowrap;
  text-transform: uppercase;
}

.head-actions {
  display: flex;
  gap: 20px;
  align-items: center;
  align-self: center;
}

.status-chip {
  font-size: 14px;
  color: #14202c;
  font-weight: 500;
  white-space: nowrap;
  background-color: #e8f4f6;
  border: 1px solid #c5e0e4;
  padding: 4px 10px;
  border-radius: 20px;
}

.doc-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #d9e1e5;
  border-radius: 5px;
  text-decoration: none;
}

.open-btn {
  min-width: 92px;
  height: 40px;
  padding: 0 18px;
  border-radius: 5px;
  background-color: #14202c;
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  transition: background-color 0.2s ease;
}

.open-btn:hover {
  background-color: #24384c;
}

.content-app-info {
  width: 100%;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.empty-img {
  width: 100%;
  height: 300px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  color: #14202c25;
  font-size: 16px;
}
</style>
