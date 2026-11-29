import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { db } from "../../prisma/db";
import { AppError } from "../../utils/AppError";

import { prisma } from "../../utils/prisma";
import {
    createAccessToken,
    createRefreshToken,
    hashRefreshToken,
    PASSWORD_HASH_ROUNDS,
    removePassword,
    verifyRefreshToken,
} from "./auth.helpers";
import { type LoginPayload, type RegisterPayload } from "./auth.interfaces";

const registerUser = async (payload: RegisterPayload) => {
    const email = payload.email;
    const username = payload.username;
    const name = payload.name;

    if (!name || !username || !email || !payload.password) {
        throw new AppError(
            400,
            "Name, username, email, and password are required.",
        );
    }

    if (
        payload.password.length < 8 ||
        Buffer.byteLength(payload.password, "utf8") > 72
    ) {
        throw new AppError(
            400,
            "Password must be at least 8 characters and no more than 72 bytes.",
        );
    }

    const existingUser = await prisma.User.where({ email }).first();
    if (existingUser) {
        throw new AppError(409, "An account with this email already exists.");
    }

    const existingUsername = await prisma.User.where({ username }).first();
    if (existingUsername) {
        throw new AppError(409, "This username is already taken.");
    }

    const password = await bcrypt.hash(payload.password, PASSWORD_HASH_ROUNDS);
    const user = await prisma.User.create({
        name,
        username,
        email,
        password,
    });

    return { user: removePassword(user) };
};

const loginUser = async (payload: LoginPayload) => {
    const email = payload.email;
    const user = await prisma.User.where({ email }).first();

    if (
        !user ||
        user.isDeleted ||
        !(await bcrypt.compare(payload.password, user.password))
    ) {
        throw new AppError(401, "Invalid email or password.");
    }

    const familyId = randomUUID();
    const refresh = createRefreshToken(user.id, familyId);
    const accessToken = createAccessToken(user);

    await prisma.RefreshToken.create({
        id: refresh.id,
        userId: user.id,
        tokenHash: refresh.tokenHash,
        familyId,
        expiresAt: refresh.expiresAt,
    });

    return {
        user: removePassword(user),
        accessToken,
        refreshToken: refresh.token,
    };
};

const refreshAccessToken = async (refreshToken: string) => {
    const claims = verifyRefreshToken(refreshToken);
    const tokenId = claims.jti;

    if (typeof tokenId !== "string") {
        throw new AppError(401, "Invalid or expired refresh token.");
    }

    const now = new Date();
    const suppliedTokenHash = hashRefreshToken(refreshToken);
    const result = await db.transaction(async (tx) => {
        const storedToken = await tx.orm.public.RefreshToken.where({
            id: tokenId,
        }).first();

        if (!storedToken || storedToken.tokenHash !== suppliedTokenHash) {
            return { error: "invalid" as const };
        }

        if (
            claims.sub !== storedToken.userId ||
            claims.userId !== storedToken.userId ||
            claims.familyId !== storedToken.familyId
        ) {
            return { error: "invalid" as const };
        }

        if (storedToken.revokedAt) {
            await tx.orm.public.RefreshToken.where({
                familyId: storedToken.familyId,
            })
                .where((token) => token.revokedAt.eq(null))
                .updateAll({ revokedAt: now });
            return { error: "reused" as const };
        }

        if (storedToken.expiresAt <= now) {
            return { error: "invalid" as const };
        }

        const user = await tx.orm.public.User.where({
            id: storedToken.userId,
        }).first();
        if (!user || user.isDeleted) {
            await tx.orm.public.RefreshToken.where({
                familyId: storedToken.familyId,
            })
                .where((token) => token.revokedAt.eq(null))
                .updateAll({ revokedAt: now });
            return { error: "inactive" as const };
        }

        const revoked = await tx.orm.public.RefreshToken.where({
            id: storedToken.id,
            revokedAt: null,
        }).update({ revokedAt: now });

        if (!revoked) {
            await tx.orm.public.RefreshToken.where({
                familyId: storedToken.familyId,
            })
                .where((token) => token.revokedAt.eq(null))
                .updateAll({ revokedAt: now });
            return { error: "reused" as const };
        }

        const replacement = createRefreshToken(user.id, storedToken.familyId);
        await tx.orm.public.RefreshToken.create({
            id: replacement.id,
            userId: user.id,
            tokenHash: replacement.tokenHash,
            familyId: storedToken.familyId,
            expiresAt: replacement.expiresAt,
        });

        return {
            user,
            accessToken: createAccessToken(user),
            refreshToken: replacement.token,
        };
    });

    if ("error" in result) {
        throw new AppError(
            401,
            result.error === "inactive"
                ? "This account cannot be used to refresh tokens."
                : "Invalid, expired, or reused refresh token.",
        );
    }

    return {
        user: removePassword(result.user),
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
    };
};

const logoutUser = async (refreshToken: string): Promise<void> => {
    const tokenHash = hashRefreshToken(refreshToken);
    const storedToken = await prisma.RefreshToken.where({ tokenHash }).first();

    if (storedToken && !storedToken.revokedAt) {
        await prisma.RefreshToken.where({
            id: storedToken.id,
            revokedAt: null,
        }).update({ revokedAt: new Date() });
    }
};

const logoutAllSessions = async (userId: string): Promise<void> => {
    await prisma.RefreshToken.where({ userId })
        .where((token) => token.revokedAt.eq(null))
        .updateAll({ revokedAt: new Date() });
};

export const authService = {
    registerUser,
    loginUser,
    refreshAccessToken,
    logoutUser,
    logoutAllSessions,
};
