import uangHarianService from "./uang-harian.service.js";

const search = async (req, res, next) => {
  try {
    const provinsi = req.query.provinsi?.trim() || null;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));

    const { message, data, pagination } = await uangHarianService.search({
      provinsi,
      page,
      limit,
    });

    res.status(200).json({ message, data, pagination });
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const { message, data } = await uangHarianService.getById(id);
    res.status(200).json({ message, data });
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const { message, data } = await uangHarianService.create(req.body);
    res.status(201).json({ message, data });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const { message, data } = await uangHarianService.update(id, req.body);
    res.status(200).json({ message, data });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const { message } = await uangHarianService.remove(id);
    res.status(200).json({ message });
  } catch (error) {
    next(error);
  }
};

export default { search, getById, create, update, remove };
