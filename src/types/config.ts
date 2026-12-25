export interface NavLink {
  label: string;
  href?: string;
  icon?: string;
}

export interface NavItem extends NavLink {
  children?: NavLink[];
}

export interface Configuration {
  title: string;
  description: string;
  site?: `http://${string}` | `https://${string}` | undefined;
  rss: { previewLimit: number };
  navigators: NavItem[];
}
