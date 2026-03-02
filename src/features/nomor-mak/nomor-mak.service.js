import { prismaClient } from "../../core/app/database.js";
import { NotFoundError } from "../../error/not-found.error.js";
import { ConflictError } from "../../error/conflict.error.js";
import { validate } from "../../utils/validator.utils.js";
import { createSchema, updateSchema } from "./nomor-mak.validation.js";

const search = async ({ nomor, page, limit }) => {
  const take = limit;
  const skip = (page - 1) * limit;

  const where = nomor ? { nomor: { contains: nomor } } : {};

  const [data, total] = await prismaClient.$transaction([
    prismaClient.nomorMAK.findMany({
      where,
      orderBy: { nomor: "asc" },
      skip,
      take,
    }),
    prismaClient.nomorMAK.count({ where }),
  ]);

  return {
    message: "Berhasil mengambil data nomor MAK",
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getById = async (id) => {
  const data = await prismaClient.nomorMAK.findUnique({
    where: { id },
  });

  if (!data) {
    throw new NotFoundError(`Data nomor MAK dengan id ${id} tidak ditemukan`);
  }

  return {
    message: "Berhasil mengambil data nomor MAK",
    data,
  };
};

const create = async (reqBody) => {
  reqBody = validate(createSchema, reqBody);

  const existing = await prismaClient.nomorMAK.findUnique({
    where: { nomor: reqBody.nomor },
  });

  if (existing) {
    throw new ConflictError(`Nomor MAK ${reqBody.nomor} sudah ada`);
  }

  const data = await prismaClient.nomorMAK.create({
    data: {
      nomor: reqBody.nomor,
      kegiatan: reqBody.kegiatan,
      keterangan: reqBody.keterangan,
    },
  });

  return {
    message: "Data nomor MAK berhasil ditambahkan",
    data,
  };
};

const update = async (id, reqBody) => {
  reqBody = validate(updateSchema, reqBody);

  const existing = await prismaClient.nomorMAK.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new NotFoundError(`Data nomor MAK dengan id ${id} tidak ditemukan`);
  }

  if (reqBody.nomor && reqBody.nomor !== existing.nomor) {
    const duplicate = await prismaClient.nomorMAK.findUnique({
      where: { nomor: reqBody.nomor },
    });

    if (duplicate) {
      throw new ConflictError(`Nomor MAK ${reqBody.nomor} sudah ada`);
    }
  }

  const data = await prismaClient.nomorMAK.update({
    where: { id },
    data: reqBody,
  });

  return {
    message: "Data nomor MAK berhasil diperbarui",
    data,
  };
};

const remove = async (id) => {
  const existing = await prismaClient.nomorMAK.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new NotFoundError(`Data nomor MAK dengan id ${id} tidak ditemukan`);
  }

  await prismaClient.nomorMAK.delete({
    where: { id },
  });

  return {
    message: "Data nomor MAK berhasil dihapus",
  };
};

export default { search, getById, create, update, remove };
