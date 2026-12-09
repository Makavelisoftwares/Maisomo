import { Button } from "@astryxdesign/core/Button";
import { Download } from "lucide-react";

// A plain link, because API downloads must not go through the Next router
export const DownloadButton = ({ href, label, ...props }) => (
  <Button as="a" href={href} label={label} icon={<Download size={16} />} {...props} />
);
