const prisma = require('../config/db');
const { AppError } = require('../middleware/errorMiddleware');
const {
  assertObjectId,
  getCourseWithModules,
  flattenTopics,
  getProgressSummary,
  initializeTopicProgresses
} = require('./courseService');

const getEnrolledTopic = async (topicId, userId) => {
  assertObjectId(topicId, 'Topic');
  const topic = await prisma.topic.findUnique({
    where: { id: topicId },
    include: { module: { include: { course: true } } }
  });

  if (!topic) {
    throw new AppError('Topic not found', 404);
  }

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId: topic.module.courseId } }
  });
  if (!enrollment) {
    throw new AppError('You are not enrolled in this topic\'s course', 403);
  }

  const course = await getCourseWithModules(topic.module.courseId);
  await initializeTopicProgresses(userId, course);
  const progress = await prisma.topicProgress.findUnique({
    where: { userId_topicId: { userId, topicId } }
  });

  if (!progress) {
    throw new AppError('Topic progress could not be initialized', 500);
  }

  return { topic, course, enrollment, progress };
};

const syncEnrollmentProgress = async (userId, course) => {
  const topics = flattenTopics(course);
  const progressRecords = await prisma.topicProgress.findMany({
    where: { userId, topicId: { in: topics.map((topic) => topic.id) } }
  });
  const summary = getProgressSummary(topics, progressRecords);
  await prisma.enrollment.update({
    where: { userId_courseId: { userId, courseId: course.id } },
    data: { progress: summary.progressPercentage }
  });
  return summary;
};

const serializeTopicProgress = (topic, progress) => ({
  topic: {
    id: topic.id,
    title: topic.name,
    order: topic.order,
    module: { id: topic.module.id, name: topic.module.name, order: topic.module.order },
    course: { id: topic.module.course.id, title: topic.module.course.title }
  },
  status: progress.status,
  learningCompleted: progress.learningCompleted,
  completedAt: progress.completedAt,
  createdAt: progress.createdAt,
  updatedAt: progress.updatedAt
});

const getCourseProgressSummary = async (courseId, userId) => {
  const course = await getCourseWithModules(courseId);
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId: course.id } }
  });
  if (!enrollment) {
    throw new AppError('You are not enrolled in this course', 403);
  }

  const topics = flattenTopics(course);
  const progressRecords = await initializeTopicProgresses(userId, course);
  const summary = getProgressSummary(topics, progressRecords);
  return {
    course: { id: course.id, title: course.title },
    totalTopics: summary.totalTopics,
    completedTopics: summary.completedTopics,
    inProgressTopics: summary.inProgressTopics,
    availableTopics: summary.availableTopics,
    lockedTopics: summary.lockedTopics,
    progressPercentage: summary.progressPercentage,
    currentTopic: summary.currentTopic ? { id: summary.currentTopic.id, title: summary.currentTopic.name, order: summary.currentTopic.order } : null,
    nextTopic: summary.nextTopic ? { id: summary.nextTopic.id, title: summary.nextTopic.name, order: summary.nextTopic.order } : null
  };
};

const getStudentTopicProgress = async (topicId, userId) => {
  const { topic, progress } = await getEnrolledTopic(topicId, userId);
  return serializeTopicProgress(topic, progress);
};

const startStudentTopic = async (topicId, userId) => {
  const { topic, progress } = await getEnrolledTopic(topicId, userId);
  if (progress.status === 'LOCKED') {
    throw new AppError('This topic is locked. Complete the previous topic first.', 403);
  }

  const updated = progress.status === 'AVAILABLE'
    ? await prisma.topicProgress.update({ where: { id: progress.id }, data: { status: 'IN_PROGRESS' } })
    : progress;

  return serializeTopicProgress(topic, updated);
};

const completeTopicIfEligible = async ({ userId, course, topicId }) => {
  const topics = flattenTopics(course);
  const topicIndex = topics.findIndex((topic) => topic.id === topicId);
  if (topicIndex === -1) {
    throw new AppError('Topic does not belong to this course', 400);
  }

  const progress = await prisma.topicProgress.findUnique({
    where: { userId_topicId: { userId, topicId } }
  });
  if (!progress || !progress.learningCompleted || progress.status === 'LOCKED') {
    return { eligible: false, completed: false, progress };
  }

  const questions = await prisma.practiceQuestion.findMany({
    where: { topicId },
    select: { id: true }
  });
  // A topic without configured practice is not eligible for final completion.
  // Phase 3 will seed/deliver those challenges and invoke this same guard after a pass.
  if (!questions.length) {
    return { eligible: false, completed: false, progress };
  }

  const passedAttempts = questions.length
    ? await prisma.practiceAttempt.findMany({
      where: { userId, questionId: { in: questions.map((question) => question.id) }, passed: true },
      select: { questionId: true }
    })
    : [];
  const passedQuestionIds = new Set(passedAttempts.map((attempt) => attempt.questionId));
  const practiceSatisfied = questions.every((question) => passedQuestionIds.has(question.id));

  if (!practiceSatisfied) {
    return { eligible: false, completed: false, progress };
  }

  const completedProgress = progress.status === 'COMPLETED'
    ? progress
    : await prisma.topicProgress.update({
      where: { id: progress.id },
      data: { status: 'COMPLETED', completedAt: new Date() }
    });

  const nextTopic = topics[topicIndex + 1];
  if (nextTopic) {
    const nextProgress = await prisma.topicProgress.findUnique({
      where: { userId_topicId: { userId, topicId: nextTopic.id } }
    });
    if (nextProgress?.status === 'LOCKED') {
      await prisma.topicProgress.update({ where: { id: nextProgress.id }, data: { status: 'AVAILABLE' } });
    }
  }

  await syncEnrollmentProgress(userId, course);
  return { eligible: true, completed: true, progress: completedProgress, nextTopic };
};

const completeTopicLearning = async (topicId, userId) => {
  const { topic, course, progress } = await getEnrolledTopic(topicId, userId);
  if (progress.status === 'LOCKED') {
    throw new AppError('This topic is locked. Complete the previous topic first.', 403);
  }

  let learningProgress = progress;
  if (!learningProgress.learningCompleted || learningProgress.status === 'AVAILABLE') {
    learningProgress = await prisma.topicProgress.update({
      where: { id: learningProgress.id },
      data: {
        learningCompleted: true,
        status: learningProgress.status === 'AVAILABLE' ? 'IN_PROGRESS' : learningProgress.status
      }
    });
  }

  const completion = await completeTopicIfEligible({ userId, course, topicId });
  const finalProgress = completion.completed
    ? await prisma.topicProgress.findUnique({ where: { id: learningProgress.id } })
    : learningProgress;

  return {
    ...serializeTopicProgress(topic, finalProgress),
    completionEligible: completion.eligible,
    nextTopicUnlocked: completion.completed && completion.nextTopic
      ? { id: completion.nextTopic.id, title: completion.nextTopic.name, order: completion.nextTopic.order }
      : null
  };
};

module.exports = {
  completeTopicIfEligible,
  getCourseProgressSummary,
  getStudentTopicProgress,
  startStudentTopic,
  completeTopicLearning
};
