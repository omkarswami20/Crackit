// Concept questions for the React & React Native track.

const base = (topic, tags) => (q) => ({ type: 'concept', topic, tags, ...q });
const basics = base('react/react-basics', ['react']);
const hooks = base('react/hooks', ['react', 'hooks']);
const rn = base('react/react-native', ['react-native', 'mobile']);
const mc = base('react/machine-coding', ['react', 'machine-coding', 'ui']);

const questions = [
  // ---------------- react-basics ----------------
  basics({
    id: 'rx-virtual-dom-reconciliation',
    difficulty: 'medium',
    title: 'Virtual DOM and reconciliation',
    prompt: 'What is the virtual DOM and how does React reconciliation decide what to update in the real DOM?',
    shortAnswer: 'React renders to a lightweight tree of objects, diffs it against the previous tree, and applies only the minimal changes to the real DOM.',
    answer:
      'A render of a component returns React elements, which are plain JavaScript objects describing the UI. React keeps the previous tree and compares it with the new one (reconciliation). The diff uses two heuristics: elements of different types produce different trees, so the old subtree is unmounted and a new one is mounted; and keys identify which children in a list are the same between renders. For the same type React keeps the DOM node and component state and only updates changed props or attributes. The virtual DOM is not magic speed, it is a way to describe UI declaratively while React batches and applies a small set of DOM operations. Fiber is the internal architecture that lets React split rendering work and prioritize it.',
    example: '// Same type at the same position: state is kept, only className changes\n<div className={a} />  ->  <div className={b} />\n\n// Different type: old subtree is unmounted, new one mounted (state lost)\n<div><Counter /></div>  ->  <section><Counter /></section>',
    useCase: 'Understanding this explains why changing a component type or key at the same position resets its state, and why keys matter in lists.',
    followUp: 'What does React Fiber add? Why is the virtual DOM not always faster than hand-written DOM updates?',
    hints: ['Think render phase (compute the tree) versus commit phase (touch the DOM).', 'Two rules: type change means remount, keys identify list items.'],
  }),

  basics({
    id: 'rx-props-vs-state',
    difficulty: 'easy',
    title: 'Props vs state',
    prompt: 'What is the difference between props and state in React?',
    shortAnswer: 'Props are read-only inputs passed from a parent; state is data a component owns and can change over time.',
    answer:
      'Props are arguments to a component. They flow one way, from parent to child, and the child must never modify them. State is memory owned by a component, created with useState or useReducer, and updating it schedules a re-render. A value that can be computed from props or other state should not be stored in state, derive it during render instead. When a child needs to change something, the parent passes down a callback prop that updates the parent state. This one-way data flow makes it easy to trace where data comes from.',
    example: 'function Counter({ step }) {            // step is a prop\n  const [count, setCount] = useState(0); // count is state\n  return <button onClick={() => setCount(count + step)}>{count}</button>;\n}',
    useCase: 'A reusable Button takes label and onClick as props, while a Form component keeps the input values as its own state.',
    followUp: 'What is derived state and why is copying props into state usually a bug? What does "single source of truth" mean?',
    hints: ['Who owns the data, the component itself or its parent?'],
  }),

  basics({
    id: 'rx-keys-in-lists',
    difficulty: 'easy',
    title: 'Keys in lists',
    prompt: 'Why does React need keys when rendering lists and why is using the array index as key risky?',
    shortAnswer: 'Keys give each list item a stable identity so React can match items across renders; index keys break when the list is reordered, inserted into or filtered.',
    answer:
      'During reconciliation React uses the key to decide whether an item is the same one as before, moved, new or removed. With a stable unique key (such as a database id) React reuses the right DOM node and component state. With the index as key, inserting or removing an item at the start shifts every index, so React thinks item 0 changed content instead of moving, and component state (an input value, a checkbox, an animation) ends up attached to the wrong row. Index keys are acceptable only for static lists that never reorder or filter. Never generate keys with Math.random() during render, because it remounts every item each time. Keys must be unique among siblings only, and are not passed as a prop.',
    example: '// Good\n{todos.map((t) => <TodoItem key={t.id} todo={t} />)}\n\n// Risky when list can reorder or delete\n{todos.map((t, i) => <TodoItem key={i} todo={t} />)}',
    useCase: 'A todo list with editable rows: deleting the first row with index keys makes the second row inherit the first row\'s typed input.',
    followUp: 'How can you intentionally use a key to reset a component\'s state? What happens with duplicate keys?',
    hints: ['Ask: what stays attached to a row when the order changes?'],
  }),

  basics({
    id: 'rx-controlled-vs-uncontrolled',
    difficulty: 'easy',
    title: 'Controlled vs uncontrolled inputs',
    prompt: 'What is the difference between controlled and uncontrolled form inputs in React?',
    shortAnswer: 'A controlled input\'s value lives in React state and is set via value and onChange; an uncontrolled input keeps its value in the DOM and is read through a ref or FormData.',
    answer:
      'In a controlled input, React state is the single source of truth: you pass value and an onChange handler that updates state, so every keystroke re-renders and you can validate, format or block input instantly. In an uncontrolled input the DOM holds the value; you may give a defaultValue and read the value on submit using a ref or new FormData(form). Controlled gives full control and live validation but more re-renders; uncontrolled is simpler and cheaper for large forms or file inputs (a file input is always uncontrolled). Switching an input from uncontrolled to controlled (value going from undefined to a string) triggers a React warning, so initialize state with an empty string.',
    example: '// Controlled\nconst [name, setName] = useState("");\n<input value={name} onChange={(e) => setName(e.target.value)} />\n\n// Uncontrolled\nconst ref = useRef(null);\n<input ref={ref} defaultValue="Om" />\n// read: ref.current.value',
    useCase: 'Use controlled for a search box with live filtering or a field with instant validation; use uncontrolled for a simple submit-only form or file upload.',
    followUp: 'Why does an input with value but no onChange become read-only? How do libraries like React Hook Form reduce re-renders?',
    hints: ['Who is the source of truth for the current text, React state or the DOM?'],
  }),

  basics({
    id: 'rx-lifting-state-up',
    difficulty: 'easy',
    title: 'Lifting state up',
    prompt: 'What does "lifting state up" mean and when should you do it?',
    shortAnswer: 'Move shared state to the closest common parent and pass it down as props, with callbacks to change it.',
    answer:
      'When two sibling components need to reflect or change the same data, neither can own it, because siblings cannot read each other\'s state. You move the state to their nearest common ancestor, pass the value down as props, and pass an updater function down so children can request changes. This keeps one source of truth and avoids syncing two copies. Lift only as high as needed: lifting too far causes unnecessary re-renders and prop drilling. If many distant components need it, consider context or an external store instead.',
    example: 'function Parent() {\n  const [temp, setTemp] = useState(0);\n  return (\n    <>\n      <CelsiusInput value={temp} onChange={setTemp} />\n      <Display value={temp} />\n    </>\n  );\n}',
    useCase: 'A filter panel and a results list both depend on the selected category, so the category state lives in the page component above both.',
    followUp: 'What is the downside of lifting state too high? When would you switch to context or a store?',
    hints: ['Find the nearest common parent of every component that uses the data.'],
  }),

  basics({
    id: 'rx-conditional-rendering',
    difficulty: 'easy',
    title: 'Conditional rendering',
    prompt: 'What are the ways to render conditionally in React and what are the pitfalls?',
    shortAnswer: 'Use if statements, the ternary operator, or && inside JSX; beware that 0 && <X /> renders the number 0.',
    answer:
      'You can use a plain if with early return, a ternary for either/or, and logical AND for show-or-nothing. A component can return null to render nothing. The classic pitfall is {count && <List />}: when count is 0 the expression evaluates to 0 and React renders the text "0". Convert to a boolean ({count > 0 && ...}) or use a ternary. Another pitfall is that conditionally returning different component types at the same position unmounts and remounts, which loses state. Do not call hooks conditionally, instead put the condition inside the hook or in a child component. For loading, error and empty states, an early return per case keeps the main JSX clean.',
    example: 'if (loading) return <Spinner />;\nif (error) return <ErrorMessage error={error} />;\nreturn (\n  <div>\n    {items.length > 0 ? <List items={items} /> : <Empty />}\n    {isAdmin && <AdminBar />}\n  </div>\n);',
    useCase: 'Showing a spinner while fetching, an error banner on failure, an empty state with no data, and the list otherwise.',
    followUp: 'Why does {0 && <X />} print 0? Does hiding a component with CSS differ from not rendering it?',
    hints: ['Remember which values React renders as nothing: null, undefined, true, false. Numbers like 0 are rendered.'],
  }),

  basics({
    id: 'rx-memo-pure-rendering',
    difficulty: 'medium',
    title: 'React.memo and pure rendering',
    prompt: 'What does React.memo do, and when does it actually help?',
    shortAnswer: 'React.memo skips re-rendering a component when its props are shallowly equal to the previous props.',
    answer:
      'By default, when a parent re-renders all its children re-render too. React.memo wraps a component so React compares the new props with the old ones using shallow equality (Object.is per prop) and reuses the last result if nothing changed. It only helps when the component is expensive to render and the parent re-renders often with the same props. It is defeated when you pass new object, array or function references every render, so you pair it with useMemo and useCallback for those props. It does not block re-renders caused by the component\'s own state or by context it consumes. Components should be pure: same props and state give the same output, with no side effects during render. Measure with the React Profiler before adding memo, since the comparison itself has a cost. The React Compiler can add this memoization automatically.',
    example: 'const Row = React.memo(function Row({ item, onSelect }) {\n  return <li onClick={() => onSelect(item.id)}>{item.name}</li>;\n});\n\n// parent: keep onSelect stable so memo works\nconst onSelect = useCallback((id) => setSelected(id), []);',
    useCase: 'A large table where typing in a search box in the parent re-renders the parent every keystroke, but rows have not changed.',
    followUp: 'Why does an inline arrow function prop break React.memo? How does the React Compiler change this advice?',
    hints: ['Shallow comparison means a new object with the same content still counts as changed.'],
  }),

  basics({
    id: 'rx-context-vs-prop-drilling',
    difficulty: 'medium',
    title: 'Context vs prop drilling',
    prompt: 'What is prop drilling, and how does Context solve it? What are the drawbacks of Context?',
    shortAnswer: 'Prop drilling passes props through many layers that do not use them; Context lets distant descendants read a value directly, but every consumer re-renders when the value changes.',
    answer:
      'Prop drilling means passing data through intermediate components only so a deep child can use it. Context fixes this: you create a context, wrap a subtree in a Provider with a value, and any descendant reads it with useContext. It suits low-frequency global data such as theme, locale or the current user. The drawback is that when the provider value changes, every component that consumes that context re-renders, even if it uses only part of the value. Mitigate by memoizing the value object, splitting contexts (state and dispatch separately), or using a state library with selectors for high-frequency data. Component composition (passing children or elements as props) often removes drilling without context at all.',
    example: 'const ThemeContext = createContext("light");\n\nfunction App() {\n  const [theme, setTheme] = useState("dark");\n  const value = useMemo(() => ({ theme, setTheme }), [theme]);\n  return <ThemeContext.Provider value={value}><Page /></ThemeContext.Provider>;\n}\n\nfunction Button() {\n  const { theme } = useContext(ThemeContext);\n  return <button className={theme}>Hi</button>;\n}',
    useCase: 'Providing the logged-in user and theme to the whole app without threading props through layout components.',
    followUp: 'Why can Context cause performance problems with frequently changing data? When would you choose Redux, Zustand or composition instead?',
    hints: ['Think about which components re-render when the provider value changes.'],
  }),

  basics({
    id: 'rx-immutability',
    difficulty: 'medium',
    title: 'Why immutability matters in React',
    prompt: 'Why should you never mutate state directly in React, and how do you update objects and arrays immutably?',
    shortAnswer: 'React detects changes by comparing references, so mutating in place means no new reference, no re-render and bugs with memoization.',
    answer:
      'React decides whether state changed with Object.is. If you mutate an object or array and call setState with the same reference, React sees no change and may skip the render. Memoization (React.memo, useMemo, dependency arrays) and features like time-travel debugging and concurrent rendering also rely on old snapshots staying intact. So always create a new object or array: use spread, map, filter, slice or toSorted instead of push, splice or sort in place. For nested data copy each level along the path, or use a helper like Immer. Strict Mode double-invokes render to help expose accidental mutation.',
    example: '// Wrong\nstate.items.push(x); setState(state);\n\n// Right\nsetState((s) => ({ ...s, items: [...s.items, x] }));\nsetItems((items) => items.map((i) => (i.id === id ? { ...i, done: true } : i)));\nsetItems((items) => items.filter((i) => i.id !== id));',
    useCase: 'Toggling a todo as done: return a new array with a new object for that todo, so memoized rows for other todos keep their old reference and skip rendering.',
    followUp: 'How does Immer let you write "mutating" code safely? What does a shallow copy not protect against?',
    hints: ['push and splice mutate. map, filter and spread return new values.'],
  }),

  // ---------------- hooks ----------------
  hooks({
    id: 'rx-usestate-gotchas',
    difficulty: 'medium',
    title: 'useState gotchas and functional updates',
    prompt: 'What are the common useState gotchas and when do you need the functional update form?',
    shortAnswer: 'State updates are asynchronous snapshots: use setX(prev => ...) when the new value depends on the previous one, and never mutate state.',
    answer:
      'State in a render is a fixed snapshot, so calling setCount(count + 1) three times in one handler adds only 1 because each call uses the same stale count. The functional form setCount(c => c + 1) queues updates that each receive the latest value, so three calls add 3. React batches multiple updates in one event (and in React 18 also in timeouts and promises) into one render. After calling a setter the variable still holds the old value in that closure. Setting the same value (by Object.is) bails out. Objects and arrays must be replaced, not mutated. Use lazy initialization useState(() => expensive()) so the initializer runs only once. The setter does not merge objects like class setState did, so spread the old fields.',
    example: 'const [count, setCount] = useState(0);\nfunction add3() {\n  setCount(count + 1);\n  setCount(count + 1);\n  setCount(count + 1); // final count: 1\n}\nfunction add3Right() {\n  setCount((c) => c + 1);\n  setCount((c) => c + 1);\n  setCount((c) => c + 1); // final count: 3\n}',
    useCase: 'A counter updated inside setInterval must use the functional form, otherwise it keeps reading the count from the first render.',
    followUp: 'What is automatic batching in React 18? Why does console.log(count) right after setCount show the old value?',
    hints: ['Each render has its own count value that never changes inside that render.'],
  }),

  hooks({
    id: 'rx-useeffect-deps-cleanup',
    difficulty: 'medium',
    title: 'useEffect, dependency array and cleanup',
    prompt: 'How does useEffect work, what does the dependency array control, and when do you need a cleanup function?',
    shortAnswer: 'useEffect runs side effects after render; the dependency array decides when it re-runs; the returned cleanup runs before the next effect and on unmount.',
    answer:
      'useEffect synchronizes a component with something outside React (network, subscriptions, timers, the DOM). The effect runs after the browser paints. With no array it runs after every render, with [] only after mount, and with [a, b] after mount and whenever a or b changes (compared by Object.is). Every reactive value used inside the effect (props, state, functions) must be listed; the exhaustive-deps lint rule enforces this. The function you return is the cleanup: React runs it before re-running the effect and on unmount, so use it to unsubscribe, clear timers, abort fetches or ignore stale responses. In development Strict Mode mounts, unmounts and remounts once to reveal missing cleanup. Do not use effects for things that can be computed during render or handled in event handlers.',
    example: 'useEffect(() => {\n  const controller = new AbortController();\n  fetch("/api/users/" + id, { signal: controller.signal })\n    .then((r) => r.json())\n    .then(setUser)\n    .catch((e) => { if (e.name !== "AbortError") setError(e); });\n  return () => controller.abort(); // cleanup on id change or unmount\n}, [id]);',
    useCase: 'Fetching a user when the id prop changes without showing a response from an older request, or adding and removing a window resize listener.',
    followUp: 'Why does Strict Mode run effects twice in development? When is "you might not need an effect" the right answer?',
    hints: ['Effects are about synchronization, not lifecycle events.', 'Cleanup runs before the next effect, not only on unmount.'],
  }),

  hooks({
    id: 'rx-useref',
    difficulty: 'easy',
    title: 'useRef',
    prompt: 'What is useRef used for and how does it differ from state?',
    shortAnswer: 'useRef returns a mutable object { current } that persists across renders and does not trigger a re-render when changed.',
    answer:
      'useRef has two main uses. First, accessing a DOM node: attach the ref to an element and read ref.current after mount to focus it, measure it or control media. Second, storing a mutable value that must survive renders but should not cause one, such as a timer id, the previous value of a prop, or a flag like "is mounted". Changing ref.current does not re-render, so never use it for data that affects the UI output. Do not read or write ref.current during rendering (except lazy init), do it in event handlers or effects. In React 19, ref can be passed as a normal prop to function components, and forwardRef is no longer required.',
    example: 'const inputRef = useRef(null);\nconst timerRef = useRef(null);\n\nuseEffect(() => { inputRef.current.focus(); }, []);\nfunction start() { timerRef.current = setInterval(tick, 1000); }\nfunction stop() { clearInterval(timerRef.current); }\n\nreturn <input ref={inputRef} />;',
    useCase: 'Auto-focusing a search box on mount, or holding a debounce timer id between keystrokes.',
    followUp: 'Why does updating a ref not re-render? How do you keep the previous value of a prop with a ref?',
    hints: ['Ask: should the UI change when this value changes? If no, a ref fits.'],
  }),

  hooks({
    id: 'rx-usememo-vs-usecallback',
    difficulty: 'medium',
    title: 'useMemo vs useCallback',
    prompt: 'What is the difference between useMemo and useCallback and when should you use them?',
    shortAnswer: 'useMemo caches a computed value; useCallback caches a function reference. useCallback(fn, deps) equals useMemo(() => fn, deps).',
    answer:
      'Both cache between renders and recompute only when dependencies change. useMemo(() => compute(a, b), [a, b]) remembers the result of an expensive calculation, or an object or array that must keep a stable identity. useCallback(fn, [deps]) remembers the function itself. They are useful in three cases: skipping an expensive calculation, keeping a prop stable for a React.memo child, and keeping a value stable when it is a dependency of another hook such as useEffect. They are not free and not a semantic guarantee (React may discard the cache), so do not add them everywhere. Profile first. The React Compiler can memoize automatically, reducing the need to write them by hand.',
    example: 'const visible = useMemo(\n  () => todos.filter((t) => t.text.includes(query)),\n  [todos, query]\n);\nconst handleSelect = useCallback((id) => setSelected(id), []);\n\nreturn <List items={visible} onSelect={handleSelect} />; // List is React.memo',
    useCase: 'Filtering and sorting thousands of rows only when the data or query changes, and passing a stable callback to memoized rows.',
    followUp: 'Why is useCallback useless without React.memo on the child? Can the cached value ever be dropped by React?',
    hints: ['One caches the return value of a function, the other caches the function.'],
  }),

  hooks({
    id: 'rx-usereducer',
    difficulty: 'medium',
    title: 'useReducer',
    prompt: 'When would you choose useReducer over useState?',
    shortAnswer: 'useReducer centralizes complex or related state transitions in a pure reducer function driven by dispatched actions.',
    answer:
      'useReducer takes a reducer (state, action) => newState and an initial state, and returns [state, dispatch]. It is a good fit when state has several sub-values that change together, when the next state depends on the previous one in many ways, or when you want logic testable outside the component. The reducer must be pure and return a new state without mutating. dispatch has a stable identity, so passing it down or through context does not break memoization, which is why reducer plus context is a common pattern for app-level state. For a simple single value, useState is less code.',
    example: 'function reducer(state, action) {\n  switch (action.type) {\n    case "add": return [...state, { id: action.id, text: action.text, done: false }];\n    case "toggle": return state.map((t) => (t.id === action.id ? { ...t, done: !t.done } : t));\n    case "remove": return state.filter((t) => t.id !== action.id);\n    default: throw new Error("unknown action " + action.type);\n  }\n}\nconst [todos, dispatch] = useReducer(reducer, []);\ndispatch({ type: "toggle", id: 3 });',
    useCase: 'A todo list or a multi-step form where many different actions change the same state object.',
    followUp: 'Why must a reducer be pure? How do you combine useReducer with Context?',
    hints: ['Think about many actions modifying one state shape.'],
  }),

  hooks({
    id: 'rx-rules-of-hooks',
    difficulty: 'easy',
    title: 'Rules of hooks',
    prompt: 'What are the rules of hooks and why do they exist?',
    shortAnswer: 'Call hooks only at the top level of a component or custom hook, and never inside loops, conditions or nested functions.',
    answer:
      'There are two rules. First, call hooks only from React function components or custom hooks (functions starting with "use"). Second, call them at the top level, in the same order on every render, never inside if, loops, early returns before the hook, or callbacks. React does not identify hooks by name, it tracks them by their call order in a per-component list. If the order changes between renders, state would be attached to the wrong hook. The eslint-plugin-react-hooks package enforces this. To do something conditionally, put the condition inside the hook (for example inside an effect) or move the logic into a child component. In React 19 the use API is an exception and can be called conditionally.',
    example: '// Wrong\nif (loggedIn) {\n  const [name, setName] = useState("");\n}\n\n// Right\nconst [name, setName] = useState("");\nuseEffect(() => {\n  if (loggedIn) loadProfile();\n}, [loggedIn]);',
    useCase: 'Lint errors like "React Hook is called conditionally" appear when someone returns early before declaring a useState.',
    followUp: 'How does React know which state belongs to which useState call? What is special about the use API in React 19?',
    hints: ['React matches hooks by their position in the call order.'],
  }),

  hooks({
    id: 'rx-custom-hooks',
    difficulty: 'medium',
    title: 'Custom hooks',
    prompt: 'What is a custom hook and how would you write one, for example useDebounce or useFetch?',
    shortAnswer: 'A custom hook is a function starting with "use" that calls other hooks to reuse stateful logic, not UI, across components.',
    answer:
      'A custom hook extracts logic built from built-in hooks so several components can share it. Each component that calls it gets its own independent state, because hooks share logic, not state. The name must start with use so linting applies the rules of hooks. A good custom hook has a clear input and output, hides implementation details, and cleans up after itself. Typical examples are useDebounce, useLocalStorage, useFetch, useOnClickOutside and useWindowSize.',
    example: 'function useDebounce(value, delay = 300) {\n  const [debounced, setDebounced] = useState(value);\n  useEffect(() => {\n    const id = setTimeout(() => setDebounced(value), delay);\n    return () => clearTimeout(id);\n  }, [value, delay]);\n  return debounced;\n}\n\nconst debouncedQuery = useDebounce(query, 400);',
    useCase: 'A search box that calls the API only 400ms after the user stops typing, with the debounce logic reusable in any component.',
    followUp: 'Do two components using the same custom hook share state? How would you test a custom hook?',
    hints: ['Hooks share logic, state is per call.'],
  }),

  hooks({
    id: 'rx-stale-closure',
    difficulty: 'hard',
    title: 'Stale closures in hooks',
    prompt: 'What is a stale closure in React hooks and how do you fix it?',
    shortAnswer: 'A function captures the state and props from the render it was created in, so a long-lived callback can read outdated values.',
    answer:
      'Every render creates new functions that close over that render\'s values. If a callback outlives the render, for example one registered in setInterval, an event listener or an effect with a missing dependency, it keeps seeing the old values. Fixes: add the real dependencies so the effect re-subscribes with fresh closures; use the functional state update setCount(c => c + 1) so you do not need to read the value; store the latest value in a ref and read ref.current inside the callback; or use useEffectEvent (stable in React 19.2) for logic that should always see the latest values without being a dependency. Disabling the exhaustive-deps lint is the usual way this bug is introduced.',
    example: '// Bug: always logs 0\nuseEffect(() => {\n  const id = setInterval(() => console.log(count), 1000);\n  return () => clearInterval(id);\n}, []);\n\n// Fix 1: functional update\nuseEffect(() => {\n  const id = setInterval(() => setCount((c) => c + 1), 1000);\n  return () => clearInterval(id);\n}, []);\n\n// Fix 2: latest ref\nconst countRef = useRef(count);\ncountRef.current = count;',
    useCase: 'A timer or WebSocket handler that shows an old value of state long after it has changed.',
    followUp: 'Why does the dependency array matter here? What does useEffectEvent solve?',
    hints: ['Each render has its own copy of props and state.', 'Three options: deps, functional update, ref.'],
  }),

  hooks({
    id: 'rx-uselayouteffect-vs-useeffect',
    difficulty: 'medium',
    title: 'useLayoutEffect vs useEffect',
    prompt: 'What is the difference between useLayoutEffect and useEffect?',
    shortAnswer: 'useLayoutEffect runs synchronously after DOM updates but before the browser paints; useEffect runs after the paint.',
    answer:
      'Both run after React commits changes to the DOM. useEffect is deferred until after the browser has painted, so it does not block visual updates and is the default choice. useLayoutEffect fires synchronously before paint, so you can read layout (getBoundingClientRect, scroll size) and then update state or styles and the user never sees the intermediate flicker. The cost is that it blocks painting, so keep it short and use it only for measurement and DOM adjustments, such as positioning a tooltip or restoring scroll. It does not run on the server and warns during server rendering, so for SSR guard it or avoid it.',
    example: 'const ref = useRef(null);\nconst [height, setHeight] = useState(0);\n\nuseLayoutEffect(() => {\n  setHeight(ref.current.getBoundingClientRect().height); // before paint, no flicker\n}, []);\n\nreturn <div ref={ref} style={{ marginTop: height }}>...</div>;',
    useCase: 'Positioning a popover next to its trigger after measuring both, without a visible jump on first paint.',
    followUp: 'Why can useLayoutEffect hurt performance? What happens with it during server-side rendering?',
    hints: ['Think about where each one sits relative to the browser paint.'],
  }),

  hooks({
    id: 'rx-transition-deferred-suspense',
    difficulty: 'hard',
    title: 'useTransition, useDeferredValue and Suspense',
    prompt: 'At a high level, what do useTransition, useDeferredValue and Suspense do in React 18 and later?',
    shortAnswer: 'They support concurrent rendering: transitions and deferred values mark updates as low priority, and Suspense shows a fallback while something is not ready.',
    answer:
      'React 18 can interrupt rendering, so updates have priorities. useTransition returns [isPending, startTransition]; updates inside startTransition are non-urgent, so urgent ones like typing stay responsive and React can abandon stale low-priority renders. useDeferredValue(value) gives a copy of a value that lags behind during urgent updates, which is handy when you cannot wrap the setter, for example a prop from a parent. Suspense lets a component declare it is waiting (lazy-loaded code with React.lazy, or data via a Suspense-enabled framework or the use API in React 19) and the nearest Suspense boundary shows a fallback. A transition keeps the old UI on screen instead of replacing it with the fallback. Together they let you keep input snappy while heavy lists or route changes update in the background.',
    example: 'const [query, setQuery] = useState("");\nconst deferredQuery = useDeferredValue(query);\n\n<input value={query} onChange={(e) => setQuery(e.target.value)} />\n<Suspense fallback={<Spinner />}>\n  <Results query={deferredQuery} />\n</Suspense>\n\n// or\nconst [isPending, startTransition] = useTransition();\nstartTransition(() => setTab("posts"));',
    useCase: 'A search input that stays responsive while a heavy results list re-renders, and lazy-loaded routes with a loading fallback.',
    followUp: 'How is a transition different from debouncing? What does a Suspense boundary do when a transition is in progress?',
    hints: ['Think urgent updates (typing) versus non-urgent updates (rendering results).'],
  }),

  // ---------------- react-native ----------------
  rn({
    id: 'rx-rn-vs-react-web',
    difficulty: 'easy',
    title: 'React Native vs React on the web',
    prompt: 'How does React Native differ from React for the web?',
    shortAnswer: 'Same React model (components, hooks, state), but it renders to native views instead of DOM elements and has no HTML, CSS or browser APIs.',
    answer:
      'Both share React core: components, props, state, hooks and JSX. The difference is the renderer. React DOM produces HTML elements; React Native produces real native views (UIView on iOS, android.view on Android) through its renderer. So you use View, Text and Image instead of div, span and img, all text must be inside a Text component, and styling uses JavaScript objects via StyleSheet with a Flexbox-based subset of CSS rather than stylesheets, no cascade, and no selectors. There is no window, document or localStorage; you use APIs like AsyncStorage and native modules. Navigation is handled by libraries such as React Navigation or Expo Router instead of the browser URL. Expo is the common toolchain for building and running RN apps.',
    example: 'import { View, Text, StyleSheet } from "react-native";\n\nexport default function Hello() {\n  return (\n    <View style={styles.box}>\n      <Text>Hello</Text>\n    </View>\n  );\n}\nconst styles = StyleSheet.create({ box: { padding: 16 } });',
    useCase: 'A team shares business logic, hooks and API code between a web app and a mobile app while writing separate UI layers.',
    followUp: 'Which code can be shared between web and RN? How does Expo differ from the bare React Native CLI?',
    hints: ['Same React, different renderer and different primitives.'],
  }),

  rn({
    id: 'rx-rn-core-components',
    difficulty: 'easy',
    title: 'Core components: View, Text, FlatList and others',
    prompt: 'Name the main React Native core components and what each is for.',
    shortAnswer: 'View is the container, Text shows text, Image shows images, TextInput takes input, Pressable handles touches, FlatList renders long lists.',
    answer:
      'View is the basic layout container, like a div. Text is the only component that can display text and supports nesting and styling. Image shows local or remote images and needs explicit dimensions for network images. TextInput is the text field with onChangeText. Pressable (preferred over the older TouchableOpacity) handles press, long press and pressed-state styling. ScrollView renders all children in a scrollable area. FlatList and SectionList virtualize long lists. Other useful ones are Modal, ActivityIndicator, Switch, SafeAreaView (or react-native-safe-area-context) and KeyboardAvoidingView. Text styles do not inherit from View, only from parent Text.',
    example: '<View style={{ padding: 16 }}>\n  <Text style={{ fontSize: 18 }}>Name</Text>\n  <TextInput value={name} onChangeText={setName} placeholder="Your name" />\n  <Pressable onPress={save} style={({ pressed }) => [styles.btn, pressed && styles.pressed]}>\n    <Text>Save</Text>\n  </Pressable>\n</View>',
    useCase: 'Building a login screen: TextInput fields in a View, a Pressable submit button and an ActivityIndicator while the request runs.',
    followUp: 'Why can\'t you put raw strings directly inside a View? Why is Pressable preferred over TouchableOpacity?',
    hints: ['Map each one to its HTML counterpart: div, span, img, input, button.'],
  }),

  rn({
    id: 'rx-rn-flexbox-differences',
    difficulty: 'medium',
    title: 'Flexbox in React Native vs the web',
    prompt: 'How does layout with Flexbox in React Native differ from CSS on the web?',
    shortAnswer: 'Every View is a flex container with flexDirection column by default, sizes are unitless density-independent pixels, and there is no cascade or CSS grid.',
    answer:
      'In React Native all layout uses Flexbox through the Yoga engine. Differences from web CSS: flexDirection defaults to column (not row); alignContent defaults to flex-start; flex is a single number (flex: 1 means fill available space, which is the usual way to make a screen fill); dimensions are unitless numbers in density-independent pixels, with percentages as strings; there is no display: grid, no float and no CSS inheritance except within Text. Position is relative by default and absolute is relative to the parent. Style names are camelCase (backgroundColor) and you cannot use pixel units or media queries, so for responsive layouts use useWindowDimensions, flex proportions and Platform checks. Use gap, which is now supported, for spacing.',
    example: 'const styles = StyleSheet.create({\n  screen: { flex: 1, justifyContent: "center", alignItems: "center" },\n  row: { flexDirection: "row", gap: 8 },\n  card: { width: "90%", padding: 16, borderRadius: 8 },\n});',
    useCase: 'Centering a login form vertically and horizontally on any screen size using flex: 1 on the root and justifyContent plus alignItems.',
    followUp: 'What does flex: 1 mean in React Native? How do you build a responsive layout without media queries?',
    hints: ['Default direction is the first big difference.'],
  }),

  rn({
    id: 'rx-rn-flatlist-vs-scrollview',
    difficulty: 'medium',
    title: 'FlatList vs ScrollView',
    prompt: 'When do you use FlatList instead of ScrollView, and how do you tune FlatList?',
    shortAnswer: 'ScrollView renders all children at once; FlatList virtualizes and only renders items near the viewport, so use it for long or dynamic lists.',
    answer:
      'ScrollView mounts every child immediately, which is fine for a small fixed amount of content but uses a lot of memory and slows startup for hundreds of items. FlatList is virtualized: it renders only the visible window plus a buffer and recycles off-screen items. You give it data, renderItem and a stable keyExtractor. It also supports pull to refresh, onEndReached for pagination, headers, footers and separators. Tuning: make renderItem cheap and wrap row components in React.memo, provide getItemLayout when rows have a fixed height to skip measuring, adjust windowSize, initialNumToRender and maxToRenderPerBatch, avoid inline anonymous functions and heavy images, and do not nest a FlatList inside a ScrollView of the same direction. FlashList from Shopify is a faster drop-in option.',
    example: '<FlatList\n  data={items}\n  keyExtractor={(item) => String(item.id)}\n  renderItem={({ item }) => <Row item={item} />}\n  onEndReached={loadMore}\n  onEndReachedThreshold={0.5}\n  refreshing={refreshing}\n  onRefresh={reload}\n/>',
    useCase: 'A feed with thousands of posts loaded in pages must use FlatList, whereas a short settings screen with ten rows can use ScrollView.',
    followUp: 'What does getItemLayout do? Why is nesting a vertical FlatList inside a vertical ScrollView a problem?',
    hints: ['Think about how many items are mounted at the same time.'],
  }),

  rn({
    id: 'rx-rn-navigation',
    difficulty: 'medium',
    title: 'Navigation in React Native',
    prompt: 'How does navigation work in React Native and what are the common navigator types?',
    shortAnswer: 'There is no URL bar, so a library such as React Navigation or Expo Router manages a stack of screens, tabs and drawers.',
    answer:
      'React Native has no built-in router. The standard library is React Navigation, built around navigators: a native stack navigator pushes and pops screens with native transitions, a bottom tabs navigator switches between top-level sections, and a drawer navigator provides a side menu. They can be nested (tabs whose tabs each contain a stack). You wrap the app in NavigationContainer, declare screens, and move with navigation.navigate, push, goBack, and read params with route.params or the useNavigation and useRoute hooks. Deep linking maps URLs to screens. Expo Router, built on React Navigation, adds file-based routing like Next.js. Auth flows are done by conditionally rendering a different set of screens based on login state.',
    example: 'const Stack = createNativeStackNavigator();\n\nfunction App() {\n  return (\n    <NavigationContainer>\n      <Stack.Navigator>\n        <Stack.Screen name="Home" component={Home} />\n        <Stack.Screen name="Details" component={Details} />\n      </Stack.Navigator>\n    </NavigationContainer>\n  );\n}\n// in Home: navigation.navigate("Details", { id: 5 });',
    useCase: 'A shopping app with bottom tabs (Home, Cart, Profile) and a stack inside Home for list to product detail.',
    followUp: 'How do you handle an auth flow where logged-out users see different screens? What is deep linking?',
    hints: ['Stack, tab and drawer are the three building blocks.'],
  }),

  rn({
    id: 'rx-rn-hermes-bridge-new-architecture',
    difficulty: 'hard',
    title: 'Hermes, the bridge and the New Architecture',
    prompt: 'What is Hermes, how did the old React Native bridge work, and what changed with the New Architecture?',
    shortAnswer: 'Hermes is the default JavaScript engine; the old bridge passed async JSON messages between JS and native, while the New Architecture uses JSI, Fabric and TurboModules for direct, synchronous-capable calls.',
    answer:
      'Hermes is a JavaScript engine optimized for mobile that precompiles JS to bytecode, giving faster startup, lower memory use and smaller app size; it is the default in current React Native. In the old architecture, JS and native code talked over an asynchronous bridge that serialized messages as JSON and batched them, which caused latency and made synchronous native calls impossible. The New Architecture, default in recent versions, replaces it with the JavaScript Interface (JSI), which lets JS hold direct references to native objects without serialization. Fabric is the new renderer that can render synchronously and works with concurrent React features. TurboModules load native modules lazily and are type-safe through Codegen. Result: faster startup, better interop and fewer jank issues, but native libraries must support the new architecture.',
    example: 'Old:  JS thread --(async JSON batch)--> Bridge --> Native modules / UI thread\nNew:  JS (Hermes) --JSI (direct C++ references)--> TurboModules + Fabric renderer',
    useCase: 'Choosing native libraries for a new app: check that they support the New Architecture, and keep Hermes enabled for faster cold starts.',
    followUp: 'Why was the JSON bridge a bottleneck for gestures and animations? What is Codegen?',
    hints: ['Three new terms: JSI, Fabric, TurboModules.'],
  }),

  rn({
    id: 'rx-rn-platform-specific-code',
    difficulty: 'easy',
    title: 'Platform-specific code',
    prompt: 'How do you write platform-specific code in React Native for iOS and Android?',
    shortAnswer: 'Use Platform.OS or Platform.select for small differences, or platform file extensions like Button.ios.js and Button.android.js.',
    answer:
      'For small differences import Platform from react-native and branch with Platform.OS === "ios" or use Platform.select({ ios: ..., android: ..., default: ... }), which works well inside styles. For larger differences, create files with platform extensions, for example Header.ios.tsx and Header.android.tsx; the bundler picks the right one when you import "./Header". There is also .native.tsx for shared native code versus .web.tsx when targeting web. Other platform concerns: safe areas and notches, status bar handling, keyboard behavior (KeyboardAvoidingView behaviour differs by platform), permissions, shadows (iOS shadow props versus Android elevation), and back button handling on Android.',
    example: 'import { Platform, StyleSheet } from "react-native";\n\nconst styles = StyleSheet.create({\n  card: {\n    ...Platform.select({\n      ios: { shadowColor: "#000", shadowOpacity: 0.2, shadowRadius: 6 },\n      android: { elevation: 4 },\n    }),\n  },\n});\n// import Header from "./Header"; // resolves Header.ios.tsx or Header.android.tsx',
    useCase: 'Using elevation on Android and shadow props on iOS for the same card, and a different date picker per platform.',
    followUp: 'When is a file extension better than Platform.select? How do you handle the Android hardware back button?',
    hints: ['Small difference: Platform.select. Big difference: separate files.'],
  }),

  rn({
    id: 'rx-rn-performance-tips',
    difficulty: 'hard',
    title: 'React Native performance tips',
    prompt: 'What are the main techniques to improve performance in a React Native app?',
    shortAnswer: 'Virtualize lists, avoid unnecessary re-renders, keep work off the JS thread, use native-driven animations, optimize images and use Hermes.',
    answer:
      'Lists: use FlatList or FlashList with stable keys, memoized rows and getItemLayout. Rendering: use React.memo, useCallback and useMemo where profiling shows wasted renders, and avoid creating inline styles and functions in hot paths. Threads: the JS thread runs your logic and the UI thread draws, so a busy JS thread causes dropped frames; move heavy work out of render, defer with InteractionManager or transitions, and avoid large JSON parsing on the main flow. Animations: use Reanimated (runs on the UI thread) or useNativeDriver: true with Animated so they do not depend on the JS thread. Images: right-size them, use caching (expo-image or FastImage) and modern formats. App size and startup: enable Hermes, use inline requires or lazy loading screens, and remove unused libraries. Always measure with React DevTools Profiler, Flipper alternatives and the performance monitor, and test release builds, not debug builds.',
    example: 'const Row = React.memo(({ item }) => <Text>{item.title}</Text>);\n\n<FlatList\n  data={data}\n  renderItem={({ item }) => <Row item={item} />}\n  keyExtractor={(i) => i.id}\n  initialNumToRender={10}\n  windowSize={5}\n  removeClippedSubviews\n/>',
    useCase: 'A feed that stutters while scrolling is fixed by memoizing rows, resizing images and moving animations to the UI thread with Reanimated.',
    followUp: 'Why can an animation drop frames when the JS thread is busy? Why must performance be tested in release mode?',
    hints: ['Two threads matter: JS thread and UI thread.'],
  }),

  // ---------------- machine-coding ----------------
  mc({
    id: 'rx-mc-approach',
    difficulty: 'medium',
    title: 'How to approach a machine coding round',
    prompt: 'How do you approach a frontend machine coding round of 60 to 90 minutes?',
    shortAnswer: 'Clarify requirements, design components and state, build the working core first, then handle edge cases, accessibility and polish, while explaining your choices.',
    answer:
      'Step 1, clarify (5 minutes): restate requirements, ask about scope, data source, mobile, and what is out of scope; list must-have and nice-to-have features. Step 2, design (5 to 10 minutes): sketch the component tree, decide where state lives (lift it to the lowest common parent), define the data shape and how updates flow. Step 3, build the minimal working version first with hard-coded or mock data and plain CSS; commit to a simple solution before optimizing. Step 4, add features in priority order. Step 5, edge cases: empty, loading and error states, double submits, race conditions, very long text, rapid input. Step 6, quality: accessibility (labels, keyboard, focus), clean naming, small components, custom hooks for reusable logic, no mutation, keys on lists. Keep thinking aloud, keep the app runnable at all times, and leave a few minutes to test and explain trade-offs (what you would add with more time).',
    example: 'Checklist skeleton\n1. Requirements: must-have / nice-to-have / out of scope\n2. Data model: { id, text, done }\n3. Components: App -> Form, List -> Item\n4. State: todos in App; input value in Form\n5. Core flow first, then edge cases, then a11y and polish',
    useCase: 'Any live UI build round such as todo, autocomplete, star rating, accordion, modal or pagination.',
    followUp: 'What would you cut if time was running out? How do you decide where state should live?',
    hints: ['Do not start coding before you can state the requirements and the component tree.', 'Working simple version before clever version.'],
  }),

  mc({
    id: 'rx-mc-todo-list',
    difficulty: 'easy',
    title: 'Machine coding: todo list',
    prompt: 'Build a todo list with add, toggle, delete and filter. How do you design it?',
    shortAnswer: 'Keep a todos array of { id, text, done } in one parent, derive the visible list from a filter value, and update immutably.',
    answer:
      'Requirements: add a todo with Enter or a button, mark complete, delete, filter All / Active / Done, show a count of remaining items, optionally persist in localStorage and support edit. Design: App owns todos and filter; TodoForm owns the input text (controlled); TodoList renders TodoItem for each visible todo. Use a reducer or functional updates. Derive the visible list and the remaining count during render rather than storing them. Use id (crypto.randomUUID() or a counter) as key. Edge cases: trim and reject empty or whitespace text, avoid duplicate submissions, keep focus in the input after adding, an empty state message, and persisting with a lazy useState initializer plus an effect writing to localStorage.',
    example: 'function App() {\n  const [todos, setTodos] = useState(() => JSON.parse(localStorage.getItem("todos") || "[]"));\n  const [filter, setFilter] = useState("all");\n  useEffect(() => { localStorage.setItem("todos", JSON.stringify(todos)); }, [todos]);\n\n  const add = (text) => setTodos((t) => [...t, { id: crypto.randomUUID(), text, done: false }]);\n  const toggle = (id) => setTodos((t) => t.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));\n  const remove = (id) => setTodos((t) => t.filter((x) => x.id !== id));\n\n  const visible = todos.filter((t) => filter === "all" || (filter === "done" ? t.done : !t.done));\n  const remaining = todos.filter((t) => !t.done).length;\n  // render <TodoForm onAdd={add} />, filter buttons, and visible.map(...) with key={t.id}\n}',
    useCase: 'The most common warm-up round, used to check state handling, immutability, keys and clean component structure.',
    followUp: 'How would you add edit-in-place and undo? Why derive the filtered list instead of storing it in state?',
    hints: ['Derive, do not duplicate state.', 'Use ids as keys, not indexes.'],
  }),

  mc({
    id: 'rx-mc-debounced-autocomplete',
    difficulty: 'medium',
    title: 'Machine coding: debounced autocomplete',
    prompt: 'Build an autocomplete or typeahead search box that calls an API with debouncing. What do you design and which edge cases matter?',
    shortAnswer: 'Debounce the input, fetch suggestions, ignore stale responses, support keyboard navigation and show loading, empty and error states.',
    answer:
      'Requirements: as the user types, show matching suggestions after a pause (about 300ms), select with click or keyboard (arrow keys, Enter, Escape), highlight the active option, close on outside click. State: query (controlled input), results, loading, error, activeIndex, open. Use a useDebounce hook on the query and an effect that fetches when the debounced value changes. Edge cases: do not fetch for an empty or very short query; cancel the previous request with AbortController (or ignore it with a flag) so a slow older response cannot overwrite a newer one; handle errors and an empty result message; cache previous queries in a Map; trim input; avoid re-fetching after selection. Accessibility: input role="combobox", aria-expanded, aria-controls, aria-activedescendant, the list role="listbox" and items role="option".',
    example: 'function Autocomplete() {\n  const [query, setQuery] = useState("");\n  const [results, setResults] = useState([]);\n  const debounced = useDebounce(query, 300);\n\n  useEffect(() => {\n    if (debounced.trim().length < 2) { setResults([]); return; }\n    const controller = new AbortController();\n    fetch("/api/search?q=" + encodeURIComponent(debounced), { signal: controller.signal })\n      .then((r) => r.json())\n      .then(setResults)\n      .catch((e) => { if (e.name !== "AbortError") console.error(e); });\n    return () => controller.abort();\n  }, [debounced]);\n\n  return (\n    <div>\n      <input role="combobox" value={query} onChange={(e) => setQuery(e.target.value)} />\n      <ul role="listbox">{results.map((r) => <li role="option" key={r.id}>{r.name}</li>)}</ul>\n    </div>\n  );\n}',
    useCase: 'Product search, city picker or user mention box that must not hit the server on every keystroke.',
    followUp: 'Debounce vs throttle: which fits here and why? How do you stop race conditions between requests?',
    hints: ['Cleanup of the effect is the easiest place to cancel stale requests.'],
  }),

  mc({
    id: 'rx-mc-pagination-infinite-scroll',
    difficulty: 'medium',
    title: 'Machine coding: pagination and infinite scroll',
    prompt: 'Build a paginated list and an infinite scroll list. How do the designs differ and what edge cases matter?',
    shortAnswer: 'Pagination keeps a page number and fetches that page; infinite scroll appends pages when a sentinel element enters the viewport via IntersectionObserver.',
    answer:
      'Pagination requirements: page size, next and previous, numbered pages, disabled buttons at the ends, total pages. State: page, items, loading, error, total. Fetch in an effect keyed by page; derive totalPages as Math.ceil(total / pageSize). Infinite scroll: state holds the accumulated items array, the next page or cursor, hasMore and loading. Put a sentinel div at the bottom and observe it with IntersectionObserver; when it intersects and not loading and hasMore, fetch the next page and append. Edge cases: prevent duplicate fetches while loading, stop when there is no more data, handle errors with a retry button, reset when filters change, cancel stale requests, dedupe by id, and optionally use a cursor rather than offset when data changes. For huge lists consider windowing (react-window).',
    example: 'function Feed() {\n  const [items, setItems] = useState([]);\n  const [page, setPage] = useState(1);\n  const [hasMore, setHasMore] = useState(true);\n  const [loading, setLoading] = useState(false);\n  const sentinel = useRef(null);\n\n  useEffect(() => {\n    setLoading(true);\n    fetch("/api/items?page=" + page)\n      .then((r) => r.json())\n      .then((d) => { setItems((prev) => [...prev, ...d.items]); setHasMore(d.hasMore); })\n      .finally(() => setLoading(false));\n  }, [page]);\n\n  useEffect(() => {\n    const io = new IntersectionObserver(([e]) => {\n      if (e.isIntersecting && hasMore && !loading) setPage((p) => p + 1);\n    });\n    io.observe(sentinel.current);\n    return () => io.disconnect();\n  }, [hasMore, loading]);\n\n  return <>{items.map((i) => <Card key={i.id} item={i} />)}<div ref={sentinel} /></>;\n}',
    useCase: 'A product listing with numbered pages for SEO and bookmarking versus a social feed with endless scrolling.',
    followUp: 'Offset vs cursor pagination: which is safer when new items arrive? How would you virtualize a very long feed?',
    hints: ['A bottom sentinel plus IntersectionObserver avoids scroll event math.'],
  }),

  mc({
    id: 'rx-mc-star-rating',
    difficulty: 'easy',
    title: 'Machine coding: star rating component',
    prompt: 'Build a reusable star rating component with hover preview. What is the design?',
    shortAnswer: 'Render N stars, track the committed rating and a hover value, and fill stars up to hover or rating.',
    answer:
      'Requirements: configurable number of stars (default 5), click to set a rating, hover to preview, click the same star again to clear (optional), read-only mode, controlled or uncontrolled usage with onChange, and keyboard support. State: rating (committed) and hover (temporary, 0 when not hovering). A star is filled when its index is less than or equal to hover || rating. Render with Array.from({ length: max }). Edge cases: reset the hover on mouse leave, half-star ratings if asked (compare the pointer position to the star width), disabled state, and accessibility: use buttons or a radio group with aria-label like "3 stars" so keyboard and screen reader users can set it. Keep the component pure and expose value and onChange so the parent can own the state.',
    example: 'function StarRating({ max = 5, value = 0, onChange, readOnly = false }) {\n  const [hover, setHover] = useState(0);\n  const shown = hover || value;\n  return (\n    <div onMouseLeave={() => setHover(0)} role="radiogroup" aria-label="Rating">\n      {Array.from({ length: max }, (_, i) => {\n        const n = i + 1;\n        return (\n          <button\n            key={n}\n            type="button"\n            role="radio"\n            aria-checked={value === n}\n            aria-label={n + " stars"}\n            disabled={readOnly}\n            onMouseEnter={() => !readOnly && setHover(n)}\n            onClick={() => onChange?.(n === value ? 0 : n)}\n          >\n            {n <= shown ? "\\u2605" : "\\u2606"}\n          </button>\n        );\n      })}\n    </div>\n  );\n}',
    useCase: 'A product review form where users pick a rating, and a read-only version showing an average on product cards.',
    followUp: 'How would you support half stars and fractional averages? How do you make it keyboard accessible?',
    hints: ['Two pieces of state: the committed value and the hover preview.'],
  }),

  mc({
    id: 'rx-mc-accordion',
    difficulty: 'easy',
    title: 'Machine coding: accordion',
    prompt: 'Build an accordion component. How do you handle single and multiple open panels?',
    shortAnswer: 'Store the open item id (single mode) or a set of ids (multiple mode) in the parent, and render each header as a button controlling its panel.',
    answer:
      'Requirements: a list of items with header and content, clicking a header toggles its panel, optional mode where only one panel is open at a time, optionally all collapsed, and animation. State: openId for single mode (null when closed), or a Set or array of ids for multiple mode. Toggle logic in single mode: setOpenId(id === openId ? null : id). Keep items data-driven via props. Accessibility: the header must be a real button inside a heading, with aria-expanded and aria-controls pointing to the panel id, and the panel with role="region" and aria-labelledby; support Enter and Space (native for buttons) and optionally arrow keys. Edge cases: unique ids (use useId), items changing, defaultOpen, and avoiding layout jump when animating height.',
    example: 'function Accordion({ items, multiple = false }) {\n  const [open, setOpen] = useState(new Set());\n  const toggle = (id) =>\n    setOpen((prev) => {\n      const next = new Set(multiple ? prev : []);\n      prev.has(id) ? next.delete(id) : next.add(id);\n      return next;\n    });\n  return items.map((it) => (\n    <section key={it.id}>\n      <h3>\n        <button aria-expanded={open.has(it.id)} aria-controls={"p-" + it.id} onClick={() => toggle(it.id)}>\n          {it.title}\n        </button>\n      </h3>\n      {open.has(it.id) && <div id={"p-" + it.id} role="region">{it.content}</div>}\n    </section>\n  ));\n}',
    useCase: 'An FAQ page where one question expands at a time, or a settings page where several sections may stay open.',
    followUp: 'How would you animate the height smoothly? What ARIA attributes does an accessible accordion need?',
    hints: ['Single mode needs one id, multiple mode needs a set of ids.'],
  }),

  mc({
    id: 'rx-mc-modal-accessibility',
    difficulty: 'hard',
    title: 'Machine coding: accessible modal dialog',
    prompt: 'Build an accessible modal dialog. What requirements and edge cases should it cover?',
    shortAnswer: 'Render in a portal with role="dialog" and aria-modal, trap focus, close on Escape and backdrop click, lock body scroll, and restore focus on close.',
    answer:
      'Requirements: open and close controlled by the parent (isOpen, onClose), a backdrop, a title and content, close button. Design: a Modal component that returns null when closed and otherwise uses createPortal to render into document.body so it escapes overflow and z-index problems. Accessibility: role="dialog" (or the native dialog element with showModal(), which handles much of this), aria-modal="true", aria-labelledby pointing to the title; move focus into the dialog on open; trap Tab and Shift+Tab inside; close on Escape; return focus to the element that opened it on close; make the background inert. Edge cases: lock body scroll while open and restore it on cleanup, close on backdrop click but not on clicks inside the content (stopPropagation or compare event target), nested modals, and cleaning up listeners in the effect return.',
    example: 'function Modal({ isOpen, onClose, title, children }) {\n  const ref = useRef(null);\n  useEffect(() => {\n    if (!isOpen) return;\n    const prev = document.activeElement;\n    ref.current.focus();\n    document.body.style.overflow = "hidden";\n    const onKey = (e) => e.key === "Escape" && onClose();\n    document.addEventListener("keydown", onKey);\n    return () => {\n      document.removeEventListener("keydown", onKey);\n      document.body.style.overflow = "";\n      prev?.focus();\n    };\n  }, [isOpen, onClose]);\n  if (!isOpen) return null;\n  return createPortal(\n    <div className="backdrop" onClick={onClose}>\n      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} onClick={(e) => e.stopPropagation()}>\n        <h2>{title}</h2>\n        {children}\n        <button onClick={onClose}>Close</button>\n      </div>\n    </div>,\n    document.body\n  );\n}',
    useCase: 'Confirmation dialogs, forms in overlays and image previews that must work with keyboard and screen readers.',
    followUp: 'Why use a portal? How do you implement a focus trap, or what does the native dialog element give you for free?',
    hints: ['Remember the focus lifecycle: move in on open, trap while open, restore on close.'],
  }),

  mc({
    id: 'rx-mc-form-validation',
    difficulty: 'medium',
    title: 'Machine coding: form with validation',
    prompt: 'Build a signup form with validation. How do you structure state, validation timing and error display?',
    shortAnswer: 'Keep values, errors and touched fields in state, validate with a pure function, show errors after blur or submit, and block submit while invalid.',
    answer:
      'Requirements: fields such as name, email, password and confirm password, with rules (required, email format, minimum length, match), inline error messages, a disabled or guarded submit button, and a success or server error state. State: values object, touched object, and errors derived from values with a pure validate(values) function (do not store errors separately, compute them in render). Show an error only when the field is touched or after a submit attempt, so users are not shown errors before typing. On submit, mark all fields touched, stop if errors exist, otherwise set submitting and call the API, handling server errors such as "email already taken". Edge cases: trim input, prevent double submit, reset after success, preserve values on failure. Accessibility: label elements linked with htmlFor, aria-invalid and aria-describedby on invalid fields, and focus the first invalid field. Libraries like React Hook Form with a schema validator (zod) are the production choice.',
    example: 'function validate(v) {\n  const e = {};\n  if (!v.email.trim()) e.email = "Email is required";\n  else if (!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(v.email)) e.email = "Enter a valid email";\n  if (v.password.length < 8) e.password = "At least 8 characters";\n  return e;\n}\n\nfunction Signup() {\n  const [values, setValues] = useState({ email: "", password: "" });\n  const [touched, setTouched] = useState({});\n  const errors = validate(values);\n  const onChange = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));\n  const onBlur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));\n  const onSubmit = (e) => {\n    e.preventDefault();\n    setTouched({ email: true, password: true });\n    if (Object.keys(errors).length) return;\n    // call API\n  };\n  return (\n    <form onSubmit={onSubmit} noValidate>\n      <input name="email" value={values.email} onChange={onChange} onBlur={onBlur} aria-invalid={!!(touched.email && errors.email)} />\n      {touched.email && errors.email && <p role="alert">{errors.email}</p>}\n      {/* password field similar */}\n      <button type="submit">Sign up</button>\n    </form>\n  );\n}',
    useCase: 'Signup and checkout forms where users get immediate but non-annoying feedback and the server may still reject the data.',
    followUp: 'Why validate on both client and server? When should errors appear: on change, on blur or on submit?',
    hints: ['Errors can be derived from values, so they do not need their own state.', 'Track touched fields to control when errors show.'],
  }),
];

module.exports = { questions };
