import status from "http-status";
import type { Report } from "../../types/model.types";
import { AppError } from "../../utils/AppError";
import { prisma } from "../../utils/prisma";

const getAllReports = async () => {
  const reports = await prisma.Report.include("rider").all();
  return reports;
};

const getReportById = async (reportId: string) => {
  const report = await prisma.Report.where({ id: reportId, isDeleted: false })
    .include("rider")
    .firstOrThrow();

  if (!report) {
    throw new AppError(status.NOT_FOUND, "Report not found.");
  }

  if (report.rider && report.rider.status !== "ACTIVE") {
    throw new AppError(
      status.NOT_FOUND,
      "You are not authorized to view this report.",
    );
  }

  return report;
};

const createReport = async (userId: string, reportData: Report) => {
  const user = await prisma.User.where({ id: userId, isDeleted: false })
    .include("rider")
    .first();

  if (!user) {
    throw new AppError(
      status.NOT_FOUND,
      "You are not authorized to create a report.",
    );
  }
  if (user.role === "ADMIN" || !user.rider || user.rider.status !== "ACTIVE") {
    throw new AppError(
      status.FORBIDDEN,
      "Only active riders can create daily reports. Please contact the administrator if you believe this is an error.",
    );
  }
  const existingReport = await prisma.Report.where({
    deliverDate: reportData.deliverDate,
    riderId: reportData.riderId,
    isDeleted: false,
  }).first();

  if (existingReport) {
    throw new AppError(
      status.CONFLICT,
      "Report already exists for the given deliver date and rider.",
    );
  }

  console.log("Creating report with data:", user); // Debugging line

  const newReport = await prisma.Report.create({
    ...reportData,
    riderId: user.rider?.id as string,
  });
  console.log("New report created:", newReport); // Debugging line
  return newReport;
};

const updateReport = async (reportId: string, reportData: Partial<Report>) => {
  const existingReport = await prisma.Report.where({
    id: reportId,
    isDeleted: false,
  }).firstOrThrow();

  if (!existingReport) {
    throw new AppError(status.NOT_FOUND, "Report not found.");
  }

  if (
    existingReport.status === "COMPLETED" ||
    existingReport.status === "REJECTED"
  ) {
    throw new AppError(
      status.BAD_REQUEST,
      "Report is already completed or rejected and cannot be updated.",
    );
  }

  const updatedReport = await prisma.Report.whereUnique({
    id: reportId,
  }).update(reportData);
  return updatedReport;
};

const deleteReport = async (reportId: string) => {
  const existingReport = await prisma.Report.where({
    id: reportId,
    isDeleted: false,
  }).firstOrThrow();

  if (!existingReport) {
    throw new AppError(status.NOT_FOUND, "Report not found.");
  }

  if (
    existingReport.status === "COMPLETED" ||
    existingReport.status === "REJECTED"
  ) {
    throw new AppError(
      status.BAD_REQUEST,
      "Report is already completed or rejected and cannot be deleted.",
    );
  }

  if (
    existingReport.createdAt.getTime() <
    new Date().getTime() - 12 * 60 * 60 * 1000
  ) {
    throw new AppError(
      status.FORBIDDEN,
      "Report cannot be deleted after 12 hours.",
    );
  }

  const deletedReport = await prisma.Report.whereUnique({
    id: reportId,
  }).update({ isDeleted: true });
  return deletedReport;
};

export const reportService = {
  getAllReports,
  getReportById,
  createReport,
  updateReport,
  deleteReport,
};
