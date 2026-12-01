import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import { riderService } from "./rider.service";

const getAllRiders = catchAsync(async (req, res) => {
  const riders = await riderService.getAllRiders();

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Riders retrieved successfully",
    data: riders,
  });
});

const createRider = catchAsync(async (req, res) => {
  const riderData = req.body;
  const userId = req.user?.userId;

  const newRider = await riderService.createRider(riderData, userId as string);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Rider created successfully",
    data: newRider,
  });
});

export const riderController = {
  getAllRiders,
  createRider,
};
