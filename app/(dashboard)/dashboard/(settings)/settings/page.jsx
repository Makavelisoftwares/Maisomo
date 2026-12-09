import { Banner } from "@astryxdesign/core/Banner";
import { PageHeader } from "@/components/PageHeader";
import { ProfileCard } from "../_components/ProfileCard";

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" description="Control your profile setup." />
      <Banner
        status="warning"
        title="Signed in with Google?"
        description="Avoid updating your information here, as this may cause application errors."
      />
      <ProfileCard />
    </>
  );
}
