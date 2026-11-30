import type { NextFunction, Request, Response } from "express";
import status from "http-status";
import { verifyAccessToken } from "../modules/Auth/auth.helpers";
import type { Models } from "../prisma/contract";
import { AppError } from "../utils/AppError";
import { prisma } from "../utils/prisma";

type UserRole = Models.public_User["role"];

const getAccessToken = (req: Request): string | null => {
    const bearerToken = req.headers.authorization?.match(/^Bearer\s+(\S+)$/i);

    if (bearerToken?.[1]) {
        return bearerToken[1];
    }

    const accessTokenCookie = req.headers.cookie
        ?.split(";")
        .map((cookie) => cookie.trim())
        .find((cookie) => cookie.startsWith("accessToken="));

    return accessTokenCookie?.slice("accessToken=".length) || null;
};

export const checkAuth =
    (...authRoles: UserRole[]) =>
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const token = getAccessToken(req);

            if (!token) {
                throw new AppError(status.UNAUTHORIZED, "Unauthorized access!");
            }

            const verifiedToken = verifyAccessToken(token);

            if (
                typeof verifiedToken.userId !== "string" ||
                verifiedToken.sub !== verifiedToken.userId
            ) {
                throw new AppError(
                    status.UNAUTHORIZED,
                    "Invalid access token.",
                );
            }

            const user = await prisma.User.where({
                id: verifiedToken.userId,
            }).first();

            if (!user) {
                throw new AppError(status.UNAUTHORIZED, "User not found.");
            }

            if (user.isDeleted) {
                throw new AppError(status.UNAUTHORIZED, "User deleted.");
            }

            if (authRoles.length && !authRoles.includes(user.role)) {
                throw new AppError(status.FORBIDDEN, "Forbidden access.");
            }

            req.user = {
                userId: user.id,
                role: user.role,
                email: user.email,
            };

            next();
        } catch (error) {
            next(error);
        }
    };
