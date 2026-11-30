import type { Models } from "../prisma/contract";

declare global {
    namespace Express {
        interface Request {
            user?: {
                userId: string;
                role: Models.public_User["role"];
                email: string;
            };
        }
    }
}

export {};
