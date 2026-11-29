import jwt from "jsonwebtoken";
import {
    createHash,
    createHmac,
    randomInt,
    randomUUID,
    timingSafeEqual,
} from "node:crypto";
import nodemailer from "nodemailer";
import { config } from "../../config/config";
import { jwtHelpers } from "../../helpers/jwt.helper";
import { AppError } from "../../utils/AppError";
import type { PublicUser, UserRecord } from "./auth.interfaces";

const { JsonWebTokenError } = jwt;

export const EMAIL_CODE_TTL_MS = 10 * 60 * 1000;
export const EMAIL_CODE_RESEND_DELAY_MS = 60 * 1000;
export const EMAIL_CODE_MAX_ATTEMPTS = 5;
export const PASSWORD_HASH_ROUNDS = 12;

const requiredSecret = (secret: string | undefined, name: string): string => {
    if (!secret || secret.length < 32) {
        throw new Error(
            `${name} must be configured with at least 32 characters`,
        );
    }

    return secret;
};

export const getEmailCodeSecret = (): string =>
    requiredSecret(config.OTP_HASH_SECRET, "OTP_HASH_SECRET");

const getAccessTokenSecret = (): string =>
    requiredSecret(config.ACCESS_TOKEN_SECRET, "ACCESS_TOKEN_SECRET");

const getRefreshTokenSecret = (): string =>
    requiredSecret(config.REFRESH_TOKEN_SECRET, "REFRESH_TOKEN_SECRET");

export const hashRefreshToken = (token: string): string =>
    createHash("sha256").update(token).digest("hex");

export const hashEmailCode = (code: string): Buffer =>
    createHmac("sha256", getEmailCodeSecret()).update(code).digest();

export const createEmailCode = (): string =>
    randomInt(100_000, 1_000_000).toString();

export const matchesEmailCode = (
    providedCode: string,
    storedHash: string,
): boolean => {
    const providedHash = hashEmailCode(providedCode);
    const expectedHash = Buffer.from(storedHash, "hex");

    return (
        expectedHash.length === providedHash.length &&
        timingSafeEqual(expectedHash, providedHash)
    );
};

export const getSmtpConfig = () => {
    const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASSWORD } =
        config;

    if (!SMTP_HOST || !SMTP_USER || !SMTP_PASSWORD || !config.SMTP_FROM) {
        throw new Error(
            "SMTP_HOST, SMTP_USER, SMTP_PASSWORD, and SMTP_FROM must be configured",
        );
    }

    if (!Number.isInteger(SMTP_PORT) || SMTP_PORT < 1 || SMTP_PORT > 65_535) {
        throw new Error("SMTP_PORT must be a valid TCP port");
    }

    return {
        from: config.SMTP_FROM,
        transport: {
            host: SMTP_HOST,
            port: SMTP_PORT,
            secure: SMTP_SECURE,
            auth: {
                user: SMTP_USER,
                pass: SMTP_PASSWORD,
            },
        },
    };
};

export const sendVerificationEmail = async (
    email: string,
    name: string,
    code: string,
): Promise<void> => {
    const smtp = getSmtpConfig();
    const transport = nodemailer.createTransport(smtp.transport);

    await transport.sendMail({
        from: smtp.from,
        to: email,
        subject: "Verify your email address",
        text: `Hello ${name},\n\nYour email verification code is ${code}. It expires in 10 minutes.\n\nIf you did not request this, you can ignore this email.`,
    });
};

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
