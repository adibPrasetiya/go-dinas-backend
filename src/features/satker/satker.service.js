import { prismaClient } from "../../core/app/database.js";
import { NotFoundError } from "../../error/not-found.error.js";
import { ConflictError } from "../../error/conflict.error.js";
import { validate } from "../../utils/validator.utils.js";
import { createSchema, updateSchema } from "./satker.validation.js";

const get = async () => {
  const data = await prismaClient.satker.findFirst();

  return {
    message: "Berhasil mengambil data satker",
    data: data ?? null,
  };
};

const create = async (reqBody) => {
  reqBody = validate(createSchema, reqBody);

  const existing = await prismaClient.satker.findFirst();
  if (existing) {
    throw new ConflictError(
      "Data satker sudah ada. Sistem hanya mengizinkan satu data satker. Gunakan fitur edit untuk memperbarui data."
    );
  }

  const data = await prismaClient.satker.create({ data: reqBody });

  return {
    message: "Data satker berhasil ditambahkan",
    data,
  };
};

const update = async (id, reqBody) => {
  reqBody = validate(updateSchema, reqBody);

  const existing = await prismaClient.satker.findUnique({ where: { id } });
  if (!existing) {
    throw new NotFoundError(`Satker dengan id ${id} tidak ditemukan`);
  }

  const data = await prismaClient.satker.update({
    where: { id },
    data: reqBody,
  });

  return {
    message: "Data satker berhasil diperbarui",
    data,
  };
};

const remove = async (id) => {
  const existing = await prismaClient.satker.findUnique({ where: { id } });
  if (!existing) {
    throw new NotFoundError(`Satker dengan id ${id} tidak ditemukan`);
  }

  await prismaClient.satker.delete({ where: { id } });

  return {
    message: "Data satker berhasil dihapus",
  };
};

export default { get, create, update, remove };
