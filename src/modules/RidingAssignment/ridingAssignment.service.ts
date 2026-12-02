import status from "http-status";
import type { RidingAccountAssignment } from "../../types/model.types";
import { AppError } from "../../utils/AppError";
import { prisma } from "../../utils/prisma";

const createRidingAssignment = async (data: RidingAccountAssignment) => {
  const rider = await prisma.Rider.where({
    id: data.riderId,
    status: "ACTIVE",
  }).first();

  if (!rider) {
    throw new AppError(status.NOT_FOUND, "Active rider not found.");
  }

  const account = await prisma.RidingAccount.where({
    id: data.ridingAccountId,
    status: "ACTIVE",
  }).first();

  if (!account) {
    throw new AppError(status.NOT_FOUND, "Active riding account not found.");
  }

  const existingRiderAssignment = await prisma.RidingAccountAssignment.where({
    riderId: data.riderId,
    unassignedAt: null,
  }).first();

  if (existingRiderAssignment) {
    throw new AppError(
      status.CONFLICT,
      "This rider already has an active riding account. Unassign it first.",
    );
  }

  const existingAccountAssignment = await prisma.RidingAccountAssignment.where({
    ridingAccountId: data.ridingAccountId,
    unassignedAt: null,
  }).first();

  if (existingAccountAssignment) {
    throw new AppError(
      status.CONFLICT,
      "This riding account is already assigned. Unassign the current rider first.",
    );
  }

  const newAssignment = await prisma.RidingAccountAssignment.create({
    assignedAt: new Date(),
    riderId: data.riderId,
    ridingAccountId: data.ridingAccountId,
  });

  return newAssignment;
};
export const ridingAssignmentService = {
  createRidingAssignment,
};
