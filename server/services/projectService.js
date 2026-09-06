const prisma = require('../config/db');
const { AppError } = require('../middleware/errorMiddleware');

const serializeProgress = (project) => ({
  projectSlug: project.projectSlug,
  status: project.status,
  completedMilestones: Array.isArray(project.completedMilestones) ? project.completedMilestones : [],
  currentMilestoneId: project.currentMilestoneId,
  progressPercentage: project.progressPercentage,
  createdAt: project.createdAt,
  updatedAt: project.updatedAt
});

const findProgressRow = (userId, projectSlug) => prisma.project.findFirst({
  where: { userId, projectSlug }
});

const getProgress = async (userId, projectSlug) => {
  const project = await findProgressRow(userId, projectSlug);
  return project ? serializeProgress(project) : null;
};

const startProject = async (userId, projectSlug, { title, firstMilestoneId }) => {
  if (!projectSlug) {
    throw new AppError('projectSlug is required', 400);
  }

  const existing = await findProgressRow(userId, projectSlug);
  if (existing) {
    return serializeProgress(existing);
  }

  const created = await prisma.project.create({
    data: {
      userId,
      title: title || projectSlug,
      projectSlug,
      status: 'IN_PROGRESS',
      completedMilestones: [],
      currentMilestoneId: firstMilestoneId || null,
      progressPercentage: 0
    }
  });

  return serializeProgress(created);
};

const completeMilestone = async (userId, projectSlug, { milestoneId, totalMilestones, nextMilestoneId, title }) => {
  if (!milestoneId) {
    throw new AppError('milestoneId is required', 400);
  }
  if (!totalMilestones || totalMilestones <= 0) {
    throw new AppError('totalMilestones is required', 400);
  }

  let project = await findProgressRow(userId, projectSlug);
  if (!project) {
    project = await prisma.project.create({
      data: {
        userId,
        title: title || projectSlug,
        projectSlug,
        status: 'IN_PROGRESS',
        completedMilestones: [],
        currentMilestoneId: milestoneId,
        progressPercentage: 0
      }
    });
  }

  const existingCompleted = Array.isArray(project.completedMilestones) ? project.completedMilestones : [];
  const completedMilestones = Array.from(new Set([...existingCompleted, milestoneId]));
  const completedCount = completedMilestones.length;
  const isProjectCompleted = completedCount >= totalMilestones;
  const progressPercentage = Math.round((completedCount / totalMilestones) * 100);

  const updated = await prisma.project.update({
    where: { id: project.id },
    data: {
      completedMilestones,
      progressPercentage,
      status: isProjectCompleted ? 'COMPLETED' : 'IN_PROGRESS',
      currentMilestoneId: isProjectCompleted ? milestoneId : (nextMilestoneId || milestoneId)
    }
  });

  return serializeProgress(updated);
};

module.exports = {
  getProgress,
  startProject,
  completeMilestone
};
