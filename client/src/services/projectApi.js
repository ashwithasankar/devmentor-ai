import api from './api';

// Thin wrapper around the real project-progress endpoints
// (server/routes/projectRoutes.js). Every function returns the
// `data` payload already unwrapped from the `{ success, data }` envelope
// the backend uses everywhere.

// Progress rows for every guided project the current user has touched, in
// a single request -- used by the Projects list page so it doesn't fire
// one request per card.
export const fetchAllProjectProgress = async () => {
  const response = await api.get('/projects/progress');
  return response.data?.data || [];
};

// Progress row for a single project, or null if the user hasn't started it.
export const fetchProjectProgress = async (projectSlug) => {
  const response = await api.get(`/projects/${projectSlug}/progress`);
  return response.data?.data || null;
};

export const startProjectProgress = async (projectSlug, { title, firstMilestoneId }) => {
  const response = await api.post(`/projects/${projectSlug}/start`, {
    title,
    firstMilestoneId
  });
  return response.data?.data;
};

export const toggleChecklistItemProgress = async (projectSlug, { itemKey, checked, totalChecklistItems }) => {
  const response = await api.post(`/projects/${projectSlug}/checklist/toggle`, {
    itemKey,
    checked,
    totalChecklistItems
  });
  return response.data?.data;
};

export const completeMilestoneProgress = async (
  projectSlug,
  milestoneId,
  { totalMilestones, nextMilestoneId, title, requiredItemKeys }
) => {
  const response = await api.post(
    `/projects/${projectSlug}/milestones/${milestoneId}/complete`,
    { totalMilestones, nextMilestoneId, title, requiredItemKeys }
  );
  return response.data?.data;
};
