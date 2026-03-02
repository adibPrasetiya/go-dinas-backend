import tabelNominatifService from "./tabel-nominatif.service.js";

const search = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, Math.min(100, parseInt(req.query.limit) || 10));
    const q = req.query.q ?? "";
    const nomorSP = req.query.nomorSP ?? "";
    const result = await tabelNominatifService.search({ q, nomorSP, page, limit });
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const result = await tabelNominatifService.getById(id);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const result = await tabelNominatifService.create(req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const result = await tabelNominatifService.update(id, req.body);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const result = await tabelNominatifService.remove(id);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

const generate = async (req, res, next) => {
  try {
    const pdfBuffer = await tabelNominatifService.generate(Number(req.params.id));
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="tabel-nominatif-${req.params.id}.pdf"`
    );
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

export default { search, getById, create, update, remove, generate };
