import { Button } from "@astryxdesign/core/Button";
import { TopNav, TopNavHeading } from "@astryxdesign/core/TopNav";
import { LogoMark } from "@/components/Logo";
import { ModeToggle } from "@/components/ModeToggle";
import { UserMenu } from "@/components/UserMenu";
import { siteConfig } from "@/config/site";
import { getCurrentUser } from "@/lib/guard";

export const NavBar = async () => {
  const user = await getCurrentUser();

  return (
    <TopNav
      heading={<TopNavHeading heading={siteConfig.name} logo={<LogoMark />} headingHref="/" />}
      endContent={
        <>
          <ModeToggle />
          {user ? (
            <>
              <Button label="Dashboard" href="/dashboard" variant="ghost" />
              <UserMenu name={user.name} image={user.image} />
            </>
          ) : (
            <>
              <Button label="Sign in" href="/auth/sign-in" variant="ghost" />
              <Button label="Register" href="/auth/sign-up" variant="primary" />
            </>
          )}
        </>
      }
    />
  );
};
