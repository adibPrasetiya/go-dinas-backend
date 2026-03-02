import { prismaClient } from "../../core/app/database.js";
import { NotFoundError } from "../../error/not-found.error.js";
import { ConflictError } from "../../error/conflict.error.js";
import { validate } from "../../utils/validator.utils.js";
import { createSchema, updateSchema, idSchema } from "./pejabat-berwenang.validation.js";

const search = async () => {
  const data = await prismaClient.pejabatBerwenang.findMany({
    orderBy: { status: "asc" }, // BENDAHARA, PPK (alphabetical)
  });

  return {
    message: "Berhasil mengambil data pejabat berwenang",
    data,
  };
};

const getById = async (id) => {
  const data = await prismaClient.pejabatBerwenang.findUnique({
    where: { id },
  });

  if (!data) {
    throw new NotFoundError(`Pejabat berwenang dengan id ${id} tidak ditemukan`);
  }

  return {
    message: "Berhasil mengambil data pejabat berwenang",
    data,
  };
};

const create = async (reqBody) => {
  reqBody = validate(createSchema, reqBody);

  const existing = await prismaClient.pejabatBerwenang.findUnique({
    where: { status: reqBody.status },
  });

  if (existing) {
    const label = reqBody.status === "PPK" ? "PPK" : "Bendahara";
    throw new ConflictError(`${label} sudah terdaftar. Hapus atau update data yang ada.`);
  }

  const data = await prismaClient.pejabatBerwenang.create({
    data: reqBody,
  });

  return {
    message: "Pejabat berwenang berhasil ditambahkan",
    data,
  };
};

const update = async (id, reqBody) => {
  reqBody = validate(updateSchema, reqBody);

  const existing = await prismaClient.pejabatBerwenang.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new NotFoundError(`Pejabat berwenang dengan id ${id} tidak ditemukan`);
  }

  const data = await prismaClient.pejabatBerwenang.update({
    where: { id },
    data: reqBody,
  });

  return {
    message: "Pejabat berwenang berhasil diperbarui",
    data,
  };
};

const remove = async (id) => {
  const existing = await prismaClient.pejabatBerwenang.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new NotFoundError(`Pejabat berwenang dengan id ${id} tidak ditemukan`);
  }

  await prismaClient.pejabatBerwenang.delete({ where: { id } });

  return {
    message: "Pejabat berwenang berhasil dihapus",
  };
};

export default { search, getById, create, update, remove };
