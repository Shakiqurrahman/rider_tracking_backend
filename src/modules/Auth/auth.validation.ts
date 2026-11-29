import z from "zod";

const emailSchema = z.string().trim().toLowerCase().pipe(z.email());

const passwordSchema = z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .refine(
        (password) => Buffer.byteLength(password, "utf8") <= 72,
        "Password must be no more than 72 bytes.",
    );

const registerUserSchema = z.object({
    name: z.string().trim().min(1),
    username: z.string().trim().min(1),
    email: emailSchema,
    password: passwordSchema,
});

const loginUserSchema = z.object({
    email: emailSchema,
    password: z.string().min(1),
});

const refreshAccessTokenSchema = z.object({
    refreshToken: z.string().min(1),
});

const logoutUserSchema = z.object({
    refreshToken: z.string().min(1),
});

const logoutAllSessionsSchema = z.object({
    userId: z.string().uuid(),
});

const verifyEmailSchema = z.object({
    email: emailSchema,
    code: z.string().regex(/^\d{6}$/, "Code must be 6 digits."),
});

const resendVerificationEmailSchema = z.object({
    email: emailSchema,
});

export const authValidation = {
    registerUserSchema,
    loginUserSchema,
    refreshAccessTokenSchema,
    logoutUserSchema,
    logoutAllSessionsSchema,
    verifyEmailSchema,
    resendVerificationEmailSchema,
};
