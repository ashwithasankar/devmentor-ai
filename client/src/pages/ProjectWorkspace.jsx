import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';

import {
  useNavigate,
  useParams
} from 'react-router-dom';

import {
  motion
} from 'framer-motion';

import {
  BiArrowBack,
  BiCheck,
  BiCheckCircle,
  BiChevronLeft,
  BiCodeAlt,
  BiFile,
  BiLoaderAlt,
  BiLockAlt
} from 'react-icons/bi';

import Button from '../components/Button';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

import {
  getProjectById,
  getMilestoneStatus,
  getChecklistItemKey,
  getMilestoneChecklistItemKeys,
  getProjectTotalChecklistItems
} from '../data/projects';

import {
  fetchProjectProgress,
  startProjectProgress,
  toggleChecklistItemProgress,
  completeMilestoneProgress
} from '../services/projectApi';

import './ProjectWorkspace.css';


const ProjectWorkspace = () => {

  // ==================================================
  // ROUTE
  // ==================================================

  const { projectId } = useParams();

  const navigate = useNavigate();


  // ==================================================
  // PROJECT
  // ==================================================

  const project = useMemo(() => {
    return getProjectById(projectId);
  }, [projectId]);

  const totalChecklistItems = useMemo(() => {
    return getProjectTotalChecklistItems(project);
  }, [project]);


  // ==================================================
  // PROJECT PROGRESS
  // ==================================================

  const [projectProgress, setProjectProgress] =
    useState(null);

  const [currentMilestoneId, setCurrentMilestoneId] =
    useState(null);

  const [progressLoading, setProgressLoading] =
    useState(true);

  const [progressError, setProgressError] =
    useState('');

  const [isCompletingStep, setIsCompletingStep] =
    useState(false);

  const [stepError, setStepError] =
    useState('');

  // Checklist item keys currently mid-save, so a rapid double-click can't
  // fire a second request for the same item while the first is in flight.
  const [pendingItemKeys, setPendingItemKeys] =
    useState(() => new Set());

  // Guards the load effect against setting state after the component has
  // unmounted (e.g. the user navigates away while the request is in flight).
  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);


  // ==================================================
  // LOAD PROJECT PROGRESS
  //
  // Progress is persisted per-user in the backend
  // (Project model), not in localStorage, so it
  // survives refresh, logout and login on any device.
  // ==================================================

  const loadProjectProgress = useCallback(async () => {

    if (!project) {
      return;
    }

    setProgressLoading(true);
    setProgressError('');

    try {

      let progress = await fetchProjectProgress(project.id);


      // ================================================
      // START PROJECT AUTOMATICALLY
      //
      // Workspace should always have an active project.
      // ================================================

      if (
        !progress ||
        progress.status === 'NOT_STARTED'
      ) {

        progress = await startProjectProgress(project.id, {
          title: project.title,
          firstMilestoneId: project.milestones?.[0]?.id || null
        });

      }

      if (!isMountedRef.current) {
        return;
      }

      setProjectProgress(progress);


      // ================================================
      // CURRENT MILESTONE -- restores the latest pending
      // milestone, never restarts from the beginning.
      // ================================================

      const milestoneId =
        progress.currentMilestoneId ||
        project.milestones?.[0]?.id ||
        null;


      setCurrentMilestoneId(
        milestoneId
      );

    } catch (error) {

      if (isMountedRef.current) {
        setProgressError(
          error?.message ||
          'Unable to load your project progress. Please try again.'
        );
      }

    } finally {

      if (isMountedRef.current) {
        setProgressLoading(false);
      }

    }

  }, [project]);


  // ==================================================
  // INITIAL LOAD
  // ==================================================

  useEffect(() => {

    loadProjectProgress();

  }, [
    loadProjectProgress
  ]);


  // ==================================================
  // CURRENT MILESTONE
  //
  // Must be declared before any conditional return so
  // hook order stays identical across every render,
  // including the !project / loading / error renders.
  // ==================================================

  const currentMilestone = useMemo(() => {

    if (!project) {
      return null;
    }

    return (
      project.milestones?.find(
        (milestone) =>
          milestone.id ===
          currentMilestoneId
      ) ||
      project.milestones?.[0] ||
      null
    );

  }, [
    project,
    currentMilestoneId
  ]);


  // ==================================================
  // CHECKLIST ITEMS FOR THE CURRENT MILESTONE
  // ==================================================

  const completedChecklistItems = useMemo(() => {
    return new Set(
      Array.isArray(projectProgress?.completedChecklistItems)
        ? projectProgress.completedChecklistItems
        : []
    );
  }, [projectProgress]);

  const currentMilestoneItemKeys = useMemo(() => {
    return getMilestoneChecklistItemKeys(currentMilestone);
  }, [currentMilestone]);

  const currentMilestoneCheckedCount = useMemo(() => {
    return currentMilestoneItemKeys.filter((key) => completedChecklistItems.has(key)).length;
  }, [currentMilestoneItemKeys, completedChecklistItems]);

  const allCurrentRequirementsChecked =
    currentMilestoneItemKeys.length === 0 ||
    currentMilestoneCheckedCount === currentMilestoneItemKeys.length;


  // ==================================================
  // TOGGLE A CHECKLIST ITEM
  //
  // Optimistic update with rollback on failure, saved to the backend so
  // it survives a refresh or leaving and returning to this page.
  // ==================================================

  const handleToggleChecklistItem = async (itemKey, nextChecked) => {

    if (pendingItemKeys.has(itemKey) || !totalChecklistItems) {
      return;
    }

    const previousProgress = projectProgress;

    // Optimistic update
    setProjectProgress((current) => {
      if (!current) return current;
      const existing = Array.isArray(current.completedChecklistItems) ? current.completedChecklistItems : [];
      const updated = nextChecked
        ? Array.from(new Set([...existing, itemKey]))
        : existing.filter((key) => key !== itemKey);
      return { ...current, completedChecklistItems: updated };
    });

    setPendingItemKeys((current) => new Set(current).add(itemKey));
    setStepError('');

    try {
      const updated = await toggleChecklistItemProgress(project.id, {
        itemKey,
        checked: nextChecked,
        totalChecklistItems
      });

      if (isMountedRef.current) {
        setProjectProgress(updated);
      }
    } catch (error) {

      if (isMountedRef.current) {
        // Roll back to the last known-good state on failure.
        setProjectProgress(previousProgress);
        setStepError(
          error?.message ||
          'Unable to save that checklist item. Please try again.'
        );
      }

    } finally {

      if (isMountedRef.current) {
        setPendingItemKeys((current) => {
          const next = new Set(current);
          next.delete(itemKey);
          return next;
        });
      }

    }

  };


  // ==================================================
  // PROJECT NOT FOUND
  // ==================================================

  if (!project) {

    return (

      <main className="project-workspace-shell container">

        <section className="project-workspace-state glass-panel">

          <h1>
            Project not found
          </h1>

          <p>
            The project you are trying to access
            does not exist.
          </p>

          <Button
            variant="primary"
            icon={BiArrowBack}
            onClick={() =>
              navigate('/projects')
            }
          >
            Back to Projects
          </Button>

        </section>

      </main>

    );

  }


  // ==================================================
  // PROGRESS LOADING / ERROR
  // ==================================================

  if (progressLoading) {

    return (
      <main className="project-workspace-shell container">
        <section className="project-workspace-state glass-panel">
          <Loading size="large" label="Loading your project progress..." />
        </section>
      </main>
    );

  }

  if (progressError) {

    return (
      <main className="project-workspace-shell container">
        <section className="project-workspace-state glass-panel">
          <ErrorMessage message={progressError} />
          <Button variant="primary" icon={BiArrowBack} onClick={loadProjectProgress}>
            Retry
          </Button>
        </section>
      </main>
    );

  }


  // ==================================================
  // COMPLETED MILESTONES
  // ==================================================

  const completedMilestones =
    projectProgress?.completedMilestones ||
    [];


  // ==================================================
  // PROJECT COMPLETED
  // ==================================================

  const projectCompleted =
    projectProgress?.status ===
    'COMPLETED';


  // ==================================================
  // MILESTONE STATUS / ACCESSIBILITY
  // ==================================================

  const milestoneStatus = (milestone) =>
    getMilestoneStatus(project, milestone, projectProgress);

  const isMilestoneAccessible = (milestone) => {
    const status = milestoneStatus(milestone);
    return (
      status === 'AVAILABLE' ||
      status === 'IN_PROGRESS' ||
      status === 'COMPLETED'
    );
  };

  // Checklist items can only be checked/unchecked for a milestone the user
  // hasn't finished yet -- a completed milestone's checklist is shown
  // read-only so it can't drift out of sync with completedMilestones.
  const currentMilestoneEditable = (() => {
    const status = milestoneStatus(currentMilestone);
    return status === 'IN_PROGRESS' || status === 'AVAILABLE';
  })();


  // ==================================================
  // SELECT MILESTONE
  // ==================================================

  const handleSelectMilestone = (
    milestone
  ) => {

    if (
      !isMilestoneAccessible(
        milestone
      )
    ) {
      return;
    }


    setCurrentMilestoneId(
      milestone.id
    );

  };


  // ==================================================
  // CURRENT MILESTONE INDEX
  // ==================================================

  const currentMilestoneIndex =
    project.milestones.findIndex(
      (milestone) =>
        milestone.id ===
        currentMilestone?.id
    );


  // ==================================================
  // PREVIOUS STEP
  // ==================================================

  const handlePreviousStep = () => {

    if (
      currentMilestoneIndex <= 0
    ) {
      return;
    }


    const previousMilestone =
      project.milestones[
        currentMilestoneIndex - 1
      ];


    setCurrentMilestoneId(
      previousMilestone.id
    );

  };


  // ==================================================
  // COMPLETE STEP
  //
  // Disabled client-side until every required checklist item for this
  // milestone is checked; the backend enforces the same rule so the API
  // can't be used to skip ahead.
  // ==================================================

  const handleCompleteStep = async () => {

    if (
      !currentMilestone ||
      projectCompleted ||
      isCompletingStep ||
      !allCurrentRequirementsChecked
    ) {
      return;
    }

    setIsCompletingStep(true);
    setStepError('');

    const totalMilestones = project.milestones.length;
    const nextMilestone = project.milestones[currentMilestoneIndex + 1];

    try {

      const updatedProgress = await completeMilestoneProgress(
        project.id,
        currentMilestone.id,
        {
          totalMilestones,
          nextMilestoneId: nextMilestone?.id || null,
          title: project.title,
          requiredItemKeys: currentMilestoneItemKeys
        }
      );

      if (!isMountedRef.current) {
        return;
      }

      setProjectProgress(
        updatedProgress
      );


      // ================================================
      // PROJECT FINISHED
      // ================================================

      if (
        updatedProgress.status ===
        'COMPLETED'
      ) {

        return;

      }


      // ================================================
      // MOVE TO NEXT STEP
      // ================================================

      if (
        updatedProgress.currentMilestoneId
      ) {

        setCurrentMilestoneId(
          updatedProgress.currentMilestoneId
        );

      }

    } catch (error) {

      if (isMountedRef.current) {
        setStepError(
          error?.message ||
          'Unable to save your progress. Please try again.'
        );
      }

    } finally {

      if (isMountedRef.current) {
        setIsCompletingStep(false);
      }

    }

  };


  // ==================================================
  // PROGRESS
  // ==================================================

  const completedCount =
    completedMilestones.length;


  const totalMilestones =
    project.milestones.length;


  const progressPercentage =
    projectProgress?.progressPercentage ||
    0;


  // ==================================================
  // PROJECT COMPLETED SCREEN
  // ==================================================

  if (projectCompleted) {

    return (

      <main className="project-workspace-shell container">

        <motion.section
          initial={{
            opacity: 0,
            y: 14
          }}
          animate={{
            opacity: 1,
            y: 0
          }}
          transition={{
            duration: 0.3
          }}
          className="project-completed-card glass-panel"
        >

          <BiCheckCircle
            className="project-completed-icon"
          />


          <span className="project-completed-label">
            PROJECT COMPLETED
          </span>


          <h1>
            Project Completed 🎉
          </h1>


          <p>
            You have completed all milestones for
            <strong>
              {' '}
              {project.title}
            </strong>
            .
          </p>


          <div className="project-completed-progress">

            <div>

              <span>
                Final Progress
              </span>

              <strong>
                100%
              </strong>

            </div>


            <div className="project-workspace-progress-bar">

              <motion.span
                initial={{
                  width: 0
                }}
                animate={{
                  width: '100%'
                }}
                transition={{
                  duration: 0.6
                }}
              />

            </div>

          </div>


          <div className="project-completed-actions">

            <Button
              variant="secondary"
              icon={BiCodeAlt}
              onClick={() =>
                navigate(
                  `/projects/${project.id}/workspace`
                )
              }
            >
              Review Project
            </Button>


            <Button
              variant="primary"
              icon={BiArrowBack}
              onClick={() =>
                navigate('/projects')
              }
            >
              Back to Projects
            </Button>

          </div>

        </motion.section>

      </main>

    );

  }


  // ==================================================
  // PAGE
  // ==================================================

  return (

    <main className="project-workspace-shell container">


      {/* ==============================================
          BREADCRUMB
      ============================================== */}

      <nav
        className="project-workspace-breadcrumb"
        aria-label="Breadcrumb"
      >

        <button
          type="button"
          onClick={() =>
            navigate('/projects')
          }
        >
          Projects
        </button>


        <span>/</span>


        <button
          type="button"
          onClick={() =>
            navigate(
              `/projects/${project.id}`
            )
          }
        >
          {project.title}
        </button>


        <span>/</span>


        <span aria-current="page">
          Workspace
        </span>

      </nav>


      {/* ==============================================
          HEADER
      ============================================== */}

      <section className="project-workspace-header glass-panel">

        <div>

          <span>
            PROJECT WORKSPACE
          </span>


          <h1>
            {project.title}
          </h1>


          <p>
            Build the project step by step.
            Complete each milestone to unlock
            the next stage.
          </p>

        </div>


        <div className="project-workspace-progress">

          <div className="project-workspace-progress-meta">

            <span>
              {completedCount} / {totalMilestones}
              {' '}
              milestones completed
            </span>


            <strong>
              {progressPercentage}%
            </strong>

          </div>


          <div
            className="project-workspace-progress-bar"
            role="progressbar"
            aria-valuenow={progressPercentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${progressPercentage}% of project complete`}
          >

            <motion.span
              initial={{
                width: 0
              }}
              animate={{
                width:
                  `${progressPercentage}%`
              }}
              transition={{
                duration: 0.45
              }}
            />

          </div>

        </div>

      </section>


      {/* ==============================================
          WORKSPACE LAYOUT
      ============================================== */}

      <section className="project-workspace-layout">


        {/* ============================================
            MILESTONE NAVIGATION
        ============================================ */}

        <aside className="project-milestone-sidebar glass-panel">

          <div className="project-milestone-sidebar-header">

            <span>
              PROJECT PLAN
            </span>

            <h2>
              Milestones
            </h2>

          </div>


          <div className="project-milestone-list">

            {
              project.milestones.map(
                (milestone) => {

                  const status =
                    milestoneStatus(
                      milestone
                    );


                  const active =
                    milestone.id ===
                    currentMilestone?.id;


                  return (

                    <button
                      key={
                        milestone.id
                      }
                      type="button"
                      aria-current={active ? 'step' : undefined}
                      disabled={
                        !isMilestoneAccessible(
                          milestone
                        )
                      }
                      onClick={() =>
                        handleSelectMilestone(
                          milestone
                        )
                      }
                      className={
                        `project-milestone-item ${
                          active
                            ? 'active'
                            : ''
                        } status-${status.toLowerCase()}`
                      }
                    >

                      <span className="project-milestone-order">

                        {
                          status === 'COMPLETED'
                            ? (
                              <BiCheck />
                            )
                            : status === 'LOCKED'
                              ? (
                                <BiLockAlt />
                              )
                              : milestone.order
                        }

                      </span>


                      <span className="project-milestone-copy">

                        <strong>
                          {milestone.title}
                        </strong>

                        <small>
                          {status.replace(
                            '_',
                            ' '
                          )}
                        </small>

                      </span>

                    </button>

                  );

                }
              )
            }

          </div>

        </aside>


        {/* ============================================
            CURRENT INSTRUCTION
        ============================================ */}

        <motion.article
          key={
            currentMilestone?.id
          }
          initial={{
            opacity: 0,
            y: 10
          }}
          animate={{
            opacity: 1,
            y: 0
          }}
          transition={{
            duration: 0.25
          }}
          className="project-workspace-content"
        >


          {/* STEP HERO */}

          <section className="project-step-hero glass-panel">

            <span>
              STEP {currentMilestone?.order}
              {' '}
              OF
              {' '}
              {totalMilestones}
            </span>


            <h2>
              {currentMilestone?.title}
            </h2>


            <p>
              {currentMilestone?.description}
            </p>

          </section>


          {/* YOUR TASK */}

          <section className="project-task-card glass-panel">

            <span className="project-section-label">
              YOUR TASK
            </span>


            <p>
              {currentMilestone?.description}
            </p>

          </section>


          {/* INSTRUCTIONS */}

          <section className="project-instructions-card glass-panel">

            <span className="project-section-label">
              INSTRUCTIONS
            </span>


            <ol>

              {
                currentMilestone?.instructions?.map(
                  (
                    instruction,
                    index
                  ) => (

                    <li
                      key={
                        `${instruction}-${index}`
                      }
                    >

                      <span>
                        {index + 1}
                      </span>

                      <p>
                        {instruction}
                      </p>

                    </li>

                  )
                )
              }

            </ol>

          </section>


          {/* BUILD LOCALLY */}

          <section className="project-local-build-card glass-panel">

            <div className="project-local-build-heading">

              <BiCodeAlt />

              <div>

                <span className="project-section-label">
                  BUILD THIS STEP IN YOUR LOCAL PROJECT
                </span>

                <p>
                  Use VS Code and your local development
                  environment to implement this milestone.
                  DevMentor AI guides your learning, but
                  you write and test the code yourself.
                </p>

              </div>

            </div>


            {
              currentMilestone?.expectedFiles?.length > 0 && (

                <div className="project-expected-files">

                  <h3>
                    Expected files or folders
                  </h3>


                  <div>

                    {
                      currentMilestone.expectedFiles.map(
                        (
                          file
                        ) => (

                          <span
                            key={file}
                          >

                            <BiFile />

                            {file}

                          </span>

                        )
                      )
                    }

                  </div>

                </div>

              )
            }

          </section>


          {/* REQUIREMENTS / CHECKLIST */}

          <section className="project-requirements-card glass-panel">

            <div className="project-checklist-heading">

              <span className="project-section-label">
                REQUIREMENTS CHECKLIST
              </span>

              <span className="project-checklist-count">
                {currentMilestoneCheckedCount} / {currentMilestoneItemKeys.length} checked
              </span>

            </div>


            <ul className="project-checklist">

              {
                currentMilestone?.requirements?.map(
                  (
                    requirement,
                    index
                  ) => {

                    const itemKey = getChecklistItemKey(currentMilestone.id, index);
                    const checked = completedChecklistItems.has(itemKey);
                    const saving = pendingItemKeys.has(itemKey);
                    const inputId = `checklist-${currentMilestone.id}-${index}`;
                    const disabled = saving || !currentMilestoneEditable;

                    return (

                      <li
                        key={itemKey}
                        className={checked ? 'checked' : ''}
                      >

                        <input
                          type="checkbox"
                          id={inputId}
                          checked={checked}
                          disabled={disabled}
                          onChange={(event) =>
                            handleToggleChecklistItem(itemKey, event.target.checked)
                          }
                        />

                        <label htmlFor={inputId}>
                          {requirement}
                        </label>

                        {
                          saving && (
                            <BiLoaderAlt className="project-checklist-saving" aria-label="Saving" />
                          )
                        }

                      </li>

                    );

                  }
                )
              }

            </ul>


            {
              !currentMilestoneEditable && currentMilestone && (
                <p className="project-checklist-readonly-note">
                  {
                    milestoneStatus(currentMilestone) === 'COMPLETED'
                      ? 'This milestone is already completed -- its checklist is read-only.'
                      : 'Complete the earlier milestones to unlock this checklist.'
                  }
                </p>
              )
            }

          </section>


          {/* HINTS */}

          {
            currentMilestone?.hints?.length > 0 && (

              <section className="project-hints-card glass-panel">

                <div className="project-hints-heading">

                  <span>💡</span>

                  <div>

                    <span className="project-section-label">
                      HINTS
                    </span>

                    <p>
                      Use these hints if you get stuck.
                      They are intentionally guidance,
                      not complete solutions.
                    </p>

                  </div>

                </div>


                <ul>

                  {
                    currentMilestone.hints.map(
                      (
                        hint,
                        index
                      ) => (

                        <li
                          key={
                            `${hint}-${index}`
                          }
                        >
                          {hint}
                        </li>

                      )
                    )
                  }

                </ul>

              </section>

            )
          }


          {/* STEP ACTIONS */}

          {stepError && (
            <ErrorMessage
              message={stepError}
              onClose={() => setStepError('')}
            />
          )}

          <section className="project-step-actions">

            <Button
              variant="secondary"
              icon={BiChevronLeft}
              disabled={
                currentMilestoneIndex <= 0 ||
                isCompletingStep
              }
              onClick={
                handlePreviousStep
              }
            >
              Previous Step
            </Button>


            <Button
              variant="primary"
              icon={BiCheckCircle}
              isLoading={isCompletingStep}
              disabled={
                isCompletingStep ||
                !allCurrentRequirementsChecked ||
                !currentMilestoneEditable
              }
              title={
                !allCurrentRequirementsChecked
                  ? 'Check every requirement above before completing this milestone'
                  : undefined
              }
              onClick={
                handleCompleteStep
              }
            >
              Mark Step Complete
            </Button>

          </section>


        </motion.article>

      </section>

    </main>

  );

};


export default ProjectWorkspace;
