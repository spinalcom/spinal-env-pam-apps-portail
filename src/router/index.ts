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

import { isAuthenticate } from '../middleware/auth';
import VueRouter, { RouteConfig } from 'vue-router';
// import HomeView from '../views/HomeView.vue'
import LoginView from '../views/LoginView.vue';
import HomeLayout from '../layout/HomeLayout.vue';
import { getRuntimeConfig } from '../../global-components/runtimeConfig';

export function routerInit(vue: any) {
  vue.use(VueRouter);
}

/** Sends the browser to the API's login page, never to the portal's own /login. */
export function redirectToLogin() {
  const apiUrl = getRuntimeConfig().SPINAL_API_URL.replace(/\/$/, '');
  if (!apiUrl) {
    location.assign('/admin');
    return;
  }
  // Auth sends the browser back to this portal (clientUrl) with the session cookie
  location.assign(`${apiUrl}/login?clientUrl=${encodeURIComponent(location.origin)}`);
}


const routes: Array<RouteConfig> = [
  {
    path: '/',
    redirect: '/home',
    name: '_Home',
  },
  {
    path: '/admin',
    name: 'AdminLogin',
    component: LoginView,
  },
  {
    name: "Login",
    path: '/login'
  },
  {
    path: '/app',
    name: 'App',
    component: () => import('../views/ApplicationView.vue'),
  },
  {
    path: '/',
    component: HomeLayout,
    children: [
      {
        path: '/home',
        name: 'Home',
        component: () =>
          import(/* webpackChunkName: "about" */ '../views/HomeView.vue'),
      },
    ],
  },
];

const router = new VueRouter({
  mode: 'history',
  routes,
});


router.beforeEach(async (to, from, next) => {
  const auth = await isAuthenticate();
  const isConnectionPage = ['Login', 'AdminLogin'].includes(to.name);

  if (isConnectionPage && auth) return next({ name: "Home" });

  if (to.name === 'Login') {
    // The portal server answers /login with the application only once it holds a token
    // valid for the API. Opened on /login without being authenticated, the application
    // cannot use that token: going back to the login page would loop, so the admin login
    // page is shown instead.
    if (from === VueRouter.START_LOCATION) return next({ name: 'AdminLogin' });
    redirectToLogin();
    return next(false);
  }

  if (!auth && !isConnectionPage) {
    redirectToLogin();
    return next(false);
  }

  return next();
});

router.customPush = function (path, query) {
  this.push({ path, query });
};

router.customReplace = function (path, query) {
  this.replace({ path, query });
};


window.routerFontion = router;
export { router };
