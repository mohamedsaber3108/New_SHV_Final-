/** Single source for the site's sections: used by the navbar, the mobile sheet and the footer. */
export interface NavItem {
  key: string;
  path: string;
}

/** Always visible on desktop. */
export const PRIMARY_NAV: NavItem[] = [
  { key: "nav.gateway", path: "/gateway" },
  { key: "nav.cohorts", path: "/cohorts" },
  { key: "nav.vendors", path: "/vendors" },
  { key: "nav.network", path: "/network" },
  { key: "nav.solutions", path: "/solutions" },
];

/** Behind the "More" menu on desktop. */
export const MORE_NAV: NavItem[] = [
  { key: "nav.portfolio", path: "/portfolio" },
  { key: "nav.games", path: "/games" },
  { key: "nav.about", path: "/about" },
  { key: "nav.insights", path: "/insights" },
  { key: "nav.events", path: "/events" },
  { key: "nav.invest", path: "/invest" },
];

export const isActivePath = (pathname: string, path: string) =>
  pathname === path || (path !== "/" && pathname.startsWith(`${path}/`));
