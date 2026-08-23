import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  BiArrowBack,
  BiCheckCircle,
  BiCodeAlt,
  BiPlay,
  BiRefresh,
} from 'react-icons/bi';

import Button from '../components/Button';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import api from '../services/api';

import './Practice.css';

const PracticePlaceholder = () => {
  const { courseId, topicId } = useParams();

  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { t } = useTranslation();

  const [practice, setPractice] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [code, setCode] = useState('');
  const [result, setResult] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  /*
    ============================================================
    COURSE SLUG
    ============================================================

    Priority:

    1. Navigation state
    2. URL query parameter
    3. API response course.slug
    4. API response course.courseSlug

    This prevents MongoDB courseId from being used as the
    frontend course route slug.
  */

  const stateCourseSlug = location.state?.courseSlug || null;

  const queryCourseSlug =
    searchParams.get('courseSlug') ||
    searchParams.get('slug') ||
    null;

  const getCourseSlug = () => {
    return (
      stateCourseSlug ||
      queryCourseSlug ||
      practice?.topic?.course?.slug ||
      practice?.topic?.course?.courseSlug ||
      practice?.course?.slug ||
      practice?.course?.courseSlug ||
      null
    );
  };

  /*
    ============================================================
    LOAD PRACTICE
    ============================================================
  */

  const loadPractice = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.get(
        `/practice/topics/${topicId}?courseId=${encodeURIComponent(courseId)}`
      );

      const data = response.data?.data;

      if (!data) {
        throw new Error('Practice data is not available.');
      }

      setPractice(data);

      setSelectedId((previousSelectedId) => {
        if (previousSelectedId) {
          return previousSelectedId;
        }

        return (
          data.currentQuestionId ||
          data.questions?.find((item) => !item.passed)?.id ||
          data.questions?.[0]?.id ||
          null
        );
      });
    } catch (requestError) {
      console.error('Practice load failed:', requestError);

      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          t('learning.error')
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPractice();
  }, [topicId, courseId]);

  /*
    ============================================================
    CURRENT QUESTION
    ============================================================
  */

  const question = useMemo(() => {
    if (!practice?.questions?.length) {
      return null;
    }

    return (
      practice.questions.find(
        (item) => String(item.id) === String(selectedId)
      ) || null
    );
  }, [practice, selectedId]);

  /*
    ============================================================
    RESET CODE WHEN QUESTION CHANGES
    ============================================================
  */

  useEffect(() => {
    if (!question) return;

    setCode(question.codeTemplate || '');
    setResult(null);
  }, [question?.id]);

  /*
    ============================================================
    BACK TO ROADMAP
    ============================================================

    Important:

    courseId may be MongoDB ID.

    courseSlug is the frontend route slug such as:

    javascript
    react
    python

    Therefore roadmap navigation must prefer courseSlug.
  */

  const handleBackToRoadmap = () => {
    const courseSlug = getCourseSlug();

    if (courseSlug) {
      navigate(`/courses/${courseSlug}`);
      return;
    }

    /*
      Fallback:

      Go back to the topic learning page instead of opening
      an invalid course route with MongoDB ID.
    */

    navigate(`/courses/${courseId}/topics/${topicId}`, {
      state: {
        courseSlug: stateCourseSlug || queryCourseSlug || null,
      },
    });
  };

  /*
    ============================================================
    BACK TO TOPIC
    ============================================================
  */

  const handleBackToTopic = () => {
    const courseSlug = getCourseSlug();

    navigate(`/courses/${courseId}/topics/${topicId}`, {
      state: {
        courseSlug,
      },
    });
  };

  /*
    ============================================================
    SELECT NEXT / PREVIOUS QUESTION
    ============================================================
  */

  const selectQuestion = (offset) => {
    if (!practice?.questions?.length) return;

    const currentIndex = practice.questions.findIndex(
      (item) => String(item.id) === String(selectedId)
    );

    if (currentIndex === -1) return;

    const nextQuestion =
      practice.questions[currentIndex + offset];

    if (nextQuestion) {
      setSelectedId(nextQuestion.id);
    }
  };

  /*
    ============================================================
    CHECK / SUBMIT QUESTION
    ============================================================
  */

  const action = async (type) => {
    if (!question || submitting) return;

    setSubmitting(true);
    setError('');

    try {
      const response = await api.post(
        `/practice/topics/${topicId}/questions/${question.id}/${type}`,
        {
          codeSubmitted: code,
          courseId,
        }
      );

      const data = response.data?.data;

      if (!data) {
        throw new Error('Unable to process your practice answer.');
      }

      setResult(data);

      /*
        ========================================================
        UPDATE PROGRESS AFTER SUBMIT
        ========================================================
      */

      if (type === 'submit' && data.progress) {
        setPractice(data.progress);

        /*
          If current answer passed,
          automatically move to next unanswered question.
        */

        if (data.passed && data.progress.questions) {
          const nextUnpassedQuestion =
            data.progress.questions.find(
              (item) => !item.passed
            );

          if (nextUnpassedQuestion) {
            setTimeout(() => {
              setSelectedId(nextUnpassedQuestion.id);
            }, 700);
          }
        }
      }
    } catch (requestError) {
      console.error(`Practice ${type} failed:`, requestError);

      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          t('learning.error')
      );
    } finally {
      setSubmitting(false);
    }
  };

  /*
    ============================================================
    GO TO NEXT TOPIC
    ============================================================
  */

  const handleContinueNextTopic = () => {
    if (!result?.nextTopicUnlocked) return;

    const courseSlug = getCourseSlug();

    navigate(
      `/courses/${courseId}/topics/${result.nextTopicUnlocked.id}`,
      {
        state: {
          courseSlug,
        },
      }
    );
  };

  /*
    ============================================================
    COURSE COMPLETED
    ============================================================
  */

  const handleCourseCompleted = () => {
    const courseSlug = getCourseSlug();

    if (courseSlug) {
      navigate(`/courses/${courseSlug}`);
      return;
    }

    navigate(-1);
  };

  /*
    ============================================================
    LOADING
    ============================================================
  */

  if (loading) {
    return (
      <main className="practice-state container">
        <Loading
          size="large"
          label={t('learning.loading')}
        />
      </main>
    );
  }

  /*
    ============================================================
    ERROR BEFORE PRACTICE LOAD
    ============================================================
  */

  if (error && !practice) {
    return (
      <main className="practice-state container">
        <section className="topic-state-card glass-panel">
          <ErrorMessage message={error} />

          <Button
            variant="primary"
            onClick={handleBackToRoadmap}
          >
            {t('learning.backToRoadmap')}
          </Button>
        </section>
      </main>
    );
  }

  /*
    ============================================================
    NO PRACTICE QUESTIONS
    ============================================================
  */

  if (!question) {
    return (
      <main className="practice-state container">
        <section className="topic-state-card glass-panel">
          <p>{t('learning.noPractice')}</p>

          <Button
            variant="primary"
            onClick={handleBackToRoadmap}
          >
            {t('learning.backToRoadmap')}
          </Button>
        </section>
      </main>
    );
  }

  const courseTitle =
    practice?.topic?.course?.title ||
    practice?.course?.title ||
    'Course';

  const topicTitle =
    practice?.topic?.title ||
    'Practice';

  const totalQuestions =
    practice?.totalQuestions ||
    practice?.questions?.length ||
    0;

  const passedQuestions =
    practice?.passedQuestions ||
    practice?.questions?.filter(
      (item) => item.passed
    ).length ||
    0;

  const practicePercentage =
    practice?.practicePercentage ??
    (totalQuestions > 0
      ? Math.round(
          (passedQuestions / totalQuestions) * 100
        )
      : 0);

  return (
    <main className="practice-shell container">

      {/* =======================================================
          HEADER
      ======================================================= */}

      <header className="practice-header glass-panel">

        <Button
          variant="secondary"
          size="small"
          icon={BiArrowBack}
          onClick={handleBackToRoadmap}
        >
          {t('learning.backToRoadmap')}
        </Button>

        <div>
          <p className="eyebrow">
            {courseTitle}
          </p>

          <h1>
            {t('learning.practice')}: {topicTitle}
          </h1>
        </div>

        <div className="practice-overview">
          <strong>
            {t('learning.passed')} {passedQuestions} /{' '}
            {totalQuestions}
          </strong>

          <div className="practice-progress">
            <motion.span
              initial={{ width: 0 }}
              animate={{
                width: `${practicePercentage}%`,
              }}
              transition={{
                duration: 0.5,
              }}
            />
          </div>
        </div>
      </header>

      {/* =======================================================
          ERROR MESSAGE
      ======================================================= */}

      {error && (
        <ErrorMessage
          message={error}
          onClose={() => setError('')}
        />
      )}

      {/* =======================================================
          MAIN GRID
      ======================================================= */}

      <div className="practice-grid">

        {/* =====================================================
            QUESTION PANEL
        ===================================================== */}

        <motion.section
          key={question.id}
          initial={{
            opacity: 0,
            x: -8,
          }}
          animate={{
            opacity: 1,
            x: 0,
          }}
          transition={{
            duration: 0.25,
          }}
          className="practice-question glass-panel"
        >

          <div className="question-topline">

            <span>
              {t('learning.challenge')}{' '}
              {question.order} / {totalQuestions}
            </span>

            <span
              className={`difficulty difficulty-${String(
                question.difficulty || 'basic'
              ).toLowerCase()}`}
            >
              {t(
                `learning.${String(
                  question.difficulty || 'basic'
                ).toLowerCase()}`
              )}
            </span>

          </div>

          <h2>
            {question.title}
          </h2>

          <p>
            {question.description}
          </p>

          <h3>
            {t('learning.instructions')}
          </h3>

          <p>
            {question.description}
          </p>

          <h3>
            {t('learning.constraints')}
          </h3>

          <p>
            {t('learning.safeValidation')}
          </p>

          {/* Question picker */}

          <div
            className="question-picker"
            aria-label={t('learning.challenge')}
          >

            {practice.questions.map((item) => (

              <button
                key={item.id}
                type="button"
                onClick={() =>
                  setSelectedId(item.id)
                }
                className={`
                  ${
                    String(item.id) ===
                    String(question.id)
                      ? 'active'
                      : ''
                  }

                  ${
                    item.passed
                      ? 'passed'
                      : ''
                  }
                `}
              >
                {item.order}
              </button>

            ))}

          </div>

          {/* Previous / Next */}

          <div className="question-nav">

            <Button
              variant="secondary"
              size="small"
              disabled={
                question.order === 1
              }
              onClick={() =>
                selectQuestion(-1)
              }
            >
              {t('learning.previous')}
            </Button>

            <Button
              variant="secondary"
              size="small"
              disabled={
                question.order === totalQuestions
              }
              onClick={() =>
                selectQuestion(1)
              }
            >
              {t('learning.next')}
            </Button>

          </div>

        </motion.section>

        {/* =====================================================
            CODE EDITOR
        ===================================================== */}

        <section className="practice-editor glass-panel">

          <div className="editor-heading">

            <span>
              <BiCodeAlt />
              JavaScript
            </span>

            <Button
              variant="ghost"
              size="small"
              icon={BiRefresh}
              onClick={() =>
                setCode(
                  question.codeTemplate || ''
                )
              }
              disabled={submitting}
            >
              {t('learning.reset')}
            </Button>

          </div>

          <textarea
            aria-label={t('learning.codeEditor')}
            value={code}
            onChange={(event) =>
              setCode(event.target.value)
            }
            spellCheck="false"
            disabled={submitting}
          />

          {/* Actions */}

          <div className="editor-actions">

            <Button
              variant="secondary"
              icon={BiPlay}
              isLoading={submitting}
              disabled={submitting}
              onClick={() =>
                action('check')
              }
            >
              {t('learning.runCheck')}
            </Button>

            <Button
              variant="primary"
              icon={BiCheckCircle}
              isLoading={submitting}
              disabled={submitting}
              onClick={() =>
                action('submit')
              }
            >
              {t('learning.submit')}
            </Button>

          </div>

          {/* Result */}

          {result && (
            <motion.div
              initial={{
                opacity: 0,
                y: 6,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              className={`practice-result ${
                result.passed
                  ? 'passed'
                  : 'failed'
              }`}
            >
              {result.feedback ||
                t('learning.resultWillAppear')}
            </motion.div>
          )}

          {/* ===================================================
              TOPIC COMPLETED
          =================================================== */}

          {result?.topicCompleted && (

            <motion.div
              initial={{
                opacity: 0,
                y: 8,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              className="practice-complete"
            >

              <strong>
                {t('learning.topicCompleted')}
              </strong>

              {result.nextTopicUnlocked ? (

                <Button
                  variant="primary"
                  onClick={
                    handleContinueNextTopic
                  }
                >
                  {t(
                    'learning.continueNextTopic'
                  )}
                </Button>

              ) : (

                <Button
                  variant="primary"
                  onClick={
                    handleCourseCompleted
                  }
                >
                  {t(
                    'learning.courseCompleted'
                  )}
                </Button>

              )}

            </motion.div>

          )}

        </section>

      </div>

    </main>
  );
};

export default PracticePlaceholder;