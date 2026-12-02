# TypeScript for React

Types that catch bugs in components, forms and API data.

## Setup
- Strict compiler options
  - `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`
  - Know the trade-offs of `exactOptionalPropertyTypes`
- Modern module options
  - `verbatimModuleSyntax` and `import type`
  - `erasableSyntaxOnly` (no enums / parameter properties)
- Path aliases
  - Same aliases in tsconfig and Vite (`@/…`)

## Component types
- Props that extend HTML elements
  - `ComponentPropsWithRef<'button'>` + your own props
  - `Omit` clashing props (size, onChange)
- Polymorphic components
  - `as` prop with the right props for the chosen element
- Discriminated unions for props
  - Single vs range value, link vs button, controlled vs uncontrolled
  - Impossible prop combos become type errors
- Generic components
  - `Select<T>`, `Table<Row>`, `List<Item>`
  - Type inference from the data you pass
- Children and elements
  - ReactNode vs ReactElement vs JSX.Element, when to use each
- Events and refs
  - Typed handlers (ChangeEvent<HTMLInputElement>)
  - Typing refs and callback refs

## Hooks & state
- Reducers
  - Actions as a union, exhaustive switch with `never`
- Context
  - `createContext<T | null>` + a hook that throws outside the provider
- Generic custom hooks
  - `useLocalStorage<T>`, `useAsync<T>`, `useDebounce<T>`

## Data & APIs
- Never trust API data
  - Validate with Zod at the edge of the app
  - `z.infer` types: schema is the single source of truth
- Generated types
  - OpenAPI codegen for the API client
- Errors as values
  - Result types for expected failures, exceptions for bugs
- Branded types
  - `UserId` vs `OrderId` so ids can't be mixed up

## Advanced
- Utility types
  - Partial, Required, Pick, Omit, Record, ReturnType, Awaited, NonNullable
- Type-level tools
  - Mapped, conditional and template literal types
- satisfies
  - Check an object against a type but keep its exact type
- Narrowing
  - Type guards, `in`, `asserts` functions
- Environment types
  - Typing `import.meta.env` (ImportMetaEnv)

## Build
- Generic `Table<Row>`
  - Typed columns, sort keys limited to real fields
- API client
  - Every response validated with Zod, typed errors

## Related
- [Coding conventions](/roadmap/coding-conventions)
- [API integration](/roadmap/api-integration)
