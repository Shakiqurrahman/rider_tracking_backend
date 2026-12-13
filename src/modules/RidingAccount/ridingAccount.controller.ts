import status from "http-status";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import { ridingAccountService } from "./ridingAccount.service";
import { ridingAccountValidation } from "./ridingAccount.validation";

const getAllRidingAccounts = catchAsync(async (req, res) => {
  const ridingAccounts = await ridingAccountService.getAllRidingAccounts();

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: "Riding accounts retrieved successfully.",
    data: ridingAccounts,
  });
});

const getRidingAccountById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const ridingAccount = await ridingAccountService.getRidingAccountById(
    id as string,
  );

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: "Riding account retrieved successfully.",
    data: ridingAccount,
  });
});

const createRidingAccount = catchAsync(async (req, res) => {
  const validatedData = ridingAccountValidation.createRidingAccountSchema.parse(
    req.body,
  );
  const ridingAccount =
    await ridingAccountService.createRidingAccount(validatedData);

  sendResponse(res, {
    statusCode: status.CREATED,
    success: true,
    message: "Riding account created successfully.",
    data: ridingAccount,
  });
});

const updateRidingAccount = catchAsync(async (req, res) => {
  const { id } = req.params;
  const validatedData = ridingAccountValidation.updateRidingAccountSchema.parse(
    req.body,
  );
  const updatedRidingAccount =
    await ridingAccountService.updateRidingAccount(id as string, validatedData);

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: "Riding account updated successfully.",
    data: updatedRidingAccount,
  });
});

const deleteRidingAccount = catchAsync(async (req, res) => {
  const { id } = req.params;
  await ridingAccountService.deleteRidingAccount(id as string);

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: "Riding account deleted successfully.",
  });
});

export const ridingAccountController = {
  getAllRidingAccounts,
  getRidingAccountById,
  createRidingAccount,
  updateRidingAccount,
  deleteRidingAccount,
};
