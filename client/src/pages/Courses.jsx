import React, { useEffect, useMemo, useState } from 'react';

import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';

import {
  BiBookOpen,
  BiSearch,
  BiChevronRight,
  BiArrowBack,
  BiCheckCircle,
  BiLockAlt,
} from 'react-icons/bi';

import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

import Button from '../components/Button';
import { courseCategories, courses } from '../data/courses';
import api from '../services/api';

import './Courses.css';


// ======================================================
// HELPERS
// ======================================================

const getProgressSummary = (roadmap) => {
  if (!roadmap) {
    return {
      totalTopics: 0,
      completedTopics: 0,
      availableTopics: 0,
      lockedTopics: 0,
      progressPercentage: 0,
    };
  }

  const summary = roadmap.progressSummary || {};

  const topics = Array.isArray(roadmap.topics)
    ? roadmap.topics
    : [];

  const totalTopics =
    summary.totalTopics !== undefined &&
    summary.totalTopics !== null
      ? Number(summary.totalTopics)
      : topics.length;

  const completedTopics =
    summary.completedTopics !== undefined &&
    summary.completedTopics !== null
      ? Number(summary.completedTopics)
      : topics.filter(
          (topic) => topic.status === 'COMPLETED'
        ).length;

  const availableTopics =
    summary.availableTopics !== undefined &&
    summary.availableTopics !== null
      ? Number(summary.availableTopics)
      : topics.filter((topic) =>
          ['AVAILABLE', 'IN_PROGRESS'].includes(
            topic.status
          )
        ).length;

  const lockedTopics =
    summary.lockedTopics !== undefined &&
    summary.lockedTopics !== null
      ? Number(summary.lockedTopics)
      : topics.filter(
          (topic) => topic.status === 'LOCKED'
        ).length;

  const progressPercentage =
    totalTopics > 0
      ? Math.round(
          (completedTopics / totalTopics) * 100
        )
      : 0;

  return {
    totalTopics,
    completedTopics,
    availableTopics,
    lockedTopics,
    progressPercentage,
  };
};


// ======================================================
// FIND NEXT LEARNING TOPIC
// ======================================================

const getNextLearningTopic = (roadmap) => {
  if (!roadmap?.topics?.length) {
    return null;
  }

  return (
    roadmap.topics.find(
      (topic) =>
        topic.status === 'IN_PROGRESS'
    ) ||
    roadmap.topics.find(
      (topic) =>
        topic.status === 'AVAILABLE'
    ) ||
    null
  );
};


// ======================================================
// LOCAL PROGRESS CACHE
// ======================================================

const getCachedProgress = () => {
  try {
    const saved = localStorage.getItem(
      'devmentor-course-progress'
    );

    return saved
      ? JSON.parse(saved)
      : {};
  } catch {
    return {};
  }
};


const saveCachedProgress = (data) => {
  try {
    localStorage.setItem(
      'devmentor-course-progress',
      JSON.stringify(data)
    );
  } catch {
    // Ignore localStorage errors.
  }
};


// ======================================================
// STUDENT ROADMAP
// ======================================================

const StudentRoadmap = ({
  roadmap,
  databaseCourseId,
  courseSlug,
  courseName,
}) => {
  const navigate = useNavigate();

  const { t } = useTranslation();

  const [selectedTopic, setSelectedTopic] =
    useState(null);


  // ====================================================
  // SELECT CURRENT TOPIC
  // ====================================================

  useEffect(() => {
    if (!roadmap?.topics?.length) {
      setSelectedTopic(null);
      return;
    }

    const currentTopic =
      roadmap.topics.find(
        (topic) =>
          topic.status === 'IN_PROGRESS'
      ) ||
      roadmap.topics.find(
        (topic) =>
          topic.status === 'AVAILABLE'
      ) ||
      roadmap.topics.find(
        (topic) =>
          topic.status === 'COMPLETED'
      ) ||
      roadmap.topics[0];

    setSelectedTopic(currentTopic);

  }, [roadmap]);


  // ====================================================
  // EMPTY STATE
  // ====================================================

  if (!roadmap?.topics?.length) {
    return (
      <section
        className="learning-roadmap-container glass-panel"
        style={{
          padding: '24px',
        }}
      >
        <h2>
          {t('learning.roadmap')}
        </h2>

        <p>
          No topics are available yet.
        </p>
      </section>
    );
  }


  const summary =
    getProgressSummary(roadmap);


  // ====================================================
  // LEARNING PROGRESS
  // ====================================================

  const learningProgress =
    selectedTopic?.learningCompleted ||
    selectedTopic?.status === 'COMPLETED'
      ? 100
      : 0;


  // ====================================================
  // PRACTICE ACCESS
  // ====================================================

  const canPractice =
    selectedTopic &&
    selectedTopic.status !== 'LOCKED' &&
    (
      selectedTopic.learningCompleted === true ||
      selectedTopic.status === 'COMPLETED'
    );


  const canReview =
    selectedTopic &&
    selectedTopic.status !== 'LOCKED';


  // ====================================================
  // OPEN TOPIC
  // IMPORTANT:
  // databaseCourseId is used for API/topic routes.
  // courseSlug is passed in state for Back to Roadmap.
  // ====================================================

  const openTopic = (
    topic,
    practice = false
  ) => {
    if (!topic) {
      return;
    }

    if (topic.status === 'LOCKED') {
      return;
    }

    if (
      practice &&
      !topic.learningCompleted &&
      topic.status !== 'COMPLETED'
    ) {
      return;
    }

    const topicPath =
      `/courses/${databaseCourseId}/topics/${topic.id}`;

    navigate(
      practice
        ? `${topicPath}/practice`
        : topicPath,
      {
        state: {
          courseSlug,
          courseName,
          databaseCourseId,
        },
      }
    );
  };


  // ====================================================
  // TOPIC CLICK
  // ====================================================

  const handleTopicClick = (topic) => {
    if (!topic) {
      return;
    }

    if (topic.status === 'LOCKED') {
      return;
    }

    setSelectedTopic(topic);
  };


  // ====================================================
  // STATUS TEXT
  // ====================================================

  const getStatusText = (status) => {
    switch (status) {
      case 'COMPLETED':
        return t('learning.completed');

      case 'IN_PROGRESS':
        return t('learning.inProgress');

      case 'AVAILABLE':
        return t('learning.available');

      case 'LOCKED':
        return t('learning.locked');

      default:
        return status;
    }
  };


  return (
    <motion.div
      className="learning-roadmap-container"
      initial={{
        opacity: 0,
        y: 18,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.45,
      }}
    >

      <h2>
        {t('learning.roadmap')}
      </h2>


      {/* COURSE PROGRESS */}

      <div
        className="glass-panel"
        style={{
          padding: '18px',
          marginBottom: '24px',
        }}
      >

        <div
          className="progress-header"
          style={{
            marginBottom: '10px',
          }}
        >

          <span>
            Course Progress
          </span>

          <strong>
            {summary.completedTopics}
            {' / '}
            {summary.totalTopics}
            {' topics • '}
            {summary.progressPercentage}%
          </strong>

        </div>


        <div className="progress-bar">

          <motion.div
            className="progress-fill"
            initial={{
              width: 0,
            }}
            animate={{
              width:
                `${summary.progressPercentage}%`,
            }}
            transition={{
              duration: 0.8,
            }}
          />

        </div>

      </div>


      <div className="roadmap-content">


        {/* LEFT ROADMAP */}

        <div className="roadmap-left">

          <div className="roadmap-list">

            {roadmap.topics.map(
              (topic, index) => {

                const isCurrent =
                  topic.id ===
                  selectedTopic?.id;

                const statusClass =
                  topic.status === 'AVAILABLE'
                    ? 'current'
                    : topic.status.toLowerCase();


                return (

                  <motion.button
                    key={topic.id}
                    type="button"
                    disabled={
                      topic.status === 'LOCKED'
                    }
                    className={`
                      roadmap-node
                      ${isCurrent ? 'active' : ''}
                      ${statusClass}
                    `}
                    onClick={() =>
                      handleTopicClick(topic)
                    }
                    aria-label={
                      `${topic.order}. ${topic.title}`
                    }
                    initial={{
                      opacity: 0,
                      x: -12,
                    }}
                    animate={{
                      opacity: 1,
                      x: 0,
                    }}
                    transition={{
                      delay:
                        index * 0.03,
                    }}
                  >

                    <div className="node-indicator">

                      {topic.status ===
                      'COMPLETED' ? (

                        <BiCheckCircle
                          className="check-icon"
                        />

                      ) : topic.status ===
                      'LOCKED' ? (

                        <BiLockAlt
                          className="lock-icon"
                        />

                      ) : (

                        <span className="node-number">
                          {topic.order}
                        </span>

                      )}

                    </div>


                    <div className="node-label">
                      {topic.title}
                    </div>

                  </motion.button>

                );

              }
            )}

          </div>

        </div>


        {/* RIGHT TOPIC PANEL */}

        <div className="roadmap-right">

          {selectedTopic && (

            <motion.div
              className="topic-panel glass-panel"
              key={selectedTopic.id}
              initial={{
                opacity: 0,
                x: 12,
              }}
              animate={{
                opacity: 1,
                x: 0,
              }}
              transition={{
                duration: 0.3,
              }}
            >

              <h3>
                {selectedTopic.module?.name ||
                  'Module'}
              </h3>


              <div className="topic-title">
                {selectedTopic.title}
              </div>


              <div className="topic-progress">


                {/* LEARNING PROGRESS */}

                <div className="progress-item">

                  <div className="progress-header">

                    <span>
                      {t(
                        'learning.learningProgress'
                      )}:
                    </span>

                    <span className="progress-value">
                      {learningProgress}%
                    </span>

                  </div>


                  <div className="progress-bar">

                    <motion.div
                      className="progress-fill"
                      initial={{
                        width: 0,
                      }}
                      animate={{
                        width:
                          `${learningProgress}%`,
                      }}
                      transition={{
                        duration: 0.5,
                      }}
                    />

                  </div>

                </div>


                {/* STATUS */}

                <div className="progress-item">

                  <div className="progress-header">

                    <span>
                      {t(
                        'learning.status'
                      )}:
                    </span>

                    <span className="progress-value">
                      {getStatusText(
                        selectedTopic.status
                      )}
                    </span>

                  </div>

                </div>

              </div>


              {/* ACTIONS */}

              <div className="topic-actions">

                <Button
                  variant="primary"
                  size="medium"
                  disabled={!canPractice}
                  onClick={() =>
                    openTopic(
                      selectedTopic,
                      true
                    )
                  }
                >
                  {t(
                    'learning.continuePractice'
                  )}
                </Button>


                <Button
                  variant="secondary"
                  size="medium"
                  disabled={!canReview}
                  onClick={() =>
                    openTopic(
                      selectedTopic
                    )
                  }
                >
                  {t('learning.review')}
                </Button>

              </div>


              {!canPractice &&
                selectedTopic.status !==
                  'LOCKED' && (

                <p
                  style={{
                    marginTop: '14px',
                    opacity: 0.7,
                    fontSize: '14px',
                  }}
                >
                  Complete the learning section
                  to unlock practice.
                </p>

              )}

            </motion.div>

          )}

        </div>

      </div>

    </motion.div>
  );
};


// ======================================================
// COURSES PAGE
// ======================================================

const Courses = () => {

  const {
    courseId: routeCourseId,
  } = useParams();

  const navigate = useNavigate();

  const [
    searchParams,
    setSearchParams,
  ] = useSearchParams();

  const { t } =
    useTranslation();


  // ====================================================
  // CATALOG STATE
  // ====================================================

  const [
    activeCategory,
    setActiveCategory,
  ] = useState(
    searchParams.get('category') ||
      'All'
  );

  const [
    searchTerm,
    setSearchTerm,
  ] = useState(
    searchParams.get('search') ||
      ''
  );


  // ====================================================
  // DATABASE STATE
  // ====================================================

  const [
    databaseCourses,
    setDatabaseCourses,
  ] = useState([]);

  const [
    courseProgressMap,
    setCourseProgressMap,
  ] = useState(
    getCachedProgress()
  );

  const [
    studentRoadmap,
    setStudentRoadmap,
  ] = useState(null);

  const [
    databaseCourseId,
    setDatabaseCourseId,
  ] = useState(null);

  const [
    loadingCourse,
    setLoadingCourse,
  ] = useState(false);

  const [
    enrollError,
    setEnrollError,
  ] = useState('');

  const [
    enrolling,
    setEnrolling,
  ] = useState(false);


  // ====================================================
  // SELECTED STATIC COURSE
  // ====================================================

  const selectedCourse =
    courses.find(
      (course) =>
        course.id === routeCourseId
    ) || null;


  // ====================================================
  // URL SEARCH PARAMS
  // ====================================================

  useEffect(() => {

    const nextParams =
      new URLSearchParams();

    if (
      activeCategory !== 'All'
    ) {
      nextParams.set(
        'category',
        activeCategory
      );
    }

    if (searchTerm.trim()) {
      nextParams.set(
        'search',
        searchTerm.trim()
      );
    }

    setSearchParams(
      nextParams,
      {
        replace: true,
      }
    );

  }, [
    activeCategory,
    searchTerm,
    setSearchParams,
  ]);


  // ====================================================
  // SEO
  // ====================================================

  useEffect(() => {

    document.title =
      'Course Catalog | DevMentor AI';

    const metaDescription =
      document.querySelector(
        'meta[name="description"]'
      );

    if (metaDescription) {

      metaDescription.setAttribute(
        'content',
        'Explore DevMentor AI courses and track your learning progress.'
      );

    }

  }, []);


  // ====================================================
  // LOAD DATABASE COURSES
  // ====================================================

  useEffect(() => {

    const loadDatabaseCourses =
      async () => {

        try {

          const response =
            await api.get('/courses');

          const data =
            response.data?.data || [];

          setDatabaseCourses(data);

        } catch (error) {

          console.error(
            'Unable to load courses:',
            error
          );

          setDatabaseCourses([]);

        }

      };

    loadDatabaseCourses();

  }, []);


  // ====================================================
  // LOAD SELECTED COURSE
  // ====================================================

  useEffect(() => {

    const loadCourseData =
      async () => {

        if (!selectedCourse) {
          return;
        }

        if (!databaseCourses.length) {
          return;
        }

        setLoadingCourse(true);
        setEnrollError('');
        setStudentRoadmap(null);
        setDatabaseCourseId(null);

        try {

          const databaseCourse =
            databaseCourses.find(
              (course) =>
                course.title ===
                (selectedCourse.dbTitle || selectedCourse.title)
            );

          if (!databaseCourse) {

            setEnrollError(
              'This course is not available in the database.'
            );

            return;
          }


          setDatabaseCourseId(
            databaseCourse.id
          );


          try {

            const roadmapResponse =
              await api.get(
                `/courses/${databaseCourse.id}/roadmap`
              );

            const roadmap =
              roadmapResponse.data?.data ||
              null;

            setStudentRoadmap(
              roadmap
            );


            if (roadmap) {

              const summary =
                getProgressSummary(
                  roadmap
                );

              setCourseProgressMap(
                (previous) => {

                  const updated = {
                    ...previous,
                    [selectedCourse.id]:
                      summary,
                  };

                  saveCachedProgress(
                    updated
                  );

                  return updated;
                }
              );

            }

          } catch (error) {

            const status =
              error?.response?.status;

            if (
              status !== 403 &&
              status !== 404
            ) {

              setEnrollError(
                error?.response?.data
                  ?.message ||
                'Unable to load your roadmap.'
              );

            }

            setStudentRoadmap(null);

          }

        } catch (error) {

          setEnrollError(
            error?.response?.data
              ?.message ||
            'Unable to load course data.'
          );

        } finally {

          setLoadingCourse(false);

        }

      };


    if (
      routeCourseId &&
      databaseCourses.length
    ) {
      loadCourseData();
    }

  }, [
    routeCourseId,
    selectedCourse,
    databaseCourses,
  ]);


  // ====================================================
  // ENROLL COURSE
  // ====================================================

  const enroll = async () => {

    if (!databaseCourseId) {
      return;
    }

    setEnrolling(true);
    setEnrollError('');

    try {

      await api.post(
        `/courses/${databaseCourseId}/enroll`
      );


      const roadmapResponse =
        await api.get(
          `/courses/${databaseCourseId}/roadmap`
        );

      const roadmap =
        roadmapResponse.data?.data ||
        null;

      setStudentRoadmap(
        roadmap
      );


      if (
        roadmap &&
        selectedCourse
      ) {

        const summary =
          getProgressSummary(
            roadmap
          );

        setCourseProgressMap(
          (previous) => {

            const updated = {
              ...previous,
              [selectedCourse.id]:
                summary,
            };

            saveCachedProgress(
              updated
            );

            return updated;
          }
        );

      }

    } catch (error) {

      setEnrollError(
        error?.response?.data?.message ||
        error?.message ||
        'Unable to enroll in this course.'
      );

    } finally {

      setEnrolling(false);

    }

  };


  // ====================================================
  // CONTINUE COURSE
  // ====================================================

  const continueCourse = async (
    course
  ) => {

    const databaseCourse =
      databaseCourses.find(
        (item) =>
          item.title === (course.dbTitle || course.title)
      );


    if (!databaseCourse) {

      navigate(
        `/courses/${course.id}`
      );

      return;
    }


    try {

      const response =
        await api.get(
          `/courses/${databaseCourse.id}/roadmap`
        );

      const roadmap =
        response.data?.data;

      const nextTopic =
        getNextLearningTopic(
          roadmap
        );


      if (nextTopic) {

        navigate(
          `/courses/${databaseCourse.id}/topics/${nextTopic.id}`,
          {
            state: {
              courseSlug:
                course.id,
              courseName:
                course.title,
              databaseCourseId:
                databaseCourse.id,
            },
          }
        );

        return;
      }


      navigate(
        `/courses/${course.id}`
      );

    } catch (error) {

      const status =
        error?.response?.status;

      if (
        status === 403 ||
        status === 404
      ) {

        navigate(
          `/courses/${course.id}`
        );

        return;
      }

      console.error(
        'Unable to continue course:',
        error
      );

      navigate(
        `/courses/${course.id}`
      );

    }

  };


  // ====================================================
  // FILTER COURSES
  // ====================================================

  const filteredCourses =
    useMemo(() => {

      const safeSearch =
        searchTerm
          .trim()
          .toLowerCase();

      return courses.filter(
        (course) => {

          const matchesCategory =
            activeCategory === 'All' ||
            course.category ===
              activeCategory;

          const matchesSearch =
            !safeSearch ||

            course.title
              .toLowerCase()
              .includes(
                safeSearch
              ) ||

            course.description
              .toLowerCase()
              .includes(
                safeSearch
              ) ||

            course.summary
              .toLowerCase()
              .includes(
                safeSearch
              ) ||

            course.category
              .toLowerCase()
              .includes(
                safeSearch
              );


          return (
            matchesCategory &&
            matchesSearch
          );

        }
      );

    }, [
      activeCategory,
      searchTerm,
    ]);


  // ====================================================
  // FEATURED COURSE
  // ====================================================

  const featuredCourse =
    courses.find(
      (course) =>
        course.featured
    ) || courses[0];


  // ====================================================
  // INVALID COURSE
  // ====================================================

  if (
    routeCourseId &&
    !selectedCourse
  ) {

    return (
      <div className="container catalog-shell animate-slide-up">

        <div className="glass-panel catalog-invalid">

          <h1>
            Course not found
          </h1>

          <p>
            The course you requested is not currently available in this catalog.
          </p>

          <Link to="/courses">

            <Button
              variant="primary"
              size="medium"
              icon={BiArrowBack}
              iconPosition="left"
            >
              Back to catalog
            </Button>

          </Link>

        </div>

      </div>
    );

  }


  // ====================================================
  // COURSE DETAIL PAGE
  // ====================================================

  if (
    routeCourseId &&
    selectedCourse
  ) {

    const summary =
      getProgressSummary(
        studentRoadmap
      );

    const displayedProgress =
      studentRoadmap
        ? summary.progressPercentage
        : 0;


    return (
      <motion.div
        className="container catalog-shell animate-slide-up"
        initial={{
          opacity: 0,
          y: 16,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 0.4,
        }}
      >

        <div className="catalog-page">


          {/* COURSE OVERVIEW */}

          <div className="glass-panel course-detail-panel">

            <div
              className={`
                featured-art
                ${selectedCourse.accent}
              `}
              aria-hidden="true"
            >

              <span className="featured-label">
                Course overview
              </span>

              <div className="featured-visual">

                {selectedCourse.title
                  .slice(0, 2)
                  .toUpperCase()}

              </div>

            </div>


            <div className="course-detail-content">

              <div className="featured-meta">

                <span className="pill">
                  {selectedCourse.category}
                </span>

                <span className="pill">
                  {selectedCourse.difficulty}
                </span>

              </div>


              <h1>
                {selectedCourse.title}
              </h1>


              <p>
                {selectedCourse.summary}
              </p>


              <div className="course-stats compact-grid">

                <div className="stat-box">

                  <strong>
                    {summary.totalTopics ||
                      selectedCourse.lessons}
                  </strong>

                  <span>
                    Lessons
                  </span>

                </div>


                <div className="stat-box">

                  <strong>
                    {selectedCourse.challenges}
                  </strong>

                  <span>
                    Challenges
                  </span>

                </div>


                <div className="stat-box">

                  <strong>
                    {displayedProgress}%
                  </strong>

                  <span>
                    Progress
                  </span>

                </div>

              </div>


              {studentRoadmap && (

                <div
                  style={{
                    marginTop: '16px',
                  }}
                >

                  <div
                    className="progress-header"
                    style={{
                      marginBottom: '8px',
                    }}
                  >

                    <span>

                      {summary.completedTopics}
                      {' / '}
                      {summary.totalTopics}
                      {' topics completed'}

                    </span>

                    <strong>
                      {summary.progressPercentage}%
                    </strong>

                  </div>


                  <div className="progress-bar">

                    <motion.div
                      className="progress-fill"
                      initial={{
                        width: 0,
                      }}
                      animate={{
                        width:
                          `${summary.progressPercentage}%`,
                      }}
                      transition={{
                        duration: 0.8,
                      }}
                    />

                  </div>

                </div>

              )}


              {/* ACTIONS */}

              <div className="featured-actions">

                <Link to="/courses">

                  <Button
                    variant="secondary"
                    size="medium"
                    icon={BiArrowBack}
                    iconPosition="left"
                  >
                    Back to catalog
                  </Button>

                </Link>


                <Link
                  to={`/mentor?course=${encodeURIComponent(
                    selectedCourse.id
                  )}`}
                >

                  <Button
                    variant="primary"
                    size="medium"
                    icon={BiBookOpen}
                    iconPosition="right"
                  >
                    Ask AI Mentor
                  </Button>

                </Link>


                {!studentRoadmap &&
                  databaseCourseId && (

                  <Button
                    variant="secondary"
                    size="medium"
                    onClick={enroll}
                    disabled={enrolling}
                  >

                    {enrolling
                      ? 'Enrolling...'
                      : t(
                        'learning.enroll'
                      )}

                  </Button>

                )}

              </div>


              {enrollError && (

                <p
                  role="alert"
                  style={{
                    marginTop: '12px',
                  }}
                >
                  {enrollError}
                </p>

              )}

            </div>

          </div>


          {/* ROADMAP */}

          {loadingCourse ? (

            <section
              className="learning-roadmap-container glass-panel"
              style={{
                padding: '24px',
              }}
            >
              Loading your learning roadmap...
            </section>

          ) : studentRoadmap ? (

            <StudentRoadmap
              roadmap={studentRoadmap}
              databaseCourseId={databaseCourseId}
              courseSlug={routeCourseId}
              courseName={selectedCourse.title}
            />

          ) : (

            <section
              className="learning-roadmap-container glass-panel"
              style={{
                padding: '24px',
              }}
            >

              <h2>
                {t(
                  'learning.roadmap'
                )}
              </h2>

              <p>
                Enroll in this course to create your personal learning roadmap.
              </p>

            </section>

          )}

        </div>

      </motion.div>
    );

  }


  // ====================================================
  // COURSE CATALOG
  // ====================================================

  return (

    <motion.div
      className="container catalog-shell animate-slide-up"
      initial={{
        opacity: 0,
        y: 16,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.4,
      }}
    >

      <div className="catalog-page">


        {/* HERO */}

        <header className="catalog-hero glass-panel">

          <div className="catalog-heading-block">

            <p className="eyebrow">
              Learning paths
            </p>

            <h1>
              Choose your next skill path
            </h1>

            <p>
              Build real-world frontend,
              backend, full stack, and AI
              fundamentals with guided
              practice and mentor support.
            </p>

          </div>


          <label
            className="catalog-search-wrap"
            aria-label="Course search"
          >

            <BiSearch className="search-icon" />

            <input
              type="search"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(
                  event.target.value
                )
              }
              placeholder="Search courses"
              aria-label="Search courses"
            />

          </label>

        </header>


        {/* FEATURED COURSE */}

        <section
          className="glass-panel featured-panel"
          aria-labelledby="featured-course-title"
        >

          <div
            className={`
              featured-art
              ${featuredCourse.accent}
            `}
            aria-hidden="true"
          >

            <span className="featured-label">
              Featured track
            </span>

            <div className="featured-visual">

              {featuredCourse.title
                .slice(0, 2)
                .toUpperCase()}

            </div>

          </div>


          <div className="featured-detail">

            <div className="featured-meta">

              <span className="pill">
                {featuredCourse.category}
              </span>

              <span className="pill">
                {featuredCourse.difficulty}
              </span>

            </div>


            <h2 id="featured-course-title">
              {featuredCourse.title}
            </h2>


            <p>
              {featuredCourse.summary}
            </p>


            <div className="featured-actions">

              <Button
                variant="primary"
                size="medium"
                icon={BiChevronRight}
                iconPosition="right"
                onClick={() =>
                  continueCourse(
                    featuredCourse
                  )
                }
              >

                {(courseProgressMap[
                  featuredCourse.id
                ]?.progressPercentage || 0) >
                0
                  ? 'Continue Learning'
                  : 'Start Learning'}

              </Button>


              <Link
                to={`/mentor?course=${encodeURIComponent(
                  featuredCourse.id
                )}`}
              >

                <Button
                  variant="secondary"
                  size="medium"
                  icon={BiBookOpen}
                  iconPosition="right"
                >
                  Ask AI Mentor
                </Button>

              </Link>

            </div>

          </div>

        </section>


        {/* CATEGORY FILTER */}

        <section aria-label="Course categories">

          <div className="catalog-filters">

            {courseCategories.map(
              (category) => (

                <button
                  key={category}
                  type="button"
                  className={`
                    filter-button
                    ${
                      activeCategory ===
                      category
                        ? 'active'
                        : ''
                    }
                  `}
                  onClick={() =>
                    setActiveCategory(
                      category
                    )
                  }
                  aria-pressed={
                    activeCategory ===
                    category
                  }
                >

                  {category}

                </button>

              )
            )}

          </div>

        </section>


        {/* COURSE LIST */}

        <section
          aria-labelledby="course-list-heading"
        >

          <h2
            id="course-list-heading"
            style={{
              marginBottom: '18px',
            }}
          >
            Course catalog
          </h2>


          {filteredCourses.length ? (

            <div className="course-grid">

              {filteredCourses.map(
                (
                  course,
                  index
                ) => {

                  const progressData =
                    courseProgressMap[
                      course.id
                    ];

                  const progress =
                    progressData
                      ?.progressPercentage ||
                    0;

                  const isEnrolled =
                    Boolean(
                      progressData
                    );


                  return (

                    <motion.article
                      key={course.id}
                      className="
                        course-card
                        glass-panel
                      "
                      aria-label={
                        `${course.title} course card`
                      }
                      initial={{
                        opacity: 0,
                        y: 16,
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                      }}
                      transition={{
                        delay:
                          index * 0.05,
                      }}
                      whileHover={{
                        y: -4,
                      }}
                    >

                      <div
                        className={`
                          course-art
                          ${course.accent}
                        `}
                        aria-hidden="true"
                      >

                        {course.title
                          .slice(0, 2)
                          .toUpperCase()}

                      </div>


                      <div className="course-card-header">

                        <h3>
                          {course.title}
                        </h3>

                        <span className="difficulty">
                          {course.difficulty}
                        </span>

                      </div>


                      <p>
                        {course.description}
                      </p>


                      <div className="course-stats">

                        <div className="stat-box">

                          <strong>
                            {progressData
                              ?.totalTopics ||
                              course.lessons}
                          </strong>

                          <span>
                            Lessons
                          </span>

                        </div>


                        <div className="stat-box">

                          <strong>
                            {course.challenges}
                          </strong>

                          <span>
                            Challenges
                          </span>

                        </div>


                        <div className="stat-box">

                          <strong>
                            {progress}%
                          </strong>

                          <span>
                            Progress
                          </span>

                        </div>

                      </div>


                      <div className="course-footer">

                        <div
                          style={{
                            flex: 1,
                          }}
                        >

                          <div className="progress-label">

                            {isEnrolled
                              ? `${progressData.completedTopics} / ${progressData.totalTopics} completed`
                              : 'Not started'}

                          </div>


                          <div
                            className="progress-inline"
                            aria-label={
                              `${course.title} progress`
                            }
                          >

                            <motion.span
                              initial={{
                                width: 0,
                              }}
                              animate={{
                                width:
                                  `${progress}%`,
                              }}
                              transition={{
                                duration: 0.7,
                              }}
                            />

                          </div>

                        </div>


                        <Button
                          variant="secondary"
                          size="small"
                          icon={BiChevronRight}
                          iconPosition="right"
                          onClick={() => {

                            if (
                              isEnrolled
                            ) {

                              continueCourse(
                                course
                              );

                            } else {

                              navigate(
                                `/courses/${course.id}`
                              );

                            }

                          }}
                        >

                          {isEnrolled
                            ? 'Continue Learning'
                            : 'Start Learning'}

                        </Button>

                      </div>

                    </motion.article>

                  );

                }
              )}

            </div>

          ) : (

            <div className="catalog-empty glass-panel">

              No courses match your search or filter selection.

            </div>

          )}

        </section>

      </div>

    </motion.div>

  );

};


export default Courses;