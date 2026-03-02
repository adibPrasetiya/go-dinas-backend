import daftarBayarService from "./daftar-bayar.service.js";

const search = async (req, res, next) => {
  try {
    const q = req.query.q?.trim() || null;
    const suratPerintahId = parseInt(req.query.suratPerintahId) || null;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));

    const result = await daftarBayarService.search({ q, suratPerintahId, page, limit });
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const result = await daftarBayarService.getById(id);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const result = await daftarBayarService.create(req.body, req.user.username);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const result = await daftarBayarService.update(id, req.body);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const result = await daftarBayarService.remove(id);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

const generate = async (req, res, next) => {
  try {
    const pdfBuffer = await daftarBayarService.generate(Number(req.params.id));
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="daftar-bayar-${req.params.id}.pdf"`
    );
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

export default { search, getById, create, update, remove, generate };
