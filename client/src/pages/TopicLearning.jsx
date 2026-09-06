import React, {
  useCallback,
  useEffect,
  useMemo,
  useState
} from 'react';

import {
  useLocation,
  useNavigate,
  useParams
} from 'react-router-dom';

import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

import {
  BiArrowBack,
  BiBookOpen,
  BiBot,
  BiCheckCircle,
  BiChevronRight,
  BiLockAlt,
  BiTimeFive
} from 'react-icons/bi';

import Button from '../components/Button';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

import { useAuth } from '../context/AuthContext';

import {
  courses,
  getTopicLessonContent
} from '../data/courses';

import api from '../services/api';

import './TopicLearning.css';


const statusTranslationKey = {
  AVAILABLE: 'available',
  IN_PROGRESS: 'inProgress',
  COMPLETED: 'completed'
};


// ==================================================
// GET FRONTEND COURSE SLUG
// ==================================================

const getCourseSlugFromData = ({
  courseId,
  courseName,
  locationState
}) => {

  // First priority:
  // Navigation state from Courses page
  if (locationState?.courseSlug) {
    return locationState.courseSlug;
  }


  // Check if courseId itself is a frontend course slug
  const courseById = courses.find(
    (course) =>
      String(course.id) === String(courseId)
  );

  if (courseById) {
    return courseById.id;
  }


  // Match using course name
  if (courseName) {

    const normalizedCourseName =
      courseName?.toLowerCase().trim();

    const courseByName = courses.find(
      (course) =>
        course.title?.toLowerCase().trim() === normalizedCourseName ||
        course.dbTitle?.toLowerCase().trim() === normalizedCourseName
    );

    if (courseByName) {
      return courseByName.id;
    }

  }


  return null;
};


const TopicLearning = () => {

  const {
    courseId,
    topicId
  } = useParams();


  const navigate = useNavigate();
  const location = useLocation();

  const { user } = useAuth();

  const {
    t,
    i18n
  } = useTranslation();


  // ==================================================
  // STATE
  // ==================================================

  const [
    lesson,
    setLesson
  ] = useState(null);


  const [
    roadmap,
    setRoadmap
  ] = useState(null);


  const [
    loading,
    setLoading
  ] = useState(true);


  const [
    error,
    setError
  ] = useState('');


  const [
    isLocked,
    setIsLocked
  ] = useState(false);


  const [
    isCompleting,
    setIsCompleting
  ] = useState(false);


  // ==================================================
  // LANGUAGE PREFERENCE
  // ==================================================

  useEffect(() => {

    const language =
      user?.languagePreference;


    if (
      language &&
      ['en', 'ta', 'hi'].includes(language)
    ) {

      i18n.changeLanguage(
        language
      );

    }

  }, [
    i18n,
    user?.languagePreference
  ]);


  // ==================================================
  // COURSE NAME
  // ==================================================

  const courseName =
    lesson?.topic?.course?.title ||
    roadmap?.course?.title ||
    location.state?.courseName ||
    '';


  // ==================================================
  // COURSE SLUG
  //
  // DB course ID and frontend course slug
  // are different.
  // ==================================================

  const courseSlug = useMemo(() => {

    return getCourseSlugFromData({
      courseId,
      courseName,
      locationState:
        location.state
    });

  }, [
    courseId,
    courseName,
    location.state
  ]);


  // ==================================================
  // ROADMAP PATH
  // ==================================================

  const getRoadmapPath =
    useCallback(() => {

      if (courseSlug) {

        return `/courses/${courseSlug}`;

      }


      // Last fallback
      return `/courses/${courseId}`;

    }, [
      courseSlug,
      courseId
    ]);


  // ==================================================
  // BACK TO ROADMAP
  // ==================================================

  const handleBackToRoadmap =
    useCallback(() => {

      navigate(
        getRoadmapPath(),
        {
          replace: false,
          state: {
            courseSlug,
            courseName
          }
        }
      );

    }, [
      navigate,
      getRoadmapPath,
      courseSlug,
      courseName
    ]);


  // ==================================================
  // LOAD LESSON
  // ==================================================

  const loadLesson =
    useCallback(async () => {

      try {

        setLoading(true);

        setError('');

        setIsLocked(false);


        const [
          topicResponse,
          roadmapResponse
        ] =
          await Promise.all([
            api.get(
              `/progress/topics/${topicId}`
            ),

            api.get(
              `/courses/${courseId}/roadmap`
            )
          ]);


        let topicProgress =
          topicResponse.data?.data;


        const studentRoadmap =
          roadmapResponse.data?.data;


        // ==============================================
        // VALIDATE
        // ==============================================

        if (
          !topicProgress?.topic
        ) {

          throw new Error(
            t('learning.topicNotFound')
          );

        }


        if (
          !studentRoadmap?.topics
        ) {

          throw new Error(
            t('learning.topicNotFound')
          );

        }


        // ==============================================
        // VALIDATE COURSE
        // ==============================================

        const topicCourseId =
          topicProgress
            .topic
            .course?.id ||
          topicProgress
            .topic
            .course?._id;


        if (
          topicCourseId &&
          String(
            topicCourseId
          ) !== String(
            courseId
          )
        ) {

          throw new Error(
            t('learning.topicNotFound')
          );

        }


        // ==============================================
        // LOCKED TOPIC
        // ==============================================

        if (
          topicProgress.status ===
          'LOCKED'
        ) {

          setRoadmap(
            studentRoadmap
          );

          setIsLocked(true);

          return;

        }


        // ==============================================
        // START AVAILABLE TOPIC
        // ==============================================

        if (
          topicProgress.status ===
          'AVAILABLE'
        ) {

          const startedResponse =
            await api.post(
              `/progress/topics/${topicId}/start`
            );


          topicProgress =
            startedResponse.data?.data ||
            topicProgress;

        }


        // ==============================================
        // SAVE DATA
        // ==============================================

        setLesson(
          topicProgress
        );


        setRoadmap(
          studentRoadmap
        );


      } catch (
        requestError
      ) {

        console.error(
          'Topic learning load failed:',
          requestError
        );


        const status =
          requestError
            ?.response
            ?.status ||
          requestError
            ?.status;


        const message =
          requestError
            ?.response
            ?.data
            ?.message ||
          requestError
            ?.message ||
          '';


        // Locked topic
        if (
          status === 403 &&
          /locked/i.test(
            message
          )
        ) {

          setIsLocked(true);

        } else {

          setError(
            message ||
            t('learning.error')
          );

        }

      } finally {

        setLoading(false);

      }

    }, [
      courseId,
      topicId,
      t
    ]);


  // ==================================================
  // LOAD ON COURSE/TOPIC CHANGE
  // ==================================================

  useEffect(() => {

    loadLesson();

  }, [
    loadLesson
  ]);


  // ==================================================
  // CURRENT ROADMAP TOPIC
  // ==================================================

  const currentRoadmapTopic =
    useMemo(() => {

      if (
        !roadmap?.topics
      ) {

        return null;

      }


      return (
        roadmap.topics.find(
          (topic) =>
            String(
              topic.id
            ) ===
            String(
              topicId
            )
        ) ||
        roadmap.topics.find(
          (topic) =>
            String(
              topic._id
            ) ===
            String(
              topicId
            )
        ) ||
        null
      );

    }, [
      roadmap,
      topicId
    ]);


  // ==================================================
  // LESSON CONTENT
  // ==================================================

  const content =
    lesson
      ? getTopicLessonContent({
          courseTitle:
            courseName,

          topicTitle:
            lesson.topic.title,

          difficulty:
            roadmap?.course?.difficulty ||
            lesson?.topic?.difficulty
        })
      : null;


  // ==================================================
  // LOCALIZED CONTENT
  // ==================================================

  const localizedContent =
    content?.translations?.[
      i18n.language
    ] ||
    content;


  // ==================================================
  // LEARNING COMPLETED
  // ==================================================

  const learningCompleted =
    Boolean(
      lesson?.learningCompleted
    );


  // ==================================================
  // ESTIMATED TIME
  //
  // IMPORTANT FIX:
  // Removed static lesson content fallback.
  //
  // Earlier:
  // localizedContent?.estimatedMinutes
  //
  // That was causing the same "18 minutes"
  // to appear for every topic.
  // ==================================================

  const estimatedMinutes =
    lesson?.topic?.estimatedMinutes ??
    lesson?.topic?.duration ??
    currentRoadmapTopic?.estimatedMinutes ??
    currentRoadmapTopic?.duration ??
    null;


  // ==================================================
  // PAGE TITLE
  // ==================================================

  useEffect(() => {

    if (
      !lesson ||
      !localizedContent
    ) {
      return;
    }


    document.title =
      `${lesson.topic.title} | ${courseName} | DevMentor AI`;


    const metaDescription =
      document.querySelector(
        'meta[name="description"]'
      );


    if (
      metaDescription
    ) {

      metaDescription.setAttribute(
        'content',
        localizedContent.description ||
        ''
      );

    }

  }, [
    lesson,
    localizedContent,
    courseName
  ]);


  // ==================================================
  // COMPLETE LEARNING
  // ==================================================

  const completeLearning =
    async () => {

      try {

        setIsCompleting(true);

        setError('');


        const response =
          await api.post(
            `/progress/topics/${topicId}/complete-learning`
          );


        const updatedLesson =
          response.data?.data;


        if (
          updatedLesson
        ) {

          setLesson(
            updatedLesson
          );

        }


        // Refresh roadmap
        const roadmapResponse =
          await api.get(
            `/courses/${courseId}/roadmap`
          );


        setRoadmap(
          roadmapResponse
            .data
            ?.data ||
          null
        );


      } catch (
        requestError
      ) {

        console.error(
          'Complete learning failed:',
          requestError
        );


        setError(
          requestError
            ?.response
            ?.data
            ?.message ||
          requestError
            ?.message ||
          t('learning.error')
        );


      } finally {

        setIsCompleting(false);

      }

    };


  // ==================================================
  // CONTINUE PRACTICE
  // ==================================================

  const handleContinuePractice =
    () => {

      if (
        !learningCompleted
      ) {
        return;
      }


      navigate(
        `/courses/${courseId}/topics/${topicId}/practice`,
        {
          state: {
            courseSlug,
            courseName,
            topicName:
              lesson?.topic?.title
          }
        }
      );

    };


  // ==================================================
  // LOADING
  // ==================================================

  if (
    loading
  ) {

    return (

      <div className="topic-learning-state container">

        <Loading
          size="large"
          label={
            t(
              'learning.loading'
            )
          }
        />

      </div>

    );

  }


  // ==================================================
  // LOCKED
  // ==================================================

  if (
    isLocked
  ) {

    return (

      <main
        className="topic-learning-state container"
        aria-labelledby="locked-topic-title"
      >

        <section className="topic-state-card glass-panel">

          <BiLockAlt
            className="topic-state-icon"
          />


          <h1
            id="locked-topic-title"
          >

            {
              t(
                'learning.locked'
              )
            }

          </h1>


          <p>

            {
              t(
                'learning.completeLearningFirst'
              )
            }

          </p>


          <Button
            variant="primary"
            icon={BiArrowBack}
            onClick={
              handleBackToRoadmap
            }
          >

            {
              t(
                'learning.backToRoadmap'
              )
            }

          </Button>

        </section>

      </main>

    );

  }


  // ==================================================
  // ERROR
  // ==================================================

  if (
    error ||
    !lesson ||
    !localizedContent
  ) {

    return (

      <main className="topic-learning-state container">

        <section className="topic-state-card glass-panel">

          <ErrorMessage
            message={
              error ||
              t(
                'learning.topicNotFound'
              )
            }
          />


          <div
            style={{
              display: 'flex',
              gap: '12px',
              flexWrap: 'wrap'
            }}
          >

            <Button
              variant="secondary"
              onClick={
                handleBackToRoadmap
              }
              icon={BiArrowBack}
            >

              {
                t(
                  'learning.backToRoadmap'
                )
              }

            </Button>


            <Button
              variant="primary"
              onClick={
                loadLesson
              }
            >

              {
                t(
                  'learning.retry'
                )
              }

            </Button>

          </div>

        </section>

      </main>

    );

  }


  // ==================================================
  // STATUS LABEL
  // ==================================================

  const statusLabel =
    t(
      `learning.${
        statusTranslationKey[
          lesson.status
        ] || 'current'
      }`
    );


  // ==================================================
  // PAGE
  // ==================================================

  return (

    <main className="topic-learning-shell container">

      <motion.article
        initial={{
          opacity: 0,
          y: 14
        }}
        animate={{
          opacity: 1,
          y: 0
        }}
        transition={{
          duration: 0.28
        }}
        className="topic-learning-page"
      >


        {/* BREADCRUMB */}

        <nav
          className="topic-breadcrumb"
          aria-label="Breadcrumb"
        >

          <button
            type="button"
            onClick={() =>
              navigate('/courses')
            }
          >

            {
              t(
                'learning.courses'
              )
            }

          </button>


          <span>/</span>


          <button
            type="button"
            onClick={
              handleBackToRoadmap
            }
          >

            {courseName}

          </button>


          <span>/</span>


          <button
            type="button"
            onClick={
              handleBackToRoadmap
            }
          >

            {
              t(
                'learning.roadmap'
              )
            }

          </button>


          <span>/</span>


          <span
            aria-current="page"
          >

            {
              lesson.topic.title
            }

          </span>

        </nav>


        {/* HEADER */}

        <header className="topic-header glass-panel">

          <div className="topic-header-main">

            <span className="topic-number">

              {
                t(
                  'learning.topic'
                )
              }

              {' '}

              {
                currentRoadmapTopic?.order ||
                lesson.topic.order
              }

            </span>


            <h1>

              {
                lesson.topic.title
              }

            </h1>


            <p>

              {
                localizedContent.description
              }

            </p>

          </div>


          <div className="topic-header-meta">


            {localizedContent.difficulty && (

              <span className="pill">

                {
                  localizedContent.difficulty
                }

              </span>

            )}


            {/* ESTIMATED TIME */}

            {estimatedMinutes !== null &&
              Number(
                estimatedMinutes
              ) > 0 && (

              <span className="pill">

                <BiTimeFive />

                {' '}

                {
                  t(
                    'learning.estimatedTime',
                    {
                      minutes:
                        estimatedMinutes
                    }
                  )
                }

              </span>

            )}


            <span
              className={
                `topic-status status-${
                  String(
                    lesson.status
                  ).toLowerCase()
                }`
              }
            >

              {
                statusLabel
              }

            </span>

          </div>

        </header>


        {/* LEARNING OBJECTIVES */}

        <section
          className="topic-objectives glass-panel"
          aria-labelledby="objectives-title"
        >

          <h2
            id="objectives-title"
          >

            {
              t(
                'learning.learningObjectives'
              )
            }

          </h2>


          <ul>

            {
              localizedContent
                .objectives
                ?.map(
                  (objective) => (

                    <li
                      key={objective}
                    >

                      <BiCheckCircle />

                      {objective}

                    </li>

                  )
                )
            }

          </ul>

        </section>


        {/* PROGRESS */}

        <section
          className="topic-progress-card glass-panel"
        >

          <div>

            <span>

              {
                t(
                  'learning.learningProgress'
                )
              }

            </span>


            <strong>

              {
                learningCompleted
                  ? '100%'
                  : '0%'
              }

            </strong>

          </div>


          <div className="topic-progress-bar">

            <motion.span
              initial={{
                width: 0
              }}
              animate={{
                width:
                  learningCompleted
                    ? '100%'
                    : '0%'
              }}
              transition={{
                duration: 0.45
              }}
            />

          </div>

        </section>


        {/* LESSON SECTIONS */}

        <section
          className="topic-lesson"
          aria-label={
            lesson.topic.title
          }
        >

          {
            localizedContent
              .sections
              ?.map(
                (
                  section,
                  index
                ) => (

                  <motion.section
                    key={`${section.heading}-${index}`}
                    initial={{
                      opacity: 0,
                      y: 12
                    }}
                    whileInView={{
                      opacity: 1,
                      y: 0
                    }}
                    viewport={{
                      once: true,
                      amount: 0.2
                    }}
                    transition={{
                      duration: 0.24,
                      delay:
                        index * 0.03
                    }}
                    className="topic-section glass-panel"
                  >

                    <h2>

                      {
                        section.heading
                      }

                    </h2>


                    <p>

                      {
                        section.body
                      }

                    </p>

                  </motion.section>

                )
              )
          }


          {/* EXAMPLES */}

          {
            localizedContent
              .examples
              ?.map(
                (
                  example,
                  index
                ) => (

                  <motion.section
                    key={`${example.language}-${index}`}
                    initial={{
                      opacity: 0,
                      y: 12
                    }}
                    whileInView={{
                      opacity: 1,
                      y: 0
                    }}
                    viewport={{
                      once: true
                    }}
                    className="topic-example glass-panel"
                  >

                    <div className="example-heading">

                      <h2>
                        Practical Example
                      </h2>


                      <span>
                        {
                          example.language
                        }
                      </span>

                    </div>


                    <pre>

                      <code>

                        {
                          example.code
                        }

                      </code>

                    </pre>


                    <p>

                      {
                        example.explanation
                      }

                    </p>

                  </motion.section>

                )
              )
          }

        </section>


        {/* KEY TAKEAWAYS */}

        <section
          className="topic-takeaways glass-panel"
          aria-labelledby="takeaways-title"
        >

          <h2
            id="takeaways-title"
          >

            {
              t(
                'learning.keyTakeaways'
              )
            }

          </h2>


          <ul>

            {
              localizedContent
                .takeaways
                ?.map(
                  (takeaway) => (

                    <li
                      key={takeaway}
                    >

                      {takeaway}

                    </li>

                  )
                )
            }

          </ul>

        </section>


        {/* ACTIONS */}

        <section className="topic-actions-panel glass-panel">


          {/* ASK AI */}

          <div>

            <p>

              {
                t(
                  'learning.needHelp'
                )
              }

            </p>


            <Button
              variant="secondary"
              icon={BiBot}
              onClick={() => {

                navigate(
                  `/mentor?courseId=${encodeURIComponent(
                    courseId
                  )}&courseName=${encodeURIComponent(
                    courseName
                  )}&topicId=${encodeURIComponent(
                    topicId
                  )}&topicName=${encodeURIComponent(
                    lesson.topic.title
                  )}`,
                  {
                    state: {
                      courseSlug,
                      courseName,
                      topicName:
                        lesson.topic.title
                    }
                  }
                );

              }}
            >

              {
                t(
                  'learning.askMentor'
                )
              }

            </Button>

          </div>


          {/* COMPLETE */}

          <motion.div
            whileHover={{
              y: -1
            }}
            whileTap={{
              scale: 0.98
            }}
          >

            <Button
              variant={
                learningCompleted
                  ? 'secondary'
                  : 'primary'
              }
              icon={
                learningCompleted
                  ? BiCheckCircle
                  : BiBookOpen
              }
              onClick={
                completeLearning
              }
              isLoading={
                isCompleting
              }
              disabled={
                learningCompleted
              }
            >

              {
                learningCompleted
                  ? t(
                      'learning.learningCompleted'
                    )
                  : t(
                      'learning.completeLearning'
                    )
              }

            </Button>

          </motion.div>

        </section>


        {/* NAVIGATION */}

        <nav
          className="topic-navigation"
          aria-label="Topic navigation"
        >

          <Button
            variant="secondary"
            icon={BiArrowBack}
            onClick={
              handleBackToRoadmap
            }
          >

            {
              t(
                'learning.backToRoadmap'
              )
            }

          </Button>


          <Button
            variant="primary"
            icon={BiChevronRight}
            iconPosition="right"
            disabled={
              !learningCompleted
            }
            title={
              !learningCompleted
                ? t(
                    'learning.completeLearningFirst'
                  )
                : undefined
            }
            onClick={
              handleContinuePractice
            }
          >

            {
              t(
                'learning.continuePractice'
              )
            }

          </Button>

        </nav>

      </motion.article>

    </main>

  );

};


export default TopicLearning;