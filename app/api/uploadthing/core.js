import { createUploadthing } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { getCurrentUser } from "@/lib/guard";
import { STAFF } from "@/lib/roles";

const f = createUploadthing();

// Only course and system administrators may upload
const staffOnly = async () => {
  const user = await getCurrentUser();
  if (!user || !STAFF.includes(user.role)) throw new UploadThingError("You are not allowed to upload files");
  return { userId: user.id };
};

const upload = (config) => f(config).middleware(staffOnly).onUploadComplete(() => {});

const document = { maxFileSize: "32MB", maxFileCount: 5 };

export const ourFileRouter = {
  image: upload({ image: { maxFileSize: "4MB", maxFileCount: 1 } }),
  lessonVideo: upload({ video: { maxFileSize: "1GB", maxFileCount: 1 } }),
  lessonResource: upload({
    image: { maxFileSize: "8MB", maxFileCount: 5 },
    audio: { maxFileSize: "64MB", maxFileCount: 5 },
    video: { maxFileSize: "512MB", maxFileCount: 2 },
    pdf: document,
    text: document,
    "application/msword": document,
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": document,
    "application/vnd.ms-powerpoint": document,
    "application/vnd.openxmlformats-officedocument.presentationml.presentation": document,
    "application/vnd.ms-excel": document,
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": document,
  }),
};
