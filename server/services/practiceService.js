const prisma = require('../config/db');
const { AppError } = require('../middleware/errorMiddleware');
const { assertObjectId } = require('./courseService');
const { completeTopicIfEligible } = require('./progressService');

const publicQuestion = (question, passed) => ({
  id: question.id,
  title: question.title,
  description: question.description,
  codeTemplate: question.codeTemplate,
  difficulty: question.difficulty,
  order: question.order,
  passed: Boolean(passed)
});

const getEnrolledTopic = async (topicId, userId, expectedCourseId) => {
  assertObjectId(topicId, 'Topic');
  const topic = await prisma.topic.findUnique({
    where: { id: topicId },
    include: { module: { include: { course: true } } }
  });
  if (!topic) throw new AppError('Topic not found', 404);
  if (expectedCourseId && topic.module.courseId !== expectedCourseId) throw new AppError('Topic does not belong to this course', 400);

  const [enrollment, progress] = await Promise.all([
    prisma.enrollment.findUnique({ where: { userId_courseId: { userId, courseId: topic.module.courseId } } }),
    prisma.topicProgress.findUnique({ where: { userId_topicId: { userId, topicId } } })
  ]);
  if (!enrollment || !progress) throw new AppError('You are not enrolled in this topic', 403);
  if (progress.status === 'LOCKED') throw new AppError('This topic is locked. Complete the previous topic first.', 403);
  return { topic, progress };
};

const getPracticeData = async (topicId, userId, courseId) => {
  const { topic, progress } = await getEnrolledTopic(topicId, userId, courseId);
  if (!progress.learningCompleted) throw new AppError('Complete learning before starting practice.', 403);
  const questions = await prisma.practiceQuestion.findMany({ where: { topicId }, orderBy: { order: 'asc' } });
  const attempts = await prisma.practiceAttempt.findMany({
    where: { userId, questionId: { in: questions.map((question) => question.id) }, passed: true },
    select: { questionId: true }
  });
  const passedQuestionIds = new Set(attempts.map((attempt) => attempt.questionId));
  const passedQuestions = questions.filter((question) => passedQuestionIds.has(question.id)).length;
  const currentQuestion = questions.find((question) => !passedQuestionIds.has(question.id)) || questions[questions.length - 1] || null;

  return {
    topic: { id: topic.id, title: topic.name, course: { id: topic.module.course.id, title: topic.module.course.title } },
    learningCompleted: progress.learningCompleted,
    totalQuestions: questions.length,
    passedQuestions,
    practicePercentage: questions.length ? Math.round((passedQuestions / questions.length) * 100) : 0,
    canCompleteTopic: progress.learningCompleted && questions.length > 0 && passedQuestions === questions.length,
    currentQuestionId: currentQuestion?.id || null,
    questions: questions.map((question) => publicQuestion(question, passedQuestionIds.has(question.id)))
  };
};

const getQuestion = async (topicId, questionId, userId, courseId) => {
  const { progress } = await getEnrolledTopic(topicId, userId, courseId);
  if (!progress.learningCompleted) throw new AppError('Complete learning before starting practice.', 403);
  assertObjectId(questionId, 'Practice question');
  const question = await prisma.practiceQuestion.findFirst({ where: { id: questionId, topicId } });
  if (!question) throw new AppError('Practice question not found', 404);
  const passed = await prisma.practiceAttempt.findFirst({ where: { userId, questionId, passed: true }, select: { id: true } });
  return publicQuestion(question, passed);
};

// Validation is intentionally data-driven, not code execution. Seeded private testCases
// contain required source tokens; a future isolated runner can replace this function.
const validateSubmission = (question, codeSubmitted) => {
  const testCases = Array.isArray(question.testCases) ? question.testCases : [];
  const requiredTokens = testCases.flatMap((testCase) => testCase.requiredTokens || []);
  const source = String(codeSubmitted || '').toLowerCase();
  const passed = requiredTokens.length > 0 && requiredTokens.every((token) => source.includes(String(token).toLowerCase()));
  return {
    passed,
    feedback: passed
      ? 'Passed. Your submission meets this challenge\'s deterministic checks.'
      : 'Not passed yet. Review the challenge requirements and try again.'
  };
};

const checkSubmission = async (topicId, questionId, userId, codeSubmitted, courseId) => {
  const { progress } = await getEnrolledTopic(topicId, userId, courseId);
  if (!progress.learningCompleted) throw new AppError('Complete learning before starting practice.', 403);
  const question = await prisma.practiceQuestion.findFirst({ where: { id: questionId, topicId } });
  if (!question) throw new AppError('Practice question not found', 404);
  if (!String(codeSubmitted || '').trim()) throw new AppError('Enter code before checking your answer', 400);
  return validateSubmission(question, codeSubmitted);
};

const submitAttempt = async (topicId, questionId, userId, codeSubmitted, courseId) => {
  const { topic, progress: topicProgress } = await getEnrolledTopic(topicId, userId, courseId);
  if (!topicProgress.learningCompleted) throw new AppError('Complete learning before starting practice.', 403);
  const question = await prisma.practiceQuestion.findFirst({ where: { id: questionId, topicId } });
  if (!question) throw new AppError('Practice question not found', 404);
  if (!String(codeSubmitted || '').trim()) throw new AppError('Enter code before submitting your answer', 400);

  const result = validateSubmission(question, codeSubmitted);
  await prisma.practiceAttempt.create({ data: { userId, questionId, codeSubmitted, passed: result.passed } });
  const completion = result.passed
    ? await completeTopicIfEligible({ userId, course: await prisma.course.findUnique({ where: { id: topic.module.courseId }, include: { modules: { include: { topics: true } } } }), topicId })
    : { completed: false, nextTopic: null };
  const progress = await getPracticeData(topicId, userId, courseId);

  return {
    ...result,
    topicCompleted: completion.completed,
    nextTopicUnlocked: completion.completed && completion.nextTopic ? { id: completion.nextTopic.id, title: completion.nextTopic.name } : null,
    progress
  };
};

module.exports = { getPracticeData, getQuestion, checkSubmission, submitAttempt };
