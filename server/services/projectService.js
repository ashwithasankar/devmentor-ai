const prisma = require('../config/db');
const { AppError } = require('../middleware/errorMiddleware');

const serializeProgress = (project) => ({
  projectSlug: project.projectSlug,
  status: project.status,
  completedMilestones: Array.isArray(project.completedMilestones) ? project.completedMilestones : [],
  completedChecklistItems: Array.isArray(project.completedChecklistItems) ? project.completedChecklistItems : [],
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

// Returns progress rows for every guided project this user has touched, in
// one query, so the Projects list page doesn't fire one request per card.
const getAllProgress = async (userId) => {
  const projects = await prisma.project.findMany({
    where: { userId, projectSlug: { not: null } }
  });

  return projects.map(serializeProgress);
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
      completedChecklistItems: [],
      currentMilestoneId: firstMilestoneId || null,
      progressPercentage: 0
    }
  });

  return serializeProgress(created);
};

// Checks/unchecks a single checklist ("requirements") item under a milestone.
// totalChecklistItems is the project-wide requirement count, supplied by the
// client from the catalog (the catalog is the content source of truth, same
// trust boundary already used for totalMilestones below) so progress can be
// computed as completed items / total items without duplicating the catalog
// server-side.
const toggleChecklistItem = async (userId, projectSlug, { itemKey, checked, totalChecklistItems }) => {
  if (!itemKey || typeof itemKey !== 'string') {
    throw new AppError('itemKey is required', 400);
  }
  if (!totalChecklistItems || totalChecklistItems <= 0) {
    throw new AppError('totalChecklistItems is required', 400);
  }

  const project = await findProgressRow(userId, projectSlug);
  if (!project) {
    throw new AppError('Start the project before updating checklist items', 400);
  }

  const existingItems = Array.isArray(project.completedChecklistItems) ? project.completedChecklistItems : [];

  const updatedItems = checked
    ? Array.from(new Set([...existingItems, itemKey]))
    : existingItems.filter((key) => key !== itemKey);

  const completedCount = updatedItems.length;
  const rawPercentage = Math.round((completedCount / totalChecklistItems) * 100);
  const progressPercentage = Math.min(100, Math.max(0, rawPercentage));

  const updated = await prisma.project.update({
    where: { id: project.id },
    data: {
      completedChecklistItems: updatedItems,
      progressPercentage,
      status: project.status === 'NOT_STARTED' ? 'IN_PROGRESS' : project.status
    }
  });

  return serializeProgress(updated);
};

const completeMilestone = async (userId, projectSlug, {
  milestoneId,
  totalMilestones,
  nextMilestoneId,
  title,
  requiredItemKeys
}) => {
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
        completedChecklistItems: [],
        currentMilestoneId: milestoneId,
        progressPercentage: 0
      }
    });
  }

  // Server-side gate: a milestone can only be completed once every one of
  // its required checklist items has actually been saved as checked.
  // (The workspace UI also disables the button client-side, but this is
  // the enforcement that can't be bypassed by calling the API directly.)
  if (Array.isArray(requiredItemKeys) && requiredItemKeys.length > 0) {
    const completedItems = new Set(
      Array.isArray(project.completedChecklistItems) ? project.completedChecklistItems : []
    );
    const missing = requiredItemKeys.filter((key) => !completedItems.has(key));
    if (missing.length > 0) {
      throw new AppError('Complete all required checklist items before finishing this milestone', 400);
    }
  }

  const existingCompleted = Array.isArray(project.completedMilestones) ? project.completedMilestones : [];
  const completedMilestones = Array.from(new Set([...existingCompleted, milestoneId]));
  const completedCount = completedMilestones.length;
  const isProjectCompleted = completedCount >= totalMilestones;

  // Progress is primarily driven by checklist items (toggleChecklistItem),
  // which is more granular; this just guarantees a completed project always
  // reads as exactly 100 regardless of any per-item rounding.
  const progressPercentage = isProjectCompleted ? 100 : project.progressPercentage;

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
  getAllProgress,
  startProject,
  toggleChecklistItem,
  completeMilestone
};
