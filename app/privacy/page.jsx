import { Center } from "@astryxdesign/core/Center";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { siteConfig } from "@/config/site";

export const metadata = { title: "Privacy notice" };

// Draft wording. F2AN must review it with its data protection officer before launch.
const sections = [
  ["Who we are", `${siteConfig.organisation}, headquartered in Nairobi, Kenya, runs this learning platform and is responsible for your data under Kenya's Data Protection Act, 2019.`],
  ["What we collect", "Your name, email address, and optionally your country and organisation. As you learn we record enrolments, lessons completed, assessment answers and scores, certificates, and the dates you used the platform."],
  ["Why we use it", "To run your account, show your progress, issue and verify certificates, send you course messages, and report on participation in our programmes."],
  ["Who can see it", "F2AN system administrators. Course administrators see the learners and results of their own courses. Anyone who has a certificate number can see the name, course and date on that certificate."],
  ["Service providers", "Course files are stored with UploadThing, and email is sent through an email provider; both may process data outside Kenya. If you sign in with Google, Google tells us your name, email address and picture."],
  ["How long we keep it", "For as long as your account exists. Activity and email logs are deleted after a set period. When you delete your account your personal details are removed and only anonymous learning statistics remain."],
  ["Your rights", "You can see, correct, download or delete your data from Settings, and you can object to or ask about how it is used by contacting us. You may also complain to the Office of the Data Protection Commissioner."],
];

export default function PrivacyPage() {
  return (
    <main>
      <Center axis="horizontal" padding={5}>
        <VStack gap={4} maxWidth={720}>
          <Link href="/">Back to home</Link>
          <Heading level={1}>Privacy notice</Heading>
          {sections.map(([title, text]) => (
            <VStack key={title} gap={1}>
              <Heading level={2}>{title}</Heading>
              <Text display="block">{text}</Text>
            </VStack>
          ))}
          <Text display="block">
            Contact us through <Link href={siteConfig.website} isExternalLink>{siteConfig.website}</Link>.
          </Text>
        </VStack>
      </Center>
    </main>
  );
}
