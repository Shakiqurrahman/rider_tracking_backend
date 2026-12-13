import { or } from "@prisma/orm-postgres/orm-client";
import status from "http-status";
import { AppError } from "../../utils/AppError";
import { prisma } from "../../utils/prisma";
import type {
  CreateRidingAccountInput,
  UpdateRidingAccountInput,
} from "./ridingAccount.validation";

const getAllRidingAccounts = async () => {
  const ridingAccounts = await prisma.RidingAccount.orderBy((r) =>
    r.name.asc(),
  ).all();

  return ridingAccounts;
};

const getRidingAccountById = async (id: string) => {
  const ridingAccount = await prisma.RidingAccount.where({
    id,
  }).first();

  if (!ridingAccount) {
    throw new AppError(status.NOT_FOUND, "Riding account not found.");
  }

  return ridingAccount;
};

const createRidingAccount = async (data: CreateRidingAccountInput) => {
  const existingAccount = await prisma.RidingAccount.where((r) =>
    or(
      r.accountEmail.eq(data.accountEmail),
      r.deputyEmail.eq(data.deputyEmail),
    ),
  ).first();

  if (existingAccount) {
    throw new AppError(
      status.CONFLICT,
      "Account email or deputy email already exists.",
    );
  }

  const newRidingAccount = await prisma.RidingAccount.create({
    accountEmail: data.accountEmail,
    accountPassword: data.accountPassword,
    deputyEmail: data.deputyEmail,
    deputyPassword: data.deputyPassword,
    documentNumber: data.documentNumber,
    name: data.name,
    telephone: data.telephone ?? null,
    notes: data.notes ?? null,
    status: data.status ?? "ACTIVE",
    riderId: data.riderId ?? null,
  });

  return newRidingAccount;
};

const updateRidingAccount = async (
  id: string,
  data: UpdateRidingAccountInput,
) => {
  const existingAccount = await prisma.RidingAccount.where({
    id,
  }).first();

  if (!existingAccount) {
    throw new AppError(status.NOT_FOUND, "Riding account not found.");
  }

  const updatedRidingAccount = await prisma.RidingAccount.where({
    id,
  }).update({
    accountEmail: data.accountEmail ?? existingAccount.accountEmail,
    accountPassword: data.accountPassword ?? existingAccount.accountPassword,
    deputyEmail: data.deputyEmail ?? existingAccount.deputyEmail,
    deputyPassword: data.deputyPassword ?? existingAccount.deputyPassword,
    documentNumber: data.documentNumber ?? existingAccount.documentNumber,
    name: data.name ?? existingAccount.name,
    telephone: data.telephone ?? existingAccount.telephone,
    notes: data.notes ?? existingAccount.notes,
    status: data.status ?? existingAccount.status,
    riderId: data.riderId ?? existingAccount.riderId,
  });

  return updatedRidingAccount;
};

const deleteRidingAccount = async (id: string) => {
  const existingAccount = await prisma.RidingAccount.where({
    id,
    status: "ACTIVE",
  }).first();

  if (!existingAccount) {
    throw new AppError(status.NOT_FOUND, "Riding account not found.");
  }

  await prisma.RidingAccount.where({
    id,
  }).update({
    status: "INACTIVE",
  });
};

export const ridingAccountService = {
  createRidingAccount,
  updateRidingAccount,
  deleteRidingAccount,
  getRidingAccountById,
  getAllRidingAccounts,
};
