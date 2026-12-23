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

import { HTTP } from "./http-constants";
import { IBuilding, IBuildingConnection, IFoundAddress, IFoundBuilding } from "../interfaces/IBuilding";
import { IPortofolioCreation } from "../interfaces/IPortofolioCreation";


///////////////////////////////////////////////////
//                  PORTOFOLIO                   //
///////////////////////////////////////////////////

export function createPortofolioRequest(data: IPortofolioCreation) {
    return HTTP.post("/add_portofolio", data);
}


export function getAllportofolioRequest() {
    return HTTP.get("/get_all_portofolios_details");
}

export function removePortofolioRequest(id: string) {
    return HTTP.delete(`/remove_portofolio/${id}`);
}

export function editPortofolioRequest(id: string, data: any) {
    return HTTP.put(`/update_portofolio/${id}`, data);
}


///////////////////////////////////////////////////
//                  BUILDINGS                    //
///////////////////////////////////////////////////

export function addBuildingToPortofolioRequest(portofolioId: string, building: IBuilding) {
    return HTTP.post(`/add_building_to_portofolio/${portofolioId}`, building);
}

export function editBuildingRequest(buildingId: string, newInfo: any) {
    return HTTP.put(`/edit_building/${buildingId}`, newInfo);
}

export function deleteBuildingRequest(buildingId: string) {
    return HTTP.delete(`/delete_building/${buildingId}`)
}

// checks that the building exists in the auth platform and reads its information, before it is added
export function findBuildingRequest(apiUrl: string) {
    return HTTP.post<IFoundBuilding>("/find_building", { apiUrl });
}

// worldwide: only when asked for, the service behind it does not accept a search while typing
export function searchAddressRequest(address: string, worldwide: boolean) {
    return HTTP.post<IFoundAddress[]>("/search_address", { address, worldwide });
}

// the API reads the bos_config itself, with the token, or through auth without token;
// buildingId: with the token it stores for this building
export function testBuildingConnectionRequest(data: { apiUrl: string; tokenToUse?: string; buildingId?: string }) {
    return HTTP.post<IBuildingConnection>("/test_building_connection", data);
}


///////////////////////////////////////////////////
//                  APPS                         //
///////////////////////////////////////////////////


export function getPortofolioAppsRequest() {
    return HTTP.get("/get_all_portofolio_apps");
}

export function getBuildingAppsRequest() {
    return HTTP.get("/get_all_building_apps");
}


export function getPortofolioApisRequest() {
    return HTTP.get("/get_all_portofolio_api_route");
}

export function getBuildingApisRequest() {
    return HTTP.get("/get_all_bos_api_route");
}

///////////////////////////////////////////////////
//          PORTFOLIO API ROUTES (SWAGGER)       //
///////////////////////////////////////////////////

export function uploadPortofolioApisFileRequest(formData: FormData) {
    return HTTP.post("/upload_portofolio_apis_routes", formData, { headers: { "Content-Type": "multipart/form-data" } });
}

// the API fetches the swagger file itself: the API giving it needs no CORS rule for the portal
export function importPortofolioApisFromUrlRequest(url: string) {
    return HTTP.post("/import_portofolio_apis_routes_from_url", { url });
}
