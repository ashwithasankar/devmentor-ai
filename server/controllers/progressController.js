const {
  getCourseProgressSummary,
  getStudentTopicProgress,
  startStudentTopic,
  completeTopicLearning
} = require('../services/progressService');

exports.getCourseProgress = async (req, res, next) => {
  try {
    res.status(200).json({ success: true, data: await getCourseProgressSummary(req.params.courseId, req.user.id) });
  } catch (error) {
    next(error);
  }
};

exports.getTopicProgress = async (req, res, next) => {
  try {
    res.status(200).json({ success: true, data: await getStudentTopicProgress(req.params.topicId, req.user.id) });
  } catch (error) {
    next(error);
  }
};

exports.startTopic = async (req, res, next) => {
  try {
    res.status(200).json({ success: true, data: await startStudentTopic(req.params.topicId, req.user.id) });
  } catch (error) {
    next(error);
  }
};

exports.completeLearning = async (req, res, next) => {
  try {
    res.status(200).json({ success: true, data: await completeTopicLearning(req.params.topicId, req.user.id) });
  } catch (error) {
    next(error);
  }
};
