import status from "http-status";
import type { Report } from "../../types/model.types";
import { AppError } from "../../utils/AppError";
import { prisma } from "../../utils/prisma";

const getAllReports = async () => {
  const reports = await prisma.Report.all();
  return reports;
};

const createReport = async (reportData: Report) => {
  const existingReport = await prisma.Report.where({
    deliverDate: reportData.deliverDate,
    riderId: reportData.riderId,
    isDeleted: false,
  }).firstOrThrow();

  if (existingReport) {
    throw new AppError(
      status.CONFLICT,
      "Report already exists for the given deliver date and rider.",
    );
  }

  const newReport = await prisma.Report.create(reportData);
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
  createReport,
  updateReport,
  deleteReport,
};
