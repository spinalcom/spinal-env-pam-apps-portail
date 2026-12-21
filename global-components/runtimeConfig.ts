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

/**
 * Values of the portal's .env that the browser needs. The portal server
 * (server.js, or .proxyrc.js under `npm run dev`) serves them at /api/config,
 * read from .env on every request: changing .env needs no new build.
 * Parcel would otherwise write process.env.* into the bundles at build time.
 */
export interface RuntimeConfig {
  SPINAL_API_URL: string;
  MAPBOX_USERNAME: string;
  MAPBOX_STYLEID: string;
  MAPBOX_ACCESSTOKEN: string;
}

declare global {
  interface Window {
    __APP_RUNTIME_CONFIG__?: RuntimeConfig;
  }
}

export function getRuntimeConfig(): RuntimeConfig {
  const config = window.__APP_RUNTIME_CONFIG__;
  if (!config) throw new Error("Runtime config not loaded: start the app with bootstrapApplication");
  return config;
}

/**
 * Loads /api/config, then the application. Every module of the application may
 * read getRuntimeConfig() at load time, so loadApp must import it dynamically.
 */
export async function bootstrapApplication(loadApp: () => Promise<unknown>) {
  try {
    const response = await fetch("/api/config", { cache: "no-store" });
    if (!response.ok) throw new Error(`Failed to load runtime config: HTTP ${response.status}`);

    const config: RuntimeConfig = await response.json();
    if (typeof config.SPINAL_API_URL !== "string") throw new Error("Invalid runtime config response");

    window.__APP_RUNTIME_CONFIG__ = config;
    await loadApp();
  } catch (error) {
    console.error("Erreur au chargement de la configuration de l'application :", error);
    document.body.textContent = "Impossible de charger la configuration de l'application.";
  }
}
