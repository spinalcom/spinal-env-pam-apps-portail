/*
 * Copyright 2026 SpinalCom - www.spinalcom.com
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

export interface IBuildingRow {
  /** a building may belong to several portfolios: the row is unique, the building is not */
  key: string;
  portofolioId: string;
  building: any;
}

export interface IBuildingGroup {
  id: string;
  name: string;
  rows: IBuildingRow[];
}

/** loading: being read; online: the building answers; denied: PAM may not read it; offline: it does not answer */
export type BuildingStatus = "loading" | "online" | "denied" | "offline";

const ADMINISTRATION_TYPE = "administration";

export function isAdministration(portofolio: any): boolean {
  return String(portofolio?.type || "").toLowerCase() === ADMINISTRATION_TYPE;
}

/** the portfolios that hold buildings, with their buildings sorted by name */
export function groupBuildings(portofolios: any[]): IBuildingGroup[] {
  return (portofolios || [])
    .filter((portofolio) => !isAdministration(portofolio))
    .map((portofolio) => ({
      id: portofolio.id,
      name: portofolio.name,
      rows: [...(portofolio.buildings || [])]
        .sort((a, b) => String(a.name).localeCompare(String(b.name), "fr"))
        .map((building) => ({ key: `${portofolio.id}_${building.id}`, portofolioId: portofolio.id, building })),
    }));
}

function normalize(text: string): string {
  return String(text || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

/** keeps the buildings of the portfolio (all when empty) whose name, alias or address contains the text */
export function filterGroups(groups: IBuildingGroup[], text: string, portofolioId: string): IBuildingGroup[] {
  const query = normalize(text).trim();
  return groups
    .filter((group) => !portofolioId || group.id === portofolioId)
    .map((group) => ({
      ...group,
      rows: group.rows.filter(
        ({ building }) => !query || normalize(`${building.name} ${building.aliasName} ${building.address}`).includes(query)
      ),
    }))
    .filter((group) => group.rows.length > 0);
}

/** each building once, whatever the number of portfolios it belongs to */
export function uniqueBuildings(groups: IBuildingGroup[]): any[] {
  const byId = new Map<string, any>();
  groups.forEach((group) => group.rows.forEach(({ building }) => byId.set(building.id, building)));
  return Array.from(byId.values());
}

/** [lng, lat], or null when the building has no usable position */
export function buildingPosition(building: any): [number, number] | null {
  const { lng, lat } = building?.location || {};
  if ([lng, lat].some((value) => value === undefined || value === null || value === "")) return null;
  const position: [number, number] = [Number(lng), Number(lat)];
  return position.every(Number.isFinite) ? position : null;
}

/** the API leaves geographicFloor out when the building could not be read */
export function statusFromDetail(detail: any): BuildingStatus {
  if (detail?.accessDenied) return "denied";
  return Number.isFinite(detail?.geographicFloor) ? "online" : "offline";
}

/** what to do about a denied building; without reason, it is read with the token stored in PAM */
export function deniedMessage(detail: any): string {
  switch (detail?.deniedReason) {
    case "not-allowed":
      return "PAM ne peut pas lire les bâtiments : dans la plateforme d'auth, un administrateur doit lui donner le type « PAM ».";
    case "not-registered":
      return "Ce bâtiment n'est plus connecté à la plateforme d'auth : PAM ne peut plus le lire.";
    case "auth-link":
      return "Ce bâtiment répond, mais son bos_config n'est pas relié à la plateforme d'auth ou n'arrive pas à la joindre.";
    case "refused":
      return "Ce bâtiment refuse la demande de PAM : son bos_config n'est peut-être pas à jour.";
    default:
      return "Ce bâtiment refuse l'accès à PAM : son token est absent ou expiré. Un administrateur peut le modifier dans « Gestion de Portefeuilles ».";
  }
}

/** runs the task on every item, a few at a time */
export async function forEachLimited<T>(items: T[], limit: number, task: (item: T) => Promise<void>): Promise<void> {
  const queue = [...items];
  const worker = async () => {
    while (queue.length > 0) await task(queue.shift() as T);
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
}
