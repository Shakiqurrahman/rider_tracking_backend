import status from "http-status";
import type { Rider } from "../../types/model.types";
import { AppError } from "../../utils/AppError";
import { prisma } from "../../utils/prisma";

const getAllRiders = async () => {
  const riders = await prisma.Rider.include("user").all();
  return riders;
};

const createRider = async (riderData: Rider, userId: string) => {
  const existingRider = await prisma.Rider.include("user", (u) =>
    u.where({ id: userId }),
  ).first();

  if (existingRider) {
    throw new AppError(
      status.CONFLICT,
      "This rider ID already exists for this user.",
    );
  }

  const newRider = await prisma.Rider.include("user")
    .create({
      ...riderData,
      user: (u) => u.connect({ id: userId }),
    });
  return newRider;
};

export const riderService = {
  getAllRiders,
  createRider,
};
