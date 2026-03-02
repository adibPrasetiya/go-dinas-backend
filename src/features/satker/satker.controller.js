import satkerService from "./satker.service.js";

const get = async (req, res, next) => {
  try {
    const result = await satkerService.get();
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const result = await satkerService.create(req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const result = await satkerService.update(id, req.body);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const result = await satkerService.remove(id);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export default { get, create, update, remove };
