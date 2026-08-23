const {
  listCourses,
  getCourseDetail,
  getStudentRoadmap,
  enrollStudent
} = require('../services/courseService');

exports.getCourses = async (req, res, next) => {
  try {
    res.status(200).json({ success: true, data: await listCourses() });
  } catch (error) {
    next(error);
  }
};

exports.getCourse = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      data: await getCourseDetail(req.params.courseId, req.user.id)
    });
  } catch (error) {
    next(error);
  }
};

exports.getRoadmap = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      data: await getStudentRoadmap(req.params.courseId, req.user.id)
    });
  } catch (error) {
    next(error);
  }
};

exports.enroll = async (req, res, next) => {
  try {
    const result = await enrollStudent(req.params.courseId, req.user.id);
    res.status(result.created ? 201 : 200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};
