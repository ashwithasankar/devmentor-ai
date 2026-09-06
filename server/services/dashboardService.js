const prisma = require('../config/db');

const flattenTopics = (courseModules = []) => {
  const topics = [];

  courseModules.forEach((moduleItem) => {
    const currentTopics = moduleItem.topics || [];
    currentTopics.forEach((topic) => {
      topics.push({
        id: topic.id,
        name: topic.name,
        order: topic.order,
        moduleName: moduleItem.name
      });
    });
  });

  return topics.sort((a, b) => a.order - b.order);
};

const calculateCurrentStreak = (activityDates = []) => {
  if (!activityDates.length) {
    return 0;
  }

  const uniqueDates = [...new Set(activityDates.map((date) => {
    const parsed = new Date(date);
    return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString().slice(0, 10);
  }))].filter(Boolean).sort((a, b) => new Date(b) - new Date(a));

  if (!uniqueDates.length) {
    return 0;
  }

  let streak = 1;
  let previousDate = new Date(uniqueDates[0]);

  for (let index = 1; index < uniqueDates.length; index += 1) {
    const currentDate = new Date(uniqueDates[index]);
    const diffDays = (previousDate - currentDate) / (1000 * 60 * 60 * 24);

    if (diffDays === 1) {
      streak += 1;
      previousDate = currentDate;
    } else if (diffDays === 0) {
      continue;
    } else {
      break;
    }
  }

  return streak;
};

const buildActivities = async (userId) => {
  const [activityRecords, enrollments, topicProgresses, practiceAttempts, projects, chatSessions] = await Promise.all([
    prisma.activity?.findMany?.({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: {
        type: true,
        title: true,
        metadata: true,
        createdAt: true
      }
    }) || [],
    prisma.enrollment.findMany({
      where: { userId },
      include: {
        course: { select: { title: true } }
      },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.topicProgress.findMany({
      where: { userId },
      include: {
        topic: { select: { name: true } }
      },
      orderBy: { updatedAt: 'desc' }
    }),
    prisma.practiceAttempt.findMany({
      where: { userId },
      include: {
        question: { select: { title: true } }
      },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.project.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.chatSession.findMany({
      where: { userId },
      include: {
        topic: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' }
    })
  ]);

  const activities = [
    ...activityRecords.map((activity) => ({
      type: activity.type,
      title: activity.title,
      createdAt: activity.createdAt,
      metadata: activity.metadata || null
    })),
    ...enrollments.map((enrollment) => ({
      type: 'COURSE_STARTED',
      title: `Started course: ${enrollment.course.title}`,
      createdAt: enrollment.createdAt
    })),
    // Only topics the user actually engaged with (IN_PROGRESS/COMPLETED) are real
    // activity. LOCKED/AVAILABLE rows are auto-created on enrollment and were
    // never "started" by the user, so they must not show up as fake activity.
    ...topicProgresses
      .filter((progress) => progress.status === 'IN_PROGRESS' || progress.status === 'COMPLETED')
      .map((progress) => ({
        type: progress.status === 'COMPLETED' ? 'LESSON_COMPLETED' : 'COURSE_STARTED',
        title: progress.status === 'COMPLETED'
          ? `Completed topic: ${progress.topic.name}`
          : `Started topic: ${progress.topic.name}`,
        createdAt: progress.updatedAt
      })),
    ...practiceAttempts.map((attempt) => ({
      type: attempt.passed ? 'CHALLENGE_COMPLETED' : 'PRACTICE_SUBMITTED',
      title: attempt.passed ? `Completed challenge: ${attempt.question.title}` : `Practice attempt: ${attempt.question.title}`,
      createdAt: attempt.createdAt
    })),
    ...projects.map((project) => ({
      type: 'PROJECT_CREATED',
      title: `Project created: ${project.title}`,
      createdAt: project.createdAt
    })),
    ...chatSessions.map((chat) => ({
      type: 'MENTOR_INTERACTION',
      title: `AI mentor discussion: ${chat.topic.name}`,
      createdAt: chat.createdAt
    }))
  ];

  return activities
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 10);
};

const resolveContinueLearning = async (userId) => {
  const enrollments = await prisma.enrollment.findMany({
    where: { userId },
    include: {
      course: {
        include: {
          modules: {
            include: {
              topics: {
                orderBy: { order: 'asc' }
              }
            },
            orderBy: { order: 'asc' }
          }
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  if (!enrollments.length) {
    return {
      course: null,
      topic: null,
      currentItem: null,
      completed: 0,
      total: 0,
      progress: 0,
      isCompleted: false
    };
  }

  let selectedEnrollment = null;
  let selectedTopics = [];
  let selectedProgresses = [];
  for (const enrollment of enrollments) {
    const topics = flattenTopics(enrollment.course.modules || []);
    if (!topics.length) continue;
    const progresses = await prisma.topicProgress.findMany({
      where: { userId, topicId: { in: topics.map((topic) => topic.id) } }
    });
    const statuses = new Map(progresses.map((progress) => [progress.topicId, progress.status]));
    // Prefer an enrolled course that still has an accessible, unfinished topic.
    if (topics.some((topic) => ['IN_PROGRESS', 'AVAILABLE'].includes(statuses.get(topic.id)))) {
      selectedEnrollment = enrollment;
      selectedTopics = topics;
      selectedProgresses = progresses;
      break;
    }
    if (!selectedEnrollment) {
      selectedEnrollment = enrollment;
      selectedTopics = topics;
      selectedProgresses = progresses;
    }
  }

  if (!selectedEnrollment) {
    return {
      course: null,
      topic: null,
      currentItem: null,
      completed: 0,
      total: 0,
      progress: 0,
      isCompleted: false
    };
  }

  const allTopics = selectedTopics;
  if (!allTopics.length) {
    return {
      course: { id: selectedEnrollment.course.id, title: selectedEnrollment.course.title },
      topic: null,
      currentItem: null,
      completed: 0,
      total: 0,
      progress: 0,
      isCompleted: false
    };
  }

  const statusMap = new Map(selectedProgresses.map((progress) => [progress.topicId, progress.status]));
  const completedCount = allTopics.filter((topic) => statusMap.get(topic.id) === 'COMPLETED').length;
  const nextTopic = allTopics.find((topic) => statusMap.get(topic.id) === 'IN_PROGRESS')
    || allTopics.find((topic) => statusMap.get(topic.id) === 'AVAILABLE')
    || allTopics.find((topic) => !['COMPLETED', 'LOCKED'].includes(statusMap.get(topic.id)))
    || null;
  const total = allTopics.length;
  const progress = total ? Math.round((completedCount / total) * 100) : 0;
  const isCompleted = completedCount === total && total > 0;

  let currentItem = nextTopic ? { id: nextTopic.id, title: nextTopic.name, type: 'topic' } : null;

  const questionCount = nextTopic
    ? await prisma.practiceQuestion.count({ where: { topicId: nextTopic.id } })
    : 0;

  if (nextTopic && questionCount > 0) {
    currentItem = {
      id: nextTopic.id,
      title: nextTopic.name,
      type: 'challenge'
    };
  }

  return {
    course: {
      id: selectedEnrollment.course.id,
      title: selectedEnrollment.course.title
    },
    topic: nextTopic ? { id: nextTopic.id, title: nextTopic.name } : null,
    currentItem,
    completed: completedCount,
    total,
    progress,
    isCompleted
  };
};

const getDashboardStats = async (userId) => {
  const [enrollments, practiceAttempts, projects, topicProgresses, chatSessions] = await Promise.all([
    prisma.enrollment.findMany({
      where: { userId },
      include: {
        course: {
          include: {
            modules: {
              include: {
                topics: true
              }
            }
          }
        }
      }
    }),
    prisma.practiceAttempt.findMany({
      where: { userId, passed: true },
      select: { id: true, createdAt: true }
    }),
    prisma.project.findMany({
      where: { userId },
      select: { id: true, createdAt: true }
    }),
    prisma.topicProgress.findMany({
      where: { userId },
      select: { topicId: true, status: true, updatedAt: true }
    }),
    prisma.chatSession.findMany({
      where: { userId },
      select: { createdAt: true }
    })
  ]);

  const enrollmentProgress = enrollments.map((enrollment) => {
    const topics = flattenTopics(enrollment.course.modules || []);
    if (!topics.length) {
      return 0;
    }

    const topicIds = topics.map((topic) => topic.id);
    const completedCount = topicProgresses.filter(
      (progress) => topicIds.includes(progress.topicId) && progress.status === 'COMPLETED'
    ).length;

    return Math.round((completedCount / topics.length) * 100);
  });

  const learningProgress = enrollments.length
    ? Math.round(enrollmentProgress.reduce((sum, value) => sum + value, 0) / enrollments.length)
    : 0;

  const activityDates = [
    ...enrollments.map((it) => it.createdAt),
    ...topicProgresses.map((it) => it.updatedAt),
    ...practiceAttempts.map((it) => it.createdAt),
    ...projects.map((it) => it.createdAt),
    ...chatSessions.map((it) => it.createdAt)
  ];

  return {
    learningProgress,
    currentStreak: calculateCurrentStreak(activityDates),
    problemsSolved: practiceAttempts.length,
    projects: projects.length
  };
};

const getDashboardData = async (userId) => {
  const [user, stats, continueLearning, activities] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true
      }
    }),
    getDashboardStats(userId),
    resolveContinueLearning(userId),
    buildActivities(userId)
  ]);

  if (!user) {
    throw new Error('User not found');
  }

  return {
    user,
    stats,
    continueLearning,
    activities
  };
};

module.exports = {
  getDashboardData,
  calculateCurrentStreak,
  resolveContinueLearning
};
