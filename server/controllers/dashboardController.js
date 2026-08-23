const { getDashboardData } = require('../services/dashboardService');

exports.getDashboard = async (req, res, next) => {
  try {
    const dashboard = await getDashboardData(req.user.id);

    res.status(200).json({
      success: true,
      data: dashboard
    });
  } catch (error) {
    next(error);
  }
};
