import {
  FolderTree,
  Images,
  Layers,
  LayoutDashboard,
  Handshake,
  Newspaper,
  Package,
  Palette,
  Tags,
  type LucideIcon,
} from "lucide-react";

import type { Role } from "@itqaan/shared";

export type AdminNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Roles that can see the item (default: everyone signed in). */
  roles?: Role[];
  description: string;
};

export type AdminNavGroup = { label: string; items: AdminNavItem[] };

/** Dashboard navigation (sidebar and the overview's section cards). */
export const ADMIN_NAV: AdminNavGroup[] = [
  {
    label: "General",
    items: [
      { label: "Overview", href: "/admin", icon: LayoutDashboard, description: "Your dashboard home" },
    ],
  },
  {
    label: "Content",
    items: [
      { label: "Products", href: "/admin/products", icon: Package, description: "Product pages, features and screenshots" },
      { label: "Product categories", href: "/admin/product-categories", icon: FolderTree, description: "Group products by sector" },
      { label: "Product modules", href: "/admin/sub-products", icon: Layers, description: "Modules within a product, each with its own page" },
      { label: "Blog posts", href: "/admin/blog", icon: Newspaper, description: "Write, schedule and publish articles" },
      { label: "Blog categories", href: "/admin/blog-categories", icon: Tags, description: "Organise articles by topic" },
      { label: "Partners", href: "/admin/partners", icon: Handshake, description: "Partner logos on the homepage marquee" },
      { label: "Media library", href: "/admin/media", icon: Images, description: "Images for products, posts and the logo" },
    ],
  },
  {
    label: "Settings",
    items: [
      { label: "Brand identity", href: "/admin/brand", icon: Palette, roles: ["ADMIN"], description: "Logo and the three brand colours" },
    ],
  },
];

export function navForRole(role: Role): AdminNavGroup[] {
  return ADMIN_NAV.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.roles || item.roles.includes(role)),
  })).filter((group) => group.items.length > 0);
}
