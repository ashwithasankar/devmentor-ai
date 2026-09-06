const projectService = require('../services/projectService');

exports.getProgress = async (req, res, next) => {
  try {
    const data = await projectService.getProgress(req.user.id, req.params.projectSlug);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

exports.startProject = async (req, res, next) => {
  try {
    const data = await projectService.startProject(req.user.id, req.params.projectSlug, req.body);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

exports.completeMilestone = async (req, res, next) => {
  try {
    const data = await projectService.completeMilestone(req.user.id, req.params.projectSlug, {
      ...req.body,
      milestoneId: req.params.milestoneId
    });
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};
