import jwt from "jsonwebtoken";
import { createHash, randomUUID } from "node:crypto";
import { config } from "../../config/config";
import { jwtHelpers } from "../../helpers/jwt.helper";
import { AppError } from "../../utils/AppError";
import type { PublicUser, UserRecord } from "./auth.interfaces";

const { JsonWebTokenError } = jwt;

export const PASSWORD_HASH_ROUNDS = 12;

const requiredSecret = (secret: string | undefined, name: string): string => {
    if (!secret || secret.length < 32) {
        throw new Error(
            `${name} must be configured with at least 32 characters`,
        );
    }

    return secret;
};

const getAccessTokenSecret = (): string =>
    requiredSecret(config.ACCESS_TOKEN_SECRET, "ACCESS_TOKEN_SECRET");

const getRefreshTokenSecret = (): string =>
    requiredSecret(config.REFRESH_TOKEN_SECRET, "REFRESH_TOKEN_SECRET");

export const verifyAccessToken = (token: string) => {
    try {
        return jwtHelpers.verifyToken(token, getAccessTokenSecret());
    } catch (error) {
        if (error instanceof JsonWebTokenError) {
            throw new AppError(401, "Invalid access token.");
        }

        throw error;
    }
};

export const hashRefreshToken = (token: string): string =>
    createHash("sha256").update(token).digest("hex");

export const createAccessToken = (user: UserRecord): string =>
    jwtHelpers.generateToken(
        {
            sub: user.id,
            userId: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
        },
        getAccessTokenSecret(),
        config.ACCESS_TOKEN_EXPIRY,
    );

export const createRefreshToken = (
    userId: string,
    familyId: string,
): { id: string; token: string; tokenHash: string; expiresAt: Date } => {
    const id = randomUUID();
    const token = jwtHelpers.generateToken(
        { sub: userId, userId, jti: id, familyId },
        getRefreshTokenSecret(),
        config.REFRESH_TOKEN_EXPIRY,
    );
    const claims = jwtHelpers.verifyToken(token, getRefreshTokenSecret());

    if (typeof claims.exp !== "number") {
        throw new Error("Refresh token expiry must be configured");
    }

    return {
        id,
        token,
        tokenHash: hashRefreshToken(token),
        expiresAt: new Date(claims.exp * 1000),
    };
};

export const verifyRefreshToken = (token: string) => {
    try {
        return jwtHelpers.verifyToken(token, getRefreshTokenSecret());
    } catch (error) {
        if (error instanceof JsonWebTokenError) {
            throw new AppError(401, "Invalid or expired refresh token.");
        }

        throw error;
    }
};

export const removePassword = (user: UserRecord): PublicUser => {
    const { password: _password, ...publicUser } = user;
    return publicUser;
};
