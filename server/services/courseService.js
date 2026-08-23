const prisma = require('../config/db');
const { AppError } = require('../middleware/errorMiddleware');

const objectIdPattern = /^[a-f\d]{24}$/i;

const assertObjectId = (id, label) => {
  if (!objectIdPattern.test(id)) {
    throw new AppError(`${label} not found`, 404);
  }
};

const serializeCourse = (course) => ({
  id: course.id,
  title: course.title,
  description: course.description,
  difficulty: course.difficulty,
  topicCount: course.topicCount,
  createdAt: course.createdAt,
  updatedAt: course.updatedAt
});

const getCourseWithModules = async (courseId) => {
  assertObjectId(courseId, 'Course');
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      modules: {
        orderBy: { order: 'asc' },
        include: { topics: { orderBy: { order: 'asc' } } }
      }
    }
  });

  if (!course) {
    throw new AppError('Course not found', 404);
  }

  return course;
};

const flattenTopics = (course) => course.modules
  .flatMap((moduleItem) => moduleItem.topics.map((topic) => ({ ...topic, module: moduleItem })))
  .sort((left, right) => left.order - right.order);

const getProgressSummary = (topics, progressRecords) => {
  const progressByTopic = new Map(progressRecords.map((record) => [record.topicId, record]));
  const completedTopics = topics.filter((topic) => progressByTopic.get(topic.id)?.status === 'COMPLETED').length;
  const inProgressTopics = topics.filter((topic) => progressByTopic.get(topic.id)?.status === 'IN_PROGRESS').length;
  const availableTopics = topics.filter((topic) => progressByTopic.get(topic.id)?.status === 'AVAILABLE').length;
  const lockedTopics = topics.filter((topic) => progressByTopic.get(topic.id)?.status === 'LOCKED').length;
  const currentTopic = topics.find((topic) => ['IN_PROGRESS', 'AVAILABLE'].includes(progressByTopic.get(topic.id)?.status)) || null;
  const nextTopic = currentTopic
    ? topics.find((topic) => topic.order > currentTopic.order && progressByTopic.get(topic.id)?.status !== 'COMPLETED') || null
    : null;

  return {
    totalTopics: topics.length,
    completedTopics,
    inProgressTopics,
    availableTopics,
    lockedTopics,
    progressPercentage: topics.length ? Math.round((completedTopics / topics.length) * 100) : 0,
    currentTopic,
    nextTopic,
    progressByTopic
  };
};

const initializeTopicProgresses = async (userId, course) => {
  const topics = flattenTopics(course);
  const existing = await prisma.topicProgress.findMany({
    where: { userId, topicId: { in: topics.map((topic) => topic.id) } }
  });
  const existingIds = new Set(existing.map((item) => item.topicId));
  const missing = topics.filter((topic) => !existingIds.has(topic.id));

  if (missing.length) {
    await Promise.all(missing.map((topic, index) => prisma.topicProgress.create({
      data: {
        userId,
        topicId: topic.id,
        status: index === 0 && existing.length === 0 ? 'AVAILABLE' : 'LOCKED'
      }
    })));
  }

  return prisma.topicProgress.findMany({
    where: { userId, topicId: { in: topics.map((topic) => topic.id) } }
  });
};

const listCourses = async () => {
  const courses = await prisma.course.findMany({ orderBy: { title: 'asc' } });
  return courses.map(serializeCourse);
};

const getCourseDetail = async (courseId, userId) => {
  const course = await getCourseWithModules(courseId);
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId: course.id } }
  });
  const topics = flattenTopics(course);
  const progressRecords = enrollment
    ? await initializeTopicProgresses(userId, course)
    : [];
  const summary = getProgressSummary(topics, progressRecords);

  return {
    course: serializeCourse(course),
    modules: course.modules.map((moduleItem) => ({
      id: moduleItem.id,
      name: moduleItem.name,
      order: moduleItem.order,
      topics: moduleItem.topics.map((topic) => ({
        id: topic.id,
        title: topic.name,
        order: topic.order,
        status: summary.progressByTopic.get(topic.id)?.status || 'NOT_ENROLLED',
        learningAvailable: Boolean(enrollment) && summary.progressByTopic.get(topic.id)?.status !== 'LOCKED'
      }))
    })),
    enrollment: enrollment ? {
      id: enrollment.id,
      progress: summary.progressPercentage,
      createdAt: enrollment.createdAt,
      updatedAt: enrollment.updatedAt
    } : null,
    progressSummary: {
      totalTopics: summary.totalTopics,
      completedTopics: summary.completedTopics,
      inProgressTopics: summary.inProgressTopics,
      availableTopics: summary.availableTopics,
      lockedTopics: summary.lockedTopics,
      progressPercentage: summary.progressPercentage
    }
  };
};

const enrollStudent = async (courseId, userId) => {
  const course = await getCourseWithModules(courseId);
  if (!flattenTopics(course).length) {
    throw new AppError('This course has no topics to enroll in', 409);
  }

  let enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId: course.id } }
  });
  let created = false;

  if (!enrollment) {
    try {
      enrollment = await prisma.enrollment.create({ data: { userId, courseId: course.id } });
      created = true;
    } catch (error) {
      if (error.code !== 'P2002') throw error;
      enrollment = await prisma.enrollment.findUnique({
        where: { userId_courseId: { userId, courseId: course.id } }
      });
    }
  }

  const progressRecords = await initializeTopicProgresses(userId, course);
  const summary = getProgressSummary(flattenTopics(course), progressRecords);

  return {
    created,
    enrollment: {
      id: enrollment.id,
      courseId: course.id,
      progress: summary.progressPercentage,
      createdAt: enrollment.createdAt,
      updatedAt: enrollment.updatedAt
    },
    progressSummary: {
      totalTopics: summary.totalTopics,
      completedTopics: summary.completedTopics,
      inProgressTopics: summary.inProgressTopics,
      availableTopics: summary.availableTopics,
      lockedTopics: summary.lockedTopics,
      progressPercentage: summary.progressPercentage
    }
  };
};

const getStudentRoadmap = async (courseId, userId) => {
  const course = await getCourseWithModules(courseId);
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId: course.id } }
  });
  if (!enrollment) {
    throw new AppError('Enroll in this course before viewing its roadmap', 403);
  }

  const progressRecords = await initializeTopicProgresses(userId, course);
  const summary = getProgressSummary(flattenTopics(course), progressRecords);
  return {
    course: serializeCourse(course),
    enrollment: { id: enrollment.id, progress: summary.progressPercentage },
    progressSummary: {
      totalTopics: summary.totalTopics,
      completedTopics: summary.completedTopics,
      inProgressTopics: summary.inProgressTopics,
      availableTopics: summary.availableTopics,
      lockedTopics: summary.lockedTopics,
      progressPercentage: summary.progressPercentage
    },
    topics: flattenTopics(course).map((topic) => {
      const progress = summary.progressByTopic.get(topic.id);
      return {
        id: topic.id,
        title: topic.name,
        order: topic.order,
        status: progress.status,
        module: { id: topic.module.id, name: topic.module.name, order: topic.module.order },
        learningAvailable: progress.status !== 'LOCKED',
        learningCompleted: progress.learningCompleted
      };
    })
  };
};

module.exports = {
  assertObjectId,
  getCourseWithModules,
  flattenTopics,
  getProgressSummary,
  initializeTopicProgresses,
  listCourses,
  getCourseDetail,
  getStudentRoadmap,
  enrollStudent
};
