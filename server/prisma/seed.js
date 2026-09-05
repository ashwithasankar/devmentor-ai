const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seed...");

  // ==========================================
  // CLEAN EXISTING LEARNING DATA
  // ==========================================

  console.log("🧹 Clearing existing course data...");

  await prisma.practiceAttempt.deleteMany();
  await prisma.practiceQuestion.deleteMany();
  await prisma.topicProgress.deleteMany();
  await prisma.chatSession.deleteMany();
  await prisma.module.deleteMany();
  await prisma.course.deleteMany();

  // ==========================================
  // JAVASCRIPT FUNDAMENTALS COURSE
  // ==========================================

  console.log("📚 Creating JavaScript Fundamentals course...");

  const javascriptCourse = await prisma.course.create({
    data: {
      title: "JavaScript Fundamentals",
      description:
        "Learn the core concepts of JavaScript from beginner fundamentals to practical programming concepts.",

      difficulty: "BEGINNER",

      topicCount: 12,

      modules: {
        create: [
          // ==========================================
          // MODULE 1
          // ==========================================

          {
            name: "JavaScript Basics",
            order: 1,

            topics: {
              create: [
                {
                  name: "Introduction to JavaScript",
                  order: 1,

                  practiceQuestions: {
                    create: [
                      {
                        title: "Your First JavaScript Program",

                        description:
                          "Create a JavaScript program that prints 'Hello, DevMentor!' to the console.",

                        codeTemplate:
                          "// Write your code below\n\n",

                        solutionCode:
                          'console.log("Hello, DevMentor!");',

                        testCases: [
                          {
                            input: "",
                            expectedOutput: "Hello, DevMentor!",
                          },
                        ],

                        difficulty: "EASY",
                        order: 1,
                      },
                    ],
                  },
                },

                {
                  name: "Variables and Data Types",
                  order: 2,

                  practiceQuestions: {
                    create: [
                      {
                        title: "Create Variables",

                        description:
                          "Create a variable named name with your name and a variable named age with your age. Print both values.",

                        codeTemplate:
                          "// Create your variables below\n\n",

                        solutionCode:
                          'const name = "Developer";\nconst age = 20;\nconsole.log(name);\nconsole.log(age);',

                        testCases: [
                          {
                            input: "",
                            expectedOutput: "Developer\n20",
                          },
                        ],

                        difficulty: "EASY",
                        order: 1,
                      },

                      {
                        title: "Identify Data Types",

                        description:
                          "Create variables containing a string, number and boolean value. Print the type of each variable.",

                        codeTemplate:
                          "// Write your code below\n\n",

                        solutionCode:
                          'const text = "DevMentor";\nconst number = 10;\nconst active = true;\n\nconsole.log(typeof text);\nconsole.log(typeof number);\nconsole.log(typeof active);',

                        testCases: [
                          {
                            input: "",
                            expectedOutput:
                              "string\nnumber\nboolean",
                          },
                        ],

                        difficulty: "EASY",
                        order: 2,
                      },
                    ],
                  },
                },

                {
                  name: "Operators",
                  order: 3,

                  practiceQuestions: {
                    create: [
                      {
                        title: "Simple Addition",

                        description:
                          "Create two numbers and print their sum.",

                        codeTemplate:
                          "const a = 10;\nconst b = 20;\n\n// Write your code below\n",

                        solutionCode:
                          "const a = 10;\nconst b = 20;\n\nconsole.log(a + b);",

                        testCases: [
                          {
                            input: "",
                            expectedOutput: "30",
                          },
                        ],

                        difficulty: "EASY",
                        order: 1,
                      },
                    ],
                  },
                },
              ],
            },
          },

          // ==========================================
          // MODULE 2
          // ==========================================

          {
            name: "Control Flow",
            order: 2,

            topics: {
              create: [
                {
                  name: "Conditional Statements",
                  order: 1,

                  practiceQuestions: {
                    create: [
                      {
                        title: "Check Adult Age",

                        description:
                          "Create a variable named age. If the age is 18 or above print 'Adult'. Otherwise print 'Minor'.",

                        codeTemplate:
                          "const age = 20;\n\n// Write your code below\n",

                        solutionCode:
                          'const age = 20;\n\nif (age >= 18) {\n  console.log("Adult");\n} else {\n  console.log("Minor");\n}',

                        testCases: [
                          {
                            input: "",
                            expectedOutput: "Adult",
                          },
                        ],

                        difficulty: "EASY",
                        order: 1,
                      },
                    ],
                  },
                },

                {
                  name: "Loops",
                  order: 2,

                  practiceQuestions: {
                    create: [
                      {
                        title: "Print Numbers",

                        description:
                          "Use a for loop to print numbers from 1 to 5.",

                        codeTemplate:
                          "// Write your loop below\n\n",

                        solutionCode:
                          "for (let i = 1; i <= 5; i++) {\n  console.log(i);\n}",

                        testCases: [
                          {
                            input: "",
                            expectedOutput: "1\n2\n3\n4\n5",
                          },
                        ],

                        difficulty: "EASY",
                        order: 1,
                      },
                    ],
                  },
                },
              ],
            },
          },

          // ==========================================
          // MODULE 3
          // ==========================================

          {
            name: "Functions",
            order: 3,

            topics: {
              create: [
                {
                  name: "Function Basics",
                  order: 1,

                  practiceQuestions: {
                    create: [
                      {
                        title: "Create a Greeting Function",

                        description:
                          "Create a function named greet that prints 'Hello Developer'. Call the function.",

                        codeTemplate:
                          "// Create your function below\n\n",

                        solutionCode:
                          'function greet() {\n  console.log("Hello Developer");\n}\n\ngreet();',

                        testCases: [
                          {
                            input: "",
                            expectedOutput: "Hello Developer",
                          },
                        ],

                        difficulty: "EASY",
                        order: 1,
                      },
                    ],
                  },
                },

                {
                  name: "Function Parameters",
                  order: 2,

                  practiceQuestions: {
                    create: [
                      {
                        title: "Add Two Numbers",

                        description:
                          "Create a function named add that accepts two parameters and returns their sum. Print the result.",

                        codeTemplate:
                          "// Write your function below\n\n",

                        solutionCode:
                          "function add(a, b) {\n  return a + b;\n}\n\nconsole.log(add(10, 20));",

                        testCases: [
                          {
                            input: "",
                            expectedOutput: "30",
                          },
                        ],

                        difficulty: "EASY",
                        order: 1,
                      },
                    ],
                  },
                },
              ],
            },
          },

          // ==========================================
          // MODULE 4
          // ==========================================

          {
            name: "Arrays and Objects",
            order: 4,

            topics: {
              create: [
                {
                  name: "Arrays",
                  order: 1,

                  practiceQuestions: {
                    create: [
                      {
                        title: "Array Access",

                        description:
                          "Create an array containing three programming languages and print the first item.",

                        codeTemplate:
                          "// Write your code below\n\n",

                        solutionCode:
                          'const languages = ["JavaScript", "Python", "Java"];\n\nconsole.log(languages[0]);',

                        testCases: [
                          {
                            input: "",
                            expectedOutput: "JavaScript",
                          },
                        ],

                        difficulty: "EASY",
                        order: 1,
                      },
                    ],
                  },
                },

                {
                  name: "Array Methods",
                  order: 2,

                  practiceQuestions: {
                    create: [
                      {
                        title: "Add an Array Item",

                        description:
                          "Create an array with two numbers. Add a third number using push and print the array.",

                        codeTemplate:
                          "// Write your code below\n\n",

                        solutionCode:
                          "const numbers = [1, 2];\nnumbers.push(3);\n\nconsole.log(numbers);",

                        testCases: [
                          {
                            input: "",
                            expectedOutput: "1,2,3",
                          },
                        ],

                        difficulty: "EASY",
                        order: 1,
                      },
                    ],
                  },
                },

                {
                  name: "Objects",
                  order: 3,

                  practiceQuestions: {
                    create: [
                      {
                        title: "Create a Developer Object",

                        description:
                          "Create an object with name and role properties. Print the name.",

                        codeTemplate:
                          "// Write your code below\n\n",

                        solutionCode:
                          'const developer = {\n  name: "Alex",\n  role: "Frontend Developer"\n};\n\nconsole.log(developer.name);',

                        testCases: [
                          {
                            input: "",
                            expectedOutput: "Alex",
                          },
                        ],

                        difficulty: "EASY",
                        order: 1,
                      },
                    ],
                  },
                },
              ],
            },
          },

          // ==========================================
          // MODULE 5
          // ==========================================

          {
            name: "Modern JavaScript",
            order: 5,

            topics: {
              create: [
                {
                  name: "Arrow Functions",
                  order: 1,

                  practiceQuestions: {
                    create: [
                      {
                        title: "Arrow Function",

                        description:
                          "Create an arrow function named square that returns the square of a number. Print square(5).",

                        codeTemplate:
                          "// Write your code below\n\n",

                        solutionCode:
                          "const square = (number) => number * number;\n\nconsole.log(square(5));",

                        testCases: [
                          {
                            input: "",
                            expectedOutput: "25",
                          },
                        ],

                        difficulty: "EASY",
                        order: 1,
                      },
                    ],
                  },
                },

                {
                  name: "ES6 Features",
                  order: 2,

                  practiceQuestions: {
                    create: [
                      {
                        title: "Template Literals",

                        description:
                          "Create a name variable and use a template literal to print a greeting.",

                        codeTemplate:
                          "// Write your code below\n\n",

                        solutionCode:
                          'const name = "Developer";\nconsole.log(`Hello ${name}`);',

                        testCases: [
                          {
                            input: "",
                            expectedOutput: "Hello Developer",
                          },
                        ],

                        difficulty: "EASY",
                        order: 1,
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },

    include: {
      modules: {
        include: {
          topics: {
            include: {
              practiceQuestions: true,
            },
          },
        },
      },
    },
  });

  console.log("✅ JavaScript course created successfully!");
  console.log(`📚 Course: ${javascriptCourse.title}`);
  console.log(
    `📦 Modules created: ${javascriptCourse.modules.length}`
  );

  const totalTopics = javascriptCourse.modules.reduce(
    (total, module) => total + module.topics.length,
    0
  );

  const totalQuestions = javascriptCourse.modules.reduce(
    (total, module) =>
      total +
      module.topics.reduce(
        (topicTotal, topic) =>
          topicTotal + topic.practiceQuestions.length,
        0
      ),
    0
  );

  console.log(`📖 Topics created: ${totalTopics}`);
  console.log(`💻 Practice questions created: ${totalQuestions}`);

  console.log("🎉 Database seeding completed successfully!");
}

main()
  .catch((error) => {
    console.error("❌ Error while seeding database:");
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });