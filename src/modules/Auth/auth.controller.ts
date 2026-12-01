import status from "http-status";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import { authService } from "./auth.service";
import { authValidation } from "./auth.validation";

const registerUser = catchAsync(async (req, res) => {
    const payload = authValidation.registerUserSchema.parse(req.body);

    const result = await authService.registerUser(payload);

    sendResponse(res, {
        statusCode: status.CREATED,
        success: true,
        message: "User Registered successfully",
        data: result,
    });
});

const loginUser = catchAsync(async (req, res) => {
    console.log("Request body:", req.body); // Debugging line
    const payload = authValidation.loginUserSchema.parse(req.body);

    const result = await authService.loginUser(payload);

    sendResponse(res, {
        statusCode: status.OK,
        success: true,
        message: "User Logged In successfully",
        data: result,
    });
});

const refreshAccessToken = catchAsync(async (req, res) => {
    const { refreshToken } = authValidation.refreshAccessTokenSchema.parse(
        req.body,
    );

    const token = await authService.refreshAccessToken(refreshToken);

    sendResponse(res, {
        statusCode: status.OK,
        success: true,
        message: "Token Generated successfully",
        data: token,
    });
});

const logoutUser = catchAsync(async (req, res) => {
    const { refreshToken } = authValidation.logoutUserSchema.parse(req.body);

    const result = await authService.logoutUser(refreshToken);

    sendResponse(res, {
        statusCode: status.OK,
        success: true,
        message: "User Logged Out successfully",
        data: result,
    });
});

const logoutAllSessions = catchAsync(async (req, res) => {
    const { userId } = authValidation.logoutAllSessionsSchema.parse(req.body);

    const message = await authService.logoutAllSessions(userId);

    sendResponse(res, {
        statusCode: status.OK,
        success: true,
        message: "Logout  All Sessions Successfully",
        data: message,
    });
});

export const reportController = {
    registerUser,
    loginUser,
    refreshAccessToken,
    logoutUser,
    logoutAllSessions,
};
