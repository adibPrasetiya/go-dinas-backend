import pejabatBerwenangService from "./pejabat-berwenang.service.js";

const search = async (req, res, next) => {
  try {
    const result = await pejabatBerwenangService.search();
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const result = await pejabatBerwenangService.getById(id);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const result = await pejabatBerwenangService.create(req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const result = await pejabatBerwenangService.update(id, req.body);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const result = await pejabatBerwenangService.remove(id);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export default { search, getById, create, update, remove };
