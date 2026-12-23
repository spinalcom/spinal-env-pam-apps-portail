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
  <div class="building-details">
    <div v-if="!building" class="details-empty">
      <v-icon size="40" color="#14202c40">mdi-office-building-outline</v-icon>
      <span>Sélectionnez un bâtiment pour voir ses informations</span>
    </div>

    <template v-else>
      <header class="details-head">
        <button v-if="isMobile" type="button" class="icon-btn" title="Retour à la liste" aria-label="Retour à la liste"
          @click="$emit('close')">
          <v-icon color="#14202C">mdi-arrow-left</v-icon>
        </button>
        <div class="head-text">
          <h2>{{ building.name }}</h2>
          <span v-if="building.aliasName && building.aliasName !== building.name" class="alias">
            {{ building.aliasName }}
          </span>
          <BuildingStatus :status="status" />
        </div>
        <button type="button" class="open-btn" :disabled="opening || !building.bosUrl"
          :title="building.bosUrl ? '' : 'L\'URL du portail de ce bâtiment n\'est pas connue'" @click="$emit('open', building)">
          <span>{{ opening ? "Ouverture…" : "Ouvrir le portail" }}</span>
          <v-icon small color="#ffffff">mdi-open-in-new</v-icon>
        </button>
      </header>

      <div class="details-body">
        <div v-if="unreadable" class="notice">
          <v-icon small color="#9a5b00">{{ status === "denied" ? "mdi-lock-outline" : "mdi-lan-disconnect" }}</v-icon>
          <span v-if="status === 'denied'">{{ deniedMessage }}</span>
          <span v-else>
            Ce bâtiment ne répond pas : sa surface, ses étages et ses indicateurs ne peuvent pas être lus.
          </span>
          <button type="button" class="link-btn" @click="$emit('refresh', building)">Réessayer</button>
        </div>

        <div class="figures">
          <div class="figure">
            <span class="figure-label">Surface</span>
            <span class="figure-value">{{ area }}</span>
          </div>
          <div class="figure">
            <span class="figure-label">Étages</span>
            <span class="figure-value">{{ floors }}</span>
          </div>
        </div>

        <section>
          <h3>Adresse</h3>
          <p>{{ building.address || "Non renseignée" }}</p>
        </section>

        <section>
          <h3>Description</h3>
          <p class="description">{{ building.description || "Aucune description" }}</p>
        </section>

        <section>
          <h3>Indicateurs</h3>
          <p v-if="unreadable" class="muted">Indisponibles</p>
          <p v-else-if="indicators.status === 'loading'" class="muted">Lecture des indicateurs…</p>
          <p v-else-if="indicators.status === 'error'" class="muted">
            Les indicateurs n'ont pas pu être lus.
            <button type="button" class="link-btn" @click="$emit('refresh', building)">Réessayer</button>
          </p>
          <p v-else-if="indicators.items.length === 0" class="muted">Aucun indicateur pour ce bâtiment</p>
          <dl v-else class="indicators">
            <div v-for="(indicator, index) in indicators.items" :key="index" class="indicator">
              <dt>{{ indicator.name }}</dt>
              <dd>{{ indicator.value }} <span class="unit">{{ indicator.unit }}</span></dd>
            </div>
          </dl>
        </section>
      </div>
    </template>
  </div>
</template>

<script>
import { deniedMessage } from "../../utils/buildings";
import BuildingStatus from "./BuildingStatus.vue";

export default {
  name: "BuildingDetails",
  components: { BuildingStatus },
  props: {
    building: { type: Object, default: null },
    /** loading | online | denied | offline */
    status: { type: String, default: "loading" },
    /** { status: "loading" | "ready" | "error", items: IIndicator[] } */
    indicators: { type: Object, default: () => ({ status: "ready", items: [] }) },
    opening: { type: Boolean, default: false },
    isMobile: { type: Boolean, default: false },
  },
  computed: {
    deniedMessage() {
      return deniedMessage(this.building.detail);
    },
    unreadable() {
      return this.status === "offline" || this.status === "denied";
    },
    area() {
      if (this.status === "loading") return "…";
      if (this.unreadable) return "—";
      const area = Number(this.building.detail && this.building.detail.area);
      // the API answers 0 when the building has no area
      return area > 0 ? `${area.toLocaleString("fr-FR", { maximumFractionDigits: 0 })} m²` : "Non renseignée";
    },
    floors() {
      if (this.status === "loading") return "…";
      if (this.unreadable) return "—";
      return String(this.building.detail.geographicFloor);
    },
  },
};
</script>

<style scoped>
.building-details {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  border-radius: 7px;
  background-color: #ffffff;
  box-shadow: 0px 1px 3px rgba(20, 32, 44, 0.1), 0px 1px 2px rgba(20, 32, 44, 0.06);
  color: #14202c;
  overflow: hidden;
}

.details-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 20px;
  color: #5e6b78;
  text-align: center;
}

.details-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  padding: 20px;
  border-bottom: 1px solid #14202c1a;
}

.head-text {
  flex: 1;
  min-width: 160px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
}

.head-text h2 {
  font-size: 22px;
  font-weight: bold;
  line-height: 1.2;
  overflow-wrap: anywhere;
}

.alias {
  color: #5e6b78;
  font-size: 13px;
}

.open-btn {
  height: 40px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0 16px;
  border-radius: 5px;
  background-color: #14202c;
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
}

.open-btn:hover:not(:disabled) {
  background-color: #24384c;
}

.open-btn:disabled {
  opacity: 0.6;
}

.icon-btn {
  width: 36px;
  height: 36px;
  border: 1px solid #d9e1e5;
  border-radius: 5px;
  background-color: #ffffff;
}

.open-btn:focus-visible,
.icon-btn:focus-visible,
.link-btn:focus-visible {
  outline: 2px solid #6aa0ad;
  outline-offset: 2px;
}

.details-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px;
}

.notice {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 7px;
  background-color: #fff4e0;
  color: #6b4200;
  font-size: 14px;
}

.notice span {
  flex: 1;
  min-width: 180px;
}

.link-btn {
  background: transparent;
  color: #2f6a76;
  font-weight: 600;
  text-decoration: underline;
}

.figures {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.figure {
  flex: 1;
  min-width: 130px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 14px;
  border: 1px solid #e3e9ec;
  border-radius: 7px;
}

.figure-label,
section h3 {
  color: #5e6b78;
  font-size: 13px;
  font-weight: 500;
}

.figure-value {
  font-size: 20px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

section p {
  margin: 4px 0 0;
}

.description {
  white-space: pre-line;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.muted {
  color: #5e6b78;
}

.indicators {
  margin-top: 4px;
}

.indicator {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 8px 0;
  border-bottom: 1px solid #eef2f4;
}

.indicator dd {
  margin: 0;
  font-weight: 600;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.unit {
  color: #5e6b78;
  font-weight: 400;
}
</style>
