import { prismaClient } from "../../core/app/database.js";
import { NotFoundError } from "../../error/not-found.error.js";
import { ConflictError } from "../../error/conflict.error.js";
import { validate } from "../../utils/validator.utils.js";
import { createSchema, updateSchema } from "./uang-harian.validation.js";

const search = async ({ provinsi, page, limit }) => {
  const take = limit;
  const skip = (page - 1) * limit;

  const where = provinsi
    ? { provinsi: { contains: provinsi } }
    : {};

  const [data, total] = await prismaClient.$transaction([
    prismaClient.uangHarian.findMany({
      where,
      orderBy: { provinsi: "asc" },
      skip,
      take,
    }),
    prismaClient.uangHarian.count({ where }),
  ]);

  return {
    message: "Berhasil mengambil data uang harian",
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
  const data = await prismaClient.uangHarian.findUnique({
    where: { id },
  });

  if (!data) {
    throw new NotFoundError(`Data uang harian dengan id ${id} tidak ditemukan`);
  }

  return {
    message: "Berhasil mengambil data uang harian",
    data,
  };
};

const create = async (reqBody) => {
  reqBody = validate(createSchema, reqBody);

  const existing = await prismaClient.uangHarian.findUnique({
    where: { provinsi: reqBody.provinsi },
  });

  if (existing) {
    throw new ConflictError(
      `Data uang harian untuk provinsi ${reqBody.provinsi} sudah ada`
    );
  }

  const data = await prismaClient.uangHarian.create({
    data: {
      provinsi: reqBody.provinsi,
      dalamKota: reqBody.dalamKota,
      luarKota: reqBody.luarKota,
    },
  });

  return {
    message: "Data uang harian berhasil ditambahkan",
    data,
  };
};

const update = async (id, reqBody) => {
  reqBody = validate(updateSchema, reqBody);

  const existing = await prismaClient.uangHarian.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new NotFoundError(`Data uang harian dengan id ${id} tidak ditemukan`);
  }

  if (reqBody.provinsi && reqBody.provinsi !== existing.provinsi) {
    const duplicateProvinsi = await prismaClient.uangHarian.findUnique({
      where: { provinsi: reqBody.provinsi },
    });

    if (duplicateProvinsi) {
      throw new ConflictError(
        `Data uang harian untuk provinsi ${reqBody.provinsi} sudah ada`
      );
    }
  }

  const data = await prismaClient.uangHarian.update({
    where: { id },
    data: reqBody,
  });

  return {
    message: "Data uang harian berhasil diperbarui",
    data,
  };
};

const remove = async (id) => {
  const existing = await prismaClient.uangHarian.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new NotFoundError(`Data uang harian dengan id ${id} tidak ditemukan`);
  }

  await prismaClient.uangHarian.delete({
    where: { id },
  });

  return {
    message: "Data uang harian berhasil dihapus",
  };
};

export default { search, getById, create, update, remove };
