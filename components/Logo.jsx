import Image from "next/image";
import { siteConfig } from "@/config/site";

// Square mark for navigation bars
export const LogoMark = () => (
  <Image src="/f2an-icon.jpg" alt="" height={28} width={28} />
);

// Full logo with the organisation name (566 x 239)
export const LogoFull = ({ width = 220 }) => (
  <Image
    src="/f2an-logo.png"
    alt={siteConfig.organisation}
    width={width}
    height={Math.round((width * 239) / 566)}
    priority
  />
);
