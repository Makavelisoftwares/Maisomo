import { Button } from "@astryxdesign/core/Button";
import { TopNav, TopNavHeading } from "@astryxdesign/core/TopNav";
import { LogoMark } from "@/components/Logo";
import { ModeToggle } from "@/components/ModeToggle";
import { UserMenu } from "@/components/UserMenu";
import { ServerSession } from "@/utils/ServerSession";

export const NavBar = async () => {
  const { name, user, image } = await ServerSession();

  return (
    <TopNav
      heading={<TopNavHeading heading="MAiSOMO" logo={<LogoMark />} headingHref="/" />}
      endContent={
        <>
          <ModeToggle />
          {user ? (
            <>
              <Button label="Dashboard" href="/role" variant="ghost" />
              <UserMenu name={name} image={image} />
            </>
          ) : (
            <>
              <Button label="Sign in" href="/auth/sign-in" variant="ghost" />
              <Button label="Sign up" href="/auth/sign-up" variant="primary" />
            </>
          )}
        </>
      }
    />
  );
};
