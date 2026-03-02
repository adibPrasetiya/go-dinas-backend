import daftarHadirService from "./daftar-hadir.service.js";

const generate = async (req, res, next) => {
  try {
    const pdfBuffer = await daftarHadirService.generate(Number(req.params.id));
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="daftar-hadir-${req.params.id}.pdf"`
    );
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

export default { generate };
