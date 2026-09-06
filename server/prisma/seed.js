const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

// ============================================================
// NOTE ON "JavaScript Fundamentals"
// ============================================================
// The "JavaScript Fundamentals" course already exists in the database
// and its practice questions were patched in-place with requiredTokens.
// This script intentionally does NOT touch that course: real users have
// enrolled in it and progressed through it, and re-seeding it here with
// a different shape would risk overwriting real state.
// ============================================================

// ============================================================
// SAFE, NON-DESTRUCTIVE UPSERT HELPER
// ============================================================
// Course.title has a @unique constraint, so Prisma's native upsert
// works for courses. Module/Topic/PracticeQuestion have no unique
// natural key in the schema, so we do manual find-or-create/update
// instead of a schema change. Re-running this script is always safe:
// it never deletes data, never duplicates a course/module/topic/
// question, and never touches Enrollment, TopicProgress or
// PracticeAttempt rows.
// ============================================================

async function upsertCourse(courseDef) {
  const totalTopics = courseDef.modules.reduce((sum, m) => sum + m.topics.length, 0);

  const course = await prisma.course.upsert({
    where: { title: courseDef.title },
    update: {
      description: courseDef.description,
      difficulty: courseDef.difficulty,
      topicCount: totalTopics
    },
    create: {
      title: courseDef.title,
      description: courseDef.description,
      difficulty: courseDef.difficulty,
      topicCount: totalTopics
    }
  });

  console.log(`\n📚 Course: ${course.title}`);

  for (const moduleDef of courseDef.modules) {
    let moduleRow = await prisma.module.findFirst({
      where: { courseId: course.id, name: moduleDef.name }
    });

    if (moduleRow) {
      moduleRow = await prisma.module.update({
        where: { id: moduleRow.id },
        data: { order: moduleDef.order }
      });
    } else {
      moduleRow = await prisma.module.create({
        data: { courseId: course.id, name: moduleDef.name, order: moduleDef.order }
      });
    }

    console.log(`  📦 Module: ${moduleRow.name}`);

    for (const topicDef of moduleDef.topics) {
      let topicRow = await prisma.topic.findFirst({
        where: { moduleId: moduleRow.id, name: topicDef.name }
      });

      if (topicRow) {
        topicRow = await prisma.topic.update({
          where: { id: topicRow.id },
          data: { order: topicDef.order }
        });
      } else {
        topicRow = await prisma.topic.create({
          data: { moduleId: moduleRow.id, name: topicDef.name, order: topicDef.order }
        });
      }

      let questionCount = 0;

      for (const questionDef of topicDef.practiceQuestions) {
        const existingQuestion = await prisma.practiceQuestion.findFirst({
          where: { topicId: topicRow.id, title: questionDef.title }
        });

        if (existingQuestion) {
          await prisma.practiceQuestion.update({
            where: { id: existingQuestion.id },
            data: {
              description: questionDef.description,
              codeTemplate: questionDef.codeTemplate,
              solutionCode: questionDef.solutionCode,
              testCases: questionDef.testCases,
              difficulty: questionDef.difficulty,
              order: questionDef.order
            }
          });
        } else {
          await prisma.practiceQuestion.create({
            data: {
              topicId: topicRow.id,
              title: questionDef.title,
              description: questionDef.description,
              codeTemplate: questionDef.codeTemplate,
              solutionCode: questionDef.solutionCode,
              testCases: questionDef.testCases,
              difficulty: questionDef.difficulty,
              order: questionDef.order
            }
          });
        }

        questionCount += 1;
      }

      console.log(`    📖 Topic: ${topicRow.name} (${questionCount} questions)`);
    }
  }

  return course;
}

// ============================================================
// COMPACT CONTENT-AUTHORING HELPERS
// ============================================================
// Each question is authored as a short tuple so 15-per-topic is
// tractable to write and review: [title, description, solutionCode,
// requiredTokens, difficulty]. buildQuestions() expands tuples into
// the full PracticeQuestion shape and assigns order 1..N.

const TEMPLATES = {
  js: "// Write your code below\n\n",
  css: "/* Write your CSS below */\n\n",
  html: "<!-- Write your HTML below -->\n\n",
  shell: "# Write your command(s) below\n\n"
};

function buildQuestions(tuples, lang = "js") {
  return tuples.map(([title, description, solutionCode, tokens, difficulty], index) => ({
    title,
    description,
    codeTemplate: TEMPLATES[lang],
    solutionCode,
    testCases: [{ requiredTokens: tokens }],
    difficulty,
    order: index + 1
  }));
}

function topic(name, order, tuples, lang = "js") {
  return { name, order, practiceQuestions: buildQuestions(tuples, lang) };
}

// ============================================================
// COURSE DEFINITIONS
// ============================================================

const courses = [

  // ==========================================================
  // REACT
  // ==========================================================
  {
    title: "React",
    description: "Learn component-driven UI development with React: JSX, props, state, hooks, and real-world patterns used in interviews and production apps.",
    difficulty: "INTERMEDIATE",
    modules: [
      {
        name: "React Fundamentals",
        order: 1,
        topics: [
          topic("JSX and Components", 1, [
            ["Create a Welcome Component", "Create a functional React component named Welcome that renders an <h1> saying 'Hello, React!'.", "function Welcome() {\n  return <h1>Hello, React!</h1>;\n}", ["function", "return", "<h1>"], "EASY"],
            ["Render a Paragraph Component", "Create a component named Info that renders a <p> with the text 'React is a UI library'.", "function Info() {\n  return <p>React is a UI library</p>;\n}", ["function", "return", "<p>"], "EASY"],
            ["Create a Nested Component", "Create a component App that renders a Header component inside a <div>.", "function App() {\n  return <div><Header /></div>;\n}", ["function", "return", "<div>"], "EASY"],
            ["Return Multiple Elements with a Fragment", "Create a component that returns two sibling elements wrapped in a React Fragment.", "function Info() {\n  return (\n    <>\n      <h1>Title</h1>\n      <p>Text</p>\n    </>\n  );\n}", ["<>", "return"], "MEDIUM"],
            ["Render a Component Conditionally", "Create a component that renders 'Loading...' if a loading prop is true, otherwise renders 'Ready'.", "function Status({ loading }) {\n  return loading ? <p>Loading...</p> : <p>Ready</p>;\n}", ["function", "return", "?"], "MEDIUM"],
            ["Create a Component with Inline Styles", "Create a component that renders a div with inline style setting color to red.", "function Alert() {\n  return <div style={{ color: 'red' }}>Alert</div>;\n}", ["style", "color"], "EASY"],
            ["Render a Self-Closing Component", "Create a component named Divider that renders a horizontal rule element.", "function Divider() {\n  return <hr />;\n}", ["function", "return", "<hr"], "EASY"],
            ["Apply a className to an Element", "Create a component that renders a div with className 'card'.", "function Card() {\n  return <div className=\"card\">Card</div>;\n}", ["classname", "div"], "EASY"],
            ["Use a JavaScript Expression in JSX", "Create a component that renders the sum of 2 and 3 inside curly braces.", "function Sum() {\n  return <p>{2 + 3}</p>;\n}", ["function", "return", "{"], "EASY"],
            ["Create a Component That Accepts Children", "Create a Box component that renders its children inside a div.", "function Box({ children }) {\n  return <div>{children}</div>;\n}", ["children", "return"], "MEDIUM"],
            ["Create a Component with a Default Export", "Create a Header component and export it as the default export of the module.", "function Header() {\n  return <header>Header</header>;\n}\n\nexport default Header;", ["export default", "function"], "EASY"],
            ["Render a List of Static Items", "Create a component that renders three hardcoded list items inside an unordered list.", "function List() {\n  return (\n    <ul>\n      <li>One</li>\n      <li>Two</li>\n      <li>Three</li>\n    </ul>\n  );\n}", ["<ul>", "<li>"], "EASY"],
            ["Render a Comment Inside JSX", "Create a component that includes a JSX comment above the returned element.", "function Note() {\n  return (\n    <>\n      {/* comment */}\n      <p>Note</p>\n    </>\n  );\n}", ["/*", "return"], "MEDIUM"],
            ["Use Boolean Attribute Shorthand", "Create an input component that is disabled by default using shorthand boolean attribute syntax.", "function Field() {\n  return <input disabled />;\n}", ["disabled", "input"], "EASY"],
            ["Combine Multiple Components in a Layout", "Create a Layout component that renders Header, Main, and Footer components in order.", "function Layout() {\n  return (\n    <>\n      <Header />\n      <Main />\n      <Footer />\n    </>\n  );\n}", ["<header", "<footer"], "MEDIUM"]
          ]),
          topic("Props", 2, [
            ["Pass and Use Props", "Create a component named Greeting that accepts a name prop and renders 'Hello, {name}'.", "function Greeting({ name }) {\n  return <p>Hello, {name}</p>;\n}", ["function", "return", "name"], "EASY"],
            ["Pass Multiple Props", "Create a component UserCard that accepts name and age props and renders both.", "function UserCard({ name, age }) {\n  return <p>{name} - {age}</p>;\n}", ["function", "return", "age"], "EASY"],
            ["Set a Default Prop Value", "Create a component Badge that accepts a label prop defaulting to 'New' if not provided.", "function Badge({ label = 'New' }) {\n  return <span>{label}</span>;\n}", ["function", "=", "return"], "MEDIUM"],
            ["Pass a Function as a Prop", "Create a component Button that accepts an onClick prop and calls it when clicked.", "function Button({ onClick }) {\n  return <button onClick={onClick}>Click</button>;\n}", ["onclick", "function"], "EASY"],
            ["Spread Props onto an Element", "Create a component Input that spreads all received props onto an input element.", "function Input(props) {\n  return <input {...props} />;\n}", ["{...props}"], "MEDIUM"],
            ["Pass an Object as a Prop", "Create a component Profile that accepts a user object prop and renders user.name.", "function Profile({ user }) {\n  return <p>{user.name}</p>;\n}", ["user.name", "function"], "EASY"],
            ["Pass Children Alongside Props", "Create a Card component that accepts a title prop and renders children below the title.", "function Card({ title, children }) {\n  return (\n    <div>\n      <h3>{title}</h3>\n      {children}\n    </div>\n  );\n}", ["children", "title"], "MEDIUM"],
            ["Render a Fallback When a Prop Is Missing", "Create a component Avatar that renders 'No Image' if the src prop is not provided.", "function Avatar({ src }) {\n  return src ? <img src={src} /> : <p>No Image</p>;\n}", ["src", "?"], "MEDIUM"],
            ["Pass an Array as a Prop", "Create a component Tags that accepts a tags array prop and renders its length.", "function Tags({ tags }) {\n  return <p>{tags.length} tags</p>;\n}", ["tags.length", "function"], "EASY"],
            ["Rename a Destructured Prop", "Create a component that accepts a prop named type but destructures it locally as kind.", "function Icon({ type: kind }) {\n  return <span>{kind}</span>;\n}", ["function", "return"], "MEDIUM"],
            ["Pass a Boolean Prop", "Create a component Notice that renders differently based on a boolean urgent prop.", "function Notice({ urgent }) {\n  return urgent ? <strong>Urgent</strong> : <span>Info</span>;\n}", ["urgent", "?"], "EASY"],
            ["Pass Props Down Through a Child Component", "Create a Parent component that receives a name prop and passes it to a Child component.", "function Parent({ name }) {\n  return <Child name={name} />;\n}", ["name", "function"], "MEDIUM"],
            ["Accept a Render Function as a Prop", "Create a component List that accepts a renderItem function prop and calls it for each item.", "function List({ items, renderItem }) {\n  return <ul>{items.map(renderItem)}</ul>;\n}", ["renderitem", ".map("], "HARD"],
            ["Format a Numeric Prop for Display", "Create a component Price that accepts an amount prop and formats it with a dollar sign.", "function Price({ amount }) {\n  return <span>${amount}</span>;\n}", ["amount", "function"], "EASY"],
            ["Pass Event Data Through Props", "Create a component SearchBox that accepts an onSearch prop and calls it with the input value on change.", "function SearchBox({ onSearch }) {\n  return <input onChange={(e) => onSearch(e.target.value)} />;\n}", ["onchange", "onsearch"], "HARD"]
          ])
        ]
      },
      {
        name: "State and Events",
        order: 2,
        topics: [
          topic("useState Hook", 1, [
            ["Build a Counter with useState", "Create a Counter component using useState that increments a count when a button is clicked.", "function Counter() {\n  const [count, setCount] = useState(0);\n  return (\n    <button onClick={() => setCount(count + 1)}>{count}</button>\n  );\n}", ["usestate", "onclick", "setcount"], "EASY"],
            ["Toggle a Boolean with useState", "Create a component with a boolean isOn state and a button that toggles it.", "function Toggle() {\n  const [isOn, setIsOn] = useState(false);\n  return <button onClick={() => setIsOn(!isOn)}>{isOn ? 'On' : 'Off'}</button>;\n}", ["usestate", "setison"], "EASY"],
            ["Initialize State from a Prop", "Create a component that initializes a count state from an initialCount prop.", "function Counter({ initialCount }) {\n  const [count] = useState(initialCount);\n  return <p>{count}</p>;\n}", ["usestate", "initialcount"], "EASY"],
            ["Update State Based on Previous State", "Create a counter that increments using the functional updater form of setCount.", "function Counter() {\n  const [count, setCount] = useState(0);\n  const increment = () => setCount((prev) => prev + 1);\n  return <button onClick={increment}>{count}</button>;\n}", ["usestate", "prev"], "MEDIUM"],
            ["Manage an Object in State", "Create a component with a user state object containing name and age, and a function to update the name.", "function Profile() {\n  const [user, setUser] = useState({ name: '', age: 0 });\n  const setName = (name) => setUser({ ...user, name });\n  return null;\n}", ["usestate", "...user"], "MEDIUM"],
            ["Manage an Array in State", "Create a component with an items array state and a function to add a new item.", "function List() {\n  const [items, setItems] = useState([]);\n  const addItem = (item) => setItems([...items, item]);\n  return null;\n}", ["usestate", "...items"], "MEDIUM"],
            ["Reset State to Its Initial Value", "Create a form component with a reset function that sets an input state back to an empty string.", "function Form() {\n  const [value, setValue] = useState('');\n  const reset = () => setValue('');\n  return null;\n}", ["usestate", "reset"], "EASY"],
            ["Use Multiple useState Calls", "Create a component that manages both a name and an email field with separate useState calls.", "function Form() {\n  const [name, setName] = useState('');\n  const [email, setEmail] = useState('');\n  return null;\n}", ["usestate", "setemail"], "EASY"],
            ["Lazily Initialize State", "Create a component that initializes state using a function passed to useState instead of a direct value.", "function Heavy() {\n  const [value] = useState(() => computeExpensiveValue());\n  return null;\n}", ["usestate", "() =>"], "HARD"],
            ["Derive a Value from State", "Create a component with a count state and display whether the count is even or odd.", "function Counter() {\n  const [count] = useState(0);\n  const label = count % 2 === 0 ? 'Even' : 'Odd';\n  return <p>{label}</p>;\n}", ["usestate", "%"], "MEDIUM"],
            ["Decrement State with a Minimum Limit", "Create a counter that decrements but never goes below zero.", "function Counter() {\n  const [count, setCount] = useState(0);\n  const decrement = () => setCount((prev) => Math.max(0, prev - 1));\n  return <button onClick={decrement}>{count}</button>;\n}", ["usestate", "math.max"], "MEDIUM"],
            ["Toggle Visibility of an Element", "Create a component with a visible boolean state that shows or hides a paragraph.", "function Toggle() {\n  const [visible, setVisible] = useState(true);\n  return visible ? <p>Shown</p> : null;\n}", ["usestate", "visible"], "EASY"],
            ["Track the Selected Item in a List", "Create a component with a selectedId state that updates when a list item is clicked.", "function List({ items }) {\n  const [selectedId, setSelectedId] = useState(null);\n  return items.map((item) => (\n    <li key={item.id} onClick={() => setSelectedId(item.id)}>{item.name}</li>\n  ));\n}", ["usestate", "setselectedid"], "HARD"],
            ["Derive a className from State", "Create a component whose className changes to 'active' based on an isActive state.", "function Item() {\n  const [isActive] = useState(false);\n  return <div className={isActive ? 'active' : ''}>Item</div>;\n}", ["usestate", "isactive"], "MEDIUM"],
            ["Reset Multiple State Values Together", "Create a form component with a clearAll function that resets both name and email state to empty strings.", "function Form() {\n  const [name, setName] = useState('');\n  const [email, setEmail] = useState('');\n  const clearAll = () => {\n    setName('');\n    setEmail('');\n  };\n  return null;\n}", ["usestate", "clearall"], "HARD"]
          ]),
          topic("Handling Events", 2, [
            ["Build a Controlled Input", "Create a controlled input component that keeps its value in sync with useState as the user types.", "function NameInput() {\n  const [name, setName] = useState('');\n  return <input value={name} onChange={(e) => setName(e.target.value)} />;\n}", ["usestate", "onchange", "value"], "MEDIUM"],
            ["Handle a Button Click", "Create a component with a button that logs 'Clicked!' when clicked.", "function Btn() {\n  return <button onClick={() => console.log('Clicked!')}>Click</button>;\n}", ["onclick", "console.log"], "EASY"],
            ["Handle Form Submission", "Create a form that prevents the default submit behavior and logs the form data.", "function Form() {\n  const handleSubmit = (e) => {\n    e.preventDefault();\n    console.log('submitted');\n  };\n  return <form onSubmit={handleSubmit}></form>;\n}", ["onsubmit", "preventdefault"], "MEDIUM"],
            ["Handle a Key Press Event", "Create an input that logs the pressed key using the onKeyDown event.", "function Input() {\n  return <input onKeyDown={(e) => console.log(e.key)} />;\n}", ["onkeydown", "e.key"], "MEDIUM"],
            ["Pass Arguments to an Event Handler", "Create a list of buttons where each button's onClick passes its own id to a handler function.", "function List({ items }) {\n  const handleClick = (id) => console.log(id);\n  return items.map((item) => (\n    <button key={item.id} onClick={() => handleClick(item.id)}>{item.name}</button>\n  ));\n}", ["onclick", "handleclick"], "MEDIUM"],
            ["Handle a Checkbox Change", "Create a controlled checkbox that toggles a checked state using useState.", "function Checkbox() {\n  const [checked, setChecked] = useState(false);\n  return <input type=\"checkbox\" checked={checked} onChange={() => setChecked(!checked)} />;\n}", ["onchange", "checked"], "EASY"],
            ["Handle a Select Dropdown Change", "Create a controlled select element that stores the chosen value in state.", "function Select() {\n  const [value, setValue] = useState('');\n  return <select value={value} onChange={(e) => setValue(e.target.value)}></select>;\n}", ["onchange", "e.target.value"], "MEDIUM"],
            ["Prevent Double Submission", "Create a button that disables itself immediately after being clicked to prevent double submission.", "function Submit() {\n  const [disabled, setDisabled] = useState(false);\n  const handleClick = () => setDisabled(true);\n  return <button disabled={disabled} onClick={handleClick}>Submit</button>;\n}", ["disabled", "onclick"], "MEDIUM"],
            ["Handle Mouse Enter and Leave", "Create a component that tracks a hovered state using onMouseEnter and onMouseLeave.", "function Card() {\n  const [hovered, setHovered] = useState(false);\n  return <div onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>Card</div>;\n}", ["onmouseenter", "onmouseleave"], "EASY"],
            ["Stop Event Propagation", "Create a nested clickable element where the inner click handler stops propagation to the outer one.", "function Nested() {\n  const handleInner = (e) => {\n    e.stopPropagation();\n  };\n  return (\n    <div onClick={() => console.log('outer')}>\n      <button onClick={handleInner}>Inner</button>\n    </div>\n  );\n}", ["stoppropagation", "onclick"], "HARD"],
            ["Handle Focus and Blur Events", "Create an input that tracks whether it is focused using onFocus and onBlur.", "function Input() {\n  const [focused, setFocused] = useState(false);\n  return <input onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} />;\n}", ["onfocus", "onblur"], "MEDIUM"],
            ["Create a Reusable Change Handler", "Create a form with a single handleChange function that updates the correct field based on the input's name attribute.", "function Form() {\n  const [values, setValues] = useState({});\n  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });\n  return <input name=\"email\" onChange={handleChange} />;\n}", ["e.target.name", "onchange"], "HARD"],
            ["Trigger an Action on Double Click", "Create a component that logs 'Double clicked' using the onDoubleClick event.", "function Box() {\n  return <div onDoubleClick={() => console.log('Double clicked')}>Box</div>;\n}", ["ondoubleclick", "console.log"], "EASY"],
            ["Handle a Textarea Change", "Create a controlled textarea component that stores its value in state.", "function Notes() {\n  const [text, setText] = useState('');\n  return <textarea value={text} onChange={(e) => setText(e.target.value)} />;\n}", ["textarea", "onchange"], "MEDIUM"],
            ["Prevent Default on a Link Click", "Create an anchor tag that prevents its default navigation behavior when clicked.", "function LinkButton() {\n  return <a href=\"#\" onClick={(e) => e.preventDefault()}>Link</a>;\n}", ["preventdefault", "onclick"], "MEDIUM"]
          ])
        ]
      },
      {
        name: "Hooks and Effects",
        order: 3,
        topics: [
          topic("useEffect for Data Fetching", 1, [
            ["Fetch Data on Mount", "Use useEffect to fetch data from an API when the component mounts and store the result in state.", "function Users() {\n  const [users, setUsers] = useState([]);\n  useEffect(() => {\n    fetch('/api/users').then((res) => res.json()).then(setUsers);\n  }, []);\n  return null;\n}", ["useeffect", "usestate", "fetch"], "MEDIUM"],
            ["Run an Effect on Every Render", "Create a component with a useEffect that logs a message with no dependency array, running after every render.", "function Logger() {\n  useEffect(() => {\n    console.log('rendered');\n  });\n  return null;\n}", ["useeffect", "console.log"], "EASY"],
            ["Run an Effect When a Value Changes", "Create a component with a useEffect that logs the current count whenever count changes.", "function Counter({ count }) {\n  useEffect(() => {\n    console.log(count);\n  }, [count]);\n  return null;\n}", ["useeffect", "[count]"], "MEDIUM"],
            ["Clean Up an Effect", "Create a component that sets an interval in useEffect and clears it in the cleanup function.", "function Timer() {\n  useEffect(() => {\n    const id = setInterval(() => {}, 1000);\n    return () => clearInterval(id);\n  }, []);\n  return null;\n}", ["useeffect", "clearinterval"], "HARD"],
            ["Refetch Data When a Prop Changes", "Create a component that refetches user data whenever the userId prop changes.", "function User({ userId }) {\n  const [user, setUser] = useState(null);\n  useEffect(() => {\n    fetch(`/api/users/${userId}`).then((res) => res.json()).then(setUser);\n  }, [userId]);\n  return null;\n}", ["useeffect", "[userid]"], "MEDIUM"],
            ["Subscribe to a Window Event", "Create a component that listens for window resize events in useEffect and removes the listener on cleanup.", "function Watcher() {\n  useEffect(() => {\n    const handler = () => {};\n    window.addEventListener('resize', handler);\n    return () => window.removeEventListener('resize', handler);\n  }, []);\n  return null;\n}", ["addeventlistener", "removeeventlistener"], "HARD"],
            ["Fetch Once on Mount Only", "Create a component that fetches data once on mount using an empty dependency array to avoid infinite re-fetching.", "function Data() {\n  const [data, setData] = useState(null);\n  useEffect(() => {\n    fetch('/api/data').then((res) => res.json()).then(setData);\n  }, []);\n  return null;\n}", ["useeffect", "fetch"], "EASY"],
            ["Handle a Fetch Error in useEffect", "Create a component that catches a failed fetch inside useEffect and stores an error message in state.", "function Data() {\n  const [error, setError] = useState('');\n  useEffect(() => {\n    fetch('/api/data').catch(() => setError('Failed to load'));\n  }, []);\n  return null;\n}", ["useeffect", ".catch("], "MEDIUM"],
            ["Show a Loading State While Fetching", "Create a component with a loading state that starts true and is set to false once the fetch resolves.", "function Data() {\n  const [loading, setLoading] = useState(true);\n  useEffect(() => {\n    fetch('/api/data').then(() => setLoading(false));\n  }, []);\n  return null;\n}", ["useeffect", "setloading"], "MEDIUM"],
            ["Use Async/Await Inside useEffect", "Create a component that defines an async function inside useEffect to fetch and set data.", "function Data() {\n  const [data, setData] = useState(null);\n  useEffect(() => {\n    async function load() {\n      const res = await fetch('/api/data');\n      setData(await res.json());\n    }\n    load();\n  }, []);\n  return null;\n}", ["useeffect", "await"], "HARD"],
            ["Sync Document Title with State", "Create a component that updates document.title inside useEffect whenever a count state changes.", "function Counter({ count }) {\n  useEffect(() => {\n    document.title = `Count: ${count}`;\n  }, [count]);\n  return null;\n}", ["useeffect", "document.title"], "MEDIUM"],
            ["Debounce a Value with setTimeout", "Create a component that waits 300ms after a query prop changes before triggering a search, using setTimeout inside useEffect.", "function Search({ query }) {\n  useEffect(() => {\n    const timer = setTimeout(() => {\n      search(query);\n    }, 300);\n    return () => clearTimeout(timer);\n  }, [query]);\n  return null;\n}", ["useeffect", "settimeout"], "HARD"],
            ["Fetch Conditionally Inside an Effect", "Create a component that only fetches user details inside useEffect when an isOpen prop is true.", "function Modal({ isOpen, userId }) {\n  useEffect(() => {\n    if (isOpen) {\n      fetch(`/api/users/${userId}`);\n    }\n  }, [isOpen, userId]);\n  return null;\n}", ["useeffect", "isopen"], "MEDIUM"],
            ["Cancel a Fetch Request on Unmount", "Create a component that uses an AbortController to cancel a fetch request in the cleanup function of useEffect.", "function Data() {\n  useEffect(() => {\n    const controller = new AbortController();\n    fetch('/api/data', { signal: controller.signal });\n    return () => controller.abort();\n  }, []);\n  return null;\n}", ["abortcontroller", ".abort("], "HARD"],
            ["React to Multiple Dependencies", "Create a component that logs a message inside useEffect whenever either a page or filter value changes.", "function List({ page, filter }) {\n  useEffect(() => {\n    console.log('reload');\n  }, [page, filter]);\n  return null;\n}", ["useeffect", "[page, filter]"], "MEDIUM"]
          ]),
          topic("Custom Hooks", 2, [
            ["Create a useToggle Hook", "Create a custom hook named useToggle that returns a boolean value and a function to toggle it.", "function useToggle(initial = false) {\n  const [value, setValue] = useState(initial);\n  const toggle = () => setValue((prev) => !prev);\n  return [value, toggle];\n}", ["usestate", "usetoggle", "return"], "HARD"],
            ["Create a useCounter Hook", "Create a custom hook useCounter that returns a count and increment/decrement functions.", "function useCounter(initial = 0) {\n  const [count, setCount] = useState(initial);\n  const increment = () => setCount(count + 1);\n  const decrement = () => setCount(count - 1);\n  return { count, increment, decrement };\n}", ["usestate", "usecounter"], "MEDIUM"],
            ["Create a useLocalStorage Hook", "Create a custom hook useLocalStorage that syncs a state value with localStorage.", "function useLocalStorage(key, initialValue) {\n  const [value, setValue] = useState(initialValue);\n  useEffect(() => {\n    localStorage.setItem(key, value);\n  }, [value]);\n  return [value, setValue];\n}", ["uselocalstorage", "localstorage"], "HARD"],
            ["Create a useFetch Hook", "Create a custom hook useFetch that takes a URL and returns data and loading state.", "function useFetch(url) {\n  const [data, setData] = useState(null);\n  const [loading, setLoading] = useState(true);\n  useEffect(() => {\n    fetch(url).then((res) => res.json()).then((result) => {\n      setData(result);\n      setLoading(false);\n    });\n  }, [url]);\n  return { data, loading };\n}", ["usefetch", "useeffect"], "HARD"],
            ["Create a usePrevious Hook", "Create a custom hook usePrevious that returns the previous value of a variable using useRef.", "function usePrevious(value) {\n  const ref = useRef();\n  useEffect(() => {\n    ref.current = value;\n  });\n  return ref.current;\n}", ["useprevious", "useref"], "HARD"],
            ["Create a useWindowSize Hook", "Create a custom hook useWindowSize that returns the current window width and height, updating on resize.", "function useWindowSize() {\n  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });\n  useEffect(() => {\n    const handler = () => setSize({ width: window.innerWidth, height: window.innerHeight });\n    window.addEventListener('resize', handler);\n    return () => window.removeEventListener('resize', handler);\n  }, []);\n  return size;\n}", ["usewindowsize", "addeventlistener"], "HARD"],
            ["Create a useDebounce Hook", "Create a custom hook useDebounce that returns a debounced version of a value after a delay.", "function useDebounce(value, delay) {\n  const [debounced, setDebounced] = useState(value);\n  useEffect(() => {\n    const timer = setTimeout(() => setDebounced(value), delay);\n    return () => clearTimeout(timer);\n  }, [value, delay]);\n  return debounced;\n}", ["usedebounce", "settimeout"], "HARD"],
            ["Create a useOnlineStatus Hook", "Create a custom hook useOnlineStatus that returns whether the browser is currently online.", "function useOnlineStatus() {\n  const [online, setOnline] = useState(navigator.onLine);\n  useEffect(() => {\n    const handler = () => setOnline(navigator.onLine);\n    window.addEventListener('online', handler);\n    window.addEventListener('offline', handler);\n    return () => {\n      window.removeEventListener('online', handler);\n      window.removeEventListener('offline', handler);\n    };\n  }, []);\n  return online;\n}", ["useonlinestatus", "navigator.online"], "HARD"],
            ["Create a useForm Hook", "Create a custom hook useForm that manages form field values and a handleChange function.", "function useForm(initialValues) {\n  const [values, setValues] = useState(initialValues);\n  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });\n  return { values, handleChange };\n}", ["useform", "handlechange"], "MEDIUM"],
            ["Create a useInterval Hook", "Create a custom hook useInterval that runs a callback repeatedly at a given delay and cleans up on unmount.", "function useInterval(callback, delay) {\n  useEffect(() => {\n    const id = setInterval(callback, delay);\n    return () => clearInterval(id);\n  }, [callback, delay]);\n}", ["useinterval", "setinterval"], "MEDIUM"],
            ["Create a useClickOutside Hook", "Create a custom hook useClickOutside that calls a handler when a click occurs outside a referenced element.", "function useClickOutside(ref, handler) {\n  useEffect(() => {\n    const listener = (e) => {\n      if (!ref.current.contains(e.target)) handler();\n    };\n    document.addEventListener('click', listener);\n    return () => document.removeEventListener('click', listener);\n  }, [ref, handler]);\n}", ["useclickoutside", "addeventlistener"], "HARD"],
            ["Create a useAuth Hook", "Create a custom hook useAuth that fetches the current user from the backend and returns it.", "function useAuth() {\n  const [user, setUser] = useState(null);\n  useEffect(() => {\n    api.get('/auth/me').then((res) => setUser(res.data.user));\n  }, []);\n  return user;\n}", ["useauth", "useeffect"], "MEDIUM"],
            ["Compose Two Custom Hooks Together", "Create a custom hook useUserData that combines useAuth and useFetch to return the current user's fetched profile.", "function useUserData() {\n  const user = useAuth();\n  const { data } = useFetch(user ? `/api/profile/${user.id}` : null);\n  return data;\n}", ["useuserdata", "usefetch"], "HARD"],
            ["Create a useMediaQuery Hook", "Create a custom hook useMediaQuery that returns whether a given CSS media query currently matches.", "function useMediaQuery(query) {\n  const [matches, setMatches] = useState(false);\n  useEffect(() => {\n    const mql = window.matchMedia(query);\n    setMatches(mql.matches);\n  }, [query]);\n  return matches;\n}", ["usemediaquery", "matchmedia"], "HARD"],
            ["Return Multiple Values from a Custom Hook", "Create a custom hook useToggleArray that mirrors useState's array-return convention for a boolean toggle.", "function useToggleArray(initial = false) {\n  const [value, setValue] = useState(initial);\n  return [value, () => setValue(!value)];\n}", ["usetogglearray", "usestate"], "MEDIUM"]
          ])
        ]
      },
      {
        name: "Forms and Lists",
        order: 4,
        topics: [
          topic("Rendering Lists", 1, [
            ["Render a Todo List", "Render a list of todo items using array.map, giving each rendered item a unique key.", "function TodoList({ todos }) {\n  return (\n    <ul>\n      {todos.map((todo) => (\n        <li key={todo.id}>{todo.text}</li>\n      ))}\n    </ul>\n  );\n}", [".map(", "key"], "MEDIUM"],
            ["Render a List with an Index-Based Key", "Render a list of strings using their array index as the key.", "function Names({ names }) {\n  return <ul>{names.map((name, index) => <li key={index}>{name}</li>)}</ul>;\n}", [".map(", "key"], "EASY"],
            ["Filter a List Before Rendering", "Render only the completed todos from a todos array.", "function Done({ todos }) {\n  return <ul>{todos.filter((t) => t.done).map((t) => <li key={t.id}>{t.text}</li>)}</ul>;\n}", [".filter(", ".map("], "MEDIUM"],
            ["Render an Empty State", "Render a message 'No items' when the items array is empty, otherwise render the list.", "function Items({ items }) {\n  return items.length ? <ul>{items.map((i) => <li key={i.id}>{i.name}</li>)}</ul> : <p>No items</p>;\n}", [".length", ".map("], "MEDIUM"],
            ["Render a Sorted List", "Render a list of numbers sorted in ascending order without mutating the original array.", "function Numbers({ numbers }) {\n  return <ul>{[...numbers].sort((a, b) => a - b).map((n) => <li key={n}>{n}</li>)}</ul>;\n}", [".sort(", ".map("], "HARD"],
            ["Render a Nested List", "Render a list of categories, each containing a nested list of items.", "function Categories({ categories }) {\n  return (\n    <ul>\n      {categories.map((c) => (\n        <li key={c.id}>\n          {c.name}\n          <ul>{c.items.map((i) => <li key={i.id}>{i.name}</li>)}</ul>\n        </li>\n      ))}\n    </ul>\n  );\n}", [".map(", "key"], "HARD"],
            ["Render a List with a Click Handler per Item", "Render a list where clicking an item logs its id.", "function List({ items }) {\n  return <ul>{items.map((i) => <li key={i.id} onClick={() => console.log(i.id)}>{i.name}</li>)}</ul>;\n}", ["onclick", ".map("], "MEDIUM"],
            ["Render the First N Items", "Render only the first 5 items from a longer array using slice.", "function Preview({ items }) {\n  return <ul>{items.slice(0, 5).map((i) => <li key={i.id}>{i.name}</li>)}</ul>;\n}", [".slice(", ".map("], "MEDIUM"],
            ["Group a List by a Property", "Group an array of items by category and render a heading for each group.", "function Grouped({ items }) {\n  const groups = {};\n  items.forEach((i) => {\n    groups[i.category] = groups[i.category] || [];\n    groups[i.category].push(i);\n  });\n  return Object.keys(groups).map((cat) => <div key={cat}><h3>{cat}</h3></div>);\n}", ["object.keys", "foreach"], "HARD"],
            ["Render a List from an Object's Values", "Render a list of user names from an object keyed by user id.", "function Users({ usersById }) {\n  return <ul>{Object.values(usersById).map((u) => <li key={u.id}>{u.name}</li>)}</ul>;\n}", ["object.values", ".map("], "MEDIUM"],
            ["Render a Numbered List Using the Index", "Render a list showing each item's position number alongside its text.", "function Steps({ steps }) {\n  return <ol>{steps.map((s, index) => <li key={s.id}>{index + 1}. {s.text}</li>)}</ol>;\n}", ["index + 1", ".map("], "MEDIUM"],
            ["Render a List with a Remove Button", "Render a list where each item has a button that removes it from state.", "function List() {\n  const [items, setItems] = useState([]);\n  const remove = (id) => setItems(items.filter((i) => i.id !== id));\n  return <ul>{items.map((i) => <li key={i.id}>{i.name}<button onClick={() => remove(i.id)}>x</button></li>)}</ul>;\n}", [".filter(", "onclick"], "HARD"],
            ["Render a Table from an Array of Objects", "Render a table with a row for each user, showing their name and email.", "function Table({ users }) {\n  return (\n    <table>\n      <tbody>\n        {users.map((u) => <tr key={u.id}><td>{u.name}</td><td>{u.email}</td></tr>)}\n      </tbody>\n    </table>\n  );\n}", ["<tr", ".map("], "MEDIUM"],
            ["Highlight the Active Item in a List", "Render a list where the item matching an activeId prop gets an 'active' className.", "function List({ items, activeId }) {\n  return <ul>{items.map((i) => <li key={i.id} className={i.id === activeId ? 'active' : ''}>{i.name}</li>)}</ul>;\n}", ["activeid", ".map("], "MEDIUM"],
            ["Render a List with a Composite Key", "Render a list of order items using a key combined from orderId and productId since no single unique id exists.", "function OrderItems({ items }) {\n  return <ul>{items.map((i) => <li key={`${i.orderId}-${i.productId}`}>{i.name}</li>)}</ul>;\n}", ["key", ".map("], "HARD"]
          ]),
          topic("Form Validation", 2, [
            ["Validate a Required Field", "Create a form submit handler that prevents the default submission and sets an error message if the input is empty.", "function Form() {\n  const [value, setValue] = useState('');\n  const [error, setError] = useState('');\n  const handleSubmit = (e) => {\n    e.preventDefault();\n    if (!value.trim()) {\n      setError('This field is required');\n      return;\n    }\n    setError('');\n  };\n  return null;\n}", ["preventdefault", "usestate"], "HARD"],
            ["Validate a Minimum Length", "Validate that a password field has at least 8 characters before allowing submit.", "function Form() {\n  const [password, setPassword] = useState('');\n  const [error, setError] = useState('');\n  const handleSubmit = (e) => {\n    e.preventDefault();\n    if (password.length < 8) {\n      setError('Password too short');\n      return;\n    }\n    setError('');\n  };\n  return null;\n}", ["preventdefault", ".length"], "MEDIUM"],
            ["Validate an Email Format", "Validate that an email field contains an @ symbol before allowing submit.", "function Form() {\n  const [email, setEmail] = useState('');\n  const [error, setError] = useState('');\n  const handleSubmit = (e) => {\n    e.preventDefault();\n    if (!email.includes('@')) {\n      setError('Invalid email');\n      return;\n    }\n    setError('');\n  };\n  return null;\n}", ["preventdefault", "includes("], "MEDIUM"],
            ["Validate Matching Password Fields", "Validate that password and confirmPassword fields match before allowing submit.", "function Form() {\n  const [password, setPassword] = useState('');\n  const [confirmPassword, setConfirmPassword] = useState('');\n  const [error, setError] = useState('');\n  const handleSubmit = (e) => {\n    e.preventDefault();\n    if (password !== confirmPassword) {\n      setError('Passwords do not match');\n      return;\n    }\n    setError('');\n  };\n  return null;\n}", ["preventdefault", "confirmpassword"], "MEDIUM"],
            ["Disable Submit Until the Form Is Valid", "Disable the submit button unless a name field is non-empty.", "function Form() {\n  const [name, setName] = useState('');\n  return <button disabled={!name.trim()}>Submit</button>;\n}", ["disabled", ".trim("], "EASY"],
            ["Show Field-Level Error Messages", "Validate multiple fields and store each field's error message in an errors object.", "function Form() {\n  const [errors, setErrors] = useState({});\n  const validate = (values) => {\n    const newErrors = {};\n    if (!values.name) newErrors.name = 'Required';\n    setErrors(newErrors);\n  };\n  return null;\n}", ["errors", "validate"], "MEDIUM"],
            ["Validate a Numeric Range", "Validate that an age field is between 18 and 100 before allowing submit.", "function Form() {\n  const [age, setAge] = useState(0);\n  const [error, setError] = useState('');\n  const handleSubmit = (e) => {\n    e.preventDefault();\n    if (age < 18 || age > 100) {\n      setError('Invalid age');\n      return;\n    }\n    setError('');\n  };\n  return null;\n}", ["preventdefault", "age"], "MEDIUM"],
            ["Validate on Blur Instead of on Every Keystroke", "Validate a field's value only when the input loses focus, using onBlur.", "function Field() {\n  const [value, setValue] = useState('');\n  const [error, setError] = useState('');\n  const handleBlur = () => {\n    if (!value) setError('Required');\n  };\n  return <input value={value} onChange={(e) => setValue(e.target.value)} onBlur={handleBlur} />;\n}", ["onblur", "error"], "MEDIUM"],
            ["Clear Errors When the User Corrects Input", "Clear a field's error message as soon as the user starts typing again.", "function Field() {\n  const [value, setValue] = useState('');\n  const [error, setError] = useState('Required');\n  const handleChange = (e) => {\n    setValue(e.target.value);\n    setError('');\n  };\n  return <input value={value} onChange={handleChange} />;\n}", ["onchange", "seterror"], "MEDIUM"],
            ["Validate an Entire Form Before Submission", "Validate name and email together and only submit if there are no errors.", "function Form() {\n  const handleSubmit = (e) => {\n    e.preventDefault();\n    const errors = {};\n    if (!name) errors.name = 'Required';\n    if (!email) errors.email = 'Required';\n    if (Object.keys(errors).length === 0) {\n      submitForm();\n    }\n  };\n  return null;\n}", ["preventdefault", "object.keys"], "HARD"],
            ["Show a Success Message After Valid Submission", "Show a 'Submitted!' message using state after a form passes validation.", "function Form() {\n  const [submitted, setSubmitted] = useState(false);\n  const handleSubmit = (e) => {\n    e.preventDefault();\n    setSubmitted(true);\n  };\n  return submitted ? <p>Submitted!</p> : null;\n}", ["preventdefault", "setsubmitted"], "EASY"],
            ["Validate a Required Checkbox", "Validate that a 'terms accepted' checkbox is checked before allowing submit.", "function Form() {\n  const [accepted, setAccepted] = useState(false);\n  const [error, setError] = useState('');\n  const handleSubmit = (e) => {\n    e.preventDefault();\n    if (!accepted) {\n      setError('You must accept the terms');\n      return;\n    }\n    setError('');\n  };\n  return null;\n}", ["preventdefault", "accepted"], "MEDIUM"],
            ["Validate a Select Field Has a Selection", "Validate that a country select field is not left on the default empty option.", "function Form() {\n  const [country, setCountry] = useState('');\n  const [error, setError] = useState('');\n  const handleSubmit = (e) => {\n    e.preventDefault();\n    if (!country) {\n      setError('Please select a country');\n      return;\n    }\n    setError('');\n  };\n  return null;\n}", ["preventdefault", "country"], "MEDIUM"],
            ["Trim Whitespace Before Validating", "Validate that a name field is not just whitespace by trimming it before checking.", "function Form() {\n  const [name, setName] = useState('');\n  const [error, setError] = useState('');\n  const handleSubmit = (e) => {\n    e.preventDefault();\n    if (!name.trim()) {\n      setError('Name is required');\n      return;\n    }\n    setError('');\n  };\n  return null;\n}", ["preventdefault", ".trim("], "MEDIUM"],
            ["Validate Using a Regular Expression", "Validate that a phone number field contains digits only using a regular expression test.", "function Form() {\n  const [phone, setPhone] = useState('');\n  const [error, setError] = useState('');\n  const handleSubmit = (e) => {\n    e.preventDefault();\n    if (!/^\\d+$/.test(phone)) {\n      setError('Digits only');\n      return;\n    }\n    setError('');\n  };\n  return null;\n}", ["preventdefault", ".test("], "HARD"]
          ])
        ]
      }
    ]
  },

  // ==========================================================
  // NODE.JS
  // ==========================================================
  {
    title: "Node.js",
    description: "Understand the Node.js runtime: modules, the event loop, asynchronous patterns, and building basic servers.",
    difficulty: "INTERMEDIATE",
    modules: [
      {
        name: "Node Basics",
        order: 1,
        topics: [
          topic("Modules and require", 1, [
            ["Export and Import a Module", "Create a module that exports a function named add using module.exports.", "function add(a, b) {\n  return a + b;\n}\n\nmodule.exports = add;", ["module.exports", "function"], "EASY"],
            ["Export Multiple Functions from a Module", "Export both add and subtract functions from a single module using an object.", "function add(a, b) {\n  return a + b;\n}\nfunction subtract(a, b) {\n  return a - b;\n}\n\nmodule.exports = { add, subtract };", ["module.exports", "subtract"], "EASY"],
            ["Import a Built-in Node Module", "Use the built-in path module to join two path segments and log the result.", "const path = require('path');\nconsole.log(path.join('a', 'b'));", ["require('path')", "path.join"], "EASY"],
            ["Attach a Function to exports Directly", "Add a multiply function directly onto the exports object instead of reassigning module.exports.", "exports.multiply = function (a, b) {\n  return a * b;\n};", ["exports.multiply"], "MEDIUM"],
            ["Re-export Functions from Another Module", "Create an index module that re-exports everything from a math module using the spread operator.", "module.exports = {\n  ...require('./math')\n};", ["module.exports", "require("], "MEDIUM"],
            ["Load a JSON Config File", "Require a config.json file and log its port property.", "const config = require('./config.json');\nconsole.log(config.port);", ["require(", "config.port"], "EASY"],
            ["Use __dirname and __filename", "Log the current directory and file path using Node's built-in module variables.", "console.log(__dirname);\nconsole.log(__filename);", ["__dirname", "__filename"], "EASY"],
            ["Build an Absolute Path with path.resolve", "Use path.resolve with __dirname to build an absolute path to a data file.", "const path = require('path');\nconst filePath = path.resolve(__dirname, 'data.txt');", ["path.resolve", "__dirname"], "MEDIUM"],
            ["Create a Reusable Logger Module", "Create a module that exports a single log function which prefixes messages with '[LOG]'.", "module.exports = function log(message) {\n  console.log(`[LOG] ${message}`);\n};", ["module.exports", "console.log"], "EASY"],
            ["Export a Class from a Module", "Create a User class and export it as the module's default export.", "class User {\n  constructor(name) {\n    this.name = name;\n  }\n}\n\nmodule.exports = User;", ["class", "module.exports"], "MEDIUM"],
            ["Destructure Specific Functions from a Module", "Import only the readFile function from the fs module using destructuring.", "const { readFile } = require('fs');", ["require(", "readfile"], "EASY"],
            ["Implement a Singleton Module Pattern", "Create a module that always returns the same shared instance object.", "let instance = null;\n\nmodule.exports = function getInstance() {\n  if (!instance) instance = {};\n  return instance;\n};", ["module.exports", "instance"], "HARD"],
            ["Resolve a Module's File Path", "Use require.resolve to log the absolute file path of a local module.", "const resolvedPath = require.resolve('./math');\nconsole.log(resolvedPath);", ["require.resolve"], "MEDIUM"],
            ["Organize Utilities in a Single Module", "Create a utils module that exports multiple small helper functions from one object.", "module.exports = {\n  formatDate: () => {},\n  formatCurrency: () => {}\n};", ["module.exports", "formatdate"], "MEDIUM"],
            ["Conditionally Export Based on Environment", "Export a different logger implementation depending on whether NODE_ENV is 'production'.", "module.exports = process.env.NODE_ENV === 'production'\n  ? function () {}\n  : console.log;", ["module.exports", "process.env"], "HARD"]
          ]),
          topic("The Node Event Loop", 2, [
            ["Defer Execution with setTimeout", "Log 'first' immediately, then use setTimeout with a 0ms delay to log 'second' after the current execution stack clears.", "console.log('first');\nsetTimeout(() => {\n  console.log('second');\n}, 0);", ["settimeout", "console.log"], "EASY"],
            ["Compare setTimeout and setImmediate Order", "Schedule a callback with setImmediate and another with setTimeout(0) to observe their relative order.", "setImmediate(() => console.log('immediate'));\nsetTimeout(() => console.log('timeout'), 0);", ["setimmediate", "settimeout"], "MEDIUM"],
            ["Use process.nextTick to Run Before I/O", "Schedule a callback with process.nextTick so it runs before any I/O event in the current phase.", "process.nextTick(() => console.log('next tick'));\nconsole.log('main');", ["process.nexttick"], "MEDIUM"],
            ["Compare Microtasks and Macrotasks", "Schedule a resolved Promise callback and a setTimeout callback to observe microtask vs macrotask order.", "Promise.resolve().then(() => console.log('promise'));\nsetTimeout(() => console.log('timeout'), 0);", ["promise.resolve", "settimeout"], "MEDIUM"],
            ["Chain Multiple setTimeouts", "Schedule a setTimeout that itself schedules another setTimeout inside its callback.", "setTimeout(() => {\n  console.log('one');\n  setTimeout(() => console.log('two'), 100);\n}, 100);", ["settimeout"], "EASY"],
            ["Cancel a Timeout Before It Fires", "Schedule a setTimeout and then cancel it with clearTimeout before it runs.", "const id = setTimeout(() => console.log('should not run'), 1000);\nclearTimeout(id);", ["cleartimeout"], "EASY"],
            ["Stop an Interval After N Runs", "Use setInterval to run a callback and clear it automatically after the third run.", "let count = 0;\nconst id = setInterval(() => {\n  count++;\n  if (count === 3) clearInterval(id);\n}, 100);", ["setinterval", "clearinterval"], "MEDIUM"],
            ["Avoid Blocking the Event Loop", "Replace a synchronous blocking loop with a non-blocking setTimeout-based alternative.", "// A synchronous while loop blocks the single thread.\nsetTimeout(() => {\n  console.log('done');\n}, 0);", ["settimeout"], "HARD"],
            ["Queue a Callback Inside an Async Function", "Use process.nextTick inside an async function to schedule work before the function resolves.", "async function run() {\n  process.nextTick(() => console.log('tick'));\n}", ["process.nexttick", "async"], "MEDIUM"],
            ["Order Multiple Resolved Promises", "Schedule two resolved Promise .then() callbacks and observe that they run in the order they were queued.", "Promise.resolve(1).then((v) => console.log(v));\nPromise.resolve(2).then((v) => console.log(v));", ["promise.resolve", ".then("], "MEDIUM"],
            ["Simulate a Long-Running Task", "Create a function that accepts a callback and invokes it after a simulated delay using setTimeout.", "function longTask(callback) {\n  setTimeout(callback, 2000);\n}", ["settimeout", "callback"], "EASY"],
            ["Schedule Work with queueMicrotask", "Use queueMicrotask directly to schedule a callback as a microtask.", "queueMicrotask(() => console.log('microtask'));", ["queuemicrotask"], "MEDIUM"],
            ["Predict Console Output Order", "Arrange three console.log calls and one setTimeout to demonstrate that the deferred call runs last.", "console.log('1');\nsetTimeout(() => console.log('2'), 0);\nconsole.log('3');", ["settimeout", "console.log"], "EASY"],
            ["Create a Promise-Based Delay Utility", "Create a wait function that returns a Promise resolving after a given number of milliseconds.", "function wait(ms) {\n  return new Promise((resolve) => setTimeout(resolve, ms));\n}", ["promise", "settimeout"], "HARD"],
            ["Combine nextTick and Promise Ordering", "Schedule a process.nextTick callback and a resolved Promise callback together and reason about their order.", "process.nextTick(() => console.log('tick'));\nPromise.resolve().then(() => console.log('promise'));", ["process.nexttick", "promise.resolve"], "HARD"]
          ])
        ]
      },
      {
        name: "Asynchronous Node",
        order: 2,
        topics: [
          topic("Callbacks", 1, [
            ["Read a File with a Callback", "Use fs.readFile with a callback to read a file and handle a possible error.", "const fs = require('fs');\n\nfs.readFile('data.txt', 'utf8', (err, data) => {\n  if (err) {\n    console.error(err);\n    return;\n  }\n  console.log(data);\n});", ["fs.readfile", "err"], "MEDIUM"],
            ["Write a File with a Callback", "Use fs.writeFile with a callback to write data to a file and log a success message.", "const fs = require('fs');\n\nfs.writeFile('out.txt', 'hello', (err) => {\n  if (err) throw err;\n  console.log('saved');\n});", ["fs.writefile", "err"], "MEDIUM"],
            ["Create a Function That Accepts a Callback", "Create a function fetchUser that simulates an async operation and calls back with a user object.", "function fetchUser(id, callback) {\n  setTimeout(() => {\n    callback(null, { id, name: 'Alex' });\n  }, 100);\n}", ["callback", "settimeout"], "EASY"],
            ["Handle Errors the Node.js Way", "Create a callback-based function that follows the error-first callback convention.", "function divide(a, b, callback) {\n  if (b === 0) {\n    return callback(new Error('Cannot divide by zero'));\n  }\n  callback(null, a / b);\n}", ["callback", "error"], "MEDIUM"],
            ["Chain Two Callback-Based Operations", "Call a second async function inside the callback of the first to perform them in sequence.", "getUser(1, (err, user) => {\n  if (err) return;\n  getPosts(user.id, (err2, posts) => {\n    console.log(posts);\n  });\n});", ["callback", "err"], "HARD"],
            ["Avoid Callback Hell with Named Functions", "Refactor a nested callback chain into named functions instead of anonymous inline callbacks.", "function handlePosts(err, posts) {\n  console.log(posts);\n}\nfunction handleUser(err, user) {\n  getPosts(user.id, handlePosts);\n}\ngetUser(1, handleUser);", ["callback", "function"], "HARD"],
            ["Use a Callback with Multiple Arguments", "Create a callback-based function that returns both a result and metadata through the callback.", "function process(data, callback) {\n  callback(null, data.length, Date.now());\n}", ["callback"], "MEDIUM"],
            ["Simulate an Async Database Call", "Create a function findById that simulates a database lookup and invokes a callback asynchronously.", "function findById(id, callback) {\n  setTimeout(() => callback(null, { id }), 50);\n}", ["callback", "settimeout"], "EASY"],
            ["Guard Against Calling a Callback Twice", "Create a function that ensures its callback is only ever invoked once, even on error paths.", "function safeCallback(cb) {\n  let called = false;\n  return (...args) => {\n    if (called) return;\n    called = true;\n    cb(...args);\n  };\n}", ["callback", "called"], "HARD"],
            ["Read Multiple Files with Callbacks", "Use fs.readFile twice with callbacks to read two separate files.", "const fs = require('fs');\n\nfs.readFile('a.txt', 'utf8', (err, a) => {\n  fs.readFile('b.txt', 'utf8', (err2, b) => {\n    console.log(a, b);\n  });\n});", ["fs.readfile"], "MEDIUM"],
            ["Create an Event-Style Callback Registry", "Create an object that stores named callbacks and can invoke them by name.", "const handlers = {};\nfunction on(event, cb) {\n  handlers[event] = cb;\n}\nfunction trigger(event, data) {\n  if (handlers[event]) handlers[event](data);\n}", ["handlers", "function"], "HARD"],
            ["Use setTimeout to Simulate a Callback-Based API", "Create a function getWeather that calls back with fake weather data after a delay.", "function getWeather(city, callback) {\n  setTimeout(() => {\n    callback(null, { city, temp: 20 });\n  }, 200);\n}", ["callback", "settimeout"], "EASY"],
            ["Pass Optional Parameters Before a Callback", "Create a function that accepts optional options before the callback parameter.", "function request(url, options, callback) {\n  if (typeof options === 'function') {\n    callback = options;\n    options = {};\n  }\n  callback(null, url);\n}", ["callback", "typeof"], "HARD"],
            ["Convert a Value-Returning Function to Callback Style", "Rewrite a synchronous square function to instead invoke a callback with the result.", "function square(n, callback) {\n  callback(null, n * n);\n}", ["callback"], "EASY"],
            ["Aggregate Results from Multiple Callbacks", "Create a function that waits for two callback-based operations to both complete before logging a combined result.", "let results = {};\nfunction checkDone() {\n  if (results.a && results.b) {\n    console.log(results.a, results.b);\n  }\n}\ngetA((err, a) => { results.a = a; checkDone(); });\ngetB((err, b) => { results.b = b; checkDone(); });", ["callback", "checkdone"], "HARD"]
          ]),
          topic("Promises and Async/Await", 2, [
            ["Convert a Callback to a Promise", "Wrap a setTimeout-based delay in a Promise and consume it with async/await.", "function delay(ms) {\n  return new Promise((resolve) => setTimeout(resolve, ms));\n}\n\nasync function run() {\n  await delay(100);\n  console.log('done');\n}", ["promise", "await", "async"], "MEDIUM"],
            ["Create a Rejected Promise", "Create a function that returns a Promise which rejects with an Error when a value is invalid.", "function validate(value) {\n  return new Promise((resolve, reject) => {\n    if (!value) return reject(new Error('Invalid value'));\n    resolve(value);\n  });\n}", ["promise", "reject"], "MEDIUM"],
            ["Handle a Rejected Promise with catch", "Call an async function and handle its rejection using .catch instead of try/catch.", "fetchData()\n  .then((data) => console.log(data))\n  .catch((err) => console.error(err));", [".then(", ".catch("], "EASY"],
            ["Handle Errors with try/catch and async/await", "Use a try/catch block inside an async function to handle a failed await.", "async function run() {\n  try {\n    await fetchData();\n  } catch (err) {\n    console.error(err);\n  }\n}", ["try", "catch", "await"], "MEDIUM"],
            ["Run Two Promises in Parallel", "Use Promise.all to run two async operations concurrently and wait for both to finish.", "async function run() {\n  const [a, b] = await Promise.all([getA(), getB()]);\n  console.log(a, b);\n}", ["promise.all", "await"], "HARD"],
            ["Race Two Promises", "Use Promise.race to resolve as soon as the first of two promises settles.", "async function run() {\n  const result = await Promise.race([slow(), fast()]);\n  console.log(result);\n}", ["promise.race", "await"], "HARD"],
            ["Chain Promises with .then", "Chain two .then() calls to transform a fetched value step by step.", "fetchUser()\n  .then((user) => user.id)\n  .then((id) => console.log(id));", [".then("], "MEDIUM"],
            ["Convert an Array of Callback Calls to Promise.all", "Wrap several delay-based operations in Promises and run them together with Promise.all.", "const tasks = [delay(10), delay(20), delay(30)];\nPromise.all(tasks).then(() => console.log('all done'));", ["promise.all"], "HARD"],
            ["Add a Timeout to a Promise", "Create a function that rejects a Promise if it does not resolve within a given time limit.", "function withTimeout(promise, ms) {\n  const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), ms));\n  return Promise.race([promise, timeout]);\n}", ["promise.race", "settimeout"], "HARD"],
            ["Retry a Failed Async Operation", "Create an async function that retries a failing operation up to 3 times before giving up.", "async function retry(fn, attempts = 3) {\n  for (let i = 0; i < attempts; i++) {\n    try {\n      return await fn();\n    } catch (err) {\n      if (i === attempts - 1) throw err;\n    }\n  }\n}", ["await", "try"], "HARD"],
            ["Use Promise.allSettled to Handle Mixed Results", "Use Promise.allSettled to get the outcome of multiple promises regardless of individual failures.", "async function run() {\n  const results = await Promise.allSettled([getA(), getB()]);\n  console.log(results);\n}", ["promise.allsettled", "await"], "HARD"],
            ["Sequentially Await Multiple Async Calls", "Await two async operations one after another instead of in parallel.", "async function run() {\n  const user = await getUser();\n  const posts = await getPosts(user.id);\n  console.log(posts);\n}", ["await", "async"], "MEDIUM"],
            ["Wrap a Third-Party Callback API in a Promise", "Convert a callback-style readFile call into a Promise-returning function.", "function readFileAsync(path) {\n  return new Promise((resolve, reject) => {\n    fs.readFile(path, 'utf8', (err, data) => {\n      if (err) return reject(err);\n      resolve(data);\n    });\n  });\n}", ["promise", "reject"], "HARD"],
            ["Return Early from an Async Function", "Create an async function that returns immediately if an input is invalid, without awaiting anything.", "async function process(value) {\n  if (!value) return null;\n  return await transform(value);\n}", ["async", "await"], "MEDIUM"],
            ["Handle Multiple Awaits with a Single try/catch", "Use one try/catch block to guard several sequential await calls in an async function.", "async function run() {\n  try {\n    const a = await stepOne();\n    const b = await stepTwo(a);\n    return b;\n  } catch (err) {\n    console.error(err);\n  }\n}", ["try", "await"], "MEDIUM"]
          ])
        ]
      },
      {
        name: "Building with Node",
        order: 3,
        topics: [
          topic("Creating an HTTP Server", 1, [
            ["Create a Basic HTTP Server", "Use the built-in http module to create a server that responds with 'Hello, Node!' and listens on a port.", "const http = require('http');\n\nconst server = http.createServer((req, res) => {\n  res.end('Hello, Node!');\n});\n\nserver.listen(3000);", ["http.createserver", "listen"], "MEDIUM"],
            ["Respond with JSON from an HTTP Server", "Create an HTTP server that responds with a JSON object and the correct content type header.", "const http = require('http');\n\nhttp.createServer((req, res) => {\n  res.setHeader('Content-Type', 'application/json');\n  res.end(JSON.stringify({ message: 'ok' }));\n}).listen(3000);", ["http.createserver", "json.stringify"], "MEDIUM"],
            ["Route Requests by URL Path", "Create an HTTP server that responds differently based on req.url.", "const http = require('http');\n\nhttp.createServer((req, res) => {\n  if (req.url === '/about') {\n    res.end('About page');\n  } else {\n    res.end('Home page');\n  }\n}).listen(3000);", ["req.url", "http.createserver"], "MEDIUM"],
            ["Handle Different HTTP Methods", "Create an HTTP server that checks req.method and responds differently for GET vs POST.", "const http = require('http');\n\nhttp.createServer((req, res) => {\n  if (req.method === 'POST') {\n    res.end('Created');\n  } else {\n    res.end('Read');\n  }\n}).listen(3000);", ["req.method", "http.createserver"], "MEDIUM"],
            ["Return a 404 for Unknown Routes", "Create an HTTP server that responds with a 404 status code for any route other than '/'.", "const http = require('http');\n\nhttp.createServer((req, res) => {\n  if (req.url !== '/') {\n    res.statusCode = 404;\n    res.end('Not Found');\n    return;\n  }\n  res.end('Home');\n}).listen(3000);", ["statuscode", "404"], "MEDIUM"],
            ["Read the Request Body from an HTTP Server", "Collect incoming data chunks from a POST request and parse them once the request ends.", "const http = require('http');\n\nhttp.createServer((req, res) => {\n  let body = '';\n  req.on('data', (chunk) => { body += chunk; });\n  req.on('end', () => { res.end(body); });\n}).listen(3000);", ["req.on", "'end'"], "HARD"],
            ["Set Multiple Response Headers", "Create an HTTP server response that sets both a content type and a custom header.", "res.setHeader('Content-Type', 'text/plain');\nres.setHeader('X-Powered-By', 'Node');\nres.end('done');", ["setheader"], "EASY"],
            ["Create a Server That Listens on an Environment Port", "Create an HTTP server that listens on process.env.PORT or falls back to 3000.", "const http = require('http');\nconst PORT = process.env.PORT || 3000;\n\nhttp.createServer((req, res) => res.end('ok')).listen(PORT);", ["process.env", "listen"], "MEDIUM"],
            ["Serve Different Content Types Based on Path", "Create an HTTP server that serves HTML for '/' and JSON for '/api'.", "const http = require('http');\n\nhttp.createServer((req, res) => {\n  if (req.url === '/api') {\n    res.setHeader('Content-Type', 'application/json');\n    res.end('{}');\n  } else {\n    res.setHeader('Content-Type', 'text/html');\n    res.end('<h1>Home</h1>');\n  }\n}).listen(3000);", ["req.url", "content-type"], "HARD"],
            ["Log Every Incoming Request", "Create an HTTP server that logs the method and URL of every request before responding.", "const http = require('http');\n\nhttp.createServer((req, res) => {\n  console.log(req.method, req.url);\n  res.end('ok');\n}).listen(3000);", ["console.log", "req.method"], "EASY"],
            ["Handle a Server Error Event", "Attach an error listener to an HTTP server to log startup failures such as a port already in use.", "const server = http.createServer((req, res) => res.end('ok'));\nserver.on('error', (err) => console.error(err));\nserver.listen(3000);", ["server.on", "error"], "MEDIUM"],
            ["Gracefully Shut Down a Server", "Close an HTTP server gracefully when the process receives a SIGTERM signal.", "process.on('SIGTERM', () => {\n  server.close(() => {\n    console.log('Server closed');\n  });\n});", ["sigterm", "server.close"], "HARD"],
            ["Redirect to Another URL", "Create an HTTP server route that issues a 301 redirect to a different path.", "if (req.url === '/old') {\n  res.statusCode = 301;\n  res.setHeader('Location', '/new');\n  res.end();\n}", ["statuscode", "location"], "MEDIUM"],
            ["Parse Query String Parameters", "Use the built-in url module to parse query string parameters from a request URL.", "const url = require('url');\nconst parsed = url.parse(req.url, true);\nconsole.log(parsed.query);", ["url.parse", "query"], "HARD"],
            ["Create a Minimal Health-Check Endpoint", "Create an HTTP server with a '/health' route that always responds with status 200 and 'OK'.", "const http = require('http');\n\nhttp.createServer((req, res) => {\n  if (req.url === '/health') {\n    res.statusCode = 200;\n    res.end('OK');\n  }\n}).listen(3000);", ["'/health'", "statuscode"], "EASY"]
          ]),
          topic("Environment Variables", 2, [
            ["Read Configuration from process.env", "Read a PORT value from process.env, falling back to 3000 if it is not set.", "const PORT = process.env.PORT || 3000;\nconsole.log(PORT);", ["process.env", "console.log"], "HARD"],
            ["Load Environment Variables with dotenv", "Load variables from a .env file at the start of the application using the dotenv package.", "require('dotenv').config();\nconsole.log(process.env.DATABASE_URL);", ["dotenv", "process.env"], "MEDIUM"],
            ["Validate Required Environment Variables", "Check that a required environment variable exists at startup and exit if it is missing.", "if (!process.env.JWT_SECRET) {\n  console.error('Missing JWT_SECRET');\n  process.exit(1);\n}", ["process.env", "process.exit"], "HARD"],
            ["Switch Behavior Based on NODE_ENV", "Log a different message depending on whether NODE_ENV is 'production' or 'development'.", "if (process.env.NODE_ENV === 'production') {\n  console.log('Running in production');\n} else {\n  console.log('Running in development');\n}", ["node_env", "process.env"], "MEDIUM"],
            ["Provide a Default Value for an Optional Variable", "Read a LOG_LEVEL environment variable, defaulting to 'info' if not set.", "const LOG_LEVEL = process.env.LOG_LEVEL || 'info';", ["process.env", "log_level"], "EASY"],
            ["Parse a Numeric Environment Variable", "Read a MAX_CONNECTIONS environment variable as a string and convert it to a number.", "const maxConnections = parseInt(process.env.MAX_CONNECTIONS, 10) || 10;", ["parseint", "process.env"], "MEDIUM"],
            ["Parse a Boolean-Like Environment Variable", "Read a FEATURE_FLAG environment variable and convert the string 'true' into an actual boolean.", "const featureEnabled = process.env.FEATURE_FLAG === 'true';", ["process.env", "==="], "MEDIUM"],
            ["Keep Secrets Out of Source Code", "Read a database password from process.env instead of hardcoding it in the source file.", "const dbPassword = process.env.DB_PASSWORD;\nif (!dbPassword) {\n  throw new Error('DB_PASSWORD is required');\n}", ["process.env", "throw"], "HARD"],
            ["Load Different .env Files per Environment", "Load a specific .env file path based on NODE_ENV using dotenv's path option.", "require('dotenv').config({ path: `.env.${process.env.NODE_ENV}` });", ["dotenv", "node_env"], "HARD"],
            ["Group Environment Variables into a Config Object", "Read several environment variables into a single exported config object.", "module.exports = {\n  port: process.env.PORT || 3000,\n  dbUrl: process.env.DATABASE_URL\n};", ["module.exports", "process.env"], "MEDIUM"],
            ["Avoid Logging Sensitive Environment Variables", "Log the app's configuration while explicitly excluding a secret value from the output.", "const { JWT_SECRET, ...safeConfig } = process.env;\nconsole.log(safeConfig);", ["process.env", "console.log"], "HARD"],
            ["Use process.env in a Conditional Import", "Require a mock database module only when NODE_ENV is 'test'.", "const db = process.env.NODE_ENV === 'test' ? require('./mockDb') : require('./db');", ["process.env", "require("], "HARD"],
            ["Set a Default Client URL for CORS", "Read a CLIENT_URL environment variable to configure an allowed CORS origin, defaulting to localhost.", "const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';", ["process.env", "client_url"], "EASY"],
            ["Fail Fast on Missing Critical Config", "Check multiple required environment variables at once and list all missing ones before exiting.", "const required = ['JWT_SECRET', 'DATABASE_URL'];\nconst missing = required.filter((key) => !process.env[key]);\nif (missing.length) {\n  console.error('Missing:', missing);\n  process.exit(1);\n}", ["process.env", "process.exit"], "HARD"],
            ["Read a Port from the Command Line or Environment", "Read a port value that can come from either process.env.PORT or a command-line argument.", "const PORT = process.env.PORT || process.argv[2] || 3000;", ["process.env", "process.argv"], "MEDIUM"]
          ])
        ]
      }
    ]
  },

  // ==========================================================
  // EXPRESS.JS
  // ==========================================================
  {
    title: "Express.js",
    description: "Build REST APIs with Express: routing, middleware, error handling, and authentication patterns.",
    difficulty: "INTERMEDIATE",
    modules: [
      {
        name: "Express Basics",
        order: 1,
        topics: [
          topic("Setting Up an Express App", 1, [
            ["Create a Basic Express Server", "Set up an Express app with a GET route at '/' that responds with 'Hello Express'.", "const express = require('express');\nconst app = express();\n\napp.get('/', (req, res) => {\n  res.send('Hello Express');\n});\n\napp.listen(3000);", ["express()", "app.get", "res.send"], "EASY"],
            ["Return JSON from a Route", "Create a GET route that responds with a JSON object using res.json.", "app.get('/api/status', (req, res) => {\n  res.json({ status: 'ok' });\n});", ["res.json", "app.get"], "EASY"],
            ["Set a Custom Status Code", "Create a route that responds with a 201 status code and a JSON body.", "app.post('/items', (req, res) => {\n  res.status(201).json({ created: true });\n});", ["res.status", "app.post"], "EASY"],
            ["Serve Static Files", "Configure an Express app to serve static files from a 'public' directory.", "app.use(express.static('public'));", ["express.static"], "MEDIUM"],
            ["Parse JSON Request Bodies", "Configure an Express app to parse incoming JSON request bodies using built-in middleware.", "app.use(express.json());", ["express.json"], "EASY"],
            ["Group Routes with an Express Router", "Create an Express Router with a GET route and mount it on the main app under '/users'.", "const router = express.Router();\nrouter.get('/', (req, res) => res.send('users'));\napp.use('/users', router);", ["express.router", "app.use"], "MEDIUM"],
            ["Read Query String Parameters", "Create a route that reads a 'search' query parameter and includes it in the response.", "app.get('/search', (req, res) => {\n  res.send(`Searching for ${req.query.search}`);\n});", ["req.query", "app.get"], "MEDIUM"],
            ["Respond with Different Content Types", "Create a route that responds with plain text for one path and JSON for another.", "app.get('/text', (req, res) => res.send('plain text'));\napp.get('/json', (req, res) => res.json({ ok: true }));", ["res.send", "res.json"], "MEDIUM"],
            ["Redirect from One Route to Another", "Create a route that redirects requests from '/old' to '/new'.", "app.get('/old', (req, res) => {\n  res.redirect('/new');\n});", ["res.redirect"], "EASY"],
            ["Chain Multiple Route Handlers", "Create a route with two handler functions where the first calls next() to reach the second.", "app.get('/data', (req, res, next) => {\n  req.loaded = true;\n  next();\n}, (req, res) => {\n  res.json({ loaded: req.loaded });\n});", ["next()", "app.get"], "HARD"],
            ["Handle a Route with Multiple HTTP Methods", "Register both a GET and a POST handler for the same '/items' path.", "app.get('/items', (req, res) => res.json([]));\napp.post('/items', (req, res) => res.status(201).json(req.body));", ["app.get", "app.post"], "MEDIUM"],
            ["Set Application-Wide Settings", "Configure the Express app to trust proxy headers using app.set.", "app.set('trust proxy', true);", ["app.set"], "MEDIUM"],
            ["Create a Catch-All 404 Route", "Add a final middleware that responds with a 404 status for any unmatched route.", "app.use((req, res) => {\n  res.status(404).json({ message: 'Not found' });\n});", ["res.status", "app.use"], "MEDIUM"],
            ["Mount Multiple Routers at Different Prefixes", "Mount a users router and a posts router at their own distinct path prefixes.", "app.use('/api/users', usersRouter);\napp.use('/api/posts', postsRouter);", ["app.use"], "MEDIUM"],
            ["Send an Empty Response with a Status Code", "Create a DELETE route that responds with a 204 status and no body.", "app.delete('/items/:id', (req, res) => {\n  res.status(204).end();\n});", ["res.status", "app.delete"], "EASY"]
          ]),
          topic("Route Parameters", 2, [
            ["Create a Route with a Parameter", "Create a GET route '/users/:id' that responds with the requested user id.", "app.get('/users/:id', (req, res) => {\n  res.send(req.params.id);\n});", ["req.params", "app.get"], "EASY"],
            ["Use Multiple Route Parameters", "Create a route '/courses/:courseId/topics/:topicId' that responds with both ids.", "app.get('/courses/:courseId/topics/:topicId', (req, res) => {\n  res.json({ courseId: req.params.courseId, topicId: req.params.topicId });\n});", ["req.params", "app.get"], "MEDIUM"],
            ["Combine Route Parameters with Query Strings", "Create a route that reads both a route parameter and a query string parameter.", "app.get('/users/:id/posts', (req, res) => {\n  res.json({ id: req.params.id, page: req.query.page });\n});", ["req.params", "req.query"], "MEDIUM"],
            ["Validate a Route Parameter Format", "Create a route that responds with 400 if the :id parameter is not numeric.", "app.get('/items/:id', (req, res) => {\n  if (!/^\\d+$/.test(req.params.id)) {\n    return res.status(400).json({ message: 'Invalid id' });\n  }\n  res.json({ id: req.params.id });\n});", ["req.params", "res.status"], "HARD"],
            ["Use an Optional Route Parameter", "Create a route where a format parameter is optional using Express's optional parameter syntax.", "app.get('/report/:format?', (req, res) => {\n  res.send(req.params.format || 'default');\n});", ["req.params", ":format?"], "HARD"],
            ["Look Up a Resource by Route Parameter", "Create a route that finds a user in an in-memory array by the :id route parameter.", "app.get('/users/:id', (req, res) => {\n  const user = users.find((u) => u.id === req.params.id);\n  res.json(user);\n});", ["req.params", ".find("], "MEDIUM"],
            ["Return 404 When a Parameterized Resource Is Missing", "Create a route that responds with 404 if the requested id does not match any known resource.", "app.get('/users/:id', (req, res) => {\n  const user = users.find((u) => u.id === req.params.id);\n  if (!user) return res.status(404).json({ message: 'Not found' });\n  res.json(user);\n});", ["req.params", "res.status"], "HARD"],
            ["Use a Route Parameter in a Nested Router", "Mount a router on '/courses/:courseId' and read the parameter inside the nested router using mergeParams.", "const router = express.Router({ mergeParams: true });\nrouter.get('/topics', (req, res) => res.json({ courseId: req.params.courseId }));", ["mergeparams", "req.params"], "HARD"],
            ["Update a Resource Using Its Route Parameter", "Create a PUT route that updates a resource identified by an :id route parameter.", "app.put('/items/:id', (req, res) => {\n  res.json({ id: req.params.id, ...req.body });\n});", ["req.params", "app.put"], "MEDIUM"],
            ["Delete a Resource Using Its Route Parameter", "Create a DELETE route that removes an item identified by an :id route parameter.", "app.delete('/items/:id', (req, res) => {\n  items = items.filter((i) => i.id !== req.params.id);\n  res.status(204).end();\n});", ["req.params", "app.delete"], "MEDIUM"],
            ["Use req.params Inside Middleware", "Create a middleware function that logs the :id route parameter before the route handler runs.", "app.use('/users/:id', (req, res, next) => {\n  console.log('Looking up', req.params.id);\n  next();\n});", ["req.params", "next()"], "MEDIUM"],
            ["Support Multiple Parameter Types on One Route", "Create a single route that supports both numeric ids and string slugs as the :identifier parameter.", "app.get('/items/:identifier', (req, res) => {\n  res.json({ identifier: req.params.identifier });\n});", ["req.params"], "EASY"],
            ["Extract a Wildcard Route Parameter", "Create a route that captures the rest of the path after '/files/' as a single parameter.", "app.get('/files/*', (req, res) => {\n  res.send(req.params[0]);\n});", ["req.params", "'/files/*'"], "HARD"],
            ["Redirect Using a Route Parameter", "Create a route '/old/:id' that redirects to '/new/:id' using the same id.", "app.get('/old/:id', (req, res) => {\n  res.redirect(`/new/${req.params.id}`);\n});", ["req.params", "res.redirect"], "MEDIUM"],
            ["Chain Parameter Validation Middleware", "Create Express's app.param to validate the :id parameter once for every route that uses it.", "app.param('id', (req, res, next, id) => {\n  if (!/^\\d+$/.test(id)) return res.status(400).end();\n  next();\n});", ["app.param", "next("], "HARD"]
          ])
        ]
      },
      {
        name: "Middleware",
        order: 2,
        topics: [
          topic("Using Middleware", 1, [
            ["Log Every Request", "Write a middleware function that logs the request method and URL for every incoming request.", "app.use((req, res, next) => {\n  console.log(req.method, req.url);\n  next();\n});", ["app.use", "next()"], "MEDIUM"],
            ["Apply Middleware to a Single Route", "Attach a middleware function to only one specific route instead of the whole app.", "function checkAuth(req, res, next) {\n  next();\n}\n\napp.get('/private', checkAuth, (req, res) => res.send('secret'));", ["checkauth", "next("], "MEDIUM"],
            ["Attach Data to the Request Object", "Write a middleware that computes a value and attaches it to req for later handlers to use.", "app.use((req, res, next) => {\n  req.requestTime = Date.now();\n  next();\n});", ["req.requesttime", "next("], "MEDIUM"],
            ["Apply Middleware to a Route Prefix", "Attach a middleware function to every route under '/admin' using app.use with a path.", "app.use('/admin', (req, res, next) => {\n  console.log('Admin access');\n  next();\n});", ["app.use", "'/admin'"], "MEDIUM"],
            ["Use Built-in express.json Middleware", "Configure the app to parse JSON bodies using Express's built-in middleware.", "app.use(express.json());", ["express.json"], "EASY"],
            ["Use Built-in express.urlencoded Middleware", "Configure the app to parse URL-encoded form bodies using Express's built-in middleware.", "app.use(express.urlencoded({ extended: true }));", ["express.urlencoded"], "EASY"],
            ["Create a Request Timing Middleware", "Write a middleware that logs how long each request took to process.", "app.use((req, res, next) => {\n  const start = Date.now();\n  res.on('finish', () => console.log(Date.now() - start));\n  next();\n});", ["res.on", "next("], "HARD"],
            ["Chain Multiple Middleware Functions", "Register two separate middleware functions that both run before the route handler.", "app.use(middlewareOne);\napp.use(middlewareTwo);\napp.get('/', (req, res) => res.send('ok'));", ["app.use"], "MEDIUM"],
            ["Skip Middleware Conditionally", "Write a middleware that calls next() immediately for GET requests but does extra work for others.", "app.use((req, res, next) => {\n  if (req.method === 'GET') return next();\n  console.log('Non-GET request');\n  next();\n});", ["req.method", "next("], "MEDIUM"],
            ["Use Third-Party Middleware for CORS", "Configure the app to use the cors package to allow cross-origin requests.", "const cors = require('cors');\napp.use(cors());", ["cors("], "EASY"],
            ["Use Helmet for Security Headers", "Configure the app to use the helmet package to set secure HTTP headers.", "const helmet = require('helmet');\napp.use(helmet());", ["helmet("], "EASY"],
            ["Write a Rate Limiting Middleware Conceptually", "Write a simple middleware that tracks request counts per IP and blocks after a limit.", "const counts = {};\napp.use((req, res, next) => {\n  counts[req.ip] = (counts[req.ip] || 0) + 1;\n  if (counts[req.ip] > 100) return res.status(429).end();\n  next();\n});", ["req.ip", "next("], "HARD"],
            ["Order Middleware Correctly", "Register a logging middleware before the route handlers so every request is logged first.", "app.use(logger);\napp.use(express.json());\napp.get('/', (req, res) => res.send('ok'));", ["app.use"], "MEDIUM"],
            ["Create Middleware That Modifies the Response", "Write a middleware that adds a custom header to every outgoing response.", "app.use((req, res, next) => {\n  res.setHeader('X-App-Version', '1.0');\n  next();\n});", ["setheader", "next("], "MEDIUM"],
            ["Use Middleware to Reject Unsupported Content Types", "Write a middleware that returns 415 if the request's content type is not JSON.", "app.use((req, res, next) => {\n  if (req.is('json') === false && req.method === 'POST') {\n    return res.status(415).end();\n  }\n  next();\n});", ["req.is", "res.status"], "HARD"]
          ]),
          topic("Error-Handling Middleware", 2, [
            ["Create a Global Error Handler", "Write an Express error-handling middleware (four parameters) that returns a 500 status and a JSON error message.", "app.use((err, req, res, next) => {\n  console.error(err);\n  res.status(500).json({ message: 'Server error' });\n});", ["res.status", "err"], "MEDIUM"],
            ["Pass an Error to next()", "Create a route that calls next(error) instead of throwing, so the error-handling middleware catches it.", "app.get('/risky', (req, res, next) => {\n  const error = new Error('Something failed');\n  next(error);\n});", ["next(error)", "app.get"], "MEDIUM"],
            ["Create a Custom Error Class with a Status Code", "Create an AppError class that carries an HTTP status code alongside the message.", "class AppError extends Error {\n  constructor(message, statusCode) {\n    super(message);\n    this.statusCode = statusCode;\n  }\n}", ["class", "statuscode"], "MEDIUM"],
            ["Use the Custom Error Class in a Route", "Throw an AppError with a 404 status inside a route when a resource is not found.", "app.get('/items/:id', (req, res, next) => {\n  const item = items.find((i) => i.id === req.params.id);\n  if (!item) return next(new AppError('Not found', 404));\n  res.json(item);\n});", ["next(new", "statuscode"], "HARD"],
            ["Read the Status Code in the Error Handler", "Write an error handler that reads err.statusCode, defaulting to 500 if not set.", "app.use((err, req, res, next) => {\n  const statusCode = err.statusCode || 500;\n  res.status(statusCode).json({ message: err.message });\n});", ["err.statuscode", "res.status"], "HARD"],
            ["Catch Errors from an Async Route Handler", "Wrap an async route handler so thrown errors are passed to next() instead of crashing the server.", "app.get('/data', async (req, res, next) => {\n  try {\n    const data = await loadData();\n    res.json(data);\n  } catch (err) {\n    next(err);\n  }\n});", ["try", "next(err)"], "HARD"],
            ["Create an Async Handler Wrapper Utility", "Create a helper function that wraps async route handlers to automatically forward errors to next().", "function asyncHandler(fn) {\n  return (req, res, next) => {\n    Promise.resolve(fn(req, res, next)).catch(next);\n  };\n}", ["asynchandler", ".catch(next)"], "HARD"],
            ["Distinguish Operational Errors from Bugs", "Add an isOperational flag to a custom error class to mark expected, handleable errors.", "class AppError extends Error {\n  constructor(message, statusCode) {\n    super(message);\n    this.statusCode = statusCode;\n    this.isOperational = true;\n  }\n}", ["isoperational", "statuscode"], "HARD"],
            ["Hide Stack Traces in Production", "Write an error handler that only includes the stack trace in the response when not in production.", "app.use((err, req, res, next) => {\n  res.status(500).json({\n    message: err.message,\n    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack\n  });\n});", ["process.env", "err.stack"], "HARD"],
            ["Handle a 404 Before the Error Handler", "Add a not-found middleware that creates a 404 error and forwards it to the error handler.", "app.use((req, res, next) => {\n  next(new AppError('Route not found', 404));\n});", ["next(new", "app.use"], "MEDIUM"],
            ["Validate Request Body and Return a 400 Error", "Check for a required field in req.body and call next() with a 400 error if it is missing.", "app.post('/items', (req, res, next) => {\n  if (!req.body.name) {\n    return next(new AppError('Name is required', 400));\n  }\n  res.status(201).json(req.body);\n});", ["req.body", "next(new"], "MEDIUM"],
            ["Handle a Duplicate Key Database Error", "Write an error handler branch that returns a friendly message when a database duplicate-key error occurs.", "app.use((err, req, res, next) => {\n  if (err.code === 11000) {\n    return res.status(400).json({ message: 'Duplicate value' });\n  }\n  res.status(500).json({ message: 'Server error' });\n});", ["err.code", "res.status"], "HARD"],
            ["Log Errors Without Exposing Them to the Client", "Write an error handler that logs the full error server-side but sends only a generic message to the client.", "app.use((err, req, res, next) => {\n  console.error(err);\n  res.status(500).json({ message: 'Something went wrong' });\n});", ["console.error", "res.status"], "MEDIUM"],
            ["Return Different Error Formats for API vs HTML Routes", "Write an error handler that returns JSON for API routes and a simple message for other routes.", "app.use((err, req, res, next) => {\n  if (req.originalUrl.startsWith('/api')) {\n    return res.status(500).json({ message: err.message });\n  }\n  res.status(500).send('Error');\n});", ["req.originalurl", "res.status"], "HARD"],
            ["Handle Uncaught Promise Rejections at the Process Level", "Attach a process-level handler that logs unhandled promise rejections in the app.", "process.on('unhandledRejection', (reason) => {\n  console.error('Unhandled rejection:', reason);\n});", ["unhandledrejection", "process.on"], "HARD"]
          ])
        ]
      },
      {
        name: "REST APIs with Express",
        order: 3,
        topics: [
          topic("Building a CRUD Route", 1, [
            ["Create a POST Route to Add a Resource", "Create a POST '/items' route that reads req.body and responds with status 201 and the created item.", "app.post('/items', (req, res) => {\n  const item = req.body;\n  res.status(201).json(item);\n});", ["app.post", "req.body", "res.status"], "HARD"],
            ["Create a GET Route to List Resources", "Create a GET '/items' route that responds with an array of all items.", "app.get('/items', (req, res) => {\n  res.json(items);\n});", ["app.get", "res.json"], "EASY"],
            ["Create a GET Route for a Single Resource", "Create a GET '/items/:id' route that returns a single matching item or 404.", "app.get('/items/:id', (req, res) => {\n  const item = items.find((i) => i.id === req.params.id);\n  if (!item) return res.status(404).json({ message: 'Not found' });\n  res.json(item);\n});", ["req.params", "res.status"], "MEDIUM"],
            ["Create a PUT Route to Replace a Resource", "Create a PUT '/items/:id' route that fully replaces an item's fields.", "app.put('/items/:id', (req, res) => {\n  const index = items.findIndex((i) => i.id === req.params.id);\n  items[index] = { id: req.params.id, ...req.body };\n  res.json(items[index]);\n});", ["app.put", "req.params"], "MEDIUM"],
            ["Create a PATCH Route to Partially Update a Resource", "Create a PATCH '/items/:id' route that merges req.body into the existing item.", "app.patch('/items/:id', (req, res) => {\n  const item = items.find((i) => i.id === req.params.id);\n  Object.assign(item, req.body);\n  res.json(item);\n});", ["app.patch", "object.assign"], "MEDIUM"],
            ["Create a DELETE Route to Remove a Resource", "Create a DELETE '/items/:id' route that removes the item and responds with 204.", "app.delete('/items/:id', (req, res) => {\n  items = items.filter((i) => i.id !== req.params.id);\n  res.status(204).end();\n});", ["app.delete", "res.status"], "EASY"],
            ["Validate Required Fields Before Creating a Resource", "Validate that a POST request includes a 'title' field before creating the resource.", "app.post('/items', (req, res) => {\n  if (!req.body.title) {\n    return res.status(400).json({ message: 'Title is required' });\n  }\n  res.status(201).json(req.body);\n});", ["req.body", "res.status"], "MEDIUM"],
            ["Generate a Unique Id for New Resources", "Assign a new item a unique id before storing it, using a simple counter or random value.", "let nextId = 1;\napp.post('/items', (req, res) => {\n  const item = { id: nextId++, ...req.body };\n  items.push(item);\n  res.status(201).json(item);\n});", ["nextid", "res.status"], "MEDIUM"],
            ["Return 404 for an Update on a Missing Resource", "Ensure a PUT route responds with 404 if the target id does not exist instead of creating a new entry.", "app.put('/items/:id', (req, res) => {\n  const index = items.findIndex((i) => i.id === req.params.id);\n  if (index === -1) return res.status(404).json({ message: 'Not found' });\n  items[index] = { ...items[index], ...req.body };\n  res.json(items[index]);\n});", ["findindex", "res.status"], "HARD"],
            ["Support Filtering in a List Route", "Add a query parameter to the GET '/items' route that filters results by a status field.", "app.get('/items', (req, res) => {\n  const { status } = req.query;\n  const result = status ? items.filter((i) => i.status === status) : items;\n  res.json(result);\n});", ["req.query", ".filter("], "MEDIUM"],
            ["Support Pagination in a List Route", "Add page and limit query parameters to the GET '/items' route to return a slice of results.", "app.get('/items', (req, res) => {\n  const page = Number(req.query.page) || 1;\n  const limit = Number(req.query.limit) || 10;\n  const start = (page - 1) * limit;\n  res.json(items.slice(start, start + limit));\n});", ["req.query", ".slice("], "HARD"],
            ["Return the Created Resource's Location Header", "Set a Location header pointing to the newly created resource's URL.", "app.post('/items', (req, res) => {\n  const item = { id: 1, ...req.body };\n  res.status(201).location(`/items/${item.id}`).json(item);\n});", ["res.status", "location"], "HARD"],
            ["Prevent Duplicate Resource Creation", "Check whether an item with the same title already exists before creating a new one.", "app.post('/items', (req, res) => {\n  const exists = items.some((i) => i.title === req.body.title);\n  if (exists) return res.status(409).json({ message: 'Already exists' });\n  res.status(201).json(req.body);\n});", [".some(", "res.status"], "HARD"],
            ["Build a Nested Resource Route", "Create a route to list all comments belonging to a specific post using nested route parameters.", "app.get('/posts/:postId/comments', (req, res) => {\n  const postComments = comments.filter((c) => c.postId === req.params.postId);\n  res.json(postComments);\n});", ["req.params", ".filter("], "HARD"],
            ["Return a Consistent Response Envelope", "Wrap every successful response in a consistent { success, data } envelope.", "app.get('/items', (req, res) => {\n  res.json({ success: true, data: items });\n});", ["success", "res.json"], "MEDIUM"]
          ]),
          topic("Authentication Middleware", 2, [
            ["Protect a Route with Middleware", "Write middleware that checks for an Authorization header and calls next() only if it is present, otherwise responds with 401.", "function auth(req, res, next) {\n  if (!req.headers.authorization) {\n    return res.status(401).json({ message: 'Unauthorized' });\n  }\n  next();\n}", ["req.headers", "res.status", "next()"], "HARD"],
            ["Extract a Bearer Token from the Authorization Header", "Write middleware that extracts the token portion after 'Bearer ' from the Authorization header.", "function auth(req, res, next) {\n  const header = req.headers.authorization || '';\n  const token = header.split(' ')[1];\n  req.token = token;\n  next();\n}", ["req.headers", "split("], "MEDIUM"],
            ["Verify a JWT in Middleware", "Write middleware that verifies a JWT from the Authorization header and attaches the decoded payload to req.user.", "const jwt = require('jsonwebtoken');\n\nfunction auth(req, res, next) {\n  const token = req.headers.authorization?.split(' ')[1];\n  try {\n    req.user = jwt.verify(token, process.env.JWT_SECRET);\n    next();\n  } catch (err) {\n    res.status(401).json({ message: 'Invalid token' });\n  }\n}", ["jwt.verify", "req.user"], "HARD"],
            ["Reject a Request with an Expired Token", "Write middleware that returns a 401 with a specific message when jwt.verify throws a TokenExpiredError.", "function auth(req, res, next) {\n  try {\n    req.user = jwt.verify(token, secret);\n    next();\n  } catch (err) {\n    res.status(401).json({ message: 'Token expired or invalid' });\n  }\n}", ["jwt.verify", "res.status"], "MEDIUM"],
            ["Restrict a Route to a Specific Role", "Write middleware that only allows the request through if req.user.role equals 'ADMIN'.", "function requireAdmin(req, res, next) {\n  if (req.user.role !== 'ADMIN') {\n    return res.status(403).json({ message: 'Forbidden' });\n  }\n  next();\n}", ["req.user.role", "res.status"], "HARD"],
            ["Create a Reusable Role-Based Middleware Factory", "Write a restrictTo function that returns middleware allowing only specific roles.", "function restrictTo(...roles) {\n  return (req, res, next) => {\n    if (!roles.includes(req.user.role)) {\n      return res.status(403).json({ message: 'Forbidden' });\n    }\n    next();\n  };\n}", ["restrictto", "req.user.role"], "HARD"],
            ["Attach the Authenticated User to Every Request", "Write middleware that looks up a user by the decoded token id and attaches the full user object to req.", "async function auth(req, res, next) {\n  const decoded = jwt.verify(token, secret);\n  req.user = await User.findById(decoded.id);\n  next();\n}", ["req.user", "jwt.verify"], "HARD"],
            ["Allow Public and Protected Routes to Coexist", "Apply the auth middleware only to routes under '/api/private', leaving '/api/public' unprotected.", "app.use('/api/private', auth);\napp.use('/api/public', publicRouter);", ["app.use", "'/api/private'"], "MEDIUM"],
            ["Reject Requests with a Malformed Authorization Header", "Write middleware that returns 401 if the Authorization header does not start with 'Bearer '.", "function auth(req, res, next) {\n  const header = req.headers.authorization || '';\n  if (!header.startsWith('Bearer ')) {\n    return res.status(401).json({ message: 'Malformed header' });\n  }\n  next();\n}", ["startswith", "res.status"], "MEDIUM"],
            ["Support Authentication via Cookie or Header", "Write middleware that reads a JWT from either a cookie or the Authorization header.", "function auth(req, res, next) {\n  const token = req.cookies?.token || req.headers.authorization?.split(' ')[1];\n  if (!token) return res.status(401).end();\n  next();\n}", ["req.cookies", "req.headers"], "HARD"],
            ["Create Optional Authentication Middleware", "Write middleware that attaches req.user if a valid token is present, but still calls next() if there is none.", "function optionalAuth(req, res, next) {\n  const token = req.headers.authorization?.split(' ')[1];\n  if (token) {\n    try {\n      req.user = jwt.verify(token, secret);\n    } catch (err) {}\n  }\n  next();\n}", ["optionalauth", "next("], "HARD"],
            ["Check Resource Ownership in Middleware", "Write middleware that only allows a request through if req.user.id matches the resource's owner id.", "function checkOwner(req, res, next) {\n  if (req.resource.userId !== req.user.id) {\n    return res.status(403).json({ message: 'Forbidden' });\n  }\n  next();\n}", ["checkowner", "req.user.id"], "HARD"],
            ["Rate-Limit Login Attempts", "Configure express-rate-limit specifically on the login route to prevent brute-force attempts.", "const rateLimit = require('express-rate-limit');\nconst loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 5 });\napp.post('/login', loginLimiter, loginHandler);", ["ratelimit", "app.post"], "HARD"],
            ["Return a Consistent 401 Response Shape", "Ensure every unauthorized response from auth middleware uses the same JSON shape as the rest of the API.", "function auth(req, res, next) {\n  if (!req.headers.authorization) {\n    return res.status(401).json({ success: false, message: 'Unauthorized' });\n  }\n  next();\n}", ["success: false", "res.status"], "MEDIUM"],
            ["Log Failed Authentication Attempts", "Write middleware that logs the IP address whenever authentication fails.", "function auth(req, res, next) {\n  if (!req.headers.authorization) {\n    console.warn('Auth failed from', req.ip);\n    return res.status(401).end();\n  }\n  next();\n}", ["req.ip", "res.status"], "MEDIUM"]
          ])
        ]
      }
    ]
  },

  // ==========================================================
  // MONGODB
  // ==========================================================
  {
    title: "MongoDB",
    description: "Work with MongoDB: documents, CRUD operations, filtering, aggregation, and data modeling.",
    difficulty: "INTERMEDIATE",
    modules: [
      {
        name: "MongoDB Basics",
        order: 1,
        topics: [
          topic("Documents and Collections", 1, [
            ["Insert a Document", "Write the command to insert a document into the 'users' collection with name and age fields.", 'db.users.insertOne({ name: "Alex", age: 25 });', ["insertone", "db.users"], "EASY"],
            ["Insert Multiple Documents", "Write the command to insert two documents into the 'users' collection at once.", 'db.users.insertMany([{ name: "Sam" }, { name: "Lee" }]);', ["insertmany"], "EASY"],
            ["Insert a Document with a Nested Object", "Insert a document into 'users' with an address field containing city and zip.", 'db.users.insertOne({ name: "Alex", address: { city: "NY", zip: "10001" } });', ["insertone", "address"], "MEDIUM"],
            ["Insert a Document with an Array Field", "Insert a document into 'users' with a tags array field.", 'db.users.insertOne({ name: "Alex", tags: ["admin", "verified"] });', ["insertone", "tags"], "MEDIUM"],
            ["Count Documents in a Collection", "Write the command to count how many documents exist in the 'users' collection.", "db.users.countDocuments();", ["countdocuments"], "EASY"],
            ["Check if a Collection Exists", "Write the command to list all collection names in the current database.", "db.getCollectionNames();", ["getcollectionnames"], "MEDIUM"],
            ["Rename a Collection", "Write the command to rename the 'users' collection to 'members'.", 'db.users.renameCollection("members");', ["renamecollection"], "MEDIUM"],
            ["Drop a Collection", "Write the command to permanently remove the 'temp' collection.", "db.temp.drop();", ["drop("], "EASY"],
            ["View a Document's Structure", "Write the command to retrieve a single sample document from the 'users' collection.", "db.users.findOne();", ["findone"], "EASY"],
            ["Insert a Document with a Default Timestamp", "Insert a document into 'users' that includes a createdAt field set to the current date.", 'db.users.insertOne({ name: "Alex", createdAt: new Date() });', ["insertone", "new date"], "MEDIUM"],
            ["Insert a Document Only If It Doesn't Exist", "Use updateOne with upsert to insert a user only if one with that email doesn't already exist.", 'db.users.updateOne({ email: "a@x.com" }, { $setOnInsert: { name: "Alex" } }, { upsert: true });', ["upsert", "$setoninsert"], "HARD"],
            ["Reference a Document from Another Collection", "Insert a post document that references its author by the author's ObjectId.", 'db.posts.insertOne({ title: "Hello", authorId: ObjectId("...") });', ["authorid", "objectid"], "HARD"],
            ["Validate a Document Has Required Fields Conceptually", "Write a query to find users missing an email field, which a schema should normally prevent.", "db.users.find({ email: { $exists: false } });", ["$exists", "find("], "MEDIUM"],
            ["Insert a Document with a Custom _id", "Insert a document into 'users' specifying a custom string as the _id instead of letting MongoDB generate one.", 'db.users.insertOne({ _id: "user-1", name: "Alex" });', ["insertone", "_id"], "MEDIUM"],
            ["List All Databases", "Write the command used in the MongoDB shell to list all available databases.", "show dbs", ["show dbs"], "EASY"]
          ]),
          topic("Finding Documents", 2, [
            ["Find Documents Matching a Field", "Write a query to find all users in the 'users' collection with age greater than 18.", "db.users.find({ age: { $gt: 18 } });", ["find(", "$gt"], "EASY"],
            ["Find a Single Document by Field", "Write a query to find the first user whose email is 'alex@example.com'.", 'db.users.findOne({ email: "alex@example.com" });', ["findone", "email"], "EASY"],
            ["Find Documents with an Exact Match", "Write a query to find all users whose role field is exactly 'ADMIN'.", 'db.users.find({ role: "ADMIN" });', ["find(", "role"], "EASY"],
            ["Find Documents with Multiple Conditions (AND)", "Write a query to find users who are active and have age greater than 21.", "db.users.find({ active: true, age: { $gt: 21 } });", ["find(", "active"], "MEDIUM"],
            ["Find Documents Matching Any of Several Conditions (OR)", "Write a query to find users whose role is 'ADMIN' or 'MODERATOR' using $or.", 'db.users.find({ $or: [{ role: "ADMIN" }, { role: "MODERATOR" }] });', ["$or"], "MEDIUM"],
            ["Find Documents Excluding a Value", "Write a query to find all users whose status is not 'BANNED' using $ne.", 'db.users.find({ status: { $ne: "BANNED" } });', ["$ne"], "MEDIUM"],
            ["Find Documents with a Value in a List", "Write a query to find users whose role is either 'ADMIN' or 'EDITOR' using $in.", 'db.users.find({ role: { $in: ["ADMIN", "EDITOR"] } });', ["$in"], "MEDIUM"],
            ["Find Documents Where a Field Exists", "Write a query to find users that have a phone field present.", "db.users.find({ phone: { $exists: true } });", ["$exists"], "MEDIUM"],
            ["Find Documents Matching a Nested Field", "Write a query to find users whose address.city field equals 'NY'.", 'db.users.find({ "address.city": "NY" });', ["address.city"], "MEDIUM"],
            ["Find Documents Where an Array Contains a Value", "Write a query to find users whose tags array contains 'verified'.", 'db.users.find({ tags: "verified" });', ["tags"], "MEDIUM"],
            ["Find Documents with a Regular Expression", "Write a query to find users whose name starts with 'A' using a regular expression.", "db.users.find({ name: /^A/ });", ["/^a/", "name"], "HARD"],
            ["Return Only Specific Fields (Projection)", "Write a query to find all users but only return their name and email fields.", "db.users.find({}, { name: 1, email: 1 });", ["find(", "name: 1"], "MEDIUM"],
            ["Exclude a Field from the Results", "Write a query to find all users but exclude the passwordHash field from the results.", "db.users.find({}, { passwordHash: 0 });", ["passwordhash: 0"], "MEDIUM"],
            ["Find Documents with a Case-Insensitive Match", "Write a query to find users whose name matches 'alex' regardless of letter casing.", 'db.users.find({ name: { $regex: "alex", $options: "i" } });', ["$regex", "$options"], "HARD"],
            ["Combine Filtering with Sorting and a Limit", "Find all active users, sort them by createdAt descending, and return only the first 3.", "db.users.find({ active: true }).sort({ createdAt: -1 }).limit(3);", ["find(", ".sort(", ".limit("], "HARD"]
          ])
        ]
      },
      {
        name: "Querying and Filtering",
        order: 2,
        topics: [
          topic("Filtering with Operators", 1, [
            ["Query with a Range Condition", "Find users whose age is between 18 and 30 (inclusive) using $gte and $lte.", "db.users.find({ age: { $gte: 18, $lte: 30 } });", ["$gte", "$lte"], "MEDIUM"],
            ["Query for Values Less Than a Number", "Find all products with a price less than 50 using $lt.", "db.products.find({ price: { $lt: 50 } });", ["$lt"], "EASY"],
            ["Query with $and Explicitly", "Find users who are active and verified using an explicit $and array.", "db.users.find({ $and: [{ active: true }, { verified: true }] });", ["$and"], "MEDIUM"],
            ["Query for Documents Not Matching Any of a List", "Find products whose category is not in a list of discontinued categories using $nin.", 'db.products.find({ category: { $nin: ["old", "discontinued"] } });', ["$nin"], "MEDIUM"],
            ["Query an Array Field for All Given Values", "Find posts that are tagged with both 'react' and 'javascript' using $all.", 'db.posts.find({ tags: { $all: ["react", "javascript"] } });', ["$all"], "HARD"],
            ["Query the Size of an Array Field", "Find posts that have exactly 3 tags using $size.", "db.posts.find({ tags: { $size: 3 } });", ["$size"], "MEDIUM"],
            ["Query with a Negated Condition", "Find products that do NOT have a price greater than 100 using $not.", "db.products.find({ price: { $not: { $gt: 100 } } });", ["$not"], "HARD"],
            ["Query Using $expr to Compare Two Fields", "Find orders where the shipped quantity does not match the ordered quantity using $expr.", "db.orders.find({ $expr: { $ne: ['$shippedQty', '$orderedQty'] } });", ["$expr"], "HARD"],
            ["Query for Null or Missing Values", "Find users whose middleName field is either null or does not exist.", "db.users.find({ middleName: null });", ["middlename"], "MEDIUM"],
            ["Query with Modulo", "Find orders whose quantity is an even number using the $mod operator.", "db.orders.find({ quantity: { $mod: [2, 0] } });", ["$mod"], "HARD"],
            ["Query an Element Inside an Array of Objects", "Find orders that contain a line item with productId equal to a given value, using $elemMatch.", 'db.orders.find({ items: { $elemMatch: { productId: "p1" } } });', ["$elemmatch"], "HARD"],
            ["Query Using a Text Search", "Find posts whose text index matches the word 'mongodb' using $text.", 'db.posts.find({ $text: { $search: "mongodb" } });', ["$text", "$search"], "HARD"],
            ["Combine Comparison Operators on Different Fields", "Find products with price greater than 20 and stock less than 10.", "db.products.find({ price: { $gt: 20 }, stock: { $lt: 10 } });", ["$gt", "$lt"], "MEDIUM"],
            ["Query for a Specific Data Type", "Find documents where the age field is stored as a string instead of a number, using $type.", 'db.users.find({ age: { $type: "string" } });', ["$type"], "HARD"],
            ["Query with a Case-Insensitive Regex Filter", "Find products whose name contains 'phone' regardless of case.", 'db.products.find({ name: { $regex: "phone", $options: "i" } });', ["$regex", "$options"], "MEDIUM"]
          ]),
          topic("Sorting and Limiting", 2, [
            ["Get the Most Recent Users", "Write a query that sorts users by createdAt descending and limits the result to 5 documents.", "db.users.find().sort({ createdAt: -1 }).limit(5);", [".sort(", ".limit("], "MEDIUM"],
            ["Sort Results Ascending", "Sort all products by price from lowest to highest.", "db.products.find().sort({ price: 1 });", [".sort("], "EASY"],
            ["Sort by Multiple Fields", "Sort users first by role ascending, then by createdAt descending.", "db.users.find().sort({ role: 1, createdAt: -1 });", [".sort("], "MEDIUM"],
            ["Skip Documents for Pagination", "Write a query that skips the first 10 users and returns the next 10, for page 2 of results.", "db.users.find().skip(10).limit(10);", [".skip(", ".limit("], "MEDIUM"],
            ["Combine Filtering, Sorting, and Pagination", "Find active users, sort by name ascending, and return page 2 with a page size of 5.", "db.users.find({ active: true }).sort({ name: 1 }).skip(5).limit(5);", ["find(", ".skip(", ".limit("], "HARD"],
            ["Find the Single Highest-Priced Product", "Write a query that returns only the single most expensive product.", "db.products.find().sort({ price: -1 }).limit(1);", [".sort(", ".limit(1)"], "MEDIUM"],
            ["Sort by a Nested Field", "Sort users by their address.city field alphabetically.", 'db.users.find().sort({ "address.city": 1 });', [".sort(", "address.city"], "MEDIUM"],
            ["Sort by Array Length Using Aggregation Hint", "Explain conceptually why sorting by array length requires computing a size field first, then sort by it.", "db.posts.aggregate([{ $addFields: { tagCount: { $size: '$tags' } } }, { $sort: { tagCount: -1 } }]);", ["$addfields", "$sort"], "HARD"],
            ["Return Only the Count After Filtering", "Count how many users are active without returning the documents themselves.", "db.users.countDocuments({ active: true });", ["countdocuments"], "EASY"],
            ["Get the Oldest Document in a Collection", "Write a query that returns the single earliest-created document in a collection.", "db.users.find().sort({ createdAt: 1 }).limit(1);", [".sort(", ".limit(1)"], "MEDIUM"],
            ["Sort Case-Insensitively", "Sort users by name while ignoring letter casing using a collation.", "db.users.find().collation({ locale: 'en', strength: 2 }).sort({ name: 1 });", ["collation", ".sort("], "HARD"],
            ["Apply a Limit Before Sorting Would Change the Result", "Explain why calling limit() before sort() in the shell still applies sort first internally, then write it correctly.", "db.users.find().sort({ age: -1 }).limit(3);", [".sort(", ".limit("], "MEDIUM"],
            ["Paginate with a Cursor-Based Approach", "Write a query that fetches users created after a given _id, sorted ascending, as a cursor-based pagination alternative to skip.", "db.users.find({ _id: { $gt: lastId } }).sort({ _id: 1 }).limit(10);", ["$gt", ".sort("], "HARD"],
            ["Sort Results from an Aggregation Pipeline", "Use $sort as a pipeline stage to order aggregated results by total descending.", "db.orders.aggregate([{ $sort: { total: -1 } }]);", ["$sort", "aggregate("], "MEDIUM"],
            ["Limit Results Inside an Aggregation Pipeline", "Use $limit as a pipeline stage to return only the top 5 aggregated results.", "db.orders.aggregate([{ $sort: { total: -1 } }, { $limit: 5 }]);", ["$limit", "aggregate("], "MEDIUM"]
          ])
        ]
      },
      {
        name: "Aggregation and Modeling",
        order: 3,
        topics: [
          topic("Aggregation Pipeline", 1, [
            ["Group and Count Documents", "Use an aggregation pipeline to group users by role and count how many users are in each role.", 'db.users.aggregate([\n  { $group: { _id: "$role", count: { $sum: 1 } } }\n]);', ["aggregate(", "$group"], "HARD"],
            ["Filter Before Grouping with $match", "Use $match to only include active users before grouping them by role.", 'db.users.aggregate([\n  { $match: { active: true } },\n  { $group: { _id: "$role", count: { $sum: 1 } } }\n]);', ["$match", "$group"], "MEDIUM"],
            ["Calculate a Sum with $group", "Use an aggregation pipeline to calculate the total revenue across all orders.", "db.orders.aggregate([\n  { $group: { _id: null, total: { $sum: '$amount' } } }\n]);", ["$group", "$sum"], "MEDIUM"],
            ["Calculate an Average with $group", "Use an aggregation pipeline to calculate the average order amount.", "db.orders.aggregate([\n  { $group: { _id: null, avgAmount: { $avg: '$amount' } } }\n]);", ["$group", "$avg"], "MEDIUM"],
            ["Reshape Documents with $project", "Use $project to return only the name and email fields, renaming email to contactEmail.", 'db.users.aggregate([\n  { $project: { name: 1, contactEmail: "$email" } }\n]);', ["$project"], "MEDIUM"],
            ["Add a Computed Field with $addFields", "Use $addFields to add a fullPrice field computed from price and tax.", "db.products.aggregate([\n  { $addFields: { fullPrice: { $add: ['$price', '$tax'] } } }\n]);", ["$addfields", "$add"], "HARD"],
            ["Join Two Collections with $lookup", "Use $lookup to join orders with their related user documents.", "db.orders.aggregate([\n  { $lookup: { from: 'users', localField: 'userId', foreignField: '_id', as: 'user' } }\n]);", ["$lookup"], "HARD"],
            ["Flatten an Array Field with $unwind", "Use $unwind to create one document per tag from a post's tags array.", "db.posts.aggregate([\n  { $unwind: '$tags' }\n]);", ["$unwind"], "MEDIUM"],
            ["Find the Maximum Value with $group", "Use an aggregation pipeline to find the highest order amount per user.", "db.orders.aggregate([\n  { $group: { _id: '$userId', maxOrder: { $max: '$amount' } } }\n]);", ["$group", "$max"], "MEDIUM"],
            ["Build a Multi-Stage Pipeline", "Combine $match, $group, and $sort into a single pipeline to find the top-spending active users.", "db.orders.aggregate([\n  { $match: { active: true } },\n  { $group: { _id: '$userId', total: { $sum: '$amount' } } },\n  { $sort: { total: -1 } }\n]);", ["$match", "$group", "$sort"], "HARD"],
            ["Count Documents After Grouping", "Use $group followed by $count to find how many distinct roles exist.", "db.users.aggregate([\n  { $group: { _id: '$role' } },\n  { $count: 'distinctRoles' }\n]);", ["$group", "$count"], "HARD"],
            ["Bucket Values into Ranges", "Use $bucket to group products into price ranges of 0-50, 50-100, and 100+.", "db.products.aggregate([\n  { $bucket: { groupBy: '$price', boundaries: [0, 50, 100, Infinity] } }\n]);", ["$bucket"], "HARD"],
            ["Limit Results Within an Aggregation", "Use $sort followed by $limit inside a single pipeline to get the top 3 highest-value orders.", "db.orders.aggregate([\n  { $sort: { amount: -1 } },\n  { $limit: 3 }\n]);", ["$sort", "$limit"], "MEDIUM"],
            ["Group by a Date Truncated to Month", "Use $group with a date expression to total orders by month.", "db.orders.aggregate([\n  { $group: { _id: { $month: '$createdAt' }, total: { $sum: '$amount' } } }\n]);", ["$group", "$month"], "HARD"],
            ["Output Aggregation Results to a New Collection", "Use $out as the final pipeline stage to write aggregation results into a new collection.", "db.orders.aggregate([\n  { $group: { _id: '$userId', total: { $sum: '$amount' } } },\n  { $out: 'userTotals' }\n]);", ["$out"], "HARD"]
          ]),
          topic("Data Modeling and Indexing", 2, [
            ["Create an Index", "Create an index on the email field of the users collection to speed up lookups.", "db.users.createIndex({ email: 1 });", ["createindex"], "HARD"],
            ["Create a Unique Index", "Create a unique index on the email field so no two users can share the same email.", "db.users.createIndex({ email: 1 }, { unique: true });", ["createindex", "unique"], "MEDIUM"],
            ["Create a Compound Index", "Create a compound index on both role and createdAt to speed up filtered, sorted queries.", "db.users.createIndex({ role: 1, createdAt: -1 });", ["createindex"], "MEDIUM"],
            ["List All Indexes on a Collection", "Write the command to list every index that currently exists on the users collection.", "db.users.getIndexes();", ["getindexes"], "EASY"],
            ["Drop an Index", "Write the command to remove the index on the email field.", "db.users.dropIndex({ email: 1 });", ["dropindex"], "MEDIUM"],
            ["Explain a Query's Execution Plan", "Use .explain() to inspect whether a query on age is using an index or a full collection scan.", "db.users.find({ age: { $gt: 18 } }).explain();", ["explain("], "HARD"],
            ["Decide Between Embedding and Referencing", "Write a comment explaining when to embed a document versus reference it by id, then model a one-to-few relationship by embedding.", "// Embed when data is small and always read together.\ndb.users.insertOne({ name: 'Alex', addresses: [{ city: 'NY' }] });", ["insertone", "addresses"], "HARD"],
            ["Model a One-to-Many Relationship by Referencing", "Model posts referencing their author by authorId instead of embedding the whole author document.", 'db.posts.insertOne({ title: "Hello", authorId: ObjectId("...") });', ["authorid"], "MEDIUM"],
            ["Create a Text Index for Search", "Create a text index on a post's title and body fields to support full-text search.", "db.posts.createIndex({ title: 'text', body: 'text' });", ["createindex", "text"], "HARD"],
            ["Create a TTL Index to Auto-Expire Documents", "Create a TTL index on a sessions collection so documents expire 3600 seconds after creation.", "db.sessions.createIndex({ createdAt: 1 }, { expireAfterSeconds: 3600 });", ["expireafterseconds"], "HARD"],
            ["Enforce Schema Validation on a Collection", "Add a $jsonSchema validator requiring the users collection to always have a name field.", "db.createCollection('users', {\n  validator: { $jsonSchema: { required: ['name'] } }\n});", ["$jsonschema", "validator"], "HARD"],
            ["Avoid Unbounded Array Growth in a Document", "Explain why storing an unlimited array of comments inside a post document is risky, and show a referenced alternative.", "// Unbounded arrays can hit the 16MB document limit.\ndb.comments.insertOne({ postId: ObjectId('...'), text: 'Nice post' });", ["postid", "insertone"], "HARD"],
            ["Create a Sparse Index", "Create a sparse index on an optional 'phone' field so documents without it are excluded from the index.", "db.users.createIndex({ phone: 1 }, { sparse: true });", ["createindex", "sparse"], "HARD"],
            ["Query Only Fields Covered by an Index", "Write a projection query that only requests indexed fields so MongoDB can use a covered query.", "db.users.find({ email: 'a@x.com' }, { _id: 0, email: 1 });", ["find(", "_id: 0"], "HARD"],
            ["Estimate Collection Size and Index Usage", "Write the command to view storage and index statistics for the users collection.", "db.users.stats();", ["stats("], "MEDIUM"]
          ])
        ]
      }
    ]
  },

  // ==========================================================
  // FULL STACK / MERN
  // ==========================================================
  {
    title: "Full Stack / MERN",
    description: "Connect React, Express, and MongoDB into a complete application: API integration, authentication flow, and full-stack CRUD.",
    difficulty: "ADVANCED",
    modules: [
      {
        name: "Connecting Frontend and Backend",
        order: 1,
        topics: [
          topic("Calling an API from React", 1, [
            ["Fetch Data from an Express API", "Use fetch inside useEffect in a React component to call a backend endpoint and store the response in state.", "useEffect(() => {\n  fetch('/api/items')\n    .then((res) => res.json())\n    .then(setItems);\n}, []);", ["fetch", "useeffect"], "MEDIUM"],
            ["Call an API with Axios", "Use axios to GET a list of items from the backend and store the result in state.", "useEffect(() => {\n  axios.get('/api/items').then((res) => setItems(res.data));\n}, []);", ["axios.get", "useeffect"], "MEDIUM"],
            ["Create a Reusable API Service Module", "Create a shared axios instance configured with a base URL for all API calls.", "const api = axios.create({ baseURL: '/api' });\nexport default api;", ["axios.create", "baseurl"], "MEDIUM"],
            ["Send a POST Request with a Body", "Use the shared api instance to POST a new item with a name field.", "api.post('/items', { name: 'New Item' });", ["api.post"], "EASY"],
            ["Send Query Parameters with a GET Request", "Use axios to GET items filtered by a category query parameter.", "api.get('/items', { params: { category: 'books' } });", ["api.get", "params"], "MEDIUM"],
            ["Attach Cookies to Cross-Origin Requests", "Configure an axios instance to send cookies with every request using withCredentials.", "const api = axios.create({ baseURL: '/api', withCredentials: true });", ["withcredentials"], "HARD"],
            ["Cancel an In-Flight Request on Unmount", "Use an AbortController with fetch inside useEffect and abort it in the cleanup function.", "useEffect(() => {\n  const controller = new AbortController();\n  fetch('/api/items', { signal: controller.signal });\n  return () => controller.abort();\n}, []);", ["abortcontroller", ".abort("], "HARD"],
            ["Refetch Data When a Dependency Changes", "Refetch a list of items whenever a categoryId prop changes, using it in the useEffect dependency array.", "useEffect(() => {\n  fetch(`/api/items?category=${categoryId}`).then((res) => res.json()).then(setItems);\n}, [categoryId]);", ["useeffect", "[categoryid]"], "MEDIUM"],
            ["Set a Custom Header on an API Request", "Send a custom X-Client-Version header along with a GET request using axios.", "api.get('/items', { headers: { 'X-Client-Version': '1.0' } });", ["headers", "api.get"], "MEDIUM"],
            ["Update a Resource with a PUT Request", "Use the api instance to PUT updated data for an existing item by id.", "api.put(`/items/${id}`, updatedItem);", ["api.put"], "EASY"],
            ["Delete a Resource from the Frontend", "Use the api instance to send a DELETE request for an item by id.", "api.delete(`/items/${id}`);", ["api.delete"], "EASY"],
            ["Intercept Responses to Handle Errors Globally", "Add an axios response interceptor that normalizes error messages across the whole app.", "api.interceptors.response.use(\n  (res) => res,\n  (err) => Promise.reject(err)\n);", ["interceptors", "response.use"], "HARD"],
            ["Chain Two Dependent API Calls", "Fetch a user, then use the user's id to fetch their orders in a second request.", "const user = await api.get('/auth/me');\nconst orders = await api.get(`/orders?userId=${user.data.id}`);", ["api.get", "await"], "HARD"],
            ["Upload a File to the Backend", "Use FormData with axios to upload a file to an API endpoint.", "const formData = new FormData();\nformData.append('file', file);\napi.post('/upload', formData);", ["formdata", "api.post"], "HARD"],
            ["Poll an Endpoint at an Interval", "Use setInterval inside useEffect to refetch a status endpoint every 5 seconds, cleaning up on unmount.", "useEffect(() => {\n  const id = setInterval(() => {\n    fetch('/api/status');\n  }, 5000);\n  return () => clearInterval(id);\n}, []);", ["setinterval", "clearinterval"], "HARD"]
          ]),
          topic("Handling Loading and Errors", 2, [
            ["Add Loading and Error States", "Add loading and error state variables around an API call in a React component using useState.", "const [loading, setLoading] = useState(true);\nconst [error, setError] = useState('');", ["usestate", "loading"], "MEDIUM"],
            ["Set Loading False in a Finally Block", "Ensure a loading state is turned off whether the API call succeeds or fails, using try/finally.", "try {\n  await api.get('/items');\n} finally {\n  setLoading(false);\n}", ["finally", "setloading"], "MEDIUM"],
            ["Display an Error Message from a Failed Request", "Catch a failed API call and store a user-friendly error message in state.", "try {\n  await api.get('/items');\n} catch (err) {\n  setError('Unable to load items');\n}", ["catch", "seterror"], "MEDIUM"],
            ["Render a Loading Spinner Conditionally", "Render a Loading component while a loading state is true, otherwise render the data.", "if (loading) {\n  return <Loading />;\n}\nreturn <List items={items} />;", ["loading", "return"], "EASY"],
            ["Render an Error State with a Retry Button", "Render an error message with a button that retries the failed request.", "if (error) {\n  return <button onClick={retry}>{error} - Retry</button>;\n}", ["error", "onclick"], "MEDIUM"],
            ["Distinguish Between Loading and Empty States", "Render different messages for 'still loading', 'no results found', and 'showing results'.", "if (loading) return <p>Loading...</p>;\nif (!items.length) return <p>No results found</p>;\nreturn <List items={items} />;", ["loading", ".length"], "HARD"],
            ["Extract the Server's Error Message", "Read a specific error message returned by the backend's JSON error response instead of a generic string.", "catch (err) {\n  setError(err.response?.data?.message || 'Something went wrong');\n}", ["err.response", "seterror"], "HARD"],
            ["Show a Toast Notification on Error", "Call a toast/notification function when an API request fails instead of rendering inline text.", "catch (err) {\n  showToast('Failed to save changes');\n}", ["showtoast", "catch"], "MEDIUM"],
            ["Reset Error State Before a New Request", "Clear any previous error message at the start of a new request before awaiting the API call.", "setError('');\nsetLoading(true);\nawait api.get('/items');", ["seterror", "setloading"], "MEDIUM"],
            ["Handle a Network Error Differently from a Server Error", "Distinguish between a request that never reached the server and one that returned an error status.", "catch (err) {\n  if (!err.response) {\n    setError('Network error');\n  } else {\n    setError(err.response.data.message);\n  }\n}", ["err.response", "seterror"], "HARD"],
            ["Show a Skeleton Loader Instead of a Spinner", "Render placeholder skeleton elements while data is loading instead of a spinner.", "if (loading) {\n  return <div className=\"skeleton\" />;\n}", ["loading", "skeleton"], "MEDIUM"],
            ["Debounce Loading State to Avoid Flicker", "Only show a loading indicator if the request takes longer than 200ms, to avoid flicker on fast responses.", "useEffect(() => {\n  const timer = setTimeout(() => setShowSpinner(true), 200);\n  fetchData().finally(() => { clearTimeout(timer); setShowSpinner(false); });\n}, []);", ["settimeout", "finally"], "HARD"],
            ["Prevent Setting State After Unmount", "Guard an async state update so it does not run if the component has already unmounted.", "useEffect(() => {\n  let active = true;\n  fetchData().then((data) => { if (active) setData(data); });\n  return () => { active = false; };\n}, []);", ["active", "useeffect"], "HARD"],
            ["Retry a Failed Request Automatically", "Automatically retry a failed API call once before showing an error to the user.", "try {\n  await api.get('/items');\n} catch (err) {\n  await api.get('/items');\n}", ["catch", "api.get"], "HARD"],
            ["Combine Loading States from Multiple Requests", "Track loading as true only while both a user request and a posts request are still in flight.", "const loading = userLoading || postsLoading;", ["loading", "||"], "MEDIUM"]
          ])
        ]
      },
      {
        name: "Authentication Flow",
        order: 2,
        topics: [
          topic("Protecting Routes", 1, [
            ["Create a Protected Route Component", "Create a React component that redirects to /login if a user prop is not present, otherwise renders its children.", "function ProtectedRoute({ user, children }) {\n  if (!user) {\n    return <Navigate to=\"/login\" />;\n  }\n  return children;\n}", ["navigate", "children"], "HARD"],
            ["Show a Loading State Before Redirecting", "Update ProtectedRoute to show a loading indicator instead of redirecting while auth state is still being determined.", "function ProtectedRoute({ user, loading, children }) {\n  if (loading) return <Loading />;\n  if (!user) return <Navigate to=\"/login\" />;\n  return children;\n}", ["loading", "navigate"], "HARD"],
            ["Preserve the Original Destination After Login", "Redirect to /login while remembering the original path so the user returns there after logging in.", "if (!user) {\n  return <Navigate to=\"/login\" state={{ from: location }} />;\n}", ["navigate", "state"], "HARD"],
            ["Restrict a Route to a Specific Role", "Create a route wrapper that only renders children if the user's role is 'ADMIN'.", "function AdminRoute({ user, children }) {\n  if (user?.role !== 'ADMIN') {\n    return <Navigate to=\"/\" />;\n  }\n  return children;\n}", ["user?.role", "navigate"], "HARD"],
            ["Redirect an Already-Authenticated User Away from Login", "Redirect a logged-in user away from the /login page back to the dashboard.", "if (user) {\n  return <Navigate to=\"/dashboard\" />;\n}", ["navigate", "user"], "MEDIUM"],
            ["Guard a Route Group with a Layout Route", "Wrap multiple nested routes with a single ProtectedRoute layout instead of repeating the check per page.", "<Route element={<ProtectedRoute user={user}><Outlet /></ProtectedRoute>}>\n  <Route path=\"/dashboard\" element={<Dashboard />} />\n</Route>", ["outlet", "protectedroute"], "HARD"],
            ["Handle an Expired Session While on a Protected Page", "Detect a 401 response on a protected page and redirect the user to login.", "if (err.response?.status === 401) {\n  navigate('/login');\n}", ["401", "navigate"], "HARD"],
            ["Conditionally Render Navigation Links Based on Auth", "Show different navbar links depending on whether a user is logged in.", "{user ? <Link to=\"/dashboard\">Dashboard</Link> : <Link to=\"/login\">Login</Link>}", ["user", "link"], "MEDIUM"],
            ["Block Access to a Route by Ownership", "Restrict a route so only the resource's owner (matching id) can view it.", "if (user.id !== resource.ownerId) {\n  return <Navigate to=\"/\" />;\n}", ["ownerid", "navigate"], "HARD"],
            ["Create a usePermission Hook for Route Guards", "Create a custom hook that returns whether the current user has a given permission.", "function usePermission(permission) {\n  const { user } = useAuth();\n  return user?.permissions?.includes(permission);\n}", ["usepermission", "permissions"], "HARD"],
            ["Redirect Based on Multiple Roles", "Create a route wrapper that accepts an array of allowed roles instead of just one.", "function RoleRoute({ user, roles, children }) {\n  if (!roles.includes(user?.role)) {\n    return <Navigate to=\"/\" />;\n  }\n  return children;\n}", ["roles.includes", "navigate"], "HARD"],
            ["Show a 403 Page Instead of Redirecting", "Render a Forbidden component instead of navigating away when a user lacks permission.", "if (user?.role !== 'ADMIN') {\n  return <Forbidden />;\n}", ["forbidden", "user?.role"], "MEDIUM"],
            ["Lazy Load a Protected Page", "Combine React.lazy with a ProtectedRoute so the page bundle only loads for authenticated users.", "const Dashboard = React.lazy(() => import('./Dashboard'));\n<ProtectedRoute user={user}><Dashboard /></ProtectedRoute>", ["react.lazy", "protectedroute"], "HARD"],
            ["Test That an Unauthenticated User Is Redirected", "Describe how you would verify, by rendering ProtectedRoute with no user prop, that it redirects to /login.", "// render <ProtectedRoute user={null}><Page /></ProtectedRoute> and assert Navigate to /login\nexpect(true).toBe(true);", ["protectedroute", "navigate"], "MEDIUM"],
            ["Combine Route Protection with Nested Layouts", "Wrap an entire dashboard layout in a single protected parent route rather than protecting each child.", "<Route path=\"/dashboard\" element={<ProtectedRoute user={user}><DashboardLayout /></ProtectedRoute>}>\n  <Route index element={<Overview />} />\n</Route>", ["protectedroute", "route"], "HARD"]
          ]),
          topic("Persisting Auth State", 2, [
            ["Restore Login State on Refresh", "Use useEffect to fetch the current user from the backend when the app loads, to restore authentication state after a page refresh.", "useEffect(() => {\n  api.get('/auth/me').then((res) => setUser(res.data.user));\n}, []);", ["useeffect", "setuser"], "HARD"],
            ["Show a Loading State While Restoring Auth", "Track a loading flag that starts true and becomes false once the /auth/me check completes.", "const [loading, setLoading] = useState(true);\nuseEffect(() => {\n  api.get('/auth/me').finally(() => setLoading(false));\n}, []);", ["loading", "finally"], "MEDIUM"],
            ["Clear User State on a Failed Auth Check", "Set the user state to null if the /auth/me request fails, meaning the session is invalid.", "api.get('/auth/me')\n  .then((res) => setUser(res.data.user))\n  .catch(() => setUser(null));", ["catch", "setuser"], "MEDIUM"],
            ["Store Auth State in Context", "Create an AuthContext that provides the current user and loading state to the whole app.", "const AuthContext = createContext(null);\nexport const AuthProvider = ({ children }) => {\n  const [user, setUser] = useState(null);\n  return <AuthContext.Provider value={{ user, setUser }}>{children}</AuthContext.Provider>;\n};", ["authcontext", "createcontext"], "HARD"],
            ["Create a useAuth Hook to Consume Context", "Create a useAuth hook that reads the AuthContext instead of importing useContext everywhere.", "export const useAuth = () => {\n  const context = useContext(AuthContext);\n  if (!context) throw new Error('useAuth must be used within AuthProvider');\n  return context;\n};", ["usecontext", "useauth"], "MEDIUM"],
            ["Update Context State After Login", "Update the AuthContext's user state immediately after a successful login response.", "const login = async (email, password) => {\n  const res = await api.post('/auth/login', { email, password });\n  setUser(res.data.user);\n};", ["setuser", "api.post"], "MEDIUM"],
            ["Clear Context State on Logout", "Clear the user state in context and call the backend logout endpoint.", "const logout = async () => {\n  await api.post('/auth/logout');\n  setUser(null);\n};", ["setuser(null)", "api.post"], "EASY"],
            ["Rely on httpOnly Cookies Instead of localStorage", "Explain why the token itself never needs to be read in JavaScript when using httpOnly cookies for auth.", "// The browser sends the httpOnly cookie automatically with each request.\napi.get('/auth/me');", ["httponly", "api.get"], "HARD"],
            ["Avoid a Flash of Unauthenticated Content", "Prevent rendering protected routes until the initial auth check has completed.", "if (loading) return <Loading />;\nreturn <Routes>...</Routes>;", ["loading", "return"], "MEDIUM"],
            ["Re-check Auth State After a Tab Regains Focus", "Re-run the /auth/me check when the browser tab becomes visible again, in case the session expired elsewhere.", "useEffect(() => {\n  const handler = () => {\n    if (document.visibilityState === 'visible') api.get('/auth/me');\n  };\n  document.addEventListener('visibilitychange', handler);\n  return () => document.removeEventListener('visibilitychange', handler);\n}, []);", ["visibilitychange", "api.get"], "HARD"],
            ["Persist a Non-Sensitive Preference Alongside Auth", "Store the user's language preference from the auth response without storing any sensitive token data.", "setUser(res.data.user);\ni18n.changeLanguage(res.data.user.languagePreference);", ["languagepreference", "setuser"], "MEDIUM"],
            ["Handle Concurrent Auth Checks Gracefully", "Ensure only the latest /auth/me response updates state if multiple checks were triggered in quick succession.", "let latest = 0;\nasync function check() {\n  const id = ++latest;\n  const res = await api.get('/auth/me');\n  if (id === latest) setUser(res.data.user);\n}", ["latest", "setuser"], "HARD"],
            ["Sync Auth State Across Browser Tabs", "Use the storage event to detect a logout that happened in another browser tab.", "window.addEventListener('storage', (e) => {\n  if (e.key === 'logout') setUser(null);\n});", ["storage", "setuser"], "HARD"],
            ["Redirect to Dashboard Only After Auth State Is Known", "Wait until the auth check finishes before deciding whether to redirect to /dashboard or /login.", "useEffect(() => {\n  if (!loading) {\n    navigate(user ? '/dashboard' : '/login');\n  }\n}, [loading, user]);", ["loading", "navigate"], "HARD"],
            ["Expose an isAuthenticated Boolean from Context", "Add a derived isAuthenticated boolean to the AuthContext value based on whether user is set.", "const isAuthenticated = Boolean(user);\nreturn <AuthContext.Provider value={{ user, isAuthenticated }}>{children}</AuthContext.Provider>;", ["isauthenticated", "boolean"], "MEDIUM"]
          ])
        ]
      },
      {
        name: "Full-Stack CRUD",
        order: 3,
        topics: [
          topic("Submitting Forms to an API", 1, [
            ["Submit a Form to a Backend API", "Handle a form submit in React that prevents the default behavior and sends a POST request to the backend with the form data.", "const handleSubmit = async (e) => {\n  e.preventDefault();\n  await api.post('/items', { name });\n};", ["preventdefault", "api.post"], "HARD"],
            ["Show a Loading State While Submitting", "Disable the submit button and show 'Saving...' while the form's API request is in flight.", "const [saving, setSaving] = useState(false);\nconst handleSubmit = async (e) => {\n  e.preventDefault();\n  setSaving(true);\n  await api.post('/items', { name });\n  setSaving(false);\n};", ["setsaving", "api.post"], "MEDIUM"],
            ["Show a Success Message After Saving", "Set a success state to true after a form submission completes successfully.", "await api.post('/items', values);\nsetSuccess(true);", ["api.post", "setsuccess"], "EASY"],
            ["Handle a Validation Error from the Backend", "Display a field-specific error message returned by the backend after a failed POST request.", "catch (err) {\n  setFieldErrors(err.response.data.errors);\n}", ["err.response", "setfielderrors"], "HARD"],
            ["Reset a Form After Successful Submission", "Clear all form fields back to their initial values after the API call succeeds.", "await api.post('/items', values);\nsetValues(initialValues);", ["api.post", "setvalues"], "MEDIUM"],
            ["Submit an Edit Form with a PUT Request", "Handle a form submit that updates an existing item using a PUT request with its id.", "const handleSubmit = async (e) => {\n  e.preventDefault();\n  await api.put(`/items/${id}`, values);\n};", ["preventdefault", "api.put"], "MEDIUM"],
            ["Pre-fill a Form for Editing", "Use useEffect to load an existing item's data into form state when the component mounts.", "useEffect(() => {\n  api.get(`/items/${id}`).then((res) => setValues(res.data));\n}, [id]);", ["useeffect", "api.get"], "MEDIUM"],
            ["Prevent Duplicate Submissions", "Disable the submit button while a request is already in progress to avoid double submission.", "<button disabled={saving} onClick={handleSubmit}>Save</button>", ["disabled", "saving"], "MEDIUM"],
            ["Submit a Form with File Upload", "Build a submit handler that sends both text fields and a file using FormData.", "const handleSubmit = async (e) => {\n  e.preventDefault();\n  const formData = new FormData();\n  formData.append('name', name);\n  formData.append('file', file);\n  await api.post('/items', formData);\n};", ["formdata", "api.post"], "HARD"],
            ["Navigate Away After a Successful Submission", "Redirect to the item's detail page after successfully creating it.", "const res = await api.post('/items', values);\nnavigate(`/items/${res.data.id}`);", ["api.post", "navigate"], "MEDIUM"],
            ["Confirm Before Submitting a Destructive Change", "Ask for confirmation before submitting a form that will overwrite existing data.", "const handleSubmit = async (e) => {\n  e.preventDefault();\n  if (!window.confirm('Are you sure?')) return;\n  await api.put(`/items/${id}`, values);\n};", ["confirm", "api.put"], "MEDIUM"],
            ["Submit Nested Form Data", "Send a form that includes a nested address object as part of the request body.", "await api.post('/users', { name, address: { city, zip } });", ["address", "api.post"], "MEDIUM"],
            ["Debounce an Autosave Form", "Automatically save form changes 1 second after the user stops typing, using a debounced effect.", "useEffect(() => {\n  const timer = setTimeout(() => {\n    api.put(`/items/${id}`, values);\n  }, 1000);\n  return () => clearTimeout(timer);\n}, [values]);", ["settimeout", "api.put"], "HARD"],
            ["Cancel a Submission in Progress", "Use an AbortController to cancel a form submission request if the user navigates away.", "const controller = new AbortController();\napi.post('/items', values, { signal: controller.signal });", ["abortcontroller", "signal"], "HARD"],
            ["Show a Diff-Aware Save Button", "Disable the save button unless the form values differ from the originally loaded values.", "const isDirty = JSON.stringify(values) !== JSON.stringify(original);\n<button disabled={!isDirty}>Save</button>", ["isdirty", "disabled"], "HARD"]
          ]),
          topic("Pagination and Search", 2, [
            ["Add Pagination to a List Request", "Add page and limit query parameters to an API request used to fetch a page of items.", "api.get(`/items?page=${page}&limit=10`);", ["page", "limit"], "HARD"],
            ["Store the Current Page in State", "Track the current page number in component state and refetch data whenever it changes.", "const [page, setPage] = useState(1);\nuseEffect(() => {\n  api.get(`/items?page=${page}`).then((res) => setItems(res.data));\n}, [page]);", ["usestate", "page"], "MEDIUM"],
            ["Render Pagination Controls", "Render Previous and Next buttons that update the current page state.", "<button onClick={() => setPage(page - 1)}>Previous</button>\n<button onClick={() => setPage(page + 1)}>Next</button>", ["setpage", "onclick"], "MEDIUM"],
            ["Disable Pagination Buttons at the Boundaries", "Disable the Previous button on page 1 and the Next button on the last page.", "<button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>\n<button disabled={page === totalPages} onClick={() => setPage(page + 1)}>Next</button>", ["disabled", "totalpages"], "MEDIUM"],
            ["Add a Search Input Connected to the API", "Add a controlled search input that triggers a filtered API request on change.", "const [query, setQuery] = useState('');\nuseEffect(() => {\n  api.get(`/items?search=${query}`).then((res) => setItems(res.data));\n}, [query]);", ["usestate", "api.get"], "MEDIUM"],
            ["Debounce a Search Input", "Wait 300ms after the user stops typing before firing the search API request.", "useEffect(() => {\n  const timer = setTimeout(() => {\n    api.get(`/items?search=${query}`).then((res) => setItems(res.data));\n  }, 300);\n  return () => clearTimeout(timer);\n}, [query]);", ["settimeout", "api.get"], "HARD"],
            ["Reset to Page 1 When the Search Changes", "Ensure the page resets to 1 whenever the search query changes, to avoid an empty out-of-range page.", "useEffect(() => {\n  setPage(1);\n}, [query]);", ["setpage(1)", "query"], "MEDIUM"],
            ["Combine Search and Pagination in One Request", "Send both the search query and page number together in a single API request.", "api.get(`/items?search=${query}&page=${page}`);", ["search", "page"], "MEDIUM"],
            ["Display the Total Result Count", "Read a totalCount value from the API response and display 'Showing X of Y results'.", "const { data, totalCount } = response.data;\n<p>Showing {data.length} of {totalCount} results</p>", ["totalcount", "data.length"], "MEDIUM"],
            ["Show an Empty State for No Search Results", "Render a 'No results found' message when a search returns an empty array.", "{items.length === 0 && <p>No results found</p>}", [".length === 0", "no results"], "EASY"],
            ["Implement Infinite Scroll Instead of Page Numbers", "Load the next page of results automatically when the user scrolls near the bottom of the list.", "useEffect(() => {\n  const handler = () => {\n    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 100) {\n      setPage((p) => p + 1);\n    }\n  };\n  window.addEventListener('scroll', handler);\n  return () => window.removeEventListener('scroll', handler);\n}, []);", ["scroll", "setpage"], "HARD"],
            ["Preserve Search State in the URL", "Sync the current search query to the URL's query string so it survives a page refresh.", "const [searchParams, setSearchParams] = useSearchParams();\nsetSearchParams({ search: query });", ["usesearchparams", "setsearchparams"], "HARD"],
            ["Sort Results from a Dropdown", "Add a sort dropdown that changes the sortBy query parameter sent to the API.", "api.get(`/items?sortBy=${sortBy}`);", ["sortby", "api.get"], "MEDIUM"],
            ["Cancel a Stale Search Request", "Cancel a previous in-flight search request when the user types a new query before it resolves.", "useEffect(() => {\n  const controller = new AbortController();\n  api.get(`/items?search=${query}`, { signal: controller.signal });\n  return () => controller.abort();\n}, [query]);", ["abortcontroller", ".abort("], "HARD"],
            ["Cache Previously Fetched Pages", "Store already-fetched pages in a cache object keyed by page number to avoid redundant requests.", "const cache = useRef({});\nif (!cache.current[page]) {\n  cache.current[page] = await api.get(`/items?page=${page}`);\n}", ["cache", "useref"], "HARD"]
          ])
        ]
      }
    ]
  },

  // ==========================================================
  // HTML & CSS
  // ==========================================================
  {
    title: "HTML & CSS",
    description: "Master the fundamentals of web markup and styling: semantic HTML, the box model, Flexbox, Grid, and responsive design.",
    difficulty: "BEGINNER",
    modules: [
      {
        name: "HTML Fundamentals",
        order: 1,
        topics: [
          topic("Semantic HTML", 1, [
            ["Structure a Page with Semantic Tags", "Write the semantic HTML structure for a page with a header, a main content area, and a footer.", "<header></header>\n<main></main>\n<footer></footer>", ["<header", "<main", "<footer"], "EASY"],
            ["Use a Nav Element for Navigation", "Write a nav element containing three anchor links.", '<nav>\n  <a href="/">Home</a>\n  <a href="/about">About</a>\n  <a href="/contact">Contact</a>\n</nav>', ["<nav", "<a "], "EASY"],
            ["Use an Article Element for Standalone Content", "Write an article element containing a heading and a paragraph for a blog post.", "<article>\n  <h2>Post Title</h2>\n  <p>Post content.</p>\n</article>", ["<article", "<h2"], "EASY"],
            ["Use a Section Element to Group Content", "Write a section element with a heading grouping related content together.", "<section>\n  <h2>Features</h2>\n  <p>Details</p>\n</section>", ["<section", "<h2"], "EASY"],
            ["Use an Aside Element for Related Content", "Write an aside element containing a short related-links list.", "<aside>\n  <ul><li>Related link</li></ul>\n</aside>", ["<aside", "<ul"], "MEDIUM"],
            ["Use Figure and Figcaption Together", "Write a figure element containing an image and a figcaption describing it.", '<figure>\n  <img src="chart.png" alt="Sales chart" />\n  <figcaption>Sales chart</figcaption>\n</figure>', ["<figure", "<figcaption"], "MEDIUM"],
            ["Add Alt Text to an Image for Accessibility", "Write an img tag with a descriptive alt attribute.", '<img src="logo.png" alt="Company logo" />', ["alt=", "<img"], "EASY"],
            ["Use Heading Levels in the Correct Order", "Write a page outline using h1 followed by h2 without skipping heading levels.", "<h1>Page Title</h1>\n<h2>Section Title</h2>", ["<h1", "<h2"], "MEDIUM"],
            ["Create an Accessible Button vs a Link", "Write a button element for an action and an anchor element for navigation, using each correctly.", '<button type="button">Submit</button>\n<a href="/page">Go to page</a>', ["<button", "<a "], "MEDIUM"],
            ["Use ARIA to Label an Icon-Only Button", "Write a button containing only an icon with an aria-label describing its action.", '<button aria-label="Close">X</button>', ["aria-label", "<button"], "HARD"],
            ["Structure a Data Table Semantically", "Write a table with a thead containing header cells and a tbody containing data rows.", "<table>\n  <thead><tr><th>Name</th></tr></thead>\n  <tbody><tr><td>Alex</td></tr></tbody>\n</table>", ["<thead", "<tbody"], "MEDIUM"],
            ["Use the Time Element for Dates", "Write a time element with a machine-readable datetime attribute.", '<time datetime="2024-01-01">January 1, 2024</time>', ["<time", "datetime="], "HARD"],
            ["Mark Up an Address Block", "Write an address element containing contact information.", "<address>\n  Contact us at info@example.com\n</address>", ["<address"], "EASY"],
            ["Use Details and Summary for a Collapsible Section", "Write a details element with a summary that toggles visibility of hidden content.", "<details>\n  <summary>More info</summary>\n  <p>Hidden content</p>\n</details>", ["<details", "<summary"], "HARD"],
            ["Mark Text as Important with Strong and Em", "Write a paragraph using strong for important text and em for emphasized text.", "<p><strong>Important:</strong> please <em>read carefully</em>.</p>", ["<strong", "<em"], "EASY"]
          ]),
          topic("Forms and Validation", 2, [
            ["Create a Required Email Field", "Create an HTML input of type email that is required before the form can be submitted.", '<input type="email" required />', ["email", "required"], "EASY"],
            ["Set a Minimum and Maximum Length on a Text Field", "Create a text input that requires between 3 and 20 characters.", '<input type="text" minlength="3" maxlength="20" />', ["minlength", "maxlength"], "MEDIUM"],
            ["Create a Number Input with a Range", "Create a number input restricted to values between 1 and 10.", '<input type="number" min="1" max="10" />', ["min=", "max="], "MEDIUM"],
            ["Create a Password Field with a Pattern", "Create a password input that requires a specific pattern using the pattern attribute.", '<input type="password" pattern=".{8,}" title="At least 8 characters" required />', ["pattern=", "password"], "HARD"],
            ["Group Related Fields with Fieldset and Legend", "Wrap a set of radio buttons in a fieldset with a legend describing the group.", "<fieldset>\n  <legend>Choose a plan</legend>\n  <input type=\"radio\" name=\"plan\" />\n</fieldset>", ["<fieldset", "<legend"], "MEDIUM"],
            ["Associate a Label with an Input", "Write a label correctly associated with an input using the for and id attributes.", '<label for="name">Name</label>\n<input id="name" type="text" />', ["<label", "for="], "MEDIUM"],
            ["Create a Select Dropdown with Options", "Create a select element with three option values.", "<select>\n  <option>One</option>\n  <option>Two</option>\n  <option>Three</option>\n</select>", ["<select", "<option"], "EASY"],
            ["Create a Textarea with a Placeholder", "Create a textarea input with placeholder text and a defined number of rows.", '<textarea rows="4" placeholder="Enter your message"></textarea>', ["<textarea", "placeholder="], "EASY"],
            ["Create a Checkbox Group", "Create a group of three checkboxes sharing the same name attribute for multiple selection.", '<input type="checkbox" name="topics" value="js" />\n<input type="checkbox" name="topics" value="css" />', ["checkbox", "name="], "MEDIUM"],
            ["Disable a Submit Button Using HTML Only", "Create a submit button that is disabled by default using the disabled attribute.", '<button type="submit" disabled>Submit</button>', ["disabled", "submit"], "EASY"],
            ["Set an Autofocus Field", "Create an input that automatically receives focus when the page loads.", '<input type="text" autofocus />', ["autofocus"], "EASY"],
            ["Use Input Type Tel for Phone Numbers", "Create an input specifically typed for telephone numbers to trigger the right mobile keyboard.", '<input type="tel" />', ["type=\"tel\""], "MEDIUM"],
            ["Create a File Upload Input", "Create a file input that only accepts image files.", '<input type="file" accept="image/*" />', ["type=\"file\"", "accept="], "MEDIUM"],
            ["Show a Custom Validation Message", "Set a custom validation message on a required input using the oninvalid attribute conceptually.", "<input type=\"text\" required oninvalid=\"this.setCustomValidity('This field is required')\" />", ["oninvalid", "setcustomvalidity"], "HARD"],
            ["Group a Form's Submit and Reset Buttons", "Create a form with both a submit button and a reset button.", '<form>\n  <button type="submit">Submit</button>\n  <button type="reset">Reset</button>\n</form>', ["type=\"submit\"", "type=\"reset\""], "EASY"]
          ])
        ]
      },
      {
        name: "CSS Fundamentals",
        order: 2,
        topics: [
          topic("Selectors and the Box Model", 1, [
            ["Style an Element with Padding and Border", "Write CSS for a .card class that adds 16px padding and a 1px solid border.", ".card {\n  padding: 16px;\n  border: 1px solid #ccc;\n}", ["padding", "border"], "EASY"],
            ["Set a Fixed Width and Height", "Write CSS that gives a .box class a fixed width and height of 200px.", ".box {\n  width: 200px;\n  height: 200px;\n}", ["width", "height"], "EASY"],
            ["Use box-sizing to Include Padding in Width", "Write CSS that sets box-sizing to border-box on a .card class so padding doesn't increase its total width.", ".card {\n  box-sizing: border-box;\n}", ["box-sizing"], "MEDIUM"],
            ["Style an Element with a Class Selector", "Write CSS that changes the text color of all elements with the class .highlight.", ".highlight {\n  color: orange;\n}", [".highlight", "color"], "EASY"],
            ["Style an Element with an Id Selector", "Write CSS that sets a background color on the element with id 'header'.", "#header {\n  background-color: navy;\n}", ["#header", "background-color"], "EASY"],
            ["Select a Direct Child Element", "Write CSS that styles only the direct <li> children of a .menu element using the child combinator.", ".menu > li {\n  list-style: none;\n}", [">", "list-style"], "MEDIUM"],
            ["Select an Element Based on Its Attribute", "Write CSS that styles input elements with type='text' using an attribute selector.", "input[type=\"text\"] {\n  border: 1px solid gray;\n}", ["[type=", "border"], "MEDIUM"],
            ["Use the Descendant Combinator", "Write CSS that styles all <a> tags inside a .nav element, at any depth.", ".nav a {\n  text-decoration: none;\n}", [".nav a", "text-decoration"], "EASY"],
            ["Style the First and Last Child of a List", "Write CSS that removes the top margin from the first list item and the bottom margin from the last.", "li:first-child {\n  margin-top: 0;\n}\nli:last-child {\n  margin-bottom: 0;\n}", [":first-child", ":last-child"], "MEDIUM"],
            ["Use the :hover Pseudo-Class", "Write CSS that changes a button's background color when the user hovers over it.", "button:hover {\n  background-color: darkblue;\n}", [":hover", "background-color"], "EASY"],
            ["Set a Margin to Center a Block Element", "Write CSS that horizontally centers a fixed-width .container using auto margins.", ".container {\n  width: 800px;\n  margin: 0 auto;\n}", ["margin: 0 auto"], "MEDIUM"],
            ["Use calc() to Compute a Size", "Write CSS that sets a width using calc() to subtract a fixed value from 100%.", ".sidebar {\n  width: calc(100% - 250px);\n}", ["calc("], "HARD"],
            ["Style Multiple Selectors at Once", "Write a single CSS rule that applies the same font-family to h1, h2, and p elements.", "h1, h2, p {\n  font-family: sans-serif;\n}", ["h1, h2", "font-family"], "MEDIUM"],
            ["Override a Style with a More Specific Selector", "Write two CSS rules where a more specific selector overrides a general one for color.", "p {\n  color: black;\n}\n.warning {\n  color: red;\n}", ["color: black", "color: red"], "MEDIUM"],
            ["Use box-shadow for Depth", "Write CSS that adds a soft drop shadow to a .card element using box-shadow.", ".card {\n  box-shadow: 0 2px 8px rgba(0,0,0,0.1);\n}", ["box-shadow"], "MEDIUM"]
          ]),
          topic("Flexbox Layout", 2, [
            ["Center Content with Flexbox", "Write CSS that uses Flexbox to center content both horizontally and vertically inside a container.", ".container {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n}", ["flex", "justify-content", "align-items"], "MEDIUM"],
            ["Create a Horizontal Navigation Bar", "Write CSS that arranges nav items in a row with space between them using Flexbox.", ".nav {\n  display: flex;\n  justify-content: space-between;\n}", ["flex", "space-between"], "EASY"],
            ["Wrap Flex Items onto Multiple Lines", "Write CSS that allows flex items to wrap onto new lines when they don't fit.", ".container {\n  display: flex;\n  flex-wrap: wrap;\n}", ["flex", "flex-wrap"], "MEDIUM"],
            ["Change the Direction of a Flex Container", "Write CSS that stacks flex items vertically instead of horizontally using flex-direction.", ".container {\n  display: flex;\n  flex-direction: column;\n}", ["flex", "flex-direction"], "EASY"],
            ["Control Individual Item Growth with flex-grow", "Write CSS that makes one flex item grow to fill remaining space while others stay fixed.", ".main {\n  flex-grow: 1;\n}", ["flex-grow"], "MEDIUM"],
            ["Set a Fixed Basis for a Flex Item", "Write CSS that gives a flex item a fixed starting size using flex-basis.", ".sidebar {\n  flex-basis: 250px;\n}", ["flex-basis"], "MEDIUM"],
            ["Align a Single Item Differently with align-self", "Write CSS that aligns one specific flex item to the end of the cross axis while others stay centered.", ".item {\n  align-self: flex-end;\n}", ["align-self"], "MEDIUM"],
            ["Distribute Space Evenly Between Items", "Write CSS that spaces flex items evenly using justify-content: space-evenly.", ".container {\n  display: flex;\n  justify-content: space-evenly;\n}", ["flex", "space-evenly"], "MEDIUM"],
            ["Reverse the Order of Flex Items", "Write CSS that reverses the visual order of flex items without changing the HTML.", ".container {\n  display: flex;\n  flex-direction: row-reverse;\n}", ["flex", "row-reverse"], "MEDIUM"],
            ["Create Equal-Width Columns with Flexbox", "Write CSS that creates three equal-width flex columns using flex: 1 on each.", ".column {\n  flex: 1;\n}", ["flex: 1"], "EASY"],
            ["Build a Sticky Footer with Flexbox", "Write CSS using flex-direction column and flex-grow to push a footer to the bottom of a short page.", "body {\n  display: flex;\n  flex-direction: column;\n  min-height: 100vh;\n}\nmain {\n  flex-grow: 1;\n}", ["flex", "flex-grow"], "HARD"],
            ["Vertically Align Items Within a Row", "Write CSS that vertically centers items of different heights within a horizontal flex row.", ".row {\n  display: flex;\n  align-items: center;\n}", ["flex", "align-items"], "EASY"],
            ["Order a Specific Flex Item Without Changing HTML", "Write CSS that visually moves one flex item to the front using the order property.", ".featured {\n  order: -1;\n}", ["order:"], "HARD"],
            ["Combine flex-wrap with align-content", "Write CSS that controls the spacing between wrapped rows of flex items using align-content.", ".container {\n  display: flex;\n  flex-wrap: wrap;\n  align-content: space-between;\n}", ["flex-wrap", "align-content"], "HARD"],
            ["Create a Card Layout with a Flexible Gap", "Write CSS that lays out cards in a row with consistent spacing using the gap property.", ".cards {\n  display: flex;\n  gap: 16px;\n}", ["flex", "gap"], "MEDIUM"]
          ])
        ]
      },
      {
        name: "Responsive Design",
        order: 3,
        topics: [
          topic("CSS Grid Layout", 1, [
            ["Create a Responsive Grid", "Write CSS Grid code that creates a 3-column layout with equal-width columns and a gap between them.", ".grid {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 16px;\n}", ["grid", "grid-template-columns"], "MEDIUM"],
            ["Create Fixed and Flexible Columns Together", "Write CSS Grid code with one fixed 200px sidebar column and one flexible main column.", ".layout {\n  display: grid;\n  grid-template-columns: 200px 1fr;\n}", ["grid", "grid-template-columns"], "MEDIUM"],
            ["Define Named Grid Areas", "Write CSS Grid code using grid-template-areas to define header, sidebar, and main regions.", ".layout {\n  display: grid;\n  grid-template-areas: \"header header\" \"sidebar main\";\n}", ["grid-template-areas"], "HARD"],
            ["Place an Item in a Specific Grid Area", "Write CSS that assigns an element to the 'header' named grid area.", ".header {\n  grid-area: header;\n}", ["grid-area"], "MEDIUM"],
            ["Control Row Sizing in a Grid", "Write CSS Grid code that sets explicit row heights using grid-template-rows.", ".grid {\n  display: grid;\n  grid-template-rows: 80px auto 60px;\n}", ["grid", "grid-template-rows"], "MEDIUM"],
            ["Span an Item Across Multiple Columns", "Write CSS that makes a grid item span across 2 columns using grid-column.", ".featured {\n  grid-column: span 2;\n}", ["grid-column"], "MEDIUM"],
            ["Create an Auto-Fitting Responsive Grid", "Write CSS Grid code that automatically fits as many 200px-minimum columns as will fit using auto-fill.", ".grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));\n}", ["grid", "auto-fill"], "HARD"],
            ["Center an Item Inside a Grid Cell", "Write CSS that centers a single grid item both horizontally and vertically within its cell.", ".item {\n  display: grid;\n  place-items: center;\n}", ["grid", "place-items"], "MEDIUM"],
            ["Control the Gap Between Rows and Columns Separately", "Write CSS Grid code with a different gap for rows versus columns using row-gap and column-gap.", ".grid {\n  display: grid;\n  row-gap: 24px;\n  column-gap: 8px;\n}", ["row-gap", "column-gap"], "MEDIUM"],
            ["Create a 12-Column Grid System", "Write CSS Grid code defining a classic 12-column layout grid.", ".grid {\n  display: grid;\n  grid-template-columns: repeat(12, 1fr);\n}", ["grid", "repeat(12"], "MEDIUM"],
            ["Overlap Grid Items Intentionally", "Write CSS that places two grid items in the same grid area so they overlap.", ".background {\n  grid-area: 1 / 1;\n}\n.foreground {\n  grid-area: 1 / 1;\n}", ["grid-area"], "HARD"],
            ["Combine Grid with Flexbox for Card Content", "Write CSS Grid code for the card layout and Flexbox for the content inside each card.", ".cards {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n}\n.card {\n  display: flex;\n  flex-direction: column;\n}", ["grid", "flex"], "HARD"],
            ["Make a Grid Item Span the Full Width", "Write CSS that makes a single grid item span all columns using grid-column: 1 / -1.", ".full-width {\n  grid-column: 1 / -1;\n}", ["grid-column"], "MEDIUM"],
            ["Create a Masonry-Like Layout with Grid", "Write CSS Grid code with dense auto-flow to fill gaps left by differently sized items.", ".grid {\n  display: grid;\n  grid-auto-flow: dense;\n}", ["grid-auto-flow"], "HARD"],
            ["Set a Minimum Row Height That Grows with Content", "Write CSS Grid code using minmax to ensure rows are at least 100px tall but can grow.", ".grid {\n  display: grid;\n  grid-auto-rows: minmax(100px, auto);\n}", ["grid-auto-rows", "minmax"], "HARD"]
          ]),
          topic("Media Queries", 2, [
            ["Make a Layout Responsive", "Write a media query that switches a .grid to a single column when the screen is 768px wide or less.", "@media (max-width: 768px) {\n  .grid {\n    grid-template-columns: 1fr;\n  }\n}", ["@media", "max-width"], "HARD"],
            ["Hide an Element on Small Screens", "Write a media query that hides a .sidebar element when the viewport is narrower than 600px.", "@media (max-width: 600px) {\n  .sidebar {\n    display: none;\n  }\n}", ["@media", "display: none"], "MEDIUM"],
            ["Apply Styles for Larger Screens Only", "Write a media query using min-width that only applies styles on screens 1024px or wider.", "@media (min-width: 1024px) {\n  .container {\n    max-width: 1000px;\n  }\n}", ["@media", "min-width"], "MEDIUM"],
            ["Combine Two Conditions in a Media Query", "Write a media query that only applies between 600px and 900px using both min-width and max-width.", "@media (min-width: 600px) and (max-width: 900px) {\n  .grid {\n    grid-template-columns: repeat(2, 1fr);\n  }\n}", ["@media", "and"], "HARD"],
            ["Adjust Font Size Responsively", "Write a media query that reduces the base font size on small screens.", "@media (max-width: 480px) {\n  body {\n    font-size: 14px;\n  }\n}", ["@media", "font-size"], "EASY"],
            ["Set the Viewport Meta Tag for Mobile", "Write the HTML meta tag required for responsive layouts to scale correctly on mobile devices.", '<meta name="viewport" content="width=device-width, initial-scale=1.0">', ["viewport", "width=device-width"], "MEDIUM"],
            ["Target Landscape Orientation Specifically", "Write a media query that applies only when the device is in landscape orientation.", "@media (orientation: landscape) {\n  .hero {\n    height: 60vh;\n  }\n}", ["@media", "orientation"], "HARD"],
            ["Use rem Units for Scalable Sizing", "Write CSS using rem units instead of px so sizes scale with the root font size.", ".card {\n  padding: 1rem;\n  font-size: 1.25rem;\n}", ["rem"], "MEDIUM"],
            ["Create a Mobile-First Media Query Structure", "Write base styles for mobile first, then use a min-width media query to enhance the layout for larger screens.", ".grid {\n  display: grid;\n  grid-template-columns: 1fr;\n}\n@media (min-width: 768px) {\n  .grid {\n    grid-template-columns: repeat(3, 1fr);\n  }\n}", ["@media", "min-width"], "HARD"],
            ["Adjust Navigation for Mobile with a Media Query", "Write a media query that stacks navigation links vertically on small screens.", "@media (max-width: 600px) {\n  .nav {\n    flex-direction: column;\n  }\n}", ["@media", "flex-direction"], "MEDIUM"],
            ["Use clamp() for Fluid Typography", "Write CSS using clamp() to set a heading's font size that scales fluidly between a minimum and maximum.", "h1 {\n  font-size: clamp(1.5rem, 4vw, 3rem);\n}", ["clamp("], "HARD"],
            ["Serve a Different Image for High-DPI Screens", "Write a media query targeting high pixel-density screens to swap a background image for a sharper version.", "@media (min-resolution: 2dppx) {\n  .hero {\n    background-image: url('hero@2x.png');\n  }\n}", ["@media", "min-resolution"], "HARD"],
            ["Hide Print-Irrelevant Elements", "Write a media query for the print media type that hides navigation when the page is printed.", "@media print {\n  .nav {\n    display: none;\n  }\n}", ["@media print", "display: none"], "MEDIUM"],
            ["Respect a User's Reduced Motion Preference", "Write a media query using prefers-reduced-motion to disable animations for users who request less motion.", "@media (prefers-reduced-motion: reduce) {\n  * {\n    animation: none;\n  }\n}", ["prefers-reduced-motion"], "HARD"],
            ["Combine a Container Width Limit with Responsive Padding", "Write CSS that limits a container's max-width and reduces its horizontal padding on small screens via a media query.", ".container {\n  max-width: 1200px;\n  padding: 0 24px;\n}\n@media (max-width: 600px) {\n  .container {\n    padding: 0 12px;\n  }\n}", ["max-width", "@media"], "MEDIUM"]
          ])
        ]
      }
    ]
  },

  // ==========================================================
  // GIT & GITHUB
  // ==========================================================
  {
    title: "Git & GitHub",
    description: "Learn practical version control: tracking changes, branching, merging, and collaborating with GitHub.",
    difficulty: "BEGINNER",
    modules: [
      {
        name: "Git Basics",
        order: 1,
        topics: [
          topic("Tracking Changes", 1, [
            ["Stage and Commit a Change", "Write the Git commands to stage all changes and commit them with the message 'Initial commit'.", 'git add .\ngit commit -m "Initial commit"', ["git add", "git commit"], "EASY"],
            ["Initialize a New Git Repository", "Write the Git command to turn the current folder into a new Git repository.", "git init", ["git init"], "EASY"],
            ["Check the Status of the Working Directory", "Write the Git command to see which files are staged, unstaged, or untracked.", "git status", ["git status"], "EASY"],
            ["Stage a Specific File Only", "Write the Git command to stage only a file named app.js, not all changes.", "git add app.js", ["git add"], "EASY"],
            ["Unstage a File", "Write the Git command to remove a file from the staging area without discarding its changes.", "git restore --staged app.js", ["git restore", "--staged"], "MEDIUM"],
            ["Discard Unstaged Changes in a File", "Write the Git command to discard local modifications to a file, restoring it to the last commit.", "git restore app.js", ["git restore"], "MEDIUM"],
            ["Amend the Last Commit Message", "Write the Git command to change the message of the most recent commit.", 'git commit --amend -m "Updated message"', ["git commit", "--amend"], "MEDIUM"],
            ["View the Diff of Unstaged Changes", "Write the Git command to see exactly what has changed in the working directory before staging.", "git diff", ["git diff"], "EASY"],
            ["View the Diff of Staged Changes", "Write the Git command to see what has changed in the staging area compared to the last commit.", "git diff --staged", ["git diff", "--staged"], "MEDIUM"],
            ["Ignore Files with .gitignore", "Write a .gitignore entry that excludes the node_modules folder from version control.", "node_modules/", ["node_modules"], "EASY"],
            ["Remove a Tracked File from Git Without Deleting It", "Write the Git command to stop tracking a file while keeping it on disk.", "git rm --cached .env", ["git rm", "--cached"], "HARD"],
            ["Rename a File and Have Git Track It", "Write the Git command to rename a file in a way Git recognizes as a rename.", "git mv old.js new.js", ["git mv"], "MEDIUM"],
            ["Stash Uncommitted Changes Temporarily", "Write the Git command to save uncommitted changes aside without committing them.", "git stash", ["git stash"], "MEDIUM"],
            ["Restore Stashed Changes", "Write the Git command to reapply the most recently stashed changes.", "git stash pop", ["git stash", "pop"], "MEDIUM"],
            ["Undo the Last Commit but Keep the Changes", "Write the Git command to undo the last commit while keeping its changes staged.", "git reset --soft HEAD~1", ["git reset", "--soft"], "HARD"]
          ]),
          topic("Viewing History", 2, [
            ["View Commit History", "Write the Git command to view a compact, one-line-per-commit history.", "git log --oneline", ["git log"], "EASY"],
            ["View the Full Details of a Specific Commit", "Write the Git command to view the full diff and metadata for a single commit by its hash.", "git show a1b2c3d", ["git show"], "MEDIUM"],
            ["View History as a Graph", "Write the Git command to view commit history as a branching graph in the terminal.", "git log --oneline --graph --all", ["git log", "--graph"], "MEDIUM"],
            ["Find Which Commit Introduced a Bug", "Write the Git command that starts a binary search across commits to find where a bug was introduced.", "git bisect start", ["git bisect"], "HARD"],
            ["See Who Last Modified Each Line of a File", "Write the Git command to show line-by-line authorship for a file.", "git blame app.js", ["git blame"], "MEDIUM"],
            ["View History Limited to a Specific File", "Write the Git command to view the commit history affecting only one specific file.", "git log -- app.js", ["git log"], "MEDIUM"],
            ["View the Difference Between Two Commits", "Write the Git command to compare the changes between two specific commit hashes.", "git diff a1b2c3d b2c3d4e", ["git diff"], "MEDIUM"],
            ["View Commits by a Specific Author", "Write the Git command to filter commit history to only show commits by a given author.", 'git log --author="Alex"', ["git log", "--author"], "MEDIUM"],
            ["Search Commit Messages for a Keyword", "Write the Git command to search commit history for commits whose message contains a keyword.", 'git log --grep="fix"', ["git log", "--grep"], "MEDIUM"],
            ["View Which Files Changed in the Last Commit", "Write the Git command to list only the filenames changed in the most recent commit.", "git show --stat HEAD", ["git show", "--stat"], "MEDIUM"],
            ["View a File's Contents from an Older Commit", "Write the Git command to view the contents of a file as it was in a specific past commit.", "git show a1b2c3d:app.js", ["git show"], "HARD"],
            ["List All Local Branches", "Write the Git command to list every local branch in the repository.", "git branch", ["git branch"], "EASY"],
            ["Show the Currently Checked-Out Branch and Status", "Write the Git command to see the current branch along with staged/unstaged changes in one view.", "git status", ["git status"], "EASY"],
            ["Compare the Current Branch Against Main", "Write the Git command to see what commits exist on the current branch but not on main.", "git log main..HEAD", ["git log"], "HARD"],
            ["Count the Number of Commits in the Repository", "Write the Git command to count the total number of commits on the current branch.", "git rev-list --count HEAD", ["git rev-list", "--count"], "HARD"]
          ])
        ]
      },
      {
        name: "Branching and Merging",
        order: 2,
        topics: [
          topic("Creating and Switching Branches", 1, [
            ["Create and Switch to a New Branch", "Write the Git command to create a new branch named 'feature/login' and switch to it in one step.", "git checkout -b feature/login", ["git checkout", "-b"], "MEDIUM"],
            ["Create a Branch Without Switching to It", "Write the Git command to create a new branch while remaining on the current branch.", "git branch feature/login", ["git branch"], "EASY"],
            ["Switch to an Existing Branch", "Write the Git command to switch to a branch named 'main'.", "git checkout main", ["git checkout"], "EASY"],
            ["Switch Branches Using the Newer switch Command", "Write the modern Git command for switching branches instead of checkout.", "git switch main", ["git switch"], "MEDIUM"],
            ["Delete a Local Branch", "Write the Git command to delete a local branch that has already been merged.", "git branch -d feature/login", ["git branch", "-d"], "MEDIUM"],
            ["Force Delete an Unmerged Branch", "Write the Git command to forcibly delete a local branch even if it has unmerged changes.", "git branch -D feature/login", ["git branch", "-d"], "HARD"],
            ["Rename the Current Branch", "Write the Git command to rename the branch you are currently on.", "git branch -m feature/new-name", ["git branch", "-m"], "MEDIUM"],
            ["Create a Branch from a Specific Commit", "Write the Git command to create a new branch starting from a specific past commit hash.", "git checkout -b hotfix a1b2c3d", ["git checkout", "-b"], "HARD"],
            ["List Branches That Have Been Merged", "Write the Git command to list branches already merged into the current branch.", "git branch --merged", ["git branch", "--merged"], "HARD"],
            ["List Remote-Tracking Branches", "Write the Git command to list all remote-tracking branches.", "git branch -r", ["git branch", "-r"], "MEDIUM"],
            ["Create a Branch That Tracks a Remote Branch", "Write the Git command to create a local branch that tracks an existing remote branch of the same name.", "git checkout --track origin/feature/login", ["git checkout", "--track"], "HARD"],
            ["Check Which Branch You Are Currently On", "Write the Git command to display only the name of the current branch.", "git branch --show-current", ["git branch", "--show-current"], "MEDIUM"],
            ["Compare Two Branches Without Switching", "Write the Git command to see the differences between two branches without checking either out.", "git diff main feature/login", ["git diff"], "MEDIUM"],
            ["Create a Branch for a Bug Fix Following a Naming Convention", "Write the Git command to create a branch named 'bugfix/login-error' following a common naming convention.", "git checkout -b bugfix/login-error", ["git checkout", "-b"], "EASY"],
            ["Switch Branches While Keeping Uncommitted Changes", "Explain and demonstrate using git stash before switching branches to avoid losing uncommitted work.", "git stash\ngit checkout main\ngit stash pop", ["git stash", "git checkout"], "HARD"]
          ]),
          topic("Merging and Resolving Conflicts", 2, [
            ["Merge a Branch", "Write the Git commands to switch to main and merge the 'feature/login' branch into it.", "git checkout main\ngit merge feature/login", ["git checkout", "git merge"], "MEDIUM"],
            ["Perform a Fast-Forward Merge", "Write the Git command to merge a branch that results in a fast-forward, keeping history linear.", "git merge --ff-only feature/login", ["git merge", "--ff-only"], "HARD"],
            ["Force a Merge Commit Even When Fast-Forward Is Possible", "Write the Git command to always create a merge commit, even if a fast-forward merge would be possible.", "git merge --no-ff feature/login", ["git merge", "--no-ff"], "HARD"],
            ["Abort a Merge in Progress", "Write the Git command to cancel a merge that has resulted in conflicts, returning to the pre-merge state.", "git merge --abort", ["git merge", "--abort"], "MEDIUM"],
            ["Identify Files with Merge Conflicts", "Write the Git command to list which files currently have unresolved merge conflicts.", "git status", ["git status"], "EASY"],
            ["Mark a Conflict as Resolved", "Write the Git commands to stage a manually resolved file and complete the merge with a commit.", "git add app.js\ngit commit", ["git add", "git commit"], "MEDIUM"],
            ["Use a Merge Tool to Resolve Conflicts", "Write the Git command to open a configured visual merge tool for resolving conflicts.", "git mergetool", ["git mergetool"], "MEDIUM"],
            ["Understand Conflict Markers in a File", "Identify and remove Git's conflict markers from a file after manually choosing the correct content.", "<<<<<<< HEAD\nlocal version\n=======\nincoming version\n>>>>>>> feature/login", ["<<<<<<<", ">>>>>>>"], "HARD"],
            ["Squash Multiple Commits Before Merging", "Write the Git command to squash-merge a feature branch into a single commit on main.", "git merge --squash feature/login", ["git merge", "--squash"], "HARD"],
            ["Merge with a Custom Commit Message", "Write the Git command to merge a branch while providing a specific merge commit message.", 'git merge feature/login -m "Merge feature/login into main"', ["git merge", "-m"], "MEDIUM"],
            ["Check Which Commits Will Be Merged Before Merging", "Write the Git command to preview which commits from a branch would be brought in by a merge.", "git log main..feature/login", ["git log"], "HARD"],
            ["Resolve a Conflict by Always Keeping the Incoming Change", "Write the Git command to resolve a specific conflicted file by keeping only the incoming branch's version.", "git checkout --theirs app.js", ["git checkout", "--theirs"], "HARD"],
            ["Resolve a Conflict by Always Keeping the Current Change", "Write the Git command to resolve a specific conflicted file by keeping only the current branch's version.", "git checkout --ours app.js", ["git checkout", "--ours"], "HARD"],
            ["Merge Main into a Feature Branch to Stay Up to Date", "Write the Git commands to update a feature branch with the latest changes from main before opening a PR.", "git checkout feature/login\ngit merge main", ["git checkout", "git merge"], "MEDIUM"],
            ["Verify a Merge Completed Successfully", "Write the Git command to confirm a merge commit exists at the tip of the current branch.", "git log -1", ["git log"], "EASY"]
          ])
        ]
      },
      {
        name: "Collaborating on GitHub",
        order: 3,
        topics: [
          topic("Working with Remotes", 1, [
            ["Push a Branch to GitHub", "Write the Git command to push the current branch to the 'origin' remote and set it as the upstream branch.", "git push -u origin feature/login", ["git push", "origin"], "HARD"],
            ["Add a Remote Repository", "Write the Git command to add a remote named 'origin' pointing to a GitHub repository URL.", "git remote add origin https://github.com/user/repo.git", ["git remote", "add"], "MEDIUM"],
            ["List Configured Remotes", "Write the Git command to list all remotes configured for the current repository.", "git remote -v", ["git remote", "-v"], "EASY"],
            ["Clone a Repository from GitHub", "Write the Git command to clone a remote repository to your local machine.", "git clone https://github.com/user/repo.git", ["git clone"], "EASY"],
            ["Fetch Remote Changes Without Merging", "Write the Git command to download the latest remote commits without merging them into your branch.", "git fetch origin", ["git fetch"], "MEDIUM"],
            ["Pull the Latest Changes from a Remote Branch", "Write the Git command to fetch and merge the latest changes from the remote main branch.", "git pull origin main", ["git pull"], "EASY"],
            ["Push and Force-Overwrite a Remote Branch Safely", "Write the safer force-push command that fails if someone else has pushed new commits in the meantime.", "git push --force-with-lease", ["git push", "--force-with-lease"], "HARD"],
            ["Remove a Remote Branch", "Write the Git command to delete a branch on the remote repository.", "git push origin --delete feature/login", ["git push", "--delete"], "MEDIUM"],
            ["Change a Remote's URL", "Write the Git command to update the URL that the 'origin' remote points to.", "git remote set-url origin https://github.com/user/new-repo.git", ["git remote", "set-url"], "MEDIUM"],
            ["Track Which Remote Branch a Local Branch Follows", "Write the Git command to see which remote branch the current local branch is tracking.", "git status -sb", ["git status"], "MEDIUM"],
            ["Fetch a Specific Branch Only", "Write the Git command to fetch only one specific branch from a remote instead of all branches.", "git fetch origin feature/login", ["git fetch"], "MEDIUM"],
            ["Prune Deleted Remote Branches Locally", "Write the Git command to remove local references to remote branches that no longer exist.", "git fetch --prune", ["git fetch", "--prune"], "HARD"],
            ["Set the Default Upstream Branch", "Write the Git command to set an existing local branch to track a specific remote branch.", "git branch --set-upstream-to=origin/main main", ["--set-upstream-to"], "HARD"],
            ["Add a Second Remote for a Fork Workflow", "Write the Git command to add an 'upstream' remote pointing to the original repository you forked from.", "git remote add upstream https://github.com/original/repo.git", ["git remote", "upstream"], "HARD"],
            ["Sync a Fork with the Upstream Repository", "Write the Git commands to fetch changes from an upstream remote and merge them into your local main branch.", "git fetch upstream\ngit merge upstream/main", ["git fetch", "git merge"], "HARD"]
          ]),
          topic("Pull Requests and Workflow", 2, [
            ["Update Your Branch from Main", "Write the Git commands to fetch the latest changes from origin and rebase your current feature branch onto origin/main.", "git fetch origin\ngit rebase origin/main", ["git fetch", "git rebase"], "HARD"],
            ["Open a Pull Request Workflow Conceptually", "Write the sequence of Git commands leading up to opening a pull request: branch, commit, and push.", "git checkout -b feature/login\ngit commit -m \"Add login\"\ngit push -u origin feature/login", ["git checkout", "git push"], "MEDIUM"],
            ["Rebase Interactively to Clean Up Commits", "Write the Git command to start an interactive rebase of the last 3 commits before opening a pull request.", "git rebase -i HEAD~3", ["git rebase", "-i"], "HARD"],
            ["Continue a Rebase After Resolving a Conflict", "Write the Git command to continue an in-progress rebase after manually resolving a conflict.", "git rebase --continue", ["git rebase", "--continue"], "HARD"],
            ["Abort a Rebase in Progress", "Write the Git command to cancel a rebase and return to the state before it started.", "git rebase --abort", ["git rebase", "--abort"], "MEDIUM"],
            ["Cherry-Pick a Single Commit onto Another Branch", "Write the Git command to apply one specific commit from another branch onto the current branch.", "git cherry-pick a1b2c3d", ["git cherry-pick"], "HARD"],
            ["Write a Good Commit Message Following Convention", "Write a commit command using a conventional commit message format for a bug fix.", 'git commit -m "fix: correct login validation error"', ["git commit", "fix:"], "MEDIUM"],
            ["Keep a Feature Branch Small and Focused", "Explain why small, focused branches make pull request review easier, then show creating one for a single feature.", "git checkout -b feature/add-logout-button", ["git checkout", "feature/"], "EASY"],
            ["Reference an Issue Number in a Commit Message", "Write a commit message that references and will auto-close a GitHub issue number.", 'git commit -m "Fix login bug, closes #42"', ["git commit", "closes #"], "MEDIUM"],
            ["Push Additional Commits to an Open Pull Request", "Write the Git commands to make another change and push it to the same branch an open PR is based on.", 'git add .\ngit commit -m "Address review feedback"\ngit push', ["git add", "git push"], "MEDIUM"],
            ["Resolve Merge Conflicts After Rebasing onto Main", "Write the Git commands to resolve conflicts during a rebase and then force-push the updated branch.", "git add app.js\ngit rebase --continue\ngit push --force-with-lease", ["git rebase", "--force-with-lease"], "HARD"],
            ["Tag a Release Commit", "Write the Git command to create an annotated tag marking a version release.", 'git tag -a v1.0.0 -m "First release"', ["git tag", "-a"], "MEDIUM"],
            ["Push Tags to the Remote Repository", "Write the Git command to push locally created tags up to the remote repository.", "git push origin --tags", ["git push", "--tags"], "MEDIUM"],
            ["Revert a Merged Commit Safely", "Write the Git command to create a new commit that undoes the changes from a specific previous commit.", "git revert a1b2c3d", ["git revert"], "HARD"],
            ["Compare Rebase and Merge Strategies", "Explain the difference between merging and rebasing a feature branch, then demonstrate the rebase command.", "// Merge preserves history as-is; rebase rewrites it for a linear history.\ngit rebase main", ["git rebase"], "HARD"]
          ])
        ]
      }
    ]
  }

];

// ============================================================
// MAIN
// ============================================================

async function main() {
  console.log("🌱 Seeding additional courses (non-destructive)...");
  console.log("ℹ️  'JavaScript Fundamentals' is intentionally left untouched.\n");

  let totalModules = 0;
  let totalTopics = 0;
  let totalQuestions = 0;

  for (const courseDef of courses) {
    await upsertCourse(courseDef);

    totalModules += courseDef.modules.length;
    for (const moduleDef of courseDef.modules) {
      totalTopics += moduleDef.topics.length;
      for (const topicDef of moduleDef.topics) {
        totalQuestions += topicDef.practiceQuestions.length;
      }
    }
  }

  console.log(`\n🎉 Seed complete.`);
  console.log(`📚 Courses processed: ${courses.length}`);
  console.log(`📦 Modules processed: ${totalModules}`);
  console.log(`📖 Topics processed: ${totalTopics}`);
  console.log(`💻 Practice questions processed: ${totalQuestions}`);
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
