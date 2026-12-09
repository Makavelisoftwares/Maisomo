import { UTApi } from "uploadthing/server";
import { ApiError, route } from "@/lib/api";
import { Prisma } from "@/lib/db";
import { STAFF } from "@/lib/roles";
import { managedLesson } from "@/lib/structure";

export const DELETE = route(
  async ({ params, user }) => {
    const resource = await Prisma.resource.findUnique({ where: { id: params.id } });
    if (!resource) throw new ApiError(404, "Not found");
    await managedLesson(user, resource.lessonId);
    await Prisma.resource.delete({ where: { id: resource.id } });

    // The key came from the browser: delete the stored file only if it matches the URL
    if (process.env.UPLOADTHING_TOKEN && resource.url.endsWith(`/${resource.key}`)) {
      await new UTApi().deleteFiles(resource.key).catch(console.error);
    }
  },
  { roles: STAFF }
);
