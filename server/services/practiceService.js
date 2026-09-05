const prisma = require('../config/db');
const { AppError } = require('../middleware/errorMiddleware');
const { assertObjectId } = require('./courseService');
const { completeTopicIfEligible } = require('./progressService');

/* =====================================================
   PUBLIC QUESTION
===================================================== */

const publicQuestion = (question, passed) => ({
  id: question.id,
  title: question.title,
  description: question.description,
  codeTemplate: question.codeTemplate,
  difficulty: question.difficulty,
  order: question.order,
  passed: Boolean(passed)
});

/* =====================================================
   GET ENROLLED TOPIC
===================================================== */

const getEnrolledTopic = async (topicId, userId, expectedCourseId) => {
  assertObjectId(topicId, 'Topic');

  const topic = await prisma.topic.findUnique({
    where: {
      id: topicId
    },
    include: {
      module: {
        include: {
          course: true
        }
      }
    }
  });

  if (!topic) {
    throw new AppError('Topic not found', 404);
  }

  if (
    expectedCourseId &&
    topic.module.courseId !== expectedCourseId
  ) {
    throw new AppError(
      'Topic does not belong to this course',
      400
    );
  }

  const [enrollment, progress] = await Promise.all([
    prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId: topic.module.courseId
        }
      }
    }),

    prisma.topicProgress.findUnique({
      where: {
        userId_topicId: {
          userId,
          topicId
        }
      }
    })
  ]);

  if (!enrollment || !progress) {
    throw new AppError(
      'You are not enrolled in this topic',
      403
    );
  }

  if (progress.status === 'LOCKED') {
    throw new AppError(
      'This topic is locked. Complete the previous topic first.',
      403
    );
  }

  return {
    topic,
    progress
  };
};

/* =====================================================
   GET PRACTICE DATA
===================================================== */

const getPracticeData = async (
  topicId,
  userId,
  courseId
) => {
  const { topic, progress } =
    await getEnrolledTopic(
      topicId,
      userId,
      courseId
    );

  if (!progress.learningCompleted) {
    throw new AppError(
      'Complete learning before starting practice.',
      403
    );
  }

  const questions =
    await prisma.practiceQuestion.findMany({
      where: {
        topicId
      },
      orderBy: {
        order: 'asc'
      }
    });

  const attempts =
    await prisma.practiceAttempt.findMany({
      where: {
        userId,
        questionId: {
          in: questions.map(
            (question) => question.id
          )
        },
        passed: true
      },
      select: {
        questionId: true
      }
    });

  const passedQuestionIds = new Set(
    attempts.map(
      (attempt) => attempt.questionId
    )
  );

  const passedQuestions =
    questions.filter((question) =>
      passedQuestionIds.has(question.id)
    ).length;

  const currentQuestion =
    questions.find(
      (question) =>
        !passedQuestionIds.has(question.id)
    ) ||
    questions[questions.length - 1] ||
    null;

  return {
    topic: {
      id: topic.id,
      title: topic.name,

      course: {
        id: topic.module.course.id,
        title: topic.module.course.title
      }
    },

    learningCompleted:
      progress.learningCompleted,

    totalQuestions:
      questions.length,

    passedQuestions,

    practicePercentage:
      questions.length > 0
        ? Math.round(
            (passedQuestions /
              questions.length) *
              100
          )
        : 0,

    canCompleteTopic:
      progress.learningCompleted &&
      questions.length > 0 &&
      passedQuestions ===
        questions.length,

    currentQuestionId:
      currentQuestion?.id || null,

    questions: questions.map(
      (question) =>
        publicQuestion(
          question,
          passedQuestionIds.has(
            question.id
          )
        )
    )
  };
};

/* =====================================================
   GET SINGLE QUESTION
===================================================== */

const getQuestion = async (
  topicId,
  questionId,
  userId,
  courseId
) => {
  const { progress } =
    await getEnrolledTopic(
      topicId,
      userId,
      courseId
    );

  if (!progress.learningCompleted) {
    throw new AppError(
      'Complete learning before starting practice.',
      403
    );
  }

  assertObjectId(
    questionId,
    'Practice question'
  );

  const question =
    await prisma.practiceQuestion.findFirst({
      where: {
        id: questionId,
        topicId
      }
    });

  if (!question) {
    throw new AppError(
      'Practice question not found',
      404
    );
  }

  const passed =
    await prisma.practiceAttempt.findFirst({
      where: {
        userId,
        questionId,
        passed: true
      },
      select: {
        id: true
      }
    });

  return publicQuestion(
    question,
    Boolean(passed)
  );
};

/* =====================================================
   CODE VALIDATION
===================================================== */

/*
  IMPORTANT:

  This does NOT execute user code.

  It validates the submission using deterministic
  requirements stored in the question testCases.

  Each testCase can contain:

  {
    requiredTokens: ["function", "return"],
    forbiddenTokens: ["eval("]
  }
*/

const normalizeCode = (code) => {
  return String(code || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
};

const validateSubmission = (
  question,
  codeSubmitted
) => {
  const testCases =
    Array.isArray(question.testCases)
      ? question.testCases
      : [];

  const source =
    normalizeCode(codeSubmitted);

  if (!source) {
    return {
      passed: false,
      feedback:
        'Please write your solution before checking it.'
    };
  }

  let requiredTokens = [];
  let forbiddenTokens = [];

  testCases.forEach((testCase) => {
    if (
      Array.isArray(
        testCase.requiredTokens
      )
    ) {
      requiredTokens.push(
        ...testCase.requiredTokens
      );
    }

    if (
      Array.isArray(
        testCase.forbiddenTokens
      )
    ) {
      forbiddenTokens.push(
        ...testCase.forbiddenTokens
      );
    }
  });

  requiredTokens = [
    ...new Set(
      requiredTokens
        .filter(Boolean)
        .map((token) =>
          String(token)
            .toLowerCase()
            .trim()
        )
    )
  ];

  forbiddenTokens = [
    ...new Set(
      forbiddenTokens
        .filter(Boolean)
        .map((token) =>
          String(token)
            .toLowerCase()
            .trim()
        )
    )
  ];

  /* -----------------------------------------------
     REQUIRED TOKEN CHECK
  ------------------------------------------------ */

  const missingTokens =
    requiredTokens.filter(
      (token) =>
        !source.includes(token)
    );

  /* -----------------------------------------------
     FORBIDDEN TOKEN CHECK
  ------------------------------------------------ */

  const usedForbiddenTokens =
    forbiddenTokens.filter(
      (token) =>
        source.includes(token)
    );

  /* -----------------------------------------------
     VALIDATION RESULT
  ------------------------------------------------ */

  if (missingTokens.length > 0) {
    return {
      passed: false,

      feedback:
        `Not passed yet. Your solution is missing: ${missingTokens.join(
          ', '
        )}. Review the challenge requirements and try again.`
    };
  }

  if (
    usedForbiddenTokens.length > 0
  ) {
    return {
      passed: false,

      feedback:
        `Not passed. Avoid using: ${usedForbiddenTokens.join(
          ', '
        )}. Try implementing the solution using the required approach.`
    };
  }

  return {
    passed: true,

    feedback:
      'Excellent! Your solution passed all deterministic validation checks.'
  };
};

/* =====================================================
   CHECK SUBMISSION
===================================================== */

const checkSubmission = async (
  topicId,
  questionId,
  userId,
  codeSubmitted,
  courseId
) => {
  const { progress } =
    await getEnrolledTopic(
      topicId,
      userId,
      courseId
    );

  if (!progress.learningCompleted) {
    throw new AppError(
      'Complete learning before starting practice.',
      403
    );
  }

  const question =
    await prisma.practiceQuestion.findFirst({
      where: {
        id: questionId,
        topicId
      }
    });

  if (!question) {
    throw new AppError(
      'Practice question not found',
      404
    );
  }

  if (
    !String(codeSubmitted || '').trim()
  ) {
    throw new AppError(
      'Enter code before checking your answer',
      400
    );
  }

  return validateSubmission(
    question,
    codeSubmitted
  );
};

/* =====================================================
   SUBMIT ATTEMPT
===================================================== */

const submitAttempt = async (
  topicId,
  questionId,
  userId,
  codeSubmitted,
  courseId
) => {
  const {
    topic,
    progress: topicProgress
  } =
    await getEnrolledTopic(
      topicId,
      userId,
      courseId
    );

  if (!topicProgress.learningCompleted) {
    throw new AppError(
      'Complete learning before starting practice.',
      403
    );
  }

  const question =
    await prisma.practiceQuestion.findFirst({
      where: {
        id: questionId,
        topicId
      }
    });

  if (!question) {
    throw new AppError(
      'Practice question not found',
      404
    );
  }

  if (
    !String(codeSubmitted || '').trim()
  ) {
    throw new AppError(
      'Enter code before submitting your answer',
      400
    );
  }

  const result =
    validateSubmission(
      question,
      codeSubmitted
    );

  await prisma.practiceAttempt.create({
    data: {
      userId,
      questionId,
      codeSubmitted,
      passed: result.passed
    }
  });

  let completion = {
    completed: false,
    nextTopic: null
  };

  if (result.passed) {
    const course =
      await prisma.course.findUnique({
        where: {
          id: topic.module.courseId
        },

        include: {
          modules: {
            include: {
              topics: true
            }
          }
        }
      });

    completion =
      await completeTopicIfEligible({
        userId,
        course,
        topicId
      });
  }

  const updatedProgress =
    await getPracticeData(
      topicId,
      userId,
      courseId
    );

  return {
    ...result,

    topicCompleted:
      completion.completed,

    nextTopicUnlocked:
      completion.completed &&
      completion.nextTopic
        ? {
            id:
              completion.nextTopic.id,

            title:
              completion.nextTopic.name
          }
        : null,

    progress:
      updatedProgress
  };
};

/* =====================================================
   EXPORTS
===================================================== */

module.exports = {
  getPracticeData,
  getQuestion,
  checkSubmission,
  submitAttempt
};