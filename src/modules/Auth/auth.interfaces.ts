import type { prisma } from "../../utils/prisma";

export type RegisterPayload = {
    name: string;
    username: string;
    email: string;
    password: string;
};

export type LoginPayload = {
    email: string;
    password: string;
};

export type UserRecord = Awaited<ReturnType<typeof prisma.User.firstOrThrow>>;
export type PublicUser = Omit<UserRecord, "password">;
