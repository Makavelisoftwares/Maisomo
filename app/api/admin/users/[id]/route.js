import * as z from "zod";
import { eraseUser } from "@/lib/account";
import { ApiError, readBody, route } from "@/lib/api";
import { Prisma } from "@/lib/db";
import { appUrl, mail } from "@/lib/mail";
import { ADMIN } from "@/lib/roles";
import { createResetToken } from "@/lib/tokens";

const schema = z.object({
  role: z.enum(["LEARNER", "COURSE_ADMIN", "SYSTEM_ADMIN"]).optional(),
  active: z.boolean().optional(),
  sendReset: z.boolean().optional(),
});

const find = async (id) => {
  const user = await Prisma.user.findUnique({ where: { id } });
  if (!user || user.deletedAt) throw new ApiError(404, "User not found");
  return user;
};

export const PATCH = route(
  async ({ req, params, user: admin }) => {
    const data = await readBody(req, schema);
    const target = await find(params.id);

    // Stops administrators locking themselves out
    if (target.id === admin.id && (data.role || data.active === false)) {
      throw new ApiError(400, "You cannot change your own role or deactivate yourself");
    }

    if (data.sendReset) {
      const token = await createResetToken(target.id, 72);
      mail.passwordReset(target, appUrl(`/auth/reset-password?token=${token}`));
      return;
    }

    await Prisma.user.update({
      where: { id: target.id },
      data: {
        role: data.role,
        ...(data.active === undefined
          ? {}
          : { deactivatedAt: data.active ? null : new Date(), sessionVersion: { increment: 1 } }),
      },
    });
  },
  { roles: ADMIN }
);

// Data protection erasure requested through an administrator
export const DELETE = route(
  async ({ params, user: admin }) => {
    if (params.id === admin.id) throw new ApiError(400, "Delete your own account from Settings");
    await eraseUser(await find(params.id));
  },
  { roles: ADMIN }
);
