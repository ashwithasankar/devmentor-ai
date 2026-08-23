const practiceService = require('../services/practiceService');

exports.getPractice = async (req, res, next) => {
  try { res.status(200).json({ success: true, data: await practiceService.getPracticeData(req.params.topicId, req.user.id, req.query.courseId) }); } catch (error) { next(error); }
};
exports.getQuestion = async (req, res, next) => {
  try { res.status(200).json({ success: true, data: await practiceService.getQuestion(req.params.topicId, req.params.questionId, req.user.id, req.query.courseId) }); } catch (error) { next(error); }
};
exports.check = async (req, res, next) => {
  try { res.status(200).json({ success: true, data: await practiceService.checkSubmission(req.params.topicId, req.params.questionId, req.user.id, req.body.codeSubmitted, req.body.courseId) }); } catch (error) { next(error); }
};
exports.submit = async (req, res, next) => {
  try { res.status(201).json({ success: true, data: await practiceService.submitAttempt(req.params.topicId, req.params.questionId, req.user.id, req.body.codeSubmitted, req.body.courseId) }); } catch (error) { next(error); }
};
