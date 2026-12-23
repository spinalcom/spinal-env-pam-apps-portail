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

import type VueRouter from "vue-router";
import type { Location, Route } from "vue-router";

export interface IAppCategory {
  id: string;
  name: string;
  apps: any[];
}

export const FAVORITE_CATEGORY_ID = "favoris";

/** the tabs of the home page, kept in the url: /home shows the buildings, /home?tab=applications the applications */
export const HOME_TABS = { buildings: "buildings", applications: "applications" };

export function homeTab(route: Route): string {
  return route.query.tab === HOME_TABS.applications ? HOME_TABS.applications : HOME_TABS.buildings;
}

export function homeLocation(tab: string): Location {
  return { name: "Home", query: tab === HOME_TABS.applications ? { tab } : {} };
}

/**
 * The categories of the store's appsFormatted ({ data: [{ id, name, Applications: [...] }] }),
 * favorites first, as [{ id, name, apps }].
 */
export function categoriesFromFormatted(appsFormatted: any): IAppCategory[] {
  const data = (appsFormatted && appsFormatted.data) || [];
  return data.map((category: any) => ({
    id: category.id || category.value || category.name,
    name: category.name,
    apps: category.Applications || [],
  }));
}

/** a category or tag name may carry an icon or a color after ";" (bos convention): "Maintenance;wrench" */
export function splitName(name: string): { label: string; icon: string } {
  const [label, icon] = String(name || "").split(";");
  return { label, icon };
}

export function formatTag(tag: string): { name: string; color: string } {
  const [name, color] = String(tag || "").split(";");
  return { name, color };
}

export function isFavoriteApp(app: any, favoriteApps: any[]): boolean {
  return !!app && (favoriteApps || []).some((favorite) => favorite.id === app.id);
}

export function appHref(router: VueRouter, app: any): string {
  return router.resolve({ name: "App", query: { app: app.name } }).href;
}

/** opens an application: external link, new tab, or in the portal */
export function openApp(router: VueRouter, app: any, newTab = false): void {
  if (!app) return;
  if (app.isExternalApp) {
    window.open(app.link, "_blank", "noopener,noreferrer");
    return;
  }
  if (newTab) {
    window.open(appHref(router, app), "_blank", "noopener,noreferrer");
    return;
  }
  router.push({ name: "App", query: { app: app.name } }).catch(() => undefined);
}
