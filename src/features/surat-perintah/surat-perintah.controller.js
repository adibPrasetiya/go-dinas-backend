import suratPerintahService from "./surat-perintah.service.js";

const search = async (req, res, next) => {
  try {
    const q = req.query.q?.trim() || null;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));

    const { message, data, pagination } = await suratPerintahService.search({
      q,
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
    const { message, data } = await suratPerintahService.getById(id);
    res.status(200).json({ message, data });
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const { message, data } = await suratPerintahService.create(req.body);
    res.status(201).json({ message, data });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const { message, data } = await suratPerintahService.update(id, req.body);
    res.status(200).json({ message, data });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const { message } = await suratPerintahService.remove(id);
    res.status(200).json({ message });
  } catch (error) {
    next(error);
  }
};

const generate = async (req, res, next) => {
  try {
    const pdfBuffer = await suratPerintahService.generate(Number(req.params.id));
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="surat-perintah-${req.params.id}.pdf"`);
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

export default { search, getById, create, update, remove, generate };
