/*
 * Copyright 2022 SpinalCom - www.spinalcom.com
 *
 * This file is part of SpinalCore.
 *
 * Please read all of the following terms and conditions
 * of the Free Software license Agreement ("Agreement")
 * carefully.
 *
 * This Agreement is a legally binding contract between
 * the Licensee (as defined below) and SpinalCom that
 * sets forth the terms and conditions that govern your
 * use of the Program. By installing and/or using the
 * Program, you agree to abide by all the terms and
 * conditions stated or referenced herein.
 *
 * If you do not agree to abide by these terms and
 * conditions, do not demonstrate your acceptance and do
 * not install or use the Program.
 * You should have received a copy of the license along
 * with this file. If not, see
 * <http://resources.spinalcom.com/licenses.pdf>.
 */
import "@mdi/font/css/materialdesignicons.css";

import "./polyfills";
import { SpinalAPI } from "./services/spinalAPI/SpinalAPI";
// setup SpinalAPI
SpinalAPI.setHook(window.parent);
SpinalAPI.getInstance(process.env.SPINAL_API_URL);
import Vue from "vue";
import App from "./App.vue";
import Vuetify from "vuetify";
import { store } from "./services/store";
<<<<<<<< HEAD:micro-apps/spinal-env-pam-insights2/src/index.ts
import SpinalComponents from "spinal-components";
import "spinal-components/dist/spinal-components.css";
import FloatingVue from "floating-vue";
import "floating-vue/dist/style.css";
import "vuetify/dist/vuetify.min.css";
import "@mdi/font/css/materialdesignicons.css";
========
import FloatingVue from "floating-vue";
import "floating-vue/dist/style.css";
<<<<<<<< HEAD:micro-apps/spinal-env-pam-insights2/src/index.ts

import "vuetify/dist/vuetify.min.css";
========
import "@mdi/font/css/materialdesignicons.css";
>>>>>>>> origin/abraham:micro-apps/spinal-app-viewer-comissioning-v1/src/index.ts

>>>>>>>> origin/merge-viewer:micro-apps/spinal-pam-viewer-network/src/index.ts
Vue.use(FloatingVue);
Vue.use(Vuetify);
Vue.use(SpinalComponents, {});

import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  LineElement,
  LinearScale,
  CategoryScale,
  PointElement,
  Filler,
} from "chart.js";

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  LineElement,
  LinearScale,
  CategoryScale,
  PointElement,
  Filler
);

const vuetify = new Vuetify({
<<<<<<<< HEAD:micro-apps/spinal-env-pam-insights2/src/index.ts
  theme: {
    themes: {
      light: {
        primary: "#14202c", // #E53935
        secondary: "#14202c", // #FFCDD2
        accent: "#14202c", // #3F51B5
      },
    },
  },
========
	theme: {
		themes: {
			light: {
				primary: "#14202c", // #E53935
				secondary: "#14202c", // #FFCDD2
				accent: "#14202c", // #3F51B5
			},
		},
	},
>>>>>>>> origin/merge-viewer:micro-apps/spinal-pam-viewer-network/src/index.ts
});
// import './css/basic/main.less';
// import './css/basic/reset.css';
// import './css/component/navPickerApp.less';

new Vue({
	vuetify,
	store,
	render: (h) => h(App),
}).$mount("#app");
