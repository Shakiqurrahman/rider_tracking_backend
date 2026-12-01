import status from "http-status";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import { reportService } from "./report.service";
import { reportValidation } from "./report.validation";
import type { Report } from "../../types/model.types";

const getAllReports = catchAsync(async (req, res) => {
  const reports = await reportService.getAllReports();

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: "Reports retrieved successfully",
    data: reports,
  });
});

const getReportById = catchAsync(async (req, res) => {
  const reportId = req.params.reportId;
  const report = await reportService.getReportById(reportId as string);

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: "Report retrieved successfully",
    data: report,
  });
});

const createReport = catchAsync(async (req, res) => {
  const reportData = reportValidation.createReport.parse(req.body);
  console.log("Report data:", reportData); // Debugging line
  const newReport = await reportService.createReport(
    req?.user?.userId as string,
    reportData,
  );

  sendResponse(res, {
    statusCode: status.CREATED,
    success: true,
    message: "Report created successfully",
    data: newReport,
  });
});

const updateReport = catchAsync(async (req, res) => {
  const reportId = req.params.reportId;
  const reportData = req.body;
  const updatedReport = await reportService.updateReport(
    reportId as string,
    reportData,
  );

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: "Report updated successfully",
    data: updatedReport,
  });
});

const deleteReport = catchAsync(async (req, res) => {
  const reportId = req.params.reportId;
  await reportService.deleteReport(reportId as string);

  sendResponse(res, {
    statusCode: status.OK,
    success: true,
    message: "Report deleted successfully",
  });
});

export const reportController = {
  getAllReports,
  getReportById,
  createReport,
  updateReport,
  deleteReport,
};
