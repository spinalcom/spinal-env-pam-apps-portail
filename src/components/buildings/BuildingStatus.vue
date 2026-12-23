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
  <span class="building-status" :class="status" :title="title">
    <span class="dot"></span>
    {{ label }}
  </span>
</template>

<script>
const LABELS = {
  loading: { label: "Lecture…", title: "Lecture des informations du bâtiment" },
  online: { label: "En ligne", title: "L'API du bâtiment répond" },
  denied: { label: "Accès refusé", title: "PAM n'a pas accès aux informations de ce bâtiment" },
  offline: { label: "Ne répond pas", title: "L'API du bâtiment ne répond pas" },
};

export default {
  name: "BuildingStatus",
  props: {
    /** loading | online | denied | offline */
    status: { type: String, default: "loading" },
  },
  computed: {
    label() {
      return LABELS[this.status].label;
    },
    title() {
      return LABELS[this.status].title;
    },
  },
};
</script>

<style scoped>
.building-status {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #5e6b78;
  font-size: 12px;
  white-space: nowrap;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: #c3ced3;
}

.online .dot {
  background-color: #2e9e5b;
}

.denied .dot {
  background-color: #d97706;
}

.offline .dot {
  background-color: #d64545;
}
</style>
