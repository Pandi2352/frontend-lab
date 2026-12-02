# Multi-step Form

Goal: one complete form with 50+ fields and every form feature, built step by step.
Code: `src/features/forms/multi-step-form/` · Page: Forms → Multi-step Form

## Fields (about 140 – goal of 50 passed)
- First name – Input
- Last name – Input
- Date of birth – DatePicker (18+, opens on years, shows age)
- Gender – RadioGroup
- Nationality – Select (search all countries)
- Blood group – Select (optional, clearable, no search)
- About me – Textarea (20 to 500 characters, grows with text)
- Email – EmailInput (domain suggestions, typo help)
- Country code – CountryCodeSelect (India by default)
- Phone – PhoneInput (formats per country, paste +code switches country)
- Preferred contact method – ContactMethodSelector
- Emergency contact: name – Input
- Emergency contact: relationship – RelationshipSelect (with Other)
- Emergency contact: code + phone – CountryCodeSelect + PhoneInput
- (Up to 2 emergency contacts – EmergencyContactCard + useFieldArray)
- Address type – ChoiceChips with icons (Home, Work, Other)
- Country – CountrySelect
- State – StateSelect (loads per country)
- District – DistrictSelect (India only, loads per state)
- City – CitySelect (loads per district, any town can be typed)
- PIN / postal code – PostalCodeInput (lookup fills the address)
- Area / locality – LocalityAutocomplete (suggestion fills the PIN)
- Address line 1 – Input
- Address line 2 – Input (optional)
- Landmark – Input (optional, counter)
- Education level – Select
- Qualification – Select with search (filtered by level)
- Degree – Select (college levels)
- Specialization / major – Combobox (suggestions per qualification)
- Institution name – Autocomplete (picking fills the university)
- University / board – Autocomplete
- Study mode – RadioGroup
- Course type – Select (college levels)
- Country of study – CountrySelect
- Education start date – DatePicker
- Completion date – DatePicker (expected dates allowed, duration shown)
- Grading system – Select
- Percentage / CGPA / grade – NumberInput or grade Select (by grading system)
- Backlogs – NumberInput (college levels)
- Education certificate – FileUpload (PDF / JPG / PNG, 5 MB)
- Employment status – EmploymentStatusSelector
- Company name – CompanyAutocomplete
- Designation – DesignationInput
- Department – DepartmentSelect
- Employment type – EmploymentTypeSelect
- Work location – WorkLocationInput
- Work mode – WorkModeSelector
- Joining date / currently working / last working date – EmploymentDateRange
- Job responsibilities – RichTextEditor (Quill)
- Previous company + designation + dates – EmploymentCard in RepeatableEmploymentSection (up to 3)
- Total experience – DurationInput (suggested from job dates)
- Notice period – NoticePeriodSelect
- Currency – CurrencySelect
- Current / last salary – SalaryInput
- Expected salary – SalaryInput (+% over current)
- Experience certificate, offer letter, relieving letter – document uploads

### Skills step
- Technical skills – SkillTagInput (required)
- Programming languages, frameworks, databases, tools, cloud, DevOps – SkillMultiSelect ×6
- Skill details: skill, category, proficiency, years – SkillCard in RepeatableSkillSection (no duplicates)
- Soft skills: communication, leadership, teamwork, problem solving, time management, critical thinking – RatingSelector ×6
- Languages: language + speaking / reading / writing – LanguageList with LanguageProficiencyCard (no duplicates)
- Certifications: name, issuer, credential ID, URL, issue / expiry (or none), document – CertificationCard + CertificationForm
- Portfolio, GitHub, LinkedIn, website, other profile – URL inputs with checks and preview

### Preferences step
- Roles (JobRoleSelect), title, department, industries, employment types (CheckboxGroup), work modes (ChoiceChips), level, company type, companies
- Country / state / city (reused location selects), more locations, work location, relocation (+ RelocationPreference), travel (+ percentage), international
- Currency, period (hourly / monthly / yearly), current, expected, min–max range, CTC / gross / net, negotiable, summary (SalaryDisplay)
- Employment status (same field as Work), immediate joiner, notice period or custom notice, serving notice (+ date range), available from, earliest joining
- Career objective, career path, shifts (+ preferred shift), weekends, overtime, contract, freelance, remote

### Documents step (last step)
- Resume / CV (required) – SingleFileUpload, PDF / DOC / DOCX, 1 KB–5 MB, uploads right away
- Cover letter – FileUploadButton · Career summary – FileInput · Portfolio documents – FileUpload (multiple, images compressed)
- Experience / offer / relieving letter – moved here from Work (shown by employment status)
- Salary slips – MultipleFileUpload (3 PDFs)
- 10th, 12th, diploma, degree, postgraduate certificates – SingleFileUpload, shown by education level
- Mark sheets – MultipleFileUpload (12 files, 40 MB total, compressed) · Transcripts – DragDropUpload (ordered)
- Technical, professional, internship, achievement certificates – MultipleFileUpload · Training certificates – FileUploadZone
- Profile photo – AvatarUpload (moved here from Personal) · Government ID type – GovernmentIdTypeSelect + ID document – FilePicker (browse / camera / paste)
- Address proof – SingleFileUpload · Other supporting documents – FileUploadZone
- Password – PasswordInput

## Steps
- Personal – first name, last name, date of birth, gender, nationality, blood group, about me
- Contact – email (+ verify), country code, phone (+ verify), contact method, emergency contacts
- Address – type, country, state, district, city, PIN, locality, lines 1 and 2, landmark
- Education – level, qualification, degree, major, institution, university, mode, course type, country, dates, grading, score, backlogs
- Work – status, current / last job, dates, responsibilities, previous jobs, experience
- Skills – technical skills, skill details, soft skills, languages, certifications, profiles (profile strength bar)
- Preferences – job, location, salary, availability, career
- Account – password
- Documents – resume, career, education, professional and identity documents, Submit
- After Submit – the submitted data as JSON (copy / download); files as name, size, type, upload status and URL

## Features done
- React Hook Form with `FormProvider`
- `Controller` for fields that give a value instead of an event (DatePicker)
- First check when leaving a field, or on Next / Submit
- After that the field is checked live on every key press: error comes back when a rule breaks, goes away when it is met
- Error message below each field
- Placeholder on every field: "Enter your …"
- Required, min length, pattern, custom validation
- Cross-field rules between start and end date:
  past and future dates allowed, start after DOB, at least 14 on the start date,
  start before end, end after start (not same day), period max 50 years
- Changing one date re-checks the other (only if it has a value)
- Dependent dropdowns: country > state > district > city > locality, each loads from a mock API
- Changing a parent empties the fields below it
- PIN lookup fills empty address parts, asks before changing picked ones
- PIN must belong to the chosen state (India)
- Education: level filters qualifications, qualification gives major suggestions
- School levels relabel fields (School name, Board) and hide college-only fields
- Grading system changes the score field (%, / 10, / 4, letter grade) and clears the old score
- Education dates checked against date of birth; completion can be an expected future date
- Work: employment status shows / hides job fields and clears the ones that no longer apply
- Joining at 14 or older, not in the future; last working date after joining
- Previous jobs must end before the current job started
- Total experience suggested from all job dates (overlaps counted once), can't exceed time since age 14
- Expected salary shows the % change over the current salary
- Steps after the first load when reached (lazy), so Quill loads only on the Work step
- Skills: duplicates blocked (skill details, languages), category filled from the skill catalog, proficiency required per skill
- Certifications: issue date not in the future and after DOB, expiry after issue unless "does not expire", credential URL checked
- Profiles: GitHub / LinkedIn must be profile links on the right site; http is a warning
- Preferences: conditional fields (relocation, travel %, custom notice, serving notice dates, preferred shift) clear their values when hidden
- Salary: min ≤ max, expected inside the range
- Availability: joining date suggested from notice (immediate = today, serving = day after last working day), earliest ≤ available from
- Calendars block impossible dates, so most errors can't even happen
- Duration shown below the end date, e.g. "2 years, 3 months"
- Step validation – Next checks only this step's fields
- Focus moves to the first invalid field
- Enter key goes to the next step (no early submit)
- Stepper: done, current, upcoming
- Click a finished step to go back
- Values kept when moving between steps
- Focus moves to the step title on step change
- Layout: vertical stepper on the left (sticky) + form at a fixed max width; phones get "Step 3 of 9" with a bar
- Documents: uploads run while you fill the step; Next / Submit wait until every upload is done, and failed or paused ones must be retried or removed
- Leaving the Documents step pauses running uploads (Resume when back)
- Identity documents optional with a privacy note; ID document required only once an ID type is picked
- Submit shows the JSON (dates as YYYY-MM-DD, password hidden)
- Submit loading state, no double submit
- Success screen with Start over

## How to add a field
- Add it to `MultiStepFormValues` and `defaultValues` – `formTypes.ts`
- Add it to a step's `fields` and to `fieldLabels` – `steps.ts`
- Render it in the step component – `components/steps/`
- New step: add to `steps`, `StepId` and `stepContent` in `MultiStepFormPage.tsx`
