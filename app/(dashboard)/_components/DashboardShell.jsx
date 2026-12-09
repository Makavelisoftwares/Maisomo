"use client";

import { AppShell, useAppShellMobile } from "@astryxdesign/core/AppShell";
import { SideNav, SideNavHeading, SideNavItem, SideNavSection } from "@astryxdesign/core/SideNav";
import { TopNav, TopNavHeading } from "@astryxdesign/core/TopNav";
import { VStack } from "@astryxdesign/core/VStack";
import { BookOpen, BookPlus, LayoutDashboard, Search, Settings } from "lucide-react";
import { usePathname } from "next/navigation";
import { LogoMark } from "@/components/Logo";
import { ModeToggle } from "@/components/ModeToggle";
import { UserMenu } from "@/components/UserMenu";

const dashboard = { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard };
const browse = { label: "Browse", href: "/dashboard/search", icon: Search };
const courses = { label: "My courses", href: "/dashboard/courses", icon: BookOpen };
const create = { label: "Create course", href: "/dashboard/new", icon: BookPlus };
const settings = { label: "Settings", href: "/dashboard/settings", icon: Settings };

const linksByRole = {
  INSTRUCTOR: [dashboard, browse, courses, create, settings],
  STUDENT: [dashboard, browse, settings],
  ADMINISTRATOR: [dashboard, browse, settings],
};

// The sidebar carries the brand on desktop; on small screens it is hidden.
function MobileBrand() {
  const { isMobile } = useAppShellMobile();
  return isMobile ? <TopNavHeading heading="MAiSOMO" logo={<LogoMark />} headingHref="/" /> : null;
}

export function DashboardShell({ name, image, role, children }) {
  const pathname = usePathname();
  const links = linksByRole[role] ?? [dashboard, settings];

  const isSelected = (href) => {
    if (href === "/dashboard") {
      return pathname === href || pathname.startsWith("/dashboard/enrolled");
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <AppShell
      contentPadding={6}
      sideNav={
        <SideNav
          header={<SideNavHeading heading="MAiSOMO" icon={<LogoMark />} headingHref="/" />}
        >
          <SideNavSection title="Menu" isHeaderHidden>
            {links.map((link) => (
              <SideNavItem
                key={link.href}
                label={link.label}
                href={link.href}
                icon={link.icon}
                isSelected={isSelected(link.href)}
              />
            ))}
          </SideNavSection>
        </SideNav>
      }
      topNav={
        <TopNav
          heading={<MobileBrand />}
          endContent={
            <>
              <ModeToggle />
              <UserMenu name={name} image={image} />
            </>
          }
        />
      }
    >
      <VStack gap={6} maxWidth={1120}>
        {children}
      </VStack>
    </AppShell>
  );
}
