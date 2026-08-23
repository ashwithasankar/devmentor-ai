/* eslint-disable no-console */
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// One canonical catalog definition drives all seeded Course, Module, and Topic documents.
const courseCatalog = [
  {
    title: 'JavaScript',
    description: 'Master JavaScript fundamentals, asynchronous programming, browser APIs, and modern development patterns.',
    difficulty: 'BEGINNER',
    modules: [
      ['JavaScript Foundations', ['JavaScript Fundamentals', 'Variables, Data Types & Operators', 'Control Flow', 'Functions', 'Arrays & Array Methods', 'Objects']],
      ['Language Essentials', ['Scope, Hoisting & Closures', 'DOM Manipulation', 'Events', 'ES Modules', 'Promises & Async Flow', 'Async/Await']],
      ['Browser and Production Skills', ['Error Handling', 'JSON & APIs', 'Fetch API', 'Local Storage', 'Modern JavaScript Patterns', 'JavaScript Project / Final Practice']]
    ]
  },
  {
    title: 'React',
    description: 'Build component-driven interfaces with React, hooks, state architecture, routing, and production UI patterns.',
    difficulty: 'INTERMEDIATE',
    modules: [
      ['React Foundations', ['React and JSX Fundamentals', 'Components and Props', 'Rendering Lists and Keys', 'Events and Conditional Rendering', 'State with useState', 'Component Composition']],
      ['State and Effects', ['Forms and Controlled Inputs', 'useEffect and Side Effects', 'Data Fetching', 'Lifting State Up', 'Context API', 'Custom Hooks']],
      ['Application Development', ['React Router', 'Performance and Memoization', 'Error Boundaries', 'Testing React Components', 'State Management Patterns', 'React Project / Final Practice']]
    ]
  },
  {
    title: 'Node.js',
    description: 'Explore server-side JavaScript, the Node.js runtime, asynchronous I/O, packages, streams, and backend foundations.',
    difficulty: 'INTERMEDIATE',
    modules: [
      ['Node Foundations', ['Node.js Runtime Fundamentals', 'Modules and CommonJS', 'npm and Package Management', 'File System Operations', 'Events and EventEmitter', 'Buffers and Streams']],
      ['Asynchronous Node', ['Callbacks and Error-First Patterns', 'Promises in Node.js', 'Async/Await in Node.js', 'HTTP Server Fundamentals', 'Environment Configuration', 'Debugging Node Applications']],
      ['Production Node', ['Process and Child Processes', 'Security Fundamentals', 'Logging and Error Handling', 'Testing Node Applications', 'Deployment Basics', 'Node.js Project / Final Practice']]
    ]
  },
  {
    title: 'Express.js',
    description: 'Create REST APIs with Express routing, middleware, validation, authentication, and production-ready error handling.',
    difficulty: 'INTERMEDIATE',
    modules: [
      ['Express Foundations', ['Express Application Setup', 'Routing Fundamentals', 'Request and Response Objects', 'Route Parameters and Query Strings', 'Middleware Fundamentals', 'Static Files and Templates']],
      ['Building APIs', ['REST API Design', 'Controllers and Route Organization', 'Input Validation', 'Error Handling Middleware', 'Authentication Middleware', 'Authorization Patterns']],
      ['Production Express', ['Database Integration', 'Pagination and Filtering', 'Security Headers and CORS', 'Rate Limiting', 'API Testing', 'Express.js Project / Final Practice']]
    ]
  },
  {
    title: 'MongoDB',
    description: 'Model, query, index, aggregate, and operate document databases with MongoDB and practical data-access patterns.',
    difficulty: 'INTERMEDIATE',
    modules: [
      ['MongoDB Foundations', ['Document Database Concepts', 'MongoDB Setup and Shell', 'Databases and Collections', 'CRUD: Create and Read', 'CRUD: Update and Delete', 'Query Operators']],
      ['Data Modeling and Queries', ['Embedded vs Referenced Documents', 'Schema Design Patterns', 'Indexes and Query Performance', 'Aggregation Pipeline Basics', 'Advanced Aggregations', 'Transactions and Data Consistency']],
      ['Application Operations', ['MongoDB with Node.js', 'Mongoose Models and Validation', 'Pagination and Filtering', 'Security and Access Control', 'Backup and Deployment Basics', 'MongoDB Project / Final Practice']]
    ]
  },
  {
    title: 'Full Stack / MERN',
    description: 'Connect MongoDB, Express, React, and Node.js into complete, secure, deployable web applications.',
    difficulty: 'ADVANCED',
    modules: [
      ['MERN Architecture', ['MERN Stack Overview', 'Project Structure and Tooling', 'REST API Planning', 'MongoDB Data Modeling', 'Express API Foundation', 'React Application Foundation']],
      ['Full Stack Features', ['Authentication with JWT', 'Protected Client Routes', 'State and API Integration', 'Forms and Validation', 'File Uploads and Media', 'Error Handling Across the Stack']],
      ['Delivery and Scale', ['Testing Full Stack Applications', 'Performance Optimization', 'Security Best Practices', 'Deployment Strategy', 'Monitoring and Maintenance', 'MERN Project / Final Practice']]
    ]
  },
  {
    title: 'AI / ML',
    description: 'Develop practical foundations in data, machine learning, model evaluation, AI workflows, and responsible delivery.',
    difficulty: 'ADVANCED',
    modules: [
      ['AI and Data Foundations', ['AI, ML, and Data Science Overview', 'Python for Data Work', 'Data Collection and Cleaning', 'Exploratory Data Analysis', 'Feature Engineering', 'Training and Test Data']],
      ['Machine Learning Core', ['Supervised Learning', 'Regression Models', 'Classification Models', 'Unsupervised Learning', 'Model Evaluation Metrics', 'Overfitting and Regularization']],
      ['Applied AI', ['Neural Network Fundamentals', 'Generative AI Concepts', 'Prompt Engineering Fundamentals', 'Responsible AI and Ethics', 'Model Deployment Basics', 'AI / ML Project / Final Practice']]
    ]
  }
];

const buildModules = (modules) => {
  let topicOrder = 1;
  return modules.map(([name, topics], moduleIndex) => ({
    name,
    order: moduleIndex + 1,
    topics: {
      create: topics.map((topic) => ({ name: topic, order: topicOrder++ }))
    }
  }));
};

const seedCourse = async (definition) => {
  const expectedTopicCount = definition.modules.reduce((total, [, topics]) => total + topics.length, 0);
  if (expectedTopicCount !== 18) {
    throw new Error(`${definition.title} must define exactly 18 topics; found ${expectedTopicCount}.`);
  }

  const existing = await prisma.course.findUnique({
    where: { title: definition.title },
    include: { modules: { include: { topics: true } } }
  });
  const data = {
    description: definition.description,
    difficulty: definition.difficulty,
    topicCount: expectedTopicCount
  };

  if (!existing) {
    await prisma.course.create({
      data: { title: definition.title, ...data, modules: { create: buildModules(definition.modules) } }
    });
    console.log(`Created ${definition.title} with ${expectedTopicCount} topics.`);
    return;
  }

  const actualTopicCount = existing.modules.reduce((total, moduleItem) => total + moduleItem.topics.length, 0);
  await prisma.course.update({ where: { id: existing.id }, data });
  if (actualTopicCount === 0) {
    await prisma.course.update({
      where: { id: existing.id },
      data: { modules: { create: buildModules(definition.modules) } }
    });
    console.log(`Added modules and topics to existing ${definition.title}.`);
  } else {
    console.log(`Kept existing ${definition.title} curriculum (${actualTopicCount} topics) and refreshed course metadata.`);
  }
};

const questionDifficulty = (order) => (order <= 5 ? 'EASY' : order <= 10 ? 'MEDIUM' : 'HARD');

const createPracticeQuestions = (topic) => Array.from({ length: 15 }, (_, index) => {
  const order = index + 1;
  const expectedValue = `challenge-${order}`;
  return {
    topicId: topic.id,
    title: `${topic.name}: Challenge ${order}`,
    description: `Write a small ${questionDifficulty(order).toLowerCase()} solution for ${topic.name}. Your solve function must return '${expectedValue}'.`,
    codeTemplate: `function solve() {\n  // Return the required value for challenge ${order}.\n  \n}\n`,
    // This field remains private: practice APIs never serialize it or testCases.
    solutionCode: `function solve() {\n  return '${expectedValue}';\n}\n`,
    testCases: [{ requiredTokens: ['return', expectedValue] }],
    difficulty: questionDifficulty(order),
    order
  };
});

const seedPracticeQuestions = async () => {
  const [topics, existingQuestions] = await Promise.all([
    prisma.topic.findMany({ select: { id: true, name: true } }),
    prisma.practiceQuestion.findMany({ select: { topicId: true, order: true } })
  ]);
  const ordersByTopic = new Map();
  existingQuestions.forEach((question) => {
    const orders = ordersByTopic.get(question.topicId) || new Set();
    orders.add(question.order);
    ordersByTopic.set(question.topicId, orders);
  });
  await Promise.all(topics.map(async (topic) => {
    const existingOrders = ordersByTopic.get(topic.id) || new Set();
    const missing = createPracticeQuestions(topic).filter((question) => !existingOrders.has(question.order));
    if (missing.length) {
      await prisma.practiceQuestion.createMany({ data: missing });
      console.log(`Created ${missing.length} practice questions for ${topic.name}.`);
    }
  }));
};

const main = async () => {
  for (const definition of courseCatalog) {
    await seedCourse(definition);
  }
  await seedPracticeQuestions();
};

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
