import dashboardService from "./dashboard.service.js";

const getKeuangan = async (req, res, next) => {
  try {
    const { nomorMAK, tahun, bulan } = req.query;
    const result = await dashboardService.getKeuangan({ nomorMAK, tahun, bulan });
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export default { getKeuangan };
