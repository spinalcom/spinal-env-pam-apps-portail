/** the ids chosen in each portfolio, by portfolio id */
export interface ISelection {
  [portofolioId: string]: { buildings: string[]; apis: string[] };
}

export interface IAuthorization {
  portofolioId: string;
  apisIds: string[];
  building: { buildingId: string }[];
  unauthorizeApisIds?: string[]; // only for an existing profile, the API refuses the buildings for a new one
  unauthorizeBuildingIds?: string[];
}

const ids = (items: any[] = []): string[] => items.map(({ id }) => id);

/** the routes an application can use: PAM keeps the others for the administrator, whatever the profile */
export const offeredRoutes = (apis: any[] = []): any[] => apis.filter(({ adminOnly }) => !adminOnly);

/** what the profile already has; nothing for a new one */
export function initialSelection(portofolios: any[], profile?: any): ISelection {
  const selection: ISelection = {};
  for (const { id } of portofolios) {
    const authorized = (profile?.authorized || []).find((el: any) => el.id === id);
    selection[id] = { buildings: ids(authorized?.buildings), apis: ids(offeredRoutes(authorized?.apis)) };
  }
  return selection;
}

/** the portfolios to give and what to take back from the profile, also from those left without any choice */
export function toAuthorize(portofolios: any[], selection: ISelection, profile?: any): IAuthorization[] {
  const before = initialSelection(portofolios, profile);

  return portofolios
    .map(({ id }) => {
      const { buildings, apis } = selection[id];
      return {
        portofolioId: id,
        apisIds: [...apis],
        building: buildings.map((buildingId) => ({ buildingId })),
        ...(profile && {
          unauthorizeApisIds: before[id].apis.filter((api) => !apis.includes(api)),
          unauthorizeBuildingIds: before[id].buildings.filter((building) => !buildings.includes(building)),
        }),
      };
    })
    .filter((el) => [el.apisIds, el.building, el.unauthorizeApisIds, el.unauthorizeBuildingIds].some((list) => list && list.length > 0));
}

const NO_CATEGORY = "Sans catégorie";

/** the API routes by category (their swagger tag), in alphabetical order, those without one last */
export function routeGroups(apis: any[] = []): { name: string; apis: any[] }[] {
  const groups: { [name: string]: any[] } = {};
  for (const api of apis) (groups[api.tag || NO_CATEGORY] ||= []).push(api);

  return Object.keys(groups)
    .sort((a, b) => Number(a === NO_CATEGORY) - Number(b === NO_CATEGORY) || a.localeCompare(b))
    .map((name) => ({ name, apis: groups[name].sort((a, b) => (a.route || "").localeCompare(b.route || "")) }));
}
