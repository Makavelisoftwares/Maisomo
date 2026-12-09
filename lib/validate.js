import * as z from "zod";

export const text = (max = 200) => z.string().trim().min(1, "is required").max(max);
export const optionalText = (max = 200) => z.string().trim().max(max).optional().default("");
export const email = z.string().trim().toLowerCase().pipe(z.email("must be a valid email address"));
// bcrypt only reads the first 72 bytes
export const password = z.string().min(8, "must be at least 8 characters").max(72);

const httpsUrl = (value) => {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
};

export const optionalUrl = z
  .string()
  .trim()
  .max(2000)
  .refine((value) => value === "" || httpsUrl(value), "must be an https:// link")
  .optional()
  .default("");

// Files must come from our UploadThing storage
export const uploadUrl = z
  .string()
  .max(2000)
  .refine((value) => {
    if (!httpsUrl(value)) return false;
    const host = new URL(value).hostname;
    return host === "utfs.io" || host.endsWith(".ufs.sh");
  }, "must be an uploaded file");
