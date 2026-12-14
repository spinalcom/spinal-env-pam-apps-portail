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

import type { IEquipmentItem, IZoneItem, ISpaceSelectorItem } from "../../../../../../global-components/SpaceSelector";
import type { IGetAllBuildingsRes } from "../../../interfaces/IGetAllBuildingsRes";
import { IViewInfoItemRes } from "../../spinalAPI/GeographicContext/getViewInfo";
import type { MutationTree } from "vuex";
import type { StateAppData } from "./state";
import { stat } from "fs";
import { INodeItemTree } from "../../../interfaces/INodeItem";
import { IDynamicHeader, IRegexFilter } from "micro-apps/spinal-app-viewer-comissioning-v1/src/interfaces/IDynamicHeader";

export enum MutationTypes {
	SET_BUILDINGS = "SET_BUILDINGS",
	SET_SELECTED_ZONE = "SET_SELECTED_ZONE",
	SET_LAST_LOADED_ZONE = "SET_LAST_LOADED_ZONE",
	SET_FLOORS = "SET_FLOORS",
	SET_ROOMS = "SET_ROOMS",
	SET_EQUIPMENTS = "SET_EQUIPMENTS",
	SET_VIEWINFO = "SET_VIEWINFO",
	SET_TEMPORALITY = "SET_TEMPORALITY",
	ADD_VIEWER_LOADED = "ADD_VIEWER_LOADED",
	REMOVE_VIEWER_LOADED = "REMOVE_VIEWER_LOADED",
	SET_ITEM_SELECTED = "SET_ITEM_SELECTED",
	SET_DATA = "SET_DATA",
<<<<<<<< HEAD:micro-apps/spinal-app-viewer-description/src/services/store/appDataStore/mutations.ts
	SET_ITEM_TO_HIDE = "SET_ITEM_TO_HIDE",
	REMOVE_ITEM_TO_HIDE = "REMOVE_ITEM_TO_HIDE",
	SET_ITEM_TO_COLOR = "SET_ITEM_TO_COLOR",
	REMOVE_ITEM_TO_COLOR = "REMOVE_ITEM_TO_COLOR",
	SET_BUILDING_INFO = "SET_BUILDING_INFO",
	SET_COMPONENT_SELECTED = "SET_COMPONENT_SELECTED",
	SET_LAST_LOADED_ZONE = "SET_LAST_LOADED_ZONE",
	SET_ROOM_REFERENCE_OBJET = "SET_ROOM_REFERENCE_OBJET"
========
	SET_DLDATA = "SET_DLDATA",
	SET_ATTR = "SET_ATTR",
	SET_DL_DATA_OPTION = "SET_DL_DATA_OPTION",
	SET_USER_SELECTION = "SET_USER_SELECTION",
	SET_USER_SELECTED = "SET_USER_SELECTED",
	SET_BUILDING_INFO = "SET_BUILDING_INFO",
	SET_LOADING = "SET_LOADING",
	SET_LOADING_TEXT = "SET_LOADING_TEXT",
	INCREMENT_LOADING_COUNT = "INCREMENT_LOADING_COUNT",
	DECREMENT_LOADING_COUNT = "DECREMENT_LOADING_COUNT",
	SET_INVENTORY_DATA = "SET_INVENTORY_DATA",
	SET_TYPE_LIST = "SET_TYPE_LIST",
	SET_TITLE_LIST = "SET_TITLE_LIST",
	SET_SHOW_FORM = "SET_SHOW_FORM",
	ADD_DYNAMIC_HEADER = "SET_DYNAMIC_HEADER",
	DELETE_DYNAMIC_HEADER = "DELETE_DYNAMIC_HEADER",
	SET_REGEX_FILTER = "SET_REGEX_FILTER"
>>>>>>>> origin/abraham:micro-apps/spinal-app-viewer-comissioning-v1/src/services/store/appDataStore/mutations.ts
}

export type MutationsAppData<S = StateAppData> = {
	[MutationTypes.SET_BUILDINGS](state: S, payload: IGetAllBuildingsRes[]): void;
	[MutationTypes.SET_LAST_LOADED_ZONE](state: StateAppData, payload: ISpaceSelectorItem): void
	[MutationTypes.SET_SELECTED_ZONE](state: S, payload: ISpaceSelectorItem): void;
	[MutationTypes.SET_FLOORS](state: S, payload: { id: string; items: IZoneItem[] }): void;
	[MutationTypes.SET_ROOMS](state: S, payload: { id: number; items: IZoneItem[] }): void;
	[MutationTypes.SET_EQUIPMENTS](state: S, payload: { id: number; items: IEquipmentItem[] }): void;
	[MutationTypes.SET_VIEWINFO](state: S, payload: { id: number; items: IViewInfoItemRes[] }): void;
	[MutationTypes.ADD_VIEWER_LOADED](state: S, payload: { id: string }): void;
	[MutationTypes.REMOVE_VIEWER_LOADED](state: StateAppData, payload: { id: string }): void;
	[MutationTypes.SET_ITEM_SELECTED](state: StateAppData, item): void;
	[MutationTypes.SET_DATA](state: StateAppData, data: INodeItemTree[]): void;
<<<<<<<< HEAD:micro-apps/spinal-app-viewer-description/src/services/store/appDataStore/mutations.ts
	[MutationTypes.SET_ITEM_TO_HIDE](state: StateAppData, data: any): void;
	[MutationTypes.REMOVE_ITEM_TO_HIDE](state: StateAppData): void;
	[MutationTypes.SET_ITEM_TO_COLOR](state: StateAppData, data: any): void;
	[MutationTypes.REMOVE_ITEM_TO_COLOR](state: StateAppData): void;
	[MutationTypes.SET_BUILDING_INFO](state: StateAppData, item): void;
	[MutationTypes.SET_COMPONENT_SELECTED](state: StateAppData, item): void;
	[MutationTypes.SET_ROOM_REFERENCE_OBJET](state: S, payload: { roomId: number; references: { bimfileId: number; dbid: number }[] }): void;

}
========
	[MutationTypes.SET_DL_DATA_OPTION](state: StateAppData, data: boolean): void;
	[MutationTypes.SET_BUILDING_INFO](state: StateAppData, item): void;
	[MutationTypes.SET_LOADING](state: StateAppData, payload: boolean): void;
	[MutationTypes.SET_LOADING_TEXT](state: StateAppData, payload: string): void;
	[MutationTypes.INCREMENT_LOADING_COUNT](state: StateAppData, payload: string): void;
	[MutationTypes.DECREMENT_LOADING_COUNT](state: StateAppData, payload: string): void;
	[MutationTypes.SET_INVENTORY_DATA](state: StateAppData, payload: string): void;
	[MutationTypes.SET_TYPE_LIST](state: StateAppData, data: string): void;
	[MutationTypes.SET_SHOW_FORM] (state: StateAppData, payload: boolean): void;
	[MutationTypes.SET_TITLE_LIST] (state: StateAppData, payload: string): void;
	[MutationTypes.ADD_DYNAMIC_HEADER](state: StateAppData, payload: IDynamicHeader): void;
	[MutationTypes.DELETE_DYNAMIC_HEADER](state: StateAppData, payload: IDynamicHeader): void;
	[MutationTypes.SET_REGEX_FILTER](state: StateAppData, payload: IRegexFilter): void;

	

};
>>>>>>>> origin/abraham:micro-apps/spinal-app-viewer-comissioning-v1/src/services/store/appDataStore/mutations.ts

export const mutations: MutationTree<StateAppData> & MutationsAppData = {
	[MutationTypes.SET_BUILDINGS](state: StateAppData, payload: IGetAllBuildingsRes[]): void {
		state.buildings = payload;
	},
	[MutationTypes.SET_SELECTED_ZONE](state: StateAppData, payload: ISpaceSelectorItem): void {
		state.zoneSelected = payload;
	},
	[MutationTypes.SET_LAST_LOADED_ZONE](state: StateAppData, payload: ISpaceSelectorItem): void {
		state.lastLoadedZone = payload;
	},
	[MutationTypes.SET_FLOORS](state: StateAppData, { id, items }: { id: string; items: IZoneItem[] }): void {
		state.floors[id] = items;
	},
	[MutationTypes.SET_ROOMS](state: StateAppData, { id, items }: { id: number; items: IZoneItem[] }): void {
		state.rooms[id] = items;
	},
	[MutationTypes.SET_EQUIPMENTS](state: StateAppData, { id, items }: { id: number; items: IEquipmentItem[] }): void {
		state.roomBimObj[id] = items;
	},
	[MutationTypes.SET_VIEWINFO](state: StateAppData, { id, items }: { id: number; items: IViewInfoItemRes[] }): void {
		state.buildingInfo[id] = items;
	},

	[MutationTypes.SET_TEMPORALITY](state: StateAppData, payload: ISpaceSelectorItem) {
		state.temporalitySelected = payload;
	},

	[MutationTypes.ADD_VIEWER_LOADED](state: StateAppData, { id }): void {
		const copy = Object.assign({}, state.viewerStartedList);
		if (!copy[id]) copy[id] = id;

		state.viewerStartedList = copy;
	},

	[MutationTypes.REMOVE_VIEWER_LOADED](state: StateAppData, { id }): void {
		const copy = Object.assign({}, state.viewerStartedList);
		delete copy[id];

		state.viewerStartedList = copy;
	},

	[MutationTypes.SET_ITEM_SELECTED](state: StateAppData, item): void {
		state.itemSelected = item;
	},

	[MutationTypes.SET_DATA](state: StateAppData, data: INodeItemTree[]): void {
		state.data = data;
	},

	[MutationTypes.SET_ITEM_TO_HIDE](state: StateAppData, data: any): void {
		state.itemToHide = data;
	},
	[MutationTypes.SET_COMPONENT_SELECTED](state: StateAppData, data: any): void {
		state.componentSelected = data;
	},
	[MutationTypes.REMOVE_ITEM_TO_HIDE](state: StateAppData): void {
		state.itemToHide = null; // ou [] ou {} en fonction de la structure attendue
	},
<<<<<<<< HEAD:micro-apps/spinal-app-viewer-description/src/services/store/appDataStore/mutations.ts

	[MutationTypes.SET_ITEM_TO_COLOR](state: StateAppData, data: any): void {
		state.itemToColor = data;
	},

	[MutationTypes.REMOVE_ITEM_TO_COLOR](state: StateAppData): void {
		state.itemToColor = null;
	},
	[MutationTypes.SET_BUILDING_INFO](state: StateAppData, item): void {
		state.buildingInfo = item;
	},
	[MutationTypes.SET_LAST_LOADED_ZONE](state: StateAppData, payload: ISpaceSelectorItem): void {
		state.lastLoadedZone = payload;
	},
	[MutationTypes.SET_ROOM_REFERENCE_OBJET](state: StateAppData, { roomId, references }: { roomId: number; references: { bimfileId: number; dbid: number }[] }): void {
		state.roomReferenceObjects[roomId] = references;
	},
========
	[MutationTypes.SET_USER_SELECTION](state: StateAppData, data: INodeItemTree[]): void {
		state.user_selection_list = data;
	},
	[MutationTypes.SET_TYPE_LIST](state: StateAppData, data: string): void {
		state.type_list = data;
	},
	[MutationTypes.SET_USER_SELECTED](state: StateAppData, payload: { key: 'cat' | 'grp' | 'ctx'; value: any, type: string }): void {
		if (typeof state.user_selected !== 'object') state.user_selected = {};
		// Pour 'cat' et 'ctx' et 'grp', garder le comportement existant
		state.user_selected = { ...state.user_selected, [payload.key]: payload.value, type: payload.type };
	},

	[MutationTypes.SET_BUILDING_INFO](state: StateAppData, item): void {
		state.buildingInfo = item;
	},

	[MutationTypes.SET_LOADING](state: StateAppData, payload: boolean): void {
		state.loading = payload;
	},

	[MutationTypes.SET_LOADING_TEXT](state: StateAppData, payload: string): void {
		state.loadingText = payload;
	},

	[MutationTypes.INCREMENT_LOADING_COUNT](state: StateAppData): void {
		state.loadingCount++;
        state.loading = true;
	},

	[MutationTypes.DECREMENT_LOADING_COUNT](state: StateAppData): void {
		if (state.loadingCount > 0) state.loadingCount--;
        if (state.loadingCount === 0) state.loading = false;
	},

	[MutationTypes.SET_INVENTORY_DATA](state: StateAppData, payload: string): void {
		state.inventory = payload;
	},

	[MutationTypes.SET_SHOW_FORM] (state: StateAppData, payload: boolean): void {
		state.showForm = payload;
	},

	[MutationTypes.SET_TITLE_LIST] (state: StateAppData, payload: string): void {
		state.title_list = payload;
	},

	[MutationTypes.ADD_DYNAMIC_HEADER](state: StateAppData, payload: IDynamicHeader): void {
		state.dynamicHeader.push(payload);
	},

	[MutationTypes.DELETE_DYNAMIC_HEADER](state: StateAppData, payload: IDynamicHeader): void {
		console.log("payload", payload);
		state.dynamicHeader = state.dynamicHeader.filter((header) => header.text !== payload.text);
	},

	[MutationTypes.SET_REGEX_FILTER](state: StateAppData, payload: IRegexFilter): void {
		state.regex_filter = payload;
	}

>>>>>>>> origin/abraham:micro-apps/spinal-app-viewer-comissioning-v1/src/services/store/appDataStore/mutations.ts
};
