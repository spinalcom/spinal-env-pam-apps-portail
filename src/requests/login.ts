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

import axios from 'axios';

import { SERVER_BASE_URL } from '.';

const endpoint = "/api/v1/pam";
const host = (SERVER_BASE_URL || "").replace(`/\/$/`, el => "");
const baseURL = host.match(new RegExp(endpoint)) ? host : host + endpoint;


/** admin login: the API opens the session cookie and returns the user data (never the token) */
export function loginRequest(userData: any) {
  return axios.post(`${baseURL}/session/login`, userData, { withCredentials: true }).then((result) => {
    return result.data.data;
  });
}

/** the user data of the session (session cookie), or undefined without a valid session */
export function getSessionRequest() {
  return axios.get(`${baseURL}/session`, { withCredentials: true }).then((result) => result.data.data).catch(() => undefined);
}

/** closes the session: the API removes the httpOnly cookie, which the browser cannot do */
export function logoutRequest() {
  return axios.post(`${baseURL}/session/logout`, {}, { withCredentials: true }).catch(() => undefined);
}
