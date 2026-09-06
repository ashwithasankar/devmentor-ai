export const courseCategories = ['All', 'Frontend', 'Backend', 'Full Stack', 'AI / ML', 'Tools'];

export const courses = [
  {
    id: 'javascript',
    title: 'JavaScript',
    // Must match the Course.title seeded in server/prisma/seed.js exactly —
    // Courses.jsx matches static catalog entries to database courses by title.
    dbTitle: 'JavaScript Fundamentals',
    category: 'Frontend',
    difficulty: 'Beginner',
    lessons: 24,
    challenges: 18,
    progress: 72,
    description: 'Master JavaScript fundamentals, async patterns, DOM manipulation, and modern browser APIs.',
    accent: 'javascript',
    featured: true,
    summary: 'A practical path for understanding the language behind interactive web experiences.',
    topics: [
      { id: 1, title: 'JavaScript Fundamentals', status: 'completed', learning: 100, practice: 15, challenges: 15 },
      { id: 2, title: 'Variables, Data Types & Operators', status: 'completed', learning: 100, practice: 12, challenges: 12 },
      { id: 3, title: 'Control Flow', status: 'completed', learning: 100, practice: 10, challenges: 10 },
      { id: 4, title: 'Functions', status: 'completed', learning: 100, practice: 14, challenges: 14 },
      { id: 5, title: 'Arrays & Array Methods', status: 'completed', learning: 100, practice: 15, challenges: 15 },
      { id: 6, title: 'Objects', status: 'completed', learning: 100, practice: 13, challenges: 13 },
      { id: 7, title: 'Scope, Hoisting & Closures', status: 'current', learning: 75, practice: 3, challenges: 15 },
      { id: 8, title: 'DOM Manipulation', status: 'locked', learning: 0, practice: 0, challenges: 15 },
      { id: 9, title: 'Browser Events', status: 'locked', learning: 0, practice: 0, challenges: 12 },
      { id: 10, title: 'ES6+ Features', status: 'locked', learning: 0, practice: 0, challenges: 14 },
      { id: 11, title: 'Promises & Async Flow', status: 'locked', learning: 0, practice: 0, challenges: 16 },
      { id: 12, title: 'Async/Await Patterns', status: 'locked', learning: 0, practice: 0, challenges: 13 },
      { id: 13, title: 'Error Handling', status: 'locked', learning: 0, practice: 0, challenges: 11 },
      { id: 14, title: 'Fetch API & APIs', status: 'locked', learning: 0, practice: 0, challenges: 14 },
      { id: 15, title: 'Modules', status: 'locked', learning: 0, practice: 0, challenges: 10 },
      { id: 16, title: 'Advanced JavaScript', status: 'locked', learning: 0, practice: 0, challenges: 12 },
      { id: 17, title: 'Performance & Debugging', status: 'locked', learning: 0, practice: 0, challenges: 11 },
      { id: 18, title: 'JavaScript Projects', status: 'locked', learning: 0, practice: 0, challenges: 8 },
    ]
  },
  {
    id: 'react',
    title: 'React',
    category: 'Frontend',
    difficulty: 'Intermediate',
    lessons: 28,
    challenges: 22,
    progress: 48,
    description: 'Build component-driven interfaces with hooks, state architecture, and reusable UI patterns.',
    accent: 'react',
    summary: 'Learn component thinking, state flow, hooks, and production-ready UI design.'
  },
  {
    id: 'nodejs',
    title: 'Node.js',
    category: 'Backend',
    difficulty: 'Intermediate',
    lessons: 20,
    challenges: 16,
    progress: 35,
    description: 'Explore server-side JavaScript, modules, events, and the Node.js runtime ecosystem.',
    accent: 'node',
    summary: 'Understand how JavaScript powers APIs, servers, and asynchronous backend workflows.'
  },
  {
    id: 'expressjs',
    title: 'Express.js',
    category: 'Backend',
    difficulty: 'Intermediate',
    lessons: 18,
    challenges: 14,
    progress: 28,
    description: 'Create REST APIs, middleware, request validation, and production-ready backend logic.',
    accent: 'express',
    summary: 'Ship reliable API services with routing, middleware, and route organization.'
  },
  {
    id: 'mongodb',
    title: 'MongoDB',
    category: 'Backend',
    difficulty: 'Intermediate',
    lessons: 16,
    challenges: 12,
    progress: 58,
    description: 'Work with document models, indexing, aggregation, and real-world data access patterns.',
    accent: 'mongo',
    summary: 'Design schemas and queries for scalable, flexible NoSQL application data.'
  },
  {
    id: 'mern',
    title: 'Full Stack / MERN',
    category: 'Full Stack',
    difficulty: 'Advanced',
    lessons: 32,
    challenges: 26,
    progress: 40,
    description: 'Connect React, Express, MongoDB, and deployment patterns into a complete web stack.',
    accent: 'mern',
    summary: 'Build the full stack from API layer to frontend integration and project delivery.'
  },
  {
    id: 'ai-ml',
    title: 'AI / ML',
    category: 'AI / ML',
    difficulty: 'Advanced',
    lessons: 30,
    challenges: 24,
    progress: 20,
    description: 'Study model thinking, AI workflows, data fundamentals, and practical ML concept building.',
    accent: 'ai',
    summary: 'Develop a foundation in AI concepts to build smarter, data-aware experiences.'
  },
  {
    id: 'html-css',
    title: 'HTML & CSS',
    dbTitle: 'HTML & CSS',
    category: 'Frontend',
    difficulty: 'Beginner',
    lessons: 6,
    challenges: 6,
    progress: 0,
    description: 'Master the fundamentals of web markup and styling: semantic HTML, the box model, Flexbox, Grid, and responsive design.',
    accent: 'htmlcss',
    summary: 'Build a solid foundation in the languages every web interface is built on.'
  },
  {
    id: 'git-github',
    title: 'Git & GitHub',
    dbTitle: 'Git & GitHub',
    category: 'Tools',
    difficulty: 'Beginner',
    lessons: 6,
    challenges: 6,
    progress: 0,
    description: 'Learn practical version control: tracking changes, branching, merging, and collaborating with GitHub.',
    accent: 'git',
    summary: 'Master the version control workflow used on every professional development team.'
  }
];

const courseExampleTemplates = {
  JavaScript: {
    language: 'javascript',
    code: `// Keep the operation small, explicit, and easy to test.\nconst formatLabel = (value) => value.trim().toLowerCase();\n\nconsole.log(formatLabel(' DevMentor AI '));`,
    explanation: 'This example uses a pure function so the input can be transformed predictably.'
  },
  React: {
    language: 'jsx',
    code: `function TopicStatus({ title, completed }) {\n  return <p>{title}: {completed ? 'Complete' : 'In progress'}</p>;\n}`,
    explanation: 'React components receive data through props and describe the UI declaratively.'
  },
  'Node.js': {
    language: 'javascript',
    code: `import { readFile } from 'node:fs/promises';\n\nconst source = await readFile('lesson.md', 'utf8');\nconsole.log(source.length);`,
    explanation: 'Node.js provides asynchronous APIs for server-side and file-system work.'
  },
  'Express.js': {
    language: 'javascript',
    code: `app.get('/api/topics/:id', async (req, res, next) => {\n  try {\n    res.json({ id: req.params.id });\n  } catch (error) {\n    next(error);\n  }\n});`,
    explanation: 'A route handler should keep request handling clear and pass failures to error middleware.'
  },
  MongoDB: {
    language: 'javascript',
    code: `db.topics.find(\n  { courseId },\n  { name: 1, order: 1 }\n).sort({ order: 1 });`,
    explanation: 'Project only the fields you need and use an explicit sort for ordered learning data.'
  },
  'Full Stack / MERN': {
    language: 'javascript',
    code: `const response = await api.get('/courses');\nsetCourses(response.data.data);`,
    explanation: 'Keep the client-server contract explicit and let the API remain the source of truth.'
  },
  'AI / ML': {
    language: 'python',
    code: `from sklearn.model_selection import train_test_split\n\nX_train, X_test, y_train, y_test = train_test_split(\n    features, labels, test_size=0.2, random_state=42\n)`,
    explanation: 'Separate training and test data so evaluation represents performance on unseen examples.'
  }
};

const defaultExample = {
  language: 'text',
  code: 'Break the concept into a small, observable step before applying it in a larger project.',
  explanation: 'A focused example makes it easier to understand the behavior and verify assumptions.'
};

/**
 * Provides reusable, content-shaped lesson data for every database topic. Content can later
 * be localized by adding a locale object under `translations` without changing the page.
 */
export const getTopicLessonContent = ({ courseTitle, topicTitle, difficulty }) => {
  const example = courseExampleTemplates[courseTitle] || defaultExample;

  return {
    id: `${courseTitle}:${topicTitle}`,
    title: topicTitle,
    description: `Build a practical understanding of ${topicTitle} as part of the ${courseTitle} learning path.`,
    objectives: [
      `Explain the purpose of ${topicTitle} in ${courseTitle}.`,
      `Identify the core concepts and terminology used in ${topicTitle}.`,
      `Apply ${topicTitle} in a small, focused implementation.`,
      'Recognize common mistakes before they reach a larger project.'
    ],
    sections: [
      {
        heading: 'Introduction',
        body: `${topicTitle} is a focused building block in ${courseTitle}. Start by understanding the problem it solves and the boundaries of the concept.`
      },
      {
        heading: 'Core Concept',
        body: `The key to ${topicTitle} is making data flow and behavior explicit. Prefer small, readable steps over clever shortcuts so the code remains maintainable.`
      },
      {
        heading: 'How It Works',
        body: `Work from inputs to outputs: identify what enters the system, apply the relevant ${courseTitle} rules, and verify the result with a narrow example.`
      },
      {
        heading: 'Common Mistakes',
        body: `Avoid assuming defaults, mixing unrelated responsibilities, or skipping error cases. Name intent clearly and validate behavior before integrating it into a larger feature.`
      },
      {
        heading: 'Real-World Usage',
        body: `In production, ${topicTitle} is most useful when it is isolated behind a clear interface, tested with realistic data, and documented for the next developer.`
      }
    ],
    examples: [example],
    takeaways: [
      `${topicTitle} should have a clear purpose in the ${courseTitle} workflow.`,
      'Readable, testable steps make concepts easier to reuse.',
      'Edge cases and error paths are part of the implementation, not an afterthought.'
    ],
    estimatedMinutes: 18,
    difficulty: difficulty || 'INTERMEDIATE',
    translations: {
      en: null,
      ta: null,
      hi: null
    }
  };
};
