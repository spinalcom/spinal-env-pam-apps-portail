/** the ids chosen in each portfolio, by portfolio id */
export interface ISelection {
  [portofolioId: string]: { buildings: string[]; apps: string[] };
}

export interface IAuthorization {
  portofolioId: string;
  appsIds: string[];
  building: { buildingId: string; appsIds: string[] }[];
  unauthorizeAppsIds?: string[]; // only for an existing profile, the API refuses them for a new one
  unauthorizeBuildingIds?: string[];
}

const ids = (items: any[] = []): string[] => items.map(({ id }) => id);

/** what the profile already has; nothing for a new one */
export function initialSelection(portofolios: any[], profile?: any): ISelection {
  const selection: ISelection = {};
  for (const { id } of portofolios) {
    const authorized = (profile?.authorized || []).find((el: any) => el.id === id);
    selection[id] = { buildings: ids(authorized?.buildings), apps: ids(authorized?.apps) };
  }
  return selection;
}

/** the portfolios to give and what to take back from the profile, also from those left without any choice */
export function toAuthorize(portofolios: any[], selection: ISelection, profile?: any): IAuthorization[] {
  const before = initialSelection(portofolios, profile);

  return portofolios
    .map(({ id }) => {
      const { buildings, apps } = selection[id];
      return {
        portofolioId: id,
        appsIds: [...apps],
        building: buildings.map((buildingId) => ({ buildingId, appsIds: [] })),
        ...(profile && {
          unauthorizeAppsIds: before[id].apps.filter((app) => !apps.includes(app)),
          unauthorizeBuildingIds: before[id].buildings.filter((building) => !buildings.includes(building)),
        }),
      };
    })
    .filter((el) => [el.appsIds, el.building, el.unauthorizeAppsIds, el.unauthorizeBuildingIds].some((list) => list && list.length > 0));
}
