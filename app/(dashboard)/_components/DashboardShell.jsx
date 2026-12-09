"use client";

import { AppShell, useAppShellMobile } from "@astryxdesign/core/AppShell";
import { SideNav, SideNavHeading, SideNavItem, SideNavSection } from "@astryxdesign/core/SideNav";
import { TopNav, TopNavHeading } from "@astryxdesign/core/TopNav";
import { VStack } from "@astryxdesign/core/VStack";
import { Award, BarChart3, BookOpen, LayoutDashboard, Megaphone, PencilRuler, Settings, ShieldCheck, Users } from "lucide-react";
import { usePathname } from "next/navigation";
import { LogoMark } from "@/components/Logo";
import { ModeToggle } from "@/components/ModeToggle";
import { UserMenu } from "@/components/UserMenu";
import { siteConfig } from "@/config/site";

const learning = [
  { label: "My learning", href: "/dashboard", icon: LayoutDashboard },
  { label: "Course catalogue", href: "/dashboard/catalog", icon: BookOpen },
  { label: "My certificates", href: "/dashboard/certificates", icon: Award },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

const teaching = [
  { label: "Manage courses", href: "/dashboard/manage/courses", icon: PencilRuler },
  { label: "Announcements", href: "/dashboard/admin/announcements", icon: Megaphone },
  { label: "Reports", href: "/dashboard/admin/reports", icon: BarChart3 },
];

const administration = [
  { label: "Users", href: "/dashboard/admin/users", icon: Users },
  { label: "Certificates", href: "/dashboard/admin/certificates", icon: ShieldCheck },
];

// The sidebar carries the brand on desktop; on small screens it is hidden.
function MobileBrand() {
  const { isMobile } = useAppShellMobile();
  return isMobile ? <TopNavHeading heading={siteConfig.name} logo={<LogoMark />} headingHref="/" /> : null;
}

export function DashboardShell({ name, image, role, children }) {
  const pathname = usePathname();

  const sections = [
    { title: "Learning", links: learning },
    role !== "LEARNER" && { title: "Teaching", links: teaching },
    role === "SYSTEM_ADMIN" && { title: "Administration", links: administration },
  ].filter(Boolean);

  const isSelected = (href) => {
    if (href === "/dashboard") return pathname === href || pathname.startsWith("/dashboard/courses");
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <AppShell
      contentPadding={6}
      sideNav={
        <SideNav header={<SideNavHeading heading={siteConfig.name} icon={<LogoMark />} headingHref="/" />}>
          {sections.map((section) => (
            <SideNavSection key={section.title} title={section.title}>
              {section.links.map((link) => (
                <SideNavItem
                  key={link.href}
                  label={link.label}
                  href={link.href}
                  icon={link.icon}
                  isSelected={isSelected(link.href)}
                />
              ))}
            </SideNavSection>
          ))}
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
