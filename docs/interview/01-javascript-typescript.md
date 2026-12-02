# JavaScript & TypeScript

Questions 1–19. The language under every framework: closures, the event loop, `this`, async, and TypeScript's type system.

> Answer like a senior: give the rule, then the reason, then where it bites in real code.

## Summary

| # | Question |
| --- | --- |
| 1 | [What is a closure and where do you use one?](#1-what-is-a-closure-and-where-do-you-use-one) |
| 2 | [Explain the event loop, microtasks and macrotasks.](#2-explain-the-event-loop-microtasks-and-macrotasks) |
| 3 | [How is `this` decided?](#3-how-is-this-decided) |
| 4 | [How do prototypes relate to classes?](#4-how-do-prototypes-relate-to-classes) |
| 5 | [`var`, `let`, `const`, hoisting and the temporal dead zone?](#5-var-let-const-hoisting-and-the-temporal-dead-zone) |
| 6 | [How do you handle async code and errors correctly?](#6-how-do-you-handle-async-code-and-errors-correctly) |
| 7 | [`==` vs `===`, and how do you copy objects safely?](#7-vs-and-how-do-you-copy-objects-safely) |
| 8 | [Debounce vs throttle?](#8-debounce-vs-throttle) |
| 9 | [ES modules vs CommonJS, and what is tree shaking?](#9-es-modules-vs-commonjs-and-what-is-tree-shaking) |
| 10 | [`type` vs `interface`, unions and narrowing?](#10-type-vs-interface-unions-and-narrowing) |
| 11 | [Explain generics and some utility types.](#11-explain-generics-and-some-utility-types) |
| 12 | [`unknown` vs `any` vs `never`?](#12-unknown-vs-any-vs-never) |
| 13 | [When do you use `Map`, `Set`, `WeakMap` instead of plain objects and arrays?](#13-when-do-you-use-map-set-weakmap-instead-of-plain-objects-and-arrays) |
| 14 | [Explain `call`, `apply`, `bind` and currying.](#14-explain-call-apply-bind-and-currying) |
| 15 | [Enums vs union literals and `as const` in TypeScript?](#15-enums-vs-union-literals-and-as-const-in-typescript) |
| 16 | [What are mapped, conditional types and `infer`?](#16-what-are-mapped-conditional-types-and-infer) |
| 17 | [How do you design error handling in a JavaScript codebase?](#17-how-do-you-design-error-handling-in-a-javascript-codebase) |
| 18 | [What are iterators, generators and async iteration used for?](#18-what-are-iterators-generators-and-async-iteration-used-for) |
| 19 | [Why does immutability matter, and what are the spread pitfalls?](#19-why-does-immutability-matter-and-what-are-the-spread-pitfalls) |

## Questions

### 1. What is a closure and where do you use one?

A closure is a function that remembers the variables of the scope where it was created, even after that scope has finished. Every function in JavaScript is a closure.

- Uses: private state (module pattern), factories, event handlers, debounce / memoize helpers, React hooks
- Pitfall: stale closures in React: an effect or interval keeps reading the old `state` value. Fix with the updater form (`setCount(c => c + 1)`), correct dependencies, or a ref / `useEffectEvent`
- Memory: closures keep their variables alive; a long-lived listener holding a big object leaks it

```ts
function counter() {
  let count = 0
  return () => ++count // remembers `count`
}
```

### 2. Explain the event loop, microtasks and macrotasks.

JavaScript runs one call stack. When it is empty, the event loop first drains the **microtask** queue (promise callbacks, `queueMicrotask`, `MutationObserver`), then the browser may render, then it takes one **task** (timers, events, network callbacks).

- `Promise.then` always runs before `setTimeout(fn, 0)`
- A long synchronous task blocks input and painting (bad INP); split work with `scheduler.yield()` / `setTimeout` / Web Workers
- An endless chain of microtasks can freeze rendering just like a loop

```ts
console.log(1); setTimeout(() => console.log(4)); Promise.resolve().then(() => console.log(3)); console.log(2)
// 1 2 3 4
```

### 3. How is `this` decided?

By how the function is **called**, not where it is defined: `obj.fn()` → `obj`; plain `fn()` → `undefined` in strict mode; `new Fn()` → the new object; `fn.call / apply / bind(x)` → `x`. Arrow functions have no own `this`; they use the surrounding one.

- Classic bug: passing `obj.method` as a callback loses `this`; use an arrow function or `bind`
- In React function components `this` doesn't matter, which removed a whole class of bugs from class components

### 4. How do prototypes relate to classes?

Objects inherit through a prototype chain: a missing property is looked up on `__proto__`, then its prototype, up to `Object.prototype`. `class` is syntax over constructor functions and prototypes; methods live on `Class.prototype`, shared by all instances.

- `Object.create(proto)` makes an object with a given prototype
- Prefer composition over deep inheritance in UI code
- Private fields (`#x`) are truly private; TypeScript `private` is only compile-time

### 5. `var`, `let`, `const`, hoisting and the temporal dead zone?

`var` is function-scoped and hoisted as `undefined`. `let` / `const` are block-scoped and hoisted but not initialized: using them before the declaration throws (temporal dead zone). `const` stops reassignment, not mutation of the object.

- Loops: `for (let i …)` creates a new `i` per iteration (closures in loops work); `var` shares one
- Function declarations are fully hoisted; function expressions are not

### 6. How do you handle async code and errors correctly?

`async` functions return promises; `await` pauses until a promise settles. Errors become rejections: catch them with `try / catch` around `await` or `.catch()`.

- Run independent work in parallel: `await Promise.all([a(), b()])` (fails fast) or `Promise.allSettled` (collect every result)
- `Promise.race` / `Promise.any` for timeouts and fallbacks; cancel with `AbortController`
- Never leave promises unhandled (`unhandledrejection`); never `await` inside a loop when the calls are independent
- In React effects: ignore or abort stale requests so a slow old response can't overwrite a new one

### 7. `==` vs `===`, and how do you copy objects safely?

`===` compares without type conversion; `==` converts (`'' == 0` is true). Use `===` (except `x == null` to catch both null and undefined). Objects compare by reference.

- Shallow copy: spread `{ ...obj }`, `[...arr]`; nested objects are still shared
- Deep copy: `structuredClone(obj)` (handles dates, maps, cycles; not functions or DOM nodes)
- `Object.is` treats `NaN` as equal to itself and `+0 ≠ -0` (React uses it to compare state)

### 8. Debounce vs throttle?

**Debounce** runs once after calls stop for a delay (search input, autosave, resize end). **Throttle** runs at most once per interval while calls continue (scroll position, drag, analytics).

- Debounce keeps only the last call; throttle keeps a steady rate
- In React, keep the debounced function stable (ref / hook) or every render creates a new timer
- Often better: `useDeferredValue` / `useTransition` for expensive rendering instead of delaying input

### 9. ES modules vs CommonJS, and what is tree shaking?

ES modules (`import` / `export`) are static: the bundler sees what is imported at build time, so unused exports can be removed (**tree shaking**). CommonJS (`require`) is dynamic and harder to shake.

- Side effects in a module (top-level code) can block tree shaking; `"sideEffects": false` in package.json helps
- `import()` creates a split point for lazy loading
- Named exports shake better than one big default object

### 10. `type` vs `interface`, unions and narrowing?

Both describe object shapes. `interface` can be extended and merged (good for public APIs / declaration merging); `type` can also express unions, intersections, tuples, mapped and conditional types. Pick one convention per codebase.

- Discriminated unions model states safely: `{ status: 'loading' } | { status: 'error'; error: Error } | { status: 'ok'; data: T }`
- Narrow with `typeof`, `in`, `instanceof`, equality on the discriminant, custom type guards (`x is T`)
- Exhaustive `switch` with a `never` default catches unhandled cases at compile time

### 11. Explain generics and some utility types.

Generics are type parameters: one function / component that works for many types while keeping them linked (`function first<T>(list: T[]): T | undefined`). Constraints limit them (`<T extends { id: string }>`).

- Utility types: `Partial`, `Required`, `Pick`, `Omit`, `Record`, `ReturnType`, `Parameters`, `Awaited`, `NonNullable`
- React: generic `Table<Row>`, `Select<Option>`; props from elements with `ComponentPropsWithRef<'button'>`
- `satisfies` checks a value against a type while keeping its narrower inferred type

### 12. `unknown` vs `any` vs `never`?

`any` turns type checking off (spreads silently). `unknown` accepts anything but forces you to narrow before use: the right type for API data, `catch` errors and JSON. `never` is a value that can't exist: impossible branches, functions that always throw.

- Validate `unknown` data at the boundary (Zod or type guards), then it becomes a real type
- `useUnknownInCatchVariables` makes `catch (e)` `unknown`

### 13. When do you use `Map`, `Set`, `WeakMap` instead of plain objects and arrays?

`Map` keeps insertion order, allows any key type (objects, functions) and has a cheap `size`; good for caches and lookups by id. `Set` stores unique values with fast `has`. `WeakMap` / `WeakSet` hold keys weakly: the entry disappears when the key object is garbage-collected, so you can attach data to DOM nodes or objects without leaks.

- Plain objects: records with known string keys and JSON
- `Map` is not JSON-serializable without conversion

### 14. Explain `call`, `apply`, `bind` and currying.

`fn.call(thisArg, a, b)` and `fn.apply(thisArg, [a, b])` call a function with a chosen `this`; `bind` returns a new function with `this` (and optionally arguments) fixed. Currying turns `f(a, b)` into `f(a)(b)`, useful for building specialized functions (`withPrefix('api')('users')`).

- Partial application with `bind(null, x)` or closures
- In modern code arrow functions and closures replace most `bind` uses

### 15. Enums vs union literals and `as const` in TypeScript?

TypeScript `enum`s generate runtime code and have quirks (numeric enums accept any number). Union literal types (`'sm' | 'md' | 'lg'`) cost nothing at runtime and work with narrowing. For a list you also need at runtime, use an `as const` array or object and derive the type: `const sizes = ['sm', 'md'] as const; type Size = typeof sizes[number]`.

- `erasableSyntaxOnly` / type-strip tooling disallows enums, another reason to avoid them

### 16. What are mapped, conditional types and `infer`?

Mapped types build a type by looping over keys (`{ [K in keyof T]?: T[K] }` is `Partial`). Conditional types choose a type (`T extends string ? 'text' : 'other'`). `infer` extracts a part inside a condition (`T extends Promise<infer U> ? U : T` unwraps a promise).

- Real use: typing API clients, form field paths, event maps, `ReturnType` / `Awaited`
- Keep them readable; complex type puzzles hurt maintainability

### 17. How do you design error handling in a JavaScript codebase?

Throw `Error` objects (never strings), subclass for known failures (`class ApiError extends Error` with `status`, `code`), chain causes with `new Error('msg', { cause })`, and convert errors at boundaries into user messages. Separate expected failures (validation, 404) from bugs (unexpected, reported to monitoring).

- `catch (e: unknown)` and narrow with `instanceof`
- Don't swallow errors; log once, at the boundary

### 18. What are iterators, generators and async iteration used for?

An iterator has `next()` returning `{ value, done }`; anything with `[Symbol.iterator]` works with `for…of` and spread. Generators (`function*`) produce values lazily and can pause; async generators with `for await…of` consume streams (paginated APIs, `ReadableStream` chunks, AI token streams).

- Lazy sequences avoid building huge arrays

### 19. Why does immutability matter, and what are the spread pitfalls?

React and memoization compare by reference; mutating an object keeps the same reference, so UI doesn't update or memoized values go stale. Spread (`{ ...state, user: { ...state.user, name } }`) copies one level only: nested objects are still shared, so update every level you change (or use Immer / `structuredClone` for deep changes).

## Related

- [TypeScript for React](/roadmap/typescript-react) – phase 2
- [Coding conventions](/roadmap/coding-conventions)
