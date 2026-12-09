"use client";

import { Avatar } from "@astryxdesign/core/Avatar";
import { DropdownMenu } from "@astryxdesign/core/DropdownMenu";
import { LogOut, Settings } from "lucide-react";
import { signOut } from "next-auth/react";

export function UserMenu({ name, image }) {
  const displayName = name || "Account";

  return (
    <DropdownMenu
      button={{
        label: displayName,
        variant: "ghost",
        icon: <Avatar name={displayName} src={image || undefined} size="xsm" tooltip={false} />,
      }}
      items={[
        { label: "Manage account", icon: <Settings size={16} />, href: "/dashboard/settings" },
        {
          label: "Log out",
          icon: <LogOut size={16} />,
          onClick: () => signOut({ callbackUrl: window.location.origin, redirect: true }),
        },
      ]}
    />
  );
}
