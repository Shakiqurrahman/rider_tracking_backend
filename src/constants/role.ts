import type { Models } from "../prisma/contract";

type UserRole = Models.public_User["role"];

export const Role = {
    ADMIN: "ADMIN",
    USER: "USER",
} as const satisfies Record<UserRole, UserRole>;
