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

<!--
Tabs of the PAM micro-apps, in the style of the bos_config portal: they replace the space selector to
switch between the categories of a page (apps of portfolio / building / administration, APIs...).
v-model: the id of the selected item.
-->
<template>
  <div class="category-tabs" role="tablist">
    <button v-for="item in items"
            :key="item.id"
            type="button"
            role="tab"
            class="category-tab"
            :class="{ active: item.id === value }"
            :aria-selected="item.id === value ? 'true' : 'false'"
            @click="select(item)">
      <v-icon v-if="item.icon" small left>{{ item.icon }}</v-icon>
      {{ item.name }}
    </button>
  </div>
</template>

<script>
export default {
  name: "CategoryTabs",
  props: {
    items: { type: Array, required: true }, // [{ id, name, icon? }]
    value: { type: String, default: "" },
  },
  methods: {
    select(item) {
      if (item.id === this.value) return;
      this.$emit("input", item.id);
      this.$emit("select", item);
    },
  },
};
</script>

<style scoped>
.category-tabs {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 4px;
  background: #ffffff;
  border: 1px solid #dce3ec;
  border-radius: 8px;
}

.category-tab {
  height: 36px;
  padding: 0 16px;
  border-radius: 6px;
  color: #14202c;
  font-size: 0.9em;
  letter-spacing: 0.02em;
  background: transparent;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.category-tab:hover {
  background: #eef3f5;
}

.category-tab.active {
  background: #14202c;
  color: #ffffff;
}

.category-tab.active ::v-deep .v-icon {
  color: #ffffff;
}
</style>
