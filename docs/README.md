# Frontend Lab – Docs

Every page here is also shown in the app (Roadmap, Interview and Components menus). Back to the [project README](../README.md).

Start with the [Introduction](introduction.md): every feature and why the repo is useful.

## Folders

| Folder | What is in it |
| --- | --- |
| [roadmap/](roadmap/) | The learning path: overview + 17 phases, basic to production ready |
| [guides/](guides/) | Reference guides for every project (structure, conventions, auth, API, security, deploy…) |
| [interview/](interview/) | 157 interview questions with answers, by topic, for experienced developers |
| [projects/](projects/) | Notes on the multi-step form and the data table |
| [components/](components/) | One feature checklist per component built in the lab |

## Roadmap

| File | Phase |
| --- | --- |
| [00-overview.md](roadmap/00-overview.md) | Overview |
| [01-react-core.md](roadmap/01-react-core.md) | React core & rendering |
| [02-typescript-react.md](roadmap/02-typescript-react.md) | TypeScript for React |
| [03-tailwind-design-system.md](roadmap/03-tailwind-design-system.md) | Tailwind & design system |
| [04-component-patterns.md](roadmap/04-component-patterns.md) | Component patterns & a11y widgets |
| [05-forms.md](roadmap/05-forms.md) | Forms |
| [06-state-management.md](roadmap/06-state-management.md) | State management |
| [07-data-fetching.md](roadmap/07-data-fetching.md) | Data fetching & APIs |
| [08-routing-architecture.md](roadmap/08-routing-architecture.md) | Routing & app architecture |
| [09-auth-security.md](roadmap/09-auth-security.md) | Auth & security |
| [10-browser-platform.md](roadmap/10-browser-platform.md) | Browser & web platform |
| [11-performance.md](roadmap/11-performance.md) | Performance |
| [12-accessibility.md](roadmap/12-accessibility.md) | Accessibility |
| [13-testing-quality.md](roadmap/13-testing-quality.md) | Testing & quality |
| [14-tooling-devops.md](roadmap/14-tooling-devops.md) | Tooling, CI/CD & deploy |
| [15-production-readiness.md](roadmap/15-production-readiness.md) | Production readiness |
| [16-advanced.md](roadmap/16-advanced.md) | Advanced topics |
| [17-capstone-projects.md](roadmap/17-capstone-projects.md) | Capstone projects |

## Guides

| File | Guide | About |
| --- | --- | --- |
| [folder-structure.md](guides/folder-structure.md) | Folder Structure | Production folder structure for a React + TypeScript + Tailwind app: the target layout, the rules that keep it reusable, naming conventions and how to add things |
| [new-project.md](guides/new-project.md) | Start a New Project | Step by step, from an empty folder to a production launch |
| [coding-conventions.md](guides/coding-conventions.md) | Coding Conventions | How we write code, so every file looks like one person wrote it and reviews focus on logic, not style |
| [design-tokens.md](guides/design-tokens.md) | Design Tokens & Theming | One set of named values (colors, type, spacing, radius, shadows) that every component uses, so a whole app can be rebranded or switched to dark mode without touching components |
| [hooks.md](guides/hooks.md) | Hooks | The hooks every React project needs, why each one is needed, and the code |
| [ui-components.md](guides/ui-components.md) | UI Components | The reusable, business-free components every project needs, grouped by purpose |
| [pages.md](guides/pages.md) | Pages | Every page a production app usually needs, grouped by area |
| [auth-flows.md](guides/auth-flows.md) | Auth Flows | How the auth screens connect, step by step: sign in, staying signed in, sign out, sign up, password reset, two-factor, invites and route guards |
| [api-integration.md](guides/api-integration.md) | API Integration | How the frontend talks to the backend: one client, typed errors, auth refresh, server state with TanStack Query, uploads, downloads and mocking |
| [error-handling.md](guides/error-handling.md) | Error Handling | How a production frontend catches, shows, reports and recovers from errors |
| [responsive-design.md](guides/responsive-design.md) | Responsive Design | Make every page work on every device: small phones, large phones, tablets, laptops, wide desktops and TVs, with touch, mouse, keyboard and zoom |
| [security-checklist.md](guides/security-checklist.md) | Security Checklist | Check before every launch and after big changes |
| [deployment.md](guides/deployment.md) | Deployment & Hosting | From `npm run build` to users: environments, hosting options, SPA routing, caching, security headers, CI/CD and rollbacks |
| [decisions.md](guides/decisions.md) | Decisions | Common technical choices, with when to pick which |
| [file-upload-engine.md](guides/file-upload-engine.md) | File Upload Engine – Notes | Code: `src/lib/files/` (no UI, used by every upload component) |

## Interview

| File | Topic |
| --- | --- |
| [01-javascript-typescript.md](interview/01-javascript-typescript.md) | JavaScript & TypeScript |
| [02-react-core.md](interview/02-react-core.md) | React Core |
| [03-react-advanced.md](interview/03-react-advanced.md) | React Advanced & Performance |
| [04-state-data.md](interview/04-state-data.md) | State & Data Fetching |
| [05-browser-platform.md](interview/05-browser-platform.md) | Browser & Web Platform |
| [06-css-responsive.md](interview/06-css-responsive.md) | CSS, Tailwind & Responsive Design |
| [07-accessibility.md](interview/07-accessibility.md) | Accessibility |
| [08-security.md](interview/08-security.md) | Security |
| [09-testing-quality.md](interview/09-testing-quality.md) | Testing & Code Quality |
| [10-architecture-system-design.md](interview/10-architecture-system-design.md) | Architecture & System Design |
| [11-experience-leadership.md](interview/11-experience-leadership.md) | Experience & Leadership |

## Projects

| File | Project |
| --- | --- |
| [data-table.md](projects/data-table.md) | Data Table |
| [multi-step-form.md](projects/multi-step-form.md) | Multi-step Form |

## Components (207)

Feature checklist of every component built in `frontend-lab` (code path at the top of each file).

[Add Certification Button](components/add-certification-button.md), [Add Experience Button](components/add-experience-button.md), [Add Skill Button](components/add-skill-button.md), [Alert](components/alert.md), [Autocomplete](components/autocomplete.md), [Avatar Upload](components/avatar-upload.md), [Badge](components/badge.md), [Bulk Action Bar](components/bulk-action-bar.md), [Button Group](components/button-group.md), [Button](components/button.md), [Card Actions](components/card-actions.md), [Card](components/card.md), [Career Objective Textarea](components/career-objective-textarea.md), [Career Path Select](components/career-path-select.md), [Certification Card](components/certification-card.md), [Certification Date Range](components/certification-date-range.md), [Certification Form](components/certification-form.md), [Certification List](components/certification-list.md), [Certification Name Input](components/certification-name-input.md), [Certification Upload](components/certification-upload.md), [Checkbox Group](components/checkbox-group.md), [Checkbox](components/checkbox.md), [Choice Chips](components/choice-chips.md), [City Select](components/city-select.md), [Clear Button](components/clear-button.md), [Column Visibility Menu](components/column-visibility-menu.md), [Combobox](components/combobox.md), [Company Autocomplete](components/company-autocomplete.md), [Company Multi Select](components/company-multi-select.md), [Company Type Select](components/company-type-select.md), [Conditional Field](components/conditional-field.md), [Confirm Button](components/confirm-button.md), [Confirmation Dialog](components/confirmation-dialog.md), [Contact Method Selector](components/contact-method-selector.md), [Contract Work Toggle](components/contract-work-toggle.md), [Copy Button](components/copy-button.md), [Country Code Select](components/country-code-select.md), [Country Select](components/country-select.md), [Credential ID Input](components/credential-id-input.md), [Credential URL Input](components/credential-url-input.md), [Currency Input](components/currency-input.md), [Currency Select](components/currency-select.md), [Currently Working Checkbox](components/currently-working-checkbox.md), [Data Table](components/data-table.md), [Date Picker](components/date-picker.md), [Date Range Picker](components/date-range-picker.md), [Density Toggle](components/density-toggle.md), [Department Select](components/department-select.md), [Designation Input](components/designation-input.md), [Dialog / Modal](components/dialog.md), [District Select](components/district-select.md), [Document Preview](components/document-preview.md), [Drag Drop Upload](components/drag-drop-upload.md), [Drawer / Sheet](components/drawer.md), [Dropdown Menu](components/dropdown-menu.md), [Duration Input](components/duration-input.md), [Email Input](components/email-input.md), [Emergency Contact Card](components/emergency-contact-card.md), [Employment Card](components/employment-card.md), [Employment Date Range](components/employment-date-range.md), [Employment Document List](components/employment-document-list.md), [Employment History List](components/employment-history-list.md), [Employment Status Select](components/employment-status-select.md), [Employment Status Selector](components/employment-status-selector.md), [Employment Type Select](components/employment-type-select.md), [Empty State](components/empty-state.md), [Experience Certificate Upload](components/experience-certificate-upload.md), [Experience Input](components/experience-input.md), [Export Button](components/export-button.md), [Facet Filter](components/facet-filter.md), [Field Array](components/field-array.md), [File Action Menu](components/file-action-menu.md), [File Details](components/file-details.md), [File Download Button](components/file-download-button.md), [File Dropzone](components/file-dropzone.md), [File Empty State](components/file-empty-state.md), [File Icon](components/file-icon.md), [File Input](components/file-input.md), [File Name Display](components/file-name-display.md), [File Picker](components/file-picker.md), [File Preview](components/file-preview.md), [File Remove Button](components/file-remove-button.md), [File Rename Input](components/file-rename-input.md), [File Replace Button](components/file-replace-button.md), [File Size Display](components/file-size-display.md), [File Thumbnail](components/file-thumbnail.md), [File Type Badge](components/file-type-badge.md), [File Upload Button](components/file-upload-button.md), [File Upload Zone](components/file-upload-zone.md), [File Upload](components/file-upload.md), [Filter Chips](components/filter-chips.md), [Form Field](components/form-field.md), [Form Message](components/form-message.md), [Form Section](components/form-section.md), [Freelance Work Toggle](components/freelance-work-toggle.md), [GitHub Profile Input](components/github-profile-input.md), [Government ID Type Select](components/government-id-type-select.md), [Icon Addon](components/icon-addon.md), [Image Cropper](components/image-cropper.md), [Image Preview](components/image-preview.md), [Immediate Joiner Toggle](components/immediate-joiner-toggle.md), [Industry Multi Select](components/industry-multi-select.md), [Input Group](components/input-group.md), [Input](components/input.md), [International Opportunity Toggle](components/international-opportunity-toggle.md), [Issuer Input](components/issuer-input.md), [Job Level Select](components/job-level-select.md), [Job Role Select](components/job-role-select.md), [Job Title Input](components/job-title-input.md), [Joining Date Picker](components/joining-date-picker.md), [Language List](components/language-list.md), [Language Multi Select](components/language-multi-select.md), [Language Proficiency Card](components/language-proficiency-card.md), [Language Proficiency Select](components/language-proficiency-select.md), [Language Select](components/language-select.md), [Last Working Date Picker](components/last-working-date-picker.md), [LinkedIn Profile Input](components/linkedin-profile-input.md), [Locality Autocomplete](components/locality-autocomplete.md), [Location Autocomplete](components/location-autocomplete.md), [Location Multi Select](components/location-multi-select.md), [Multi Select](components/multi-select.md), [Multiple File Upload](components/multiple-file-upload.md), [Negotiable Toggle](components/negotiable-toggle.md), [Notice Period Input](components/notice-period-input.md), [Notice Period Select](components/notice-period-select.md), [Notice Period Unit Select](components/notice-period-unit-select.md), [Number Input](components/number-input.md), [Offer Letter Upload](components/offer-letter-upload.md), [Overtime Availability Toggle](components/overtime-availability-toggle.md), [Password Input](components/password-input.md), [PDF Preview](components/pdf-preview.md), [Phone Input](components/phone-input.md), [Popover](components/popover.md), [Portfolio Input](components/portfolio-input.md), [Postal Code Input](components/postal-code-input.md), [Progress Bar](components/progress-bar.md), [Progress Circle](components/progress-circle.md), [Progress Indicator](components/progress-indicator.md), [Radio Group](components/radio-group.md), [Range Slider](components/range-slider.md), [Rating Selector](components/rating-selector.md), [Relationship Select](components/relationship-select.md), [Relieving Letter Upload](components/relieving-letter-upload.md), [Relocation Preference](components/relocation-preference.md), [Relocation Toggle](components/relocation-toggle.md), [Remote Availability Toggle](components/remote-availability-toggle.md), [Remove Certification Button](components/remove-certification-button.md), [Remove Experience Button](components/remove-experience-button.md), [Remove Skill Button](components/remove-skill-button.md), [Repeatable Employment Section](components/repeatable-employment-section.md), [Repeatable Skill Section](components/repeatable-skill-section.md), [Rich Text Editor](components/rich-text-editor.md), [Salary Display](components/salary-display.md), [Salary Input](components/salary-input.md), [Salary Period Select](components/salary-period-select.md), [Salary Range Input](components/salary-range-input.md), [Salary Type Select](components/salary-type-select.md), [Search Input](components/search-input.md), [Searchable Dropdown](components/searchable-dropdown.md), [Select](components/select.md), [Serving Notice Toggle](components/serving-notice-toggle.md), [Shift Preference Select](components/shift-preference-select.md), [Sidebar](components/sidebar.md), [Single File Upload](components/single-file-upload.md), [Skeleton](components/skeleton.md), [Skill Card](components/skill-card.md), [Skill Category Select](components/skill-category-select.md), [Skill Level Selector](components/skill-level-selector.md), [Skill List](components/skill-list.md), [Skill Multi Select](components/skill-multi-select.md), [Skill Proficiency Select](components/skill-proficiency-select.md), [Skill Selector](components/skill-selector.md), [Skill Tag Input](components/skill-tag-input.md), [Social Profile Input](components/social-profile-input.md), [Spinner](components/spinner.md), [State Select](components/state-select.md), [Stepper](components/stepper.md), [Switch](components/switch.md), [Table Pagination](components/table-pagination.md), [Table Search](components/table-search.md), [Tag Input](components/tag-input.md), [Tag](components/tag.md), [Textarea](components/textarea.md), [Toast](components/toast.md), [Toggle](components/toggle.md), [Tooltip](components/tooltip.md), [Travel Percentage Input](components/travel-percentage-input.md), [Travel Preference Select](components/travel-preference-select.md), [Upload Cancel Button](components/upload-cancel-button.md), [Upload Error](components/upload-error.md), [Upload Loading](components/upload-loading.md), [Upload Progress Bar](components/upload-progress-bar.md), [Upload Progress](components/upload-progress.md), [Upload Queue](components/upload-queue.md), [Upload Retry Button](components/upload-retry-button.md), [Upload Status](components/upload-status.md), [Upload Success](components/upload-success.md), [Uploaded File Card](components/uploaded-file-card.md), [Uploaded File List](components/uploaded-file-list.md), [URL Input](components/url-input.md), [URL Preview](components/url-preview.md), [URL Validation Indicator](components/url-validation-indicator.md), [Verification Badge](components/verification-badge.md), [Weekend Availability Toggle](components/weekend-availability-toggle.md), [Work Location Input](components/work-location-input.md), [Work Mode Selector](components/work-mode-selector.md), [Years Experience Input](components/years-experience-input.md)

## Rule

Measure progress by what you can build without a tutorial: a complex form, a data table, a modal system, a component library, API integration and a responsive layout.
