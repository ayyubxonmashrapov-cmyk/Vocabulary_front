# Lug'at — frontend

React 18 + TypeScript + Vite frontend for the Vocabulary (lug'at) NestJS backend.

## Run

```bash
cp .env.example .env      # optional, the defaults point at localhost:3000
npm install
npm run dev               # http://localhost:5173 (backend CORS allows only this origin)
```

| Script            | What it does                                               |
| ----------------- | ---------------------------------------------------------- |
| `npm run dev`     | Vite dev server on port 5173 (strict)                      |
| `npm run build`   | `tsc -b` + production build into `dist/`                   |
| `npm run lint`    | ESLint (flat config, typescript-eslint, react-hooks)       |
| `npm run format`  | Prettier (+ tailwind class sorting)                        |
| `npm run gen:api` | Regenerates `src/api/schema.d.ts` from `docs/openapi.json` |

Env vars (`.env.example`):

- `VITE_API_URL`, default `http://localhost:3000/api/v1`
- `VITE_ASSET_URL`, default `http://localhost:3000` (prefix for `/uploads/...` paths)

The backend must be running at `http://localhost:3000`. Auth uses httpOnly cookies
(`accessToken`, `refreshToken`), so every request is sent with `withCredentials: true`.

### Stack (exact versions in `package.json`)

React 18.3, react-router-dom 6.30 (data router), @tanstack/react-query 5, axios 1,
react-hook-form 7 + zod 3 + @hookform/resolvers 5, Tailwind CSS 3.4 (postcss), lucide-react,
clsx + tailwind-merge, sonner, openapi-typescript 7, ESLint 9, Prettier 3.

## Folder structure

```
docs/openapi.json            backend OpenAPI spec (source for gen:api)
src/
  main.tsx                   entry: installs the auth bridge and renders <App/>
  app/
    App.tsx                  providers: Theme → QueryClient → Confirm → Router, plus Toaster
    router.tsx               composes the feature route arrays (do not edit from features)
    route-helpers.tsx        page() lazy loader, withPermission() route guard
    queryClient.ts           react-query defaults
    auth-bridge.ts           failed refresh → clear the auth cache → /login?next=…
  api/
    client.ts                axios instance, 401→refresh→retry, unwrap, getErrorMessage, assetUrl
    types.ts                 ApiResponse, Paginated, PageQuery, entity and DTO types
    crud.ts                  createResourceHooks() factory
    resources.ts             ready-made hooks for EVERY backend resource
    schema.d.ts              generated, do not edit by hand
  components/
    ui/                      UI kit (import from '@/components/ui')
    data/                    ResourceTable, ResourceFormModal, RowActions, FormAlert, useCrudModal
    layout/                  AppLayout, AuthLayout, Sidebar, Header, UserMenu, nav, ErrorPage, NotFoundPage, ComingSoon
  features/
    auth/                    AuthProvider, useAuth, guards, permissions, login and signup pages
    account/                 /profile, /profile/security, /profile/sessions          (placeholders)
    admin-users/             /admin/users[/:id], /admin/roles[/:id], /admin/permissions (placeholders)
    dictionary/              /, /dictionaries[/:id], /words/:id                     (placeholders)
    taxonomy/                /admin/languages (REFERENCE CRUD), parts-of-speech, property-categories,
                             properties, pronunciation-categories                    (placeholders)
    offline/                 downloaded dictionaries: IndexedDB copy, local search, download buttons
  lib/                       cn, storage, format, zod-helpers, useDebounce, useListParams, theme/
  styles/index.css           design tokens (CSS variables), light and dark
```

**Downloaded dictionaries.** A visitor can download a dictionary, and search, the dictionary's word
list and word pages then read the copy in IndexedDB instead of the API. Searching all dictionaries
uses the copies only when every active dictionary is downloaded. Copies are compared with the server
on page load and once an hour. Editing content in this browser marks them stale, and search goes
back to the API until they are updated. `offline/search.ts` mirrors the backend search
(`word.service.ts`, `search.service.ts`), so change both together.

Every feature folder has the same shape:

```
features/<x>/
  routes.tsx    export const <x>Routes: RouteObject[]   (merged in app/router.tsx)
  nav.ts        export const navItems: NavItem[]        (merged in components/layout/navigation.ts)
  pages/        one default-exported component per page (lazy loaded)
  (optional) api.ts, schemas.ts, components/, hooks/
```

---

## Feature agent contract

> **Edit only inside your own `src/features/<your-feature>/` folder.** If you need a change to a
> shared file (`src/api`, `src/components`, `src/lib`, `src/app`, `src/styles`, `tailwind.config.ts`,
> or another feature), don't make it. Describe it in your report instead.
> To replace a placeholder, overwrite the page file and keep its default export.

### Ownership

| Agent       | Folder                     | Routes                                                                                                                                                              |
| ----------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| account     | `src/features/account`     | `/profile`, `/profile/security`, `/profile/sessions`                                                                                                                |
| admin-users | `src/features/admin-users` | `/admin/users`, `/admin/users/:id`, `/admin/roles`, `/admin/roles/:id`, `/admin/permissions`                                                                        |
| dictionary  | `src/features/dictionary`  | `/` (home, reads `?q=` from the header search), `/dictionaries`, `/dictionaries/:id`, `/words/:id`                                                                  |
| taxonomy    | `src/features/taxonomy`    | `/admin/parts-of-speech`, `/admin/property-categories`, `/admin/properties`, `/admin/pronunciation-categories` (`/admin/languages` is done, use it as the template) |

### API layer: `@/api/*`

| Export                                | Usage                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `api` (axios)                         | `api.post<ApiResponse<User>>('/users/me/avatar', formData).then(unwrap)`. Don't set `Content-Type` yourself: JSON is detected automatically, and `FormData` gets `multipart/form-data` with a boundary                                                                                                                                                                                                                                                                                                                                                                                             |
| `unwrap(res)`                         | Pulls `data` out of the `{ statusCode, data }` envelope                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `getErrorMessage(err)`                | `toast.error(getErrorMessage(err))`. Handles `message: string \| string[]` and network errors                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `getErrorStatus(err)`                 | `if (getErrorStatus(e) === 404) …`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `assetUrl(path)`                      | `<img src={assetUrl(user.profileImage)} />` → `http://localhost:3000/uploads/...`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `cleanParams(obj)`                    | Drops `''`/`null`/`undefined` from a query object                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `refreshSession()`                    | Manual refresh (rarely needed; the interceptor handles it)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `createResourceHooks(resource, opts)` | `createResourceHooks<T, CreateDto, UpdateDto, Query, Detail>('words', { label: "So'z" })`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `xxxHooks` from `@/api/resources`     | `userHooks, roleHooks, permissionHooks, userRoleHooks, rolePermissionHooks, userPermissionHooks, languageHooks, partOfSpeechHooks, propertyCategoryHooks, posPropertyCategoryHooks, propertyHooks, pronunciationCategoryHooks, dictionaryHooks, wordHooks, meaningHooks, meaningPropertyHooks, exampleHooks, pronunciationHooks`                                                                                                                                                                                                                                                                   |
| `.useList(query, options?)`           | `const { data } = dictionaryHooks.useList({ page, limit, search, isActive: true })` → `data.items`, `data.meta`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `.useOne(id, options?)`               | `wordHooks.useOne(id)` → `WordDetail` (meanings, examples, pronunciations)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `.useCreate(extras?)`                 | `const c = languageHooks.useCreate(); c.mutate(dto)` (toast plus list invalidation built in)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `.useUpdate(extras?)`                 | `u.mutate({ id, data })`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `.useRemove(extras?)`                 | `r.mutate(id)`. Composite keys: `userRoleHooks.useRemove().mutate(\`${userId}/${roleId}\`)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `extras`                              | `{ successMessage?: string \| false, silentError?: boolean, onSuccess?, onError? }`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `.keys`, `.api`                       | `qc.invalidateQueries({ queryKey: wordHooks.keys.all })`; `await wordHooks.api.get(id)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Types from `@/api/types`              | `ApiResponse<T>, ApiError, Paginated<T>, PageMeta, PageQuery, Me, Session, User, Role, RoleListItem, RoleDetail, Permission, UserRole, RolePermission, UserPermission, Language, PartOfSpeech, PropertyCategory, PosPropertyCategory, Property, PronunciationCategory, Dictionary, Word, WordListItem, WordDetail, Meaning, MeaningDetail, MeaningProperty, Example, Pronunciation, Gender, CefrLevel, CEFR_LEVELS, GENDER_LABELS`, all `Create*/Update*Dto` and `*Query` types (`Update*Dto` are `Partial`; nullable columns accept `null` to clear them), `Dto<'XDto'>`, `QueryOf<'Op_findAll'>` |

Swagger has no response schemas, so the entity interfaces in `types.ts` are written by hand from the
backend `select`/`include` constants. List items are usually flat, and detail responses include
relations (see the comments in the file).

### Auth: `@/features/auth`

| Export                                                 | Usage                                                                                                                                                                                                                                  |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useAuth()`                                            | `{ user, permissions, isLoading, isAuthenticated, isSuperadmin, signin, signup, signout, signoutAll, clearSession, refetchMe, hasPermission }`. `clearSession()` = local sign-out without an API call (server already cleared cookies) |
| `hasPermission(p \| p[], mode='any')`                  | `hasPermission('words:create')`, `hasPermission(['a:b','c:d'], 'all')`. Superadmin is always `true`                                                                                                                                    |
| `refetchMe()`                                          | Call after changing the profile or avatar so the header avatar and name update                                                                                                                                                         |
| `<Can perm=… fallback?>`                               | `<Can perm="dictionaries:create"><Button>Qo'shish</Button></Can>`                                                                                                                                                                      |
| `<RequirePermission perm=… fallback?>`                 | Page-level guard (default fallback is `<Forbidden/>`)                                                                                                                                                                                  |
| `<RequireAuth>`, `<RequireGuest>`                      | Already applied through `withAuth` and `app/router.tsx`                                                                                                                                                                                |
| `PermissionKey`, `manage(resource)`                    | Typed permission keys; `manage('words')` → `['words:create','words:update','words:delete']`                                                                                                                                            |
| `authApi`, `AUTH_ME_KEY`, `AUTH_SESSIONS_KEY`          | `authApi.sessions()`, `authApi.revokeSession(id)`, `authApi.signoutAll()`                                                                                                                                                              |
| `withPermission(perm, routes)` (`@/app/route-helpers`) | Wraps a group of routes in a permission guard (in your `routes.tsx`)                                                                                                                                                                   |
| `page(() => import('./pages/X'))`                      | Lazy route loader: `{ path: 'x', lazy: page(() => import('./pages/X')) }`                                                                                                                                                              |

The dictionary works without an account. Home, dictionaries, words, search and the word of the day are
public, and guests see only active dictionaries. Routes that need an account are wrapped in
`withAuth([...])` (`@/app/route-helpers`): guests see `<SignInRequired/>` there. For a single action,
show `<SignInPrompt/>`, as `SaveWordButton` does: the word is saved after sign-in. Pass
`isAuthenticated` as `enabled` to queries for personal data on public pages.

Other GET endpoints are open to any logged-in user, except user data (`/users`, `/user-roles`,
`/user-permissions`), which needs `users:read`. Mutations need
`resource:action` (the full list is in `features/auth/permissions.ts`).

### UI kit: `@/components/ui`

| Component                                                                                                                                                          | Usage                                                                                                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button` (`variant`: primary/secondary/ghost/outline/destructive; `size`: sm/md/lg/icon/icon-sm; `loading`)                                                        | `<Button variant="outline" loading={m.isPending}><Plus />Qo'shish</Button>`                                                                                                             |
| `buttonVariants()`                                                                                                                                                 | `<Link className={buttonVariants({ variant: 'ghost' })}>`                                                                                                                               |
| `Input` (`leftIcon`, `rightSlot`, `invalid`), `Textarea`, `Select` (`options`, `placeholder`), `Checkbox` (`label`, `description`), `Switch` (controlled), `Label` | `<Select placeholder="Tilni tanlang" options={langs.map(l => ({ value: l.id, label: l.title }))} {...register('languageId', { setValueAs: v => v === '' ? undefined : Number(v) })} />` |
| `FormField` (`label`, `error`, `hint`, `required`)                                                                                                                 | `<FormField label="Nomi" required error={errors.title?.message}><Input {...register('title')} /></FormField>`                                                                           |
| `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`                                                                                  | Content blocks                                                                                                                                                                          |
| `Badge` (default/primary/success/warning/destructive/outline)                                                                                                      | `<Badge variant="success">Faol</Badge>`                                                                                                                                                 |
| `Avatar` (`src`, `name`, `size` xs–xl)                                                                                                                             | `<Avatar src={user.profileImage} name="Ali Valiyev" />` (initials when there is no image)                                                                                               |
| `Modal` (`open`, `onClose`, `title`, `description`, `footer`, `size`)                                                                                              | Focus trap, Esc, overlay click                                                                                                                                                          |
| `useConfirm()`                                                                                                                                                     | `if (await confirm({ title: "O'chirilsinmi?", variant: 'destructive', confirmText: "O'chirish" })) …`                                                                                   |
| `ConfirmDialog`                                                                                                                                                    | Controlled version (rarely needed)                                                                                                                                                      |
| `Drawer` (`side`, `title`, `footer`)                                                                                                                               | Side panels (filters, etc.)                                                                                                                                                             |
| `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`, `TabsNav`                                                                                                        | `<TabsNav aria-label="Hisob bo'limlari" items={[{ to: '/profile', label: 'Profil', end: true }, …]} />` for route tabs                                                                  |
| `Table`, `THead`, `TBody`, `TR`, `TH`, `TD`                                                                                                                        | Plain composable table                                                                                                                                                                  |
| `Pagination` (`meta`, `onPageChange`, `onLimitChange?`)                                                                                                            | `<Pagination meta={data?.meta} onPageChange={setPage} />`                                                                                                                               |
| `SearchInput` (debounced, `value`, `onChange`)                                                                                                                     | `<SearchInput value={params.search} onChange={setSearch} />`                                                                                                                            |
| `EmptyState`, `ErrorState`                                                                                                                                         | `<ErrorState error={q.error} onRetry={q.refetch} />`                                                                                                                                    |
| `Spinner`, `Skeleton`, `PageLoader`                                                                                                                                | Loading states                                                                                                                                                                          |
| `PageHeader` (`title`, `description`, `actions`, `back`)                                                                                                           | Every page starts with this                                                                                                                                                             |
| `Menu`, `MenuItem`, `MenuSeparator`, `MenuLabel`                                                                                                                   | Dropdown menu                                                                                                                                                                           |
| `Toaster`                                                                                                                                                          | Already mounted. Use `import { toast } from 'sonner'`                                                                                                                                   |

### Data patterns: `@/components/data`

| Export              | Usage                                                                                                                                                                                        |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ResourceTable<T>`  | `<ResourceTable columns={cols} data={list.data} isLoading={list.isLoading} rowKey={r => r.id} onPageChange={setPage} actions={r => <RowActions …/>} toolbar={<SearchInput …/>} />`           |
| `Column<T>`         | `{ key, header, cell: (row) => ReactNode, className? }`                                                                                                                                      |
| `RowActions`        | `<RowActions onEdit={canEdit ? () => modal.openEdit(r) : undefined} onDelete={…} />`                                                                                                         |
| `ResourceFormModal` | `<ResourceFormModal open schema={zodSchema} defaultValues={…} onSubmit={(dto) => create.mutateAsync(dto)}>{(form) => fields}</ResourceFormModal>`. Server errors show at the top of the form |
| `useCrudModal<T>()` | `{ open, editing, isEdit, openCreate, openEdit(row), close }`                                                                                                                                |
| `FormAlert`         | `<FormAlert message={errors.root?.message} />`                                                                                                                                               |

**Reference implementation:** `src/features/taxonomy/pages/LanguagesPage.tsx`. Copy it.

### Lib: `@/lib/*`

| Export                                                                                                                         | Usage                                                                                                              |
| ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| `cn(...)`                                                                                                                      | Class merging                                                                                                      |
| `useListParams({ limit })` (`@/lib/useListParams`)                                                                             | `{ params: { page, limit, search }, setPage, setLimit, setSearch, getFilter, setFilter }`, stored in the URL query |
| `useDebounce(value, ms)`                                                                                                       | Debounced value                                                                                                    |
| `maxMsg`, `optionalText(max)`, `requiredId(msg)` (`@/lib/zod-helpers`)                                                         | zod pieces: `description: optionalText(1000)` ('' → `null`), `languageId: requiredId('Tilni tanlang')`             |
| `formatDate`, `formatDateTime`, `toDateInputValue`, `isNotFutureDate`, `fullName`, `initials`, `formatNumber` (`@/lib/format`) | `formatDate(user.birthDate)` → `31-yanvar, 2000`                                                                   |
| `storage.get/set/remove` (`@/lib/storage`)                                                                                     | Safe localStorage (try/catch)                                                                                      |
| `useTheme()` (`@/lib/theme`)                                                                                                   | `{ theme, resolvedTheme, setTheme, toggleTheme }`                                                                  |
| `NavItem` (`@/components/layout/nav-types`)                                                                                    | `{ to, label, icon, section: 'main'\|'taxonomy'\|'account'\|'admin', order?, perm?, permMode?, end? }`             |
| `ComingSoon` (`@/components/layout/ComingSoon`)                                                                                | Placeholder page                                                                                                   |

### Conventions

- **Language:** all UI text is Uzbek (Latin script): buttons, toasts, validation messages, empty states.
  Common words: Qo'shish, Saqlash, Tahrirlash, O'chirish, Bekor qilish, Qidirish…, Yuklanmoqda…,
  Hech narsa topilmadi, Ruxsat yo'q.
- **Permission keys:** `resource:action`, the `PermissionKey` type (e.g. `words:create`,
  `meaning-properties:delete`). Hide buttons with `<Can>` / `hasPermission`; the backend
  still checks them (403 → toast).
- **Query keys:** `[resource, 'list', query]`, `[resource, 'detail', id]`, `['auth', 'me']`,
  `['auth', 'sessions']`. Custom queries must start with the resource name (e.g.
  `['words', 'search', q]`) so mutation invalidation clears them too.
- **Forms:** react-hook-form + zod. The schema lives in `features/<x>/schemas.ts` and mirrors the
  backend DTO limits (maxLength and so on; see `docs/openapi.json`). Use
  `useForm({ resolver: zodResolver(schema) })` (resolvers v5 infers input and output types). Numeric
  selects use `setValueAs`; booleans use `Controller` + `Switch`/`Checkbox`. Server errors go through
  `setError('root', …)` + `<FormAlert>` (ResourceFormModal does this for you; pair it with
  `useCreate({ silentError: true })`).
- **Lists:** `useListParams` + `xxxHooks.useList(params)` + `ResourceTable`. `limit` ≤ 100.
  For dropdown options use `useList({ limit: 100 })`.
- **File naming:** pages are `pages/PascalCasePage.tsx` with `export default`; components are
  `PascalCase.tsx` with named exports; hooks and utils are `camelCase.ts`. A `.tsx` file exports only
  components (react-refresh lint rule). Put constants, contexts and hooks in a separate `.ts` file.
- **Imports:** use the `@/` alias. Import another feature only through its public entry point
  (`@/features/auth` or `@/features/auth/useAuth`, etc.), never its internal pages.
- **Styling:** Tailwind with design tokens only (`bg-surface`, `text-muted-foreground`, `border-border`,
  `bg-primary-soft`, `text-destructive`…), no hard-coded colors. Use the `headword` class (serif) for
  headwords. Cards are `rounded-xl border`, and the spacing rhythm is 8px (`gap-2/4/6/8`).
  Layouts must work down to 360px width and in dark mode.
- **Before finishing:** run `npm run lint` and `npm run build`; both must pass.
