import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BiSend,
  BiBot,
  BiUser,
  BiCodeAlt,
  BiColumns,
  BiLoaderAlt,
  BiErrorCircle,
} from 'react-icons/bi';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../components/Button';
import './Mentor.css';

const Mentor = () => {
  const [searchParams] = useSearchParams();

  const courseId = searchParams.get('courseId') || '';
  const courseName = searchParams.get('course') || '';
  const topicId = searchParams.get('topicId') || '';
  const topicName = searchParams.get('topic') || '';

  const savedLanguage = localStorage.getItem('i18nextLng') || 'en';

  const [language, setLanguage] = useState(savedLanguage);

  const [messages, setMessages] = useState([
    {
      role: 'model',
      content:
        'Hello! I am your AI Coding Mentor. What concept or programming problem can I help you master today?',
    },
  ]);

  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);

  const [mentorAnalysis, setMentorAnalysis] = useState({
    codeQuality: 'No code submitted yet.',
    commonMistakes:
      'Ask a programming question to receive guidance about common mistakes.',
    suggestedConcepts:
      'Related concepts and next learning steps will appear here.',
  });

  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  const API_URL =
    import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

  // Auto-scroll messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: 'smooth',
    });
  }, [messages, isLoading]);

  // Sync language
  useEffect(() => {
    const updateLanguage = () => {
      setLanguage(localStorage.getItem('i18nextLng') || 'en');
    };

    window.addEventListener('storage', updateLanguage);

    return () => {
      window.removeEventListener('storage', updateLanguage);
    };
  }, []);

  // Pre-fill mentor input from selected topic
  useEffect(() => {
    if (topicName) {
      setInputValue(
        `Explain ${decodeURIComponent(
          topicName
        )} from beginner to advanced level.`
      );
    }
  }, [topicName]);

  const getAuthToken = () => {
    return (
      localStorage.getItem('token') ||
      localStorage.getItem('authToken') ||
      localStorage.getItem('accessToken') ||
      ''
    );
  };

  const handleSend = async (e) => {
    e.preventDefault();

    const userPrompt = inputValue.trim();

    if (!userPrompt || isLoading) return;

    setError('');

    const userMessage = {
      role: 'user',
      content: userPrompt,
    };

    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setInputValue('');
    setIsLoading(true);

    try {
      const token = getAuthToken();

      const response = await fetch(`${API_URL}/mentor/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token
            ? {
                Authorization: `Bearer ${token}`,
              }
            : {}),
        },

        body: JSON.stringify({
          message: userPrompt,

          courseId,
          courseName: courseName
            ? decodeURIComponent(courseName)
            : '',

          topicId,
          topicName: topicName
            ? decodeURIComponent(topicName)
            : '',

          language,

          conversationHistory: updatedMessages.map((message) => ({
            role: message.role,
            content: message.content,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            data.error ||
            'AI Mentor could not process your request.'
        );
      }

      const aiResponse =
        data?.data?.response ||
        data?.data?.message ||
        data?.response ||
        data?.message ||
        "I couldn't generate a response right now. Please try again.";

      setMessages((previousMessages) => [
        ...previousMessages,
        {
          role: 'model',
          content: aiResponse,
        },
      ]);

      const analysis =
        data?.data?.insights ||
        data?.insights ||
        null;

      if (analysis) {
        setMentorAnalysis({
          codeQuality:
            analysis.codeQuality ||
            mentorAnalysis.codeQuality,

          commonMistakes:
            analysis.commonMistakes ||
            mentorAnalysis.commonMistakes,

          suggestedConcepts:
            analysis.suggestedConcepts ||
            mentorAnalysis.suggestedConcepts,
        });
      } else {
        setMentorAnalysis({
          codeQuality:
            'The mentor reviewed your question and generated contextual guidance.',

          commonMistakes:
            'Review the explanation carefully and ask follow-up questions if any part is unclear.',

          suggestedConcepts:
            topicName
              ? `Continue learning ${decodeURIComponent(
                  topicName
                )} and explore related concepts.`
              : 'Ask the mentor for a learning roadmap or the next concept to study.',
        });
      }
    } catch (err) {
      console.error('Mentor chat error:', err);

      const errorMessage =
        err.message ||
        'Unable to connect to the AI Mentor. Please try again.';

      setError(errorMessage);

      setMessages((previousMessages) => [
        ...previousMessages,
        {
          role: 'model',
          isError: true,
          content:
            'Sorry, I could not reach the AI Mentor right now. Please try again.',
        },
      ]);
    } finally {
      setIsLoading(false);

      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();

      if (inputValue.trim() && !isLoading) {
        handleSend(e);
      }
    }
  };

  return (
    <motion.div
      className="mentor-layout"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
    >
      <div className="bg-grid" />

      <div className="mentor-container container">
        {/* MAIN CHAT */}

        <motion.div
          className="chat-interface glass-panel"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          {/* HEADER */}

          <div className="chat-header">
            <div className="chat-title">
              <motion.div
                animate={{
                  scale: [1, 1.08, 1],
                }}
                transition={{
                  duration: 2.5,
                  repeat: Infinity,
                }}
              >
                <BiBot className="mentor-header-icon" />
              </motion.div>

              <div>
                <h3>AI Mentor Chat</h3>

                <span className="mentor-status">
                  <span className="status-dot" />
                  Active & Online
                </span>
              </div>
            </div>

            <div className="mentor-header-actions">
              {courseName && (
                <span className="mentor-context">
                  {decodeURIComponent(courseName)}
                </span>
              )}

              <Button
                variant="secondary"
                size="small"
                icon={BiColumns}
                onClick={() =>
                  setIsAnalysisOpen(!isAnalysisOpen)
                }
              >
                {isAnalysisOpen
                  ? 'Hide Insights'
                  : 'Show Insights'}
              </Button>
            </div>
          </div>

          {/* TOPIC CONTEXT */}

          {topicName && (
            <motion.div
              className="mentor-topic-context"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <span>Current Topic</span>

              <strong>
                {decodeURIComponent(topicName)}
              </strong>
            </motion.div>
          )}

          {/* MESSAGES */}

          <div className="messages-container">
            <AnimatePresence initial={false}>
              {messages.map((message, index) => (
                <motion.div
                  key={`${message.role}-${index}`}
                  className={`message-bubble ${
                    message.role === 'user'
                      ? 'bubble-user'
                      : 'bubble-model'
                  } ${
                    message.isError
                      ? 'bubble-error'
                      : ''
                  }`}
                  initial={{
                    opacity: 0,
                    y: 15,
                    scale: 0.98,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                  }}
                  transition={{
                    duration: 0.25,
                  }}
                >
                  <div className="bubble-avatar">
                    {message.role === 'user' ? (
                      <BiUser />
                    ) : message.isError ? (
                      <BiErrorCircle />
                    ) : (
                      <BiBot />
                    )}
                  </div>

                  <div className="bubble-content">
                    <p>{message.content}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* AI TYPING */}

            {isLoading && (
              <motion.div
                className="message-bubble bubble-model"
                initial={{
                  opacity: 0,
                  y: 10,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
              >
                <div className="bubble-avatar">
                  <BiBot />
                </div>

                <div className="bubble-content mentor-typing">
                  <BiLoaderAlt className="spinner" />

                  <span>AI Mentor is thinking...</span>
                </div>
              </motion.div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* ERROR */}

          {error && (
            <div className="mentor-error-message">
              {error}
            </div>
          )}

          {/* INPUT */}

          <form
            onSubmit={handleSend}
            className="chat-input-bar"
          >
            <input
              ref={inputRef}
              type="text"
              placeholder="Ask a question or explain a concept..."
              value={inputValue}
              disabled={isLoading}
              onKeyDown={handleKeyDown}
              onChange={(e) =>
                setInputValue(e.target.value)
              }
              className="chat-input-field"
            />

            <motion.button
              type="submit"
              className="chat-send-btn"
              disabled={
                !inputValue.trim() || isLoading
              }
              whileHover={{
                scale:
                  inputValue.trim() && !isLoading
                    ? 1.05
                    : 1,
              }}
              whileTap={{
                scale: 0.95,
              }}
            >
              {isLoading ? (
                <BiLoaderAlt className="spinner" />
              ) : (
                <BiSend />
              )}
            </motion.button>
          </form>
        </motion.div>

        {/* INSIGHTS */}

        <AnimatePresence>
          {isAnalysisOpen && (
            <motion.div
              className="analysis-sidebar glass-panel sidebar-open"
              initial={{
                opacity: 0,
                x: 30,
              }}
              animate={{
                opacity: 1,
                x: 0,
              }}
              exit={{
                opacity: 0,
                x: 30,
              }}
              transition={{
                duration: 0.3,
              }}
            >
              <div className="sidebar-header">
                <BiCodeAlt className="sidebar-header-icon" />

                <h3>Mentor Insights</h3>
              </div>

              <motion.div
                className="sidebar-section"
                initial={{
                  opacity: 0,
                  y: 10,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  delay: 0.1,
                }}
              >
                <h4>Code Quality Analysis</h4>

                <p>
                  {mentorAnalysis.codeQuality}
                </p>
              </motion.div>

              <motion.div
                className="sidebar-section"
                initial={{
                  opacity: 0,
                  y: 10,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  delay: 0.18,
                }}
              >
                <h4>Common Mistakes</h4>

                <p>
                  {mentorAnalysis.commonMistakes}
                </p>
              </motion.div>

              <motion.div
                className="sidebar-section"
                initial={{
                  opacity: 0,
                  y: 10,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  delay: 0.25,
                }}
              >
                <h4>Suggested Next Steps</h4>

                <p>
                  {mentorAnalysis.suggestedConcepts}
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default Mentor;