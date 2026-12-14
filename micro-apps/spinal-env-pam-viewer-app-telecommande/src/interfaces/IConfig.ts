/*
 * Copyright 2023 SpinalCom - www.spinalcom.com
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

import { ActionTypes } from "./vuexStoreTypes";

export interface IConfig {
	entryPoint: EntryPoint;
	viewButtons: "base" | "advanced";
	viewerInfo: { roomRef: boolean; floorRef: boolean; equipments: "all" | "groupItem" | "none" };
	viewerInfoBuilding: { roomRef: boolean; floorRef: boolean; equipments: "all" | "groupItem" | "none" };
	sprites: boolean;
	temporality: ITemporality[];
<<<<<<<< HEAD:micro-apps/spinal-env-pam-viewer-app-telecommande/src/interfaces/IConfig.ts
	application?: IApplication[];
	inventory: string;
	tabletteId: Number;
	profileName: string;
	profileNameRoom: string;
	categorieAttributRoom: string;
	batiment: { profileNameControlePts: string, profileNameAttribut: string }
	floor: { profileNameControlePts: string, profileNameAttribut: string }
	room: { profileNameControlePts: string, profileNameAttribut: string }
	equipement: { profileNameControlePts: string, profileNameAttribut: string }
========
>>>>>>>> origin/abraham:micro-apps/spinal-app-viewer-comissioning-v1/src/interfaces/IConfig.ts
}

export const enum ITemporality {
	currentValue = "Valeur courante",
	hour = "Heure",
	day = "Journée",
	week = "Semaine",
	month = "Mois",
	year = "Année",
}
<<<<<<<< HEAD:micro-apps/spinal-env-pam-viewer-app-telecommande/src/interfaces/IConfig.ts

export interface IApplication {
	name: string;
	id: string;
	type: string;
	targetValue?: any;
	profileName?: string;
	unit?: string
}
========
export type EntryPoint = { context: string; group?: string; category?: string };
>>>>>>>> origin/abraham:micro-apps/spinal-app-viewer-comissioning-v1/src/interfaces/IConfig.ts
