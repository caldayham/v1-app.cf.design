"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Kanban,
  Image,
  DollarSign,
  FileText,
  Settings,
} from "lucide-react";
import type { UserRole } from "@/lib/auth/roles";

const navItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard, adminOnly: false },
  { label: "Pipeline", href: "/pipeline", icon: Kanban, adminOnly: false },
  { label: "Images", href: "/images", icon: Image, adminOnly: false },
  {
    label: "Financials",
    href: "/financials",
    icon: DollarSign,
    adminOnly: true,
  },
  {
    label: "Case Studies",
    href: "/case-studies",
    icon: FileText,
    adminOnly: false,
  },
  { label: "Settings", href: "/settings", icon: Settings, adminOnly: true },
];

interface SidebarNavProps {
  role: UserRole;
  onNavigate?: () => void;
}

export function SidebarNav({ role, onNavigate }: SidebarNavProps) {
  const pathname = usePathname();

  const visibleItems = navItems.filter(
    (item) => !item.adminOnly || role === "admin"
  );

  return (
    <nav className="flex flex-col gap-1 px-3">
      {visibleItems.map((item) => {
        const isActive =
          pathname === item.href ||
          (item.href !== "/" && pathname.startsWith(item.href));
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex min-h-[44px] items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              isActive
                ? "bg-[#4A5D4F] text-white"
                : "text-gray-400 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
