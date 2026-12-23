import axios from "axios";
import { SERVER_BASE_URL } from ".";

const endpoint = "/api/v1/pam";
const host = (SERVER_BASE_URL || "").replace(/\/$/, "");
const baseURL = host.match(new RegExp(endpoint)) ? host : host + endpoint;
const REQUEST_TIMEOUT = 15000;

/** the live information of a building (the API asks the building for its area and its floors) */
export function getBuildingInfo(buildingId: string): Promise<any> {
    return axios.get(`${baseURL}/get_building/${encodeURIComponent(buildingId)}`).then(({ data }) => data);
}

export interface IIndicator {
    name: string;
    value: string;
    unit: string;
}

/**
 * The indicators of a building: the control endpoints of the profile chosen in PAM (cpProfileName),
 * or of the first profile. A building read through the auth platform already gives them with its
 * details; the others are read from the building through the PAM API.
 */
export async function getBuildingIndicators(building: { id: string; cpProfileName?: string; detail?: any }): Promise<IIndicator[]> {
    if (Array.isArray(building.detail?.indicators)) return formatIndicators(building.detail.indicators, building.cpProfileName);

    const url = `${host}/api/v2/building/${encodeURIComponent(building.id)}`;
    const { data: info } = await axios.get(`${url}/building/read`, { timeout: REQUEST_TIMEOUT });
    if (!info?.dynamicId) return [];

    const { data: profiles } = await axios.get(`${url}/node/${info.dynamicId}/control_endpoint_list`, { timeout: REQUEST_TIMEOUT });
    return Array.isArray(profiles) ? formatIndicators(profiles, building.cpProfileName) : [];
}

function formatIndicators(profiles: any[], cpProfileName?: string): IIndicator[] {
    const profile = profiles.find((el) => el.profileName === cpProfileName) || profiles[0];
    return (profile?.endpoints || []).map((endpoint) => ({
        name: endpoint.name,
        value: formatIndicatorValue(endpoint.currentValue),
        unit: endpoint.unit || "",
    }));
}

function formatIndicatorValue(value: any): string {
    if (value === undefined || value === null || value === "") return "—";
    if (typeof value === "number") return value.toLocaleString("fr-FR", { maximumFractionDigits: 2 });
    return String(value);
}

/**
 * Opens the bos_config portal of a building in a new tab. Throws when it cannot.
 * Returns false when the user has to sign in there (account of PAM only, or building not linked to auth).
 */
export async function openBuildingPortal(buildingId: string): Promise<boolean> {
    // opened before the request: a tab opened after it would be blocked as a popup
    const tab = window.open("", "_blank");
    try {
        const { data } = await axios.post(`${baseURL}/generate_url_to_bos/${encodeURIComponent(buildingId)}`);
        const url = data?.url;
        if (!/^https?:\/\//i.test(url || "")) throw new Error("no portal url");

        if (!tab) {
            window.location.assign(url);
        } else {
            tab.opener = null;
            tab.location.href = url;
        }
        return data.signedIn === true;
    } catch (error) {
        if (tab) tab.close();
        throw error;
    }
}
