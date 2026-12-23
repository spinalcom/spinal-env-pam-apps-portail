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
  <div class="building-map">
    <div ref="map" class="map"></div>
    <div v-if="missing.length > 0" class="map-note">
      Adresse introuvable sur la carte :
      <button v-for="building in missing.slice(0, MAX_MISSING)" :key="building.id" type="button" @click="$emit('select', building.id)">
        {{ building.name }}
      </button>
      <span v-if="missing.length > MAX_MISSING">et {{ missing.length - MAX_MISSING }} autre{{ missing.length > MAX_MISSING + 1 ? "s" : "" }}</span>
    </div>
  </div>
</template>

<script>
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { layersSources } from "../map/layers";
import { buildingPosition } from "../../utils/buildings";

const STYLE_URL = "https://api.maptiler.com/maps/basic-v2/style.json?key=uVQyEUqWhEnCvtHBaPOK";
const SOURCE = layersSources.unclustered.source;
const FRANCE = [2.4, 46.6];
const MAX_MISSING = 3;
const MAX_ZOOM = 18;
const BUILDING_ZOOM = 15;
const FONT = ["Noto Sans Bold"]; // the style has no other font than Noto Sans
const NAMES_LAYER = {
  id: "building-names",
  type: "symbol",
  source: SOURCE,
  filter: layersSources.unclustered.filter,
  layout: { "text-field": ["get", "name"], "text-size": 13, "text-anchor": "top", "text-offset": [0, 0.9], "text-max-width": 12 },
  paint: { "text-color": "#14202c", "text-halo-color": "#ffffff", "text-halo-width": 2 },
};

export default {
  name: "BuildingMap",
  props: {
    buildings: { type: Array, default: () => [] },
    selectedId: { type: String, default: "" },
  },
  computed: {
    features() {
      return this.buildings
        .map((building) => ({ building, position: buildingPosition(building) }))
        .filter(({ position }) => position)
        .map(({ building, position }) => ({
          type: "Feature",
          properties: { id: building.id, name: building.name },
          geometry: { type: "Point", coordinates: position },
        }));
    },
    missing() {
      return this.buildings.filter((building) => !buildingPosition(building));
    },
  },
  watch: {
    features() {
      if (!this.ready) return;
      this.map.getSource(SOURCE).setData(this.collection());
      this.fit();
    },
    selectedId() {
      if (!this.ready) return;
      this.paintSelection();
      this.goToSelection();
    },
  },
  created() {
    // kept out of data: Vue must not observe the map
    this.map = null;
    this.popup = null;
    this.ready = false;
    this.MAX_MISSING = MAX_MISSING;
  },
  mounted() {
    this.map = new maplibregl.Map({ container: this.$refs.map, style: STYLE_URL, center: FRANCE, zoom: 4.5, maxZoom: MAX_ZOOM });
    this.map.addControl(new maplibregl.NavigationControl());
    this.map.on("load", this.onLoad);
  },
  beforeDestroy() {
    if (this.map) this.map.remove();
  },
  methods: {
    collection() {
      return { type: "FeatureCollection", features: this.features };
    },
    onLoad() {
      this.map.addSource(SOURCE, {
        type: "geojson",
        data: this.collection(),
        cluster: true,
        clusterRadius: 50,
        // beyond the zoom of the map: buildings at the same place always stay in one circle with their number
        clusterMaxZoom: MAX_ZOOM + 1,
        maxzoom: MAX_ZOOM + 2,
      });
      [...Object.values(layersSources), NAMES_LAYER].forEach((layer) => {
        this.map.addLayer(layer.type === "symbol" ? { ...layer, layout: { ...layer.layout, "text-font": FONT } } : layer);
      });
      this.ready = true;

      const { cluster, unclustered } = layersSources;
      [cluster.id, unclustered.id].forEach((id) => {
        this.map.on("mouseenter", id, () => (this.map.getCanvas().style.cursor = "pointer"));
        this.map.on("mouseleave", id, () => (this.map.getCanvas().style.cursor = ""));
      });
      this.map.on("click", unclustered.id, (event) => this.$emit("select", event.features[0].properties.id));
      this.map.on("click", cluster.id, this.openCluster);

      this.paintSelection();
      if (!this.goToSelection()) this.fit();
    },
    async openCluster(event) {
      const [feature] = event.features;
      const { cluster_id, point_count } = feature.properties;
      const { coordinates } = feature.geometry;
      const source = this.map.getSource(SOURCE);
      const zoom = await source.getClusterExpansionZoom(cluster_id);
      if (zoom <= MAX_ZOOM) return this.map.easeTo({ center: coordinates, zoom });
      this.listBuildings(coordinates, await source.getClusterLeaves(cluster_id, point_count, 0));
    },
    // the buildings at the same place cannot be told apart by zooming
    listBuildings(coordinates, features) {
      const list = document.createElement("div");
      list.className = "building-map-list";
      features.forEach(({ properties }) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = properties.name;
        button.addEventListener("click", () => {
          this.popup.remove();
          this.$emit("select", properties.id);
        });
        list.appendChild(button);
      });
      if (this.popup) this.popup.remove();
      this.popup = new maplibregl.Popup({ closeButton: false }).setLngLat(coordinates).setDOMContent(list).addTo(this.map);
    },
    paintSelection() {
      const isSelected = ["==", ["get", "id"], this.selectedId];
      const { id, paint } = layersSources.unclustered;
      this.map.setPaintProperty(id, "circle-color", ["case", isSelected, "#d97706", paint["circle-color"]]);
      this.map.setPaintProperty(id, "circle-radius", ["case", isSelected, 11, paint["circle-radius"]]);
    },
    goToSelection() {
      const feature = this.features.find(({ properties }) => properties.id === this.selectedId);
      if (!feature) return false;
      this.map.easeTo({ center: feature.geometry.coordinates, zoom: Math.max(this.map.getZoom(), BUILDING_ZOOM), duration: 500 });
      return true;
    },
    fit() {
      if (this.features.length === 0) return;
      const bounds = new maplibregl.LngLatBounds();
      this.features.forEach(({ geometry }) => bounds.extend(geometry.coordinates));
      this.map.fitBounds(bounds, { padding: 60, maxZoom: BUILDING_ZOOM, duration: 500 });
    },
  },
};
</script>

<style scoped>
.building-map {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 260px;
  border-radius: 7px;
  overflow: hidden;
}

.map {
  position: absolute;
  inset: 0;
}

.map-note {
  position: absolute;
  left: 10px;
  top: 10px;
  padding: 6px 12px;
  border-radius: 7px;
  background-color: #ffffff;
  color: #14202c;
  font-size: 13px;
  box-shadow: 0 1px 4px rgba(20, 32, 44, 0.2);
  max-width: calc(100% - 70px);
}

.map-note button {
  margin-left: 4px;
  font-weight: bold;
  text-decoration: underline;
}
</style>

<style>
/* built outside the template: out of reach of the scoped styles */
.building-map-list {
  display: flex;
  flex-direction: column;
  max-height: 200px;
  overflow: auto;
}

.building-map-list button {
  padding: 6px 10px;
  border-radius: 5px;
  color: #14202c;
  font-size: 13px;
  font-weight: bold;
  text-align: left;
}

.building-map-list button:hover,
.building-map-list button:focus-visible {
  background-color: #e4ecef;
}
</style>
