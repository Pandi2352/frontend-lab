import { Navigate, createBrowserRouter } from 'react-router-dom'
import { AppLayout } from '@/layouts/AppLayout'
import { ComponentsPage } from '@/pages/ComponentsPage'
import { ComponentPlaceholderPage } from '@/pages/ComponentPlaceholderPage'
import { NotFoundPage } from '@/pages/NotFoundPage'

/*
  Pages load only when opened (code splitting), so the first load stays small.
  To add a component page, add a line above "components/:slug":
    { path: 'components/input', lazy: () => import('@/features/input/InputPage').then((m) => ({ Component: m.InputPage })) },
  Exact paths always win over ":slug", so the placeholder is replaced.
*/
export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/introduction" replace /> },
      {
        path: 'introduction',
        lazy: () => import('@/features/introduction/IntroductionPage').then((m) => ({ Component: m.IntroductionPage })),
      },
      { path: 'roadmap', element: <Navigate to="/roadmap/new-project" replace /> },
      {
        path: 'roadmap/hooks',
        lazy: () => import('@/features/roadmap/HooksPage').then((m) => ({ Component: m.HooksPage })),
      },
      { path: 'interview', element: <Navigate to="/interview/javascript-typescript" replace /> },
      {
        path: 'interview/:slug',
        lazy: () => import('@/features/interview/InterviewPage').then((m) => ({ Component: m.InterviewPage })),
      },
      {
        path: 'roadmap/:slug',
        lazy: () => import('@/features/roadmap/RoadmapPage').then((m) => ({ Component: m.RoadmapPage })),
      },
      {
        path: 'forms/multi-step',
        lazy: () => import('@/features/forms/multi-step-form/MultiStepFormPage').then((m) => ({ Component: m.MultiStepFormPage })),
      },
      { path: 'components', element: <ComponentsPage /> },
      { path: 'components/button', lazy: () => import('@/features/button/ButtonPage').then((m) => ({ Component: m.ButtonPage })) },
      { path: 'components/input', lazy: () => import('@/features/input/InputPage').then((m) => ({ Component: m.InputPage })) },
      {
        path: 'components/password-input',
        lazy: () => import('@/features/password-input/PasswordInputPage').then((m) => ({ Component: m.PasswordInputPage })),
      },
      {
        path: 'components/search-input',
        lazy: () => import('@/features/search-input/SearchInputPage').then((m) => ({ Component: m.SearchInputPage })),
      },
      {
        path: 'components/date-picker',
        lazy: () => import('@/features/date-picker/DatePickerPage').then((m) => ({ Component: m.DatePickerPage })),
      },
      { path: 'components/checkbox', lazy: () => import('@/features/checkbox/CheckboxPage').then((m) => ({ Component: m.CheckboxPage })) },
      {
        path: 'components/radio-group',
        lazy: () => import('@/features/radio-group/RadioGroupPage').then((m) => ({ Component: m.RadioGroupPage })),
      },
      {
        path: 'components/choice-chips',
        lazy: () => import('@/features/choice-chips/ChoiceChipsPage').then((m) => ({ Component: m.ChoiceChipsPage })),
      },
      { path: 'components/select', lazy: () => import('@/features/select/SelectPage').then((m) => ({ Component: m.SelectPage })) },
      {
        path: 'components/multi-select',
        lazy: () => import('@/features/multi-select/MultiSelectPage').then((m) => ({ Component: m.MultiSelectPage })),
      },
      { path: 'components/textarea', lazy: () => import('@/features/textarea/TextareaPage').then((m) => ({ Component: m.TextareaPage })) },
      {
        path: 'components/file-upload',
        lazy: () => import('@/features/file-upload/FileUploadPage').then((m) => ({ Component: m.FileUploadPage })),
      },
      {
        path: 'components/avatar-upload',
        lazy: () => import('@/features/avatar-upload/AvatarUploadPage').then((m) => ({ Component: m.AvatarUploadPage })),
      },
      {
        path: 'components/image-cropper',
        lazy: () => import('@/features/image-cropper/ImageCropperPage').then((m) => ({ Component: m.ImageCropperPage })),
      },
      {
        path: 'components/email-input',
        lazy: () => import('@/features/email-input/EmailInputPage').then((m) => ({ Component: m.EmailInputPage })),
      },
      {
        path: 'components/phone-input',
        lazy: () => import('@/features/phone-input/PhoneInputPage').then((m) => ({ Component: m.PhoneInputPage })),
      },
      {
        path: 'components/country-code-select',
        lazy: () => import('@/features/country-code-select/CountryCodeSelectPage').then((m) => ({ Component: m.CountryCodeSelectPage })),
      },
      {
        path: 'components/contact-method-selector',
        lazy: () => import('@/features/contact-method-selector/ContactMethodSelectorPage').then((m) => ({ Component: m.ContactMethodSelectorPage })),
      },
      {
        path: 'components/relationship-select',
        lazy: () => import('@/features/relationship-select/RelationshipSelectPage').then((m) => ({ Component: m.RelationshipSelectPage })),
      },
      {
        path: 'components/emergency-contact-card',
        lazy: () => import('@/features/emergency-contact-card/EmergencyContactCardPage').then((m) => ({ Component: m.EmergencyContactCardPage })),
      },
      {
        path: 'components/icon-addon',
        lazy: () => import('@/features/icon-addon/IconAddonPage').then((m) => ({ Component: m.IconAddonPage })),
      },
      {
        path: 'components/copy-button',
        lazy: () => import('@/features/copy-button/CopyButtonPage').then((m) => ({ Component: m.CopyButtonPage })),
      },
      {
        path: 'components/clear-button',
        lazy: () => import('@/features/clear-button/ClearButtonPage').then((m) => ({ Component: m.ClearButtonPage })),
      },
      {
        path: 'components/verification-badge',
        lazy: () => import('@/features/verification-badge/VerificationBadgePage').then((m) => ({ Component: m.VerificationBadgePage })),
      },
      {
        path: 'components/spinner',
        lazy: () => import('@/features/spinner/SpinnerPage').then((m) => ({ Component: m.SpinnerPage })),
      },
      {
        path: 'components/button-group',
        lazy: () => import('@/features/button-group/ButtonGroupPage').then((m) => ({ Component: m.ButtonGroupPage })),
      },
      {
        path: 'components/confirm-button',
        lazy: () => import('@/features/confirm-button/ConfirmButtonPage').then((m) => ({ Component: m.ConfirmButtonPage })),
      },
      {
        path: 'components/stepper',
        lazy: () => import('@/features/stepper/StepperPage').then((m) => ({ Component: m.StepperPage })),
      },
      {
        path: 'components/sidebar',
        lazy: () => import('@/features/sidebar/SidebarPage').then((m) => ({ Component: m.SidebarPage })),
      },
      {
        path: 'components/country-select',
        lazy: () => import('@/features/country-select/CountrySelectPage').then((m) => ({ Component: m.CountrySelectPage })),
      },
      {
        path: 'components/state-select',
        lazy: () => import('@/features/state-select/StateSelectPage').then((m) => ({ Component: m.StateSelectPage })),
      },
      {
        path: 'components/district-select',
        lazy: () => import('@/features/district-select/DistrictSelectPage').then((m) => ({ Component: m.DistrictSelectPage })),
      },
      {
        path: 'components/city-select',
        lazy: () => import('@/features/city-select/CitySelectPage').then((m) => ({ Component: m.CitySelectPage })),
      },
      {
        path: 'components/postal-code-input',
        lazy: () => import('@/features/postal-code-input/PostalCodeInputPage').then((m) => ({ Component: m.PostalCodeInputPage })),
      },
      {
        path: 'components/locality-autocomplete',
        lazy: () => import('@/features/locality-autocomplete/LocalityAutocompletePage').then((m) => ({ Component: m.LocalityAutocompletePage })),
      },
      {
        path: 'components/number-input',
        lazy: () => import('@/features/number-input/NumberInputPage').then((m) => ({ Component: m.NumberInputPage })),
      },
      {
        path: 'components/combobox',
        lazy: () => import('@/features/combobox/ComboboxPage').then((m) => ({ Component: m.ComboboxPage })),
      },
      {
        path: 'components/autocomplete',
        lazy: () => import('@/features/autocomplete/AutocompletePage').then((m) => ({ Component: m.AutocompletePage })),
      },
      {
        path: 'components/employment-status-selector',
        lazy: () => import('@/features/employment-status-selector/EmploymentStatusSelectorPage').then((m) => ({ Component: m.EmploymentStatusSelectorPage })),
      },
      {
        path: 'components/employment-type-select',
        lazy: () => import('@/features/employment-type-select/EmploymentTypeSelectPage').then((m) => ({ Component: m.EmploymentTypeSelectPage })),
      },
      {
        path: 'components/department-select',
        lazy: () => import('@/features/department-select/DepartmentSelectPage').then((m) => ({ Component: m.DepartmentSelectPage })),
      },
      {
        path: 'components/company-autocomplete',
        lazy: () => import('@/features/company-autocomplete/CompanyAutocompletePage').then((m) => ({ Component: m.CompanyAutocompletePage })),
      },
      {
        path: 'components/designation-input',
        lazy: () => import('@/features/designation-input/DesignationInputPage').then((m) => ({ Component: m.DesignationInputPage })),
      },
      {
        path: 'components/work-location-input',
        lazy: () => import('@/features/work-location-input/WorkLocationInputPage').then((m) => ({ Component: m.WorkLocationInputPage })),
      },
      {
        path: 'components/work-mode-selector',
        lazy: () => import('@/features/work-mode-selector/WorkModeSelectorPage').then((m) => ({ Component: m.WorkModeSelectorPage })),
      },
      {
        path: 'components/duration-input',
        lazy: () => import('@/features/duration-input/DurationInputPage').then((m) => ({ Component: m.DurationInputPage })),
      },
      {
        path: 'components/experience-input',
        lazy: () => import('@/features/experience-input/ExperienceInputPage').then((m) => ({ Component: m.ExperienceInputPage })),
      },
      {
        path: 'components/salary-input',
        lazy: () => import('@/features/salary-input/SalaryInputPage').then((m) => ({ Component: m.SalaryInputPage })),
      },
      {
        path: 'components/currency-select',
        lazy: () => import('@/features/currency-select/CurrencySelectPage').then((m) => ({ Component: m.CurrencySelectPage })),
      },
      {
        path: 'components/salary-range-input',
        lazy: () => import('@/features/salary-range-input/SalaryRangeInputPage').then((m) => ({ Component: m.SalaryRangeInputPage })),
      },
      {
        path: 'components/notice-period-select',
        lazy: () => import('@/features/notice-period-select/NoticePeriodSelectPage').then((m) => ({ Component: m.NoticePeriodSelectPage })),
      },
      {
        path: 'components/employment-date-range',
        lazy: () => import('@/features/employment-date-range/EmploymentDateRangePage').then((m) => ({ Component: m.EmploymentDateRangePage })),
      },
      {
        path: 'components/currently-working-checkbox',
        lazy: () => import('@/features/currently-working-checkbox/CurrentlyWorkingCheckboxPage').then((m) => ({ Component: m.CurrentlyWorkingCheckboxPage })),
      },
      {
        path: 'components/employment-card',
        lazy: () => import('@/features/employment-card/EmploymentCardPage').then((m) => ({ Component: m.EmploymentCardPage })),
      },
      {
        path: 'components/employment-history-list',
        lazy: () => import('@/features/employment-history-list/EmploymentHistoryListPage').then((m) => ({ Component: m.EmploymentHistoryListPage })),
      },
      {
        path: 'components/add-experience-button',
        lazy: () => import('@/features/add-experience-button/AddExperienceButtonPage').then((m) => ({ Component: m.AddExperienceButtonPage })),
      },
      {
        path: 'components/remove-experience-button',
        lazy: () => import('@/features/remove-experience-button/RemoveExperienceButtonPage').then((m) => ({ Component: m.RemoveExperienceButtonPage })),
      },
      {
        path: 'components/repeatable-employment-section',
        lazy: () => import('@/features/repeatable-employment-section/RepeatableEmploymentSectionPage').then((m) => ({ Component: m.RepeatableEmploymentSectionPage })),
      },
      {
        path: 'components/experience-certificate-upload',
        lazy: () => import('@/features/experience-certificate-upload/ExperienceCertificateUploadPage').then((m) => ({ Component: m.ExperienceCertificateUploadPage })),
      },
      {
        path: 'components/offer-letter-upload',
        lazy: () => import('@/features/offer-letter-upload/OfferLetterUploadPage').then((m) => ({ Component: m.OfferLetterUploadPage })),
      },
      {
        path: 'components/relieving-letter-upload',
        lazy: () => import('@/features/relieving-letter-upload/RelievingLetterUploadPage').then((m) => ({ Component: m.RelievingLetterUploadPage })),
      },
      {
        path: 'components/employment-document-list',
        lazy: () => import('@/features/employment-document-list/EmploymentDocumentListPage').then((m) => ({ Component: m.EmploymentDocumentListPage })),
      },
      {
        path: 'components/rich-text-editor',
        lazy: () => import('@/features/rich-text-editor/RichTextEditorPage').then((m) => ({ Component: m.RichTextEditorPage })),
      },
      {
        path: 'components/tag',
        lazy: () => import('@/features/tag/TagPage').then((m) => ({ Component: m.TagPage })),
      },
      {
        path: 'components/badge',
        lazy: () => import('@/features/badge/BadgePage').then((m) => ({ Component: m.BadgePage })),
      },
      {
        path: 'components/card',
        lazy: () => import('@/features/card/CardPage').then((m) => ({ Component: m.CardPage })),
      },
      {
        path: 'components/card-actions',
        lazy: () => import('@/features/card-actions/CardActionsPage').then((m) => ({ Component: m.CardActionsPage })),
      },
      {
        path: 'components/empty-state',
        lazy: () => import('@/features/empty-state/EmptyStatePage').then((m) => ({ Component: m.EmptyStatePage })),
      },
      {
        path: 'components/progress-indicator',
        lazy: () => import('@/features/progress-indicator/ProgressIndicatorPage').then((m) => ({ Component: m.ProgressIndicatorPage })),
      },
      {
        path: 'components/confirmation-dialog',
        lazy: () => import('@/features/confirmation-dialog/ConfirmationDialogPage').then((m) => ({ Component: m.ConfirmationDialogPage })),
      },
      {
        path: 'components/salary-display',
        lazy: () => import('@/features/salary-display/SalaryDisplayPage').then((m) => ({ Component: m.SalaryDisplayPage })),
      },
      {
        path: 'components/url-preview',
        lazy: () => import('@/features/url-preview/UrlPreviewPage').then((m) => ({ Component: m.UrlPreviewPage })),
      },
      {
        path: 'components/url-validation-indicator',
        lazy: () => import('@/features/url-validation-indicator/UrlValidationIndicatorPage').then((m) => ({ Component: m.UrlValidationIndicatorPage })),
      },
      {
        path: 'components/switch',
        lazy: () => import('@/features/switch/SwitchPage').then((m) => ({ Component: m.SwitchPage })),
      },
      {
        path: 'components/toggle',
        lazy: () => import('@/features/toggle/TogglePage').then((m) => ({ Component: m.TogglePage })),
      },
      {
        path: 'components/tag-input',
        lazy: () => import('@/features/tag-input/TagInputPage').then((m) => ({ Component: m.TagInputPage })),
      },
      {
        path: 'components/rating-selector',
        lazy: () => import('@/features/rating-selector/RatingSelectorPage').then((m) => ({ Component: m.RatingSelectorPage })),
      },
      {
        path: 'components/checkbox-group',
        lazy: () => import('@/features/checkbox-group/CheckboxGroupPage').then((m) => ({ Component: m.CheckboxGroupPage })),
      },
      {
        path: 'components/range-slider',
        lazy: () => import('@/features/range-slider/RangeSliderPage').then((m) => ({ Component: m.RangeSliderPage })),
      },
      {
        path: 'components/currency-input',
        lazy: () => import('@/features/currency-input/CurrencyInputPage').then((m) => ({ Component: m.CurrencyInputPage })),
      },
      {
        path: 'components/form-section',
        lazy: () => import('@/features/form-section/FormSectionPage').then((m) => ({ Component: m.FormSectionPage })),
      },
      {
        path: 'components/conditional-field',
        lazy: () => import('@/features/conditional-field/ConditionalFieldPage').then((m) => ({ Component: m.ConditionalFieldPage })),
      },
      {
        path: 'components/input-group',
        lazy: () => import('@/features/input-group/InputGroupPage').then((m) => ({ Component: m.InputGroupPage })),
      },
      {
        path: 'components/field-array',
        lazy: () => import('@/features/field-array/FieldArrayPage').then((m) => ({ Component: m.FieldArrayPage })),
      },
      {
        path: 'components/searchable-dropdown',
        lazy: () => import('@/features/searchable-dropdown/SearchableDropdownPage').then((m) => ({ Component: m.SearchableDropdownPage })),
      },
      {
        path: 'components/skill-tag-input',
        lazy: () => import('@/features/skill-tag-input/SkillTagInputPage').then((m) => ({ Component: m.SkillTagInputPage })),
      },
      {
        path: 'components/skill-multi-select',
        lazy: () => import('@/features/skill-multi-select/SkillMultiSelectPage').then((m) => ({ Component: m.SkillMultiSelectPage })),
      },
      {
        path: 'components/skill-selector',
        lazy: () => import('@/features/skill-selector/SkillSelectorPage').then((m) => ({ Component: m.SkillSelectorPage })),
      },
      {
        path: 'components/skill-category-select',
        lazy: () => import('@/features/skill-category-select/SkillCategorySelectPage').then((m) => ({ Component: m.SkillCategorySelectPage })),
      },
      {
        path: 'components/skill-proficiency-select',
        lazy: () => import('@/features/skill-proficiency-select/SkillProficiencySelectPage').then((m) => ({ Component: m.SkillProficiencySelectPage })),
      },
      {
        path: 'components/skill-level-selector',
        lazy: () => import('@/features/skill-level-selector/SkillLevelSelectorPage').then((m) => ({ Component: m.SkillLevelSelectorPage })),
      },
      {
        path: 'components/years-experience-input',
        lazy: () => import('@/features/years-experience-input/YearsExperienceInputPage').then((m) => ({ Component: m.YearsExperienceInputPage })),
      },
      {
        path: 'components/skill-card',
        lazy: () => import('@/features/skill-card/SkillCardPage').then((m) => ({ Component: m.SkillCardPage })),
      },
      {
        path: 'components/skill-list',
        lazy: () => import('@/features/skill-list/SkillListPage').then((m) => ({ Component: m.SkillListPage })),
      },
      {
        path: 'components/add-skill-button',
        lazy: () => import('@/features/add-skill-button/AddSkillButtonPage').then((m) => ({ Component: m.AddSkillButtonPage })),
      },
      {
        path: 'components/remove-skill-button',
        lazy: () => import('@/features/remove-skill-button/RemoveSkillButtonPage').then((m) => ({ Component: m.RemoveSkillButtonPage })),
      },
      {
        path: 'components/repeatable-skill-section',
        lazy: () => import('@/features/repeatable-skill-section/RepeatableSkillSectionPage').then((m) => ({ Component: m.RepeatableSkillSectionPage })),
      },
      {
        path: 'components/language-select',
        lazy: () => import('@/features/language-select/LanguageSelectPage').then((m) => ({ Component: m.LanguageSelectPage })),
      },
      {
        path: 'components/language-multi-select',
        lazy: () => import('@/features/language-multi-select/LanguageMultiSelectPage').then((m) => ({ Component: m.LanguageMultiSelectPage })),
      },
      {
        path: 'components/language-proficiency-select',
        lazy: () => import('@/features/language-proficiency-select/LanguageProficiencySelectPage').then((m) => ({ Component: m.LanguageProficiencySelectPage })),
      },
      {
        path: 'components/language-proficiency-card',
        lazy: () => import('@/features/language-proficiency-card/LanguageProficiencyCardPage').then((m) => ({ Component: m.LanguageProficiencyCardPage })),
      },
      {
        path: 'components/language-list',
        lazy: () => import('@/features/language-list/LanguageListPage').then((m) => ({ Component: m.LanguageListPage })),
      },
      {
        path: 'components/certification-name-input',
        lazy: () => import('@/features/certification-name-input/CertificationNameInputPage').then((m) => ({ Component: m.CertificationNameInputPage })),
      },
      {
        path: 'components/issuer-input',
        lazy: () => import('@/features/issuer-input/IssuerInputPage').then((m) => ({ Component: m.IssuerInputPage })),
      },
      {
        path: 'components/credential-id-input',
        lazy: () => import('@/features/credential-id-input/CredentialIdInputPage').then((m) => ({ Component: m.CredentialIdInputPage })),
      },
      {
        path: 'components/credential-url-input',
        lazy: () => import('@/features/credential-url-input/CredentialUrlInputPage').then((m) => ({ Component: m.CredentialUrlInputPage })),
      },
      {
        path: 'components/certification-date-range',
        lazy: () => import('@/features/certification-date-range/CertificationDateRangePage').then((m) => ({ Component: m.CertificationDateRangePage })),
      },
      {
        path: 'components/certification-upload',
        lazy: () => import('@/features/certification-upload/CertificationUploadPage').then((m) => ({ Component: m.CertificationUploadPage })),
      },
      {
        path: 'components/certification-form',
        lazy: () => import('@/features/certification-form/CertificationFormPage').then((m) => ({ Component: m.CertificationFormPage })),
      },
      {
        path: 'components/certification-card',
        lazy: () => import('@/features/certification-card/CertificationCardPage').then((m) => ({ Component: m.CertificationCardPage })),
      },
      {
        path: 'components/certification-list',
        lazy: () => import('@/features/certification-list/CertificationListPage').then((m) => ({ Component: m.CertificationListPage })),
      },
      {
        path: 'components/add-certification-button',
        lazy: () => import('@/features/add-certification-button/AddCertificationButtonPage').then((m) => ({ Component: m.AddCertificationButtonPage })),
      },
      {
        path: 'components/remove-certification-button',
        lazy: () => import('@/features/remove-certification-button/RemoveCertificationButtonPage').then((m) => ({ Component: m.RemoveCertificationButtonPage })),
      },
      {
        path: 'components/url-input',
        lazy: () => import('@/features/url-input/UrlInputPage').then((m) => ({ Component: m.UrlInputPage })),
      },
      {
        path: 'components/portfolio-input',
        lazy: () => import('@/features/portfolio-input/PortfolioInputPage').then((m) => ({ Component: m.PortfolioInputPage })),
      },
      {
        path: 'components/github-profile-input',
        lazy: () => import('@/features/github-profile-input/GithubProfileInputPage').then((m) => ({ Component: m.GithubProfileInputPage })),
      },
      {
        path: 'components/linkedin-profile-input',
        lazy: () => import('@/features/linkedin-profile-input/LinkedinProfileInputPage').then((m) => ({ Component: m.LinkedinProfileInputPage })),
      },
      {
        path: 'components/social-profile-input',
        lazy: () => import('@/features/social-profile-input/SocialProfileInputPage').then((m) => ({ Component: m.SocialProfileInputPage })),
      },
      {
        path: 'components/job-role-select',
        lazy: () => import('@/features/job-role-select/JobRoleSelectPage').then((m) => ({ Component: m.JobRoleSelectPage })),
      },
      {
        path: 'components/job-title-input',
        lazy: () => import('@/features/job-title-input/JobTitleInputPage').then((m) => ({ Component: m.JobTitleInputPage })),
      },
      {
        path: 'components/industry-multi-select',
        lazy: () => import('@/features/industry-multi-select/IndustryMultiSelectPage').then((m) => ({ Component: m.IndustryMultiSelectPage })),
      },
      {
        path: 'components/job-level-select',
        lazy: () => import('@/features/job-level-select/JobLevelSelectPage').then((m) => ({ Component: m.JobLevelSelectPage })),
      },
      {
        path: 'components/company-type-select',
        lazy: () => import('@/features/company-type-select/CompanyTypeSelectPage').then((m) => ({ Component: m.CompanyTypeSelectPage })),
      },
      {
        path: 'components/company-multi-select',
        lazy: () => import('@/features/company-multi-select/CompanyMultiSelectPage').then((m) => ({ Component: m.CompanyMultiSelectPage })),
      },
      {
        path: 'components/relocation-toggle',
        lazy: () => import('@/features/relocation-toggle/RelocationTogglePage').then((m) => ({ Component: m.RelocationTogglePage })),
      },
      {
        path: 'components/relocation-preference',
        lazy: () => import('@/features/relocation-preference/RelocationPreferencePage').then((m) => ({ Component: m.RelocationPreferencePage })),
      },
      {
        path: 'components/travel-preference-select',
        lazy: () => import('@/features/travel-preference-select/TravelPreferenceSelectPage').then((m) => ({ Component: m.TravelPreferenceSelectPage })),
      },
      {
        path: 'components/travel-percentage-input',
        lazy: () => import('@/features/travel-percentage-input/TravelPercentageInputPage').then((m) => ({ Component: m.TravelPercentageInputPage })),
      },
      {
        path: 'components/international-opportunity-toggle',
        lazy: () => import('@/features/international-opportunity-toggle/InternationalOpportunityTogglePage').then((m) => ({ Component: m.InternationalOpportunityTogglePage })),
      },
      {
        path: 'components/location-multi-select',
        lazy: () => import('@/features/location-multi-select/LocationMultiSelectPage').then((m) => ({ Component: m.LocationMultiSelectPage })),
      },
      {
        path: 'components/location-autocomplete',
        lazy: () => import('@/features/location-autocomplete/LocationAutocompletePage').then((m) => ({ Component: m.LocationAutocompletePage })),
      },
      {
        path: 'components/salary-period-select',
        lazy: () => import('@/features/salary-period-select/SalaryPeriodSelectPage').then((m) => ({ Component: m.SalaryPeriodSelectPage })),
      },
      {
        path: 'components/salary-type-select',
        lazy: () => import('@/features/salary-type-select/SalaryTypeSelectPage').then((m) => ({ Component: m.SalaryTypeSelectPage })),
      },
      {
        path: 'components/negotiable-toggle',
        lazy: () => import('@/features/negotiable-toggle/NegotiableTogglePage').then((m) => ({ Component: m.NegotiableTogglePage })),
      },
      {
        path: 'components/employment-status-select',
        lazy: () => import('@/features/employment-status-select/EmploymentStatusSelectPage').then((m) => ({ Component: m.EmploymentStatusSelectPage })),
      },
      {
        path: 'components/immediate-joiner-toggle',
        lazy: () => import('@/features/immediate-joiner-toggle/ImmediateJoinerTogglePage').then((m) => ({ Component: m.ImmediateJoinerTogglePage })),
      },
      {
        path: 'components/notice-period-input',
        lazy: () => import('@/features/notice-period-input/NoticePeriodInputPage').then((m) => ({ Component: m.NoticePeriodInputPage })),
      },
      {
        path: 'components/notice-period-unit-select',
        lazy: () => import('@/features/notice-period-unit-select/NoticePeriodUnitSelectPage').then((m) => ({ Component: m.NoticePeriodUnitSelectPage })),
      },
      {
        path: 'components/serving-notice-toggle',
        lazy: () => import('@/features/serving-notice-toggle/ServingNoticeTogglePage').then((m) => ({ Component: m.ServingNoticeTogglePage })),
      },
      {
        path: 'components/date-range-picker',
        lazy: () => import('@/features/date-range-picker/DateRangePickerPage').then((m) => ({ Component: m.DateRangePickerPage })),
      },
      {
        path: 'components/joining-date-picker',
        lazy: () => import('@/features/joining-date-picker/JoiningDatePickerPage').then((m) => ({ Component: m.JoiningDatePickerPage })),
      },
      {
        path: 'components/last-working-date-picker',
        lazy: () => import('@/features/last-working-date-picker/LastWorkingDatePickerPage').then((m) => ({ Component: m.LastWorkingDatePickerPage })),
      },
      {
        path: 'components/career-objective-textarea',
        lazy: () => import('@/features/career-objective-textarea/CareerObjectiveTextareaPage').then((m) => ({ Component: m.CareerObjectiveTextareaPage })),
      },
      {
        path: 'components/career-path-select',
        lazy: () => import('@/features/career-path-select/CareerPathSelectPage').then((m) => ({ Component: m.CareerPathSelectPage })),
      },
      {
        path: 'components/shift-preference-select',
        lazy: () => import('@/features/shift-preference-select/ShiftPreferenceSelectPage').then((m) => ({ Component: m.ShiftPreferenceSelectPage })),
      },
      {
        path: 'components/weekend-availability-toggle',
        lazy: () => import('@/features/weekend-availability-toggle/WeekendAvailabilityTogglePage').then((m) => ({ Component: m.WeekendAvailabilityTogglePage })),
      },
      {
        path: 'components/overtime-availability-toggle',
        lazy: () => import('@/features/overtime-availability-toggle/OvertimeAvailabilityTogglePage').then((m) => ({ Component: m.OvertimeAvailabilityTogglePage })),
      },
      {
        path: 'components/contract-work-toggle',
        lazy: () => import('@/features/contract-work-toggle/ContractWorkTogglePage').then((m) => ({ Component: m.ContractWorkTogglePage })),
      },
      {
        path: 'components/freelance-work-toggle',
        lazy: () => import('@/features/freelance-work-toggle/FreelanceWorkTogglePage').then((m) => ({ Component: m.FreelanceWorkTogglePage })),
      },
      {
        path: 'components/remote-availability-toggle',
        lazy: () => import('@/features/remote-availability-toggle/RemoteAvailabilityTogglePage').then((m) => ({ Component: m.RemoteAvailabilityTogglePage })),
      },
      {
        path: 'components/progress-bar',
        lazy: () => import('@/features/progress-bar/ProgressBarPage').then((m) => ({ Component: m.ProgressBarPage })),
      },
      {
        path: 'components/progress-circle',
        lazy: () => import('@/features/progress-circle/ProgressCirclePage').then((m) => ({ Component: m.ProgressCirclePage })),
      },
      {
        path: 'components/tooltip',
        lazy: () => import('@/features/tooltip/TooltipPage').then((m) => ({ Component: m.TooltipPage })),
      },
      {
        path: 'components/popover',
        lazy: () => import('@/features/popover/PopoverPage').then((m) => ({ Component: m.PopoverPage })),
      },
      {
        path: 'components/dropdown-menu',
        lazy: () => import('@/features/dropdown-menu/DropdownMenuPage').then((m) => ({ Component: m.DropdownMenuPage })),
      },
      {
        path: 'components/alert',
        lazy: () => import('@/features/alert/AlertPage').then((m) => ({ Component: m.AlertPage })),
      },
      {
        path: 'components/skeleton',
        lazy: () => import('@/features/skeleton/SkeletonPage').then((m) => ({ Component: m.SkeletonPage })),
      },
      {
        path: 'components/form-field',
        lazy: () => import('@/features/form-field/FormFieldPage').then((m) => ({ Component: m.FormFieldPage })),
      },
      {
        path: 'components/form-message',
        lazy: () => import('@/features/form-message/FormMessagePage').then((m) => ({ Component: m.FormMessagePage })),
      },
      {
        path: 'components/file-input',
        lazy: () => import('@/features/file-input/FileInputPage').then((m) => ({ Component: m.FileInputPage })),
      },
      {
        path: 'components/file-upload-button',
        lazy: () => import('@/features/file-upload-button/FileUploadButtonPage').then((m) => ({ Component: m.FileUploadButtonPage })),
      },
      {
        path: 'components/file-dropzone',
        lazy: () => import('@/features/file-dropzone/FileDropzonePage').then((m) => ({ Component: m.FileDropzonePage })),
      },
      {
        path: 'components/drag-drop-upload',
        lazy: () => import('@/features/drag-drop-upload/DragDropUploadPage').then((m) => ({ Component: m.DragDropUploadPage })),
      },
      {
        path: 'components/file-picker',
        lazy: () => import('@/features/file-picker/FilePickerPage').then((m) => ({ Component: m.FilePickerPage })),
      },
      {
        path: 'components/single-file-upload',
        lazy: () => import('@/features/single-file-upload/SingleFileUploadPage').then((m) => ({ Component: m.SingleFileUploadPage })),
      },
      {
        path: 'components/multiple-file-upload',
        lazy: () => import('@/features/multiple-file-upload/MultipleFileUploadPage').then((m) => ({ Component: m.MultipleFileUploadPage })),
      },
      {
        path: 'components/file-upload-zone',
        lazy: () => import('@/features/file-upload-zone/FileUploadZonePage').then((m) => ({ Component: m.FileUploadZonePage })),
      },
      {
        path: 'components/government-id-type-select',
        lazy: () => import('@/features/government-id-type-select/GovernmentIdTypeSelectPage').then((m) => ({ Component: m.GovernmentIdTypeSelectPage })),
      },
      {
        path: 'components/file-preview',
        lazy: () => import('@/features/file-preview/FilePreviewPage').then((m) => ({ Component: m.FilePreviewPage })),
      },
      {
        path: 'components/image-preview',
        lazy: () => import('@/features/image-preview/ImagePreviewPage').then((m) => ({ Component: m.ImagePreviewPage })),
      },
      {
        path: 'components/pdf-preview',
        lazy: () => import('@/features/pdf-preview/PdfPreviewPage').then((m) => ({ Component: m.PdfPreviewPage })),
      },
      {
        path: 'components/document-preview',
        lazy: () => import('@/features/document-preview/DocumentPreviewPage').then((m) => ({ Component: m.DocumentPreviewPage })),
      },
      {
        path: 'components/file-thumbnail',
        lazy: () => import('@/features/file-thumbnail/FileThumbnailPage').then((m) => ({ Component: m.FileThumbnailPage })),
      },
      {
        path: 'components/file-icon',
        lazy: () => import('@/features/file-icon/FileIconPage').then((m) => ({ Component: m.FileIconPage })),
      },
      {
        path: 'components/file-name-display',
        lazy: () => import('@/features/file-name-display/FileNameDisplayPage').then((m) => ({ Component: m.FileNameDisplayPage })),
      },
      {
        path: 'components/file-size-display',
        lazy: () => import('@/features/file-size-display/FileSizeDisplayPage').then((m) => ({ Component: m.FileSizeDisplayPage })),
      },
      {
        path: 'components/file-type-badge',
        lazy: () => import('@/features/file-type-badge/FileTypeBadgePage').then((m) => ({ Component: m.FileTypeBadgePage })),
      },
      {
        path: 'components/uploaded-file-list',
        lazy: () => import('@/features/uploaded-file-list/UploadedFileListPage').then((m) => ({ Component: m.UploadedFileListPage })),
      },
      {
        path: 'components/uploaded-file-card',
        lazy: () => import('@/features/uploaded-file-card/UploadedFileCardPage').then((m) => ({ Component: m.UploadedFileCardPage })),
      },
      {
        path: 'components/file-remove-button',
        lazy: () => import('@/features/file-remove-button/FileRemoveButtonPage').then((m) => ({ Component: m.FileRemoveButtonPage })),
      },
      {
        path: 'components/file-download-button',
        lazy: () => import('@/features/file-download-button/FileDownloadButtonPage').then((m) => ({ Component: m.FileDownloadButtonPage })),
      },
      {
        path: 'components/file-replace-button',
        lazy: () => import('@/features/file-replace-button/FileReplaceButtonPage').then((m) => ({ Component: m.FileReplaceButtonPage })),
      },
      {
        path: 'components/file-rename-input',
        lazy: () => import('@/features/file-rename-input/FileRenameInputPage').then((m) => ({ Component: m.FileRenameInputPage })),
      },
      {
        path: 'components/file-action-menu',
        lazy: () => import('@/features/file-action-menu/FileActionMenuPage').then((m) => ({ Component: m.FileActionMenuPage })),
      },
      {
        path: 'components/file-details',
        lazy: () => import('@/features/file-details/FileDetailsPage').then((m) => ({ Component: m.FileDetailsPage })),
      },
      {
        path: 'components/file-empty-state',
        lazy: () => import('@/features/file-empty-state/FileEmptyStatePage').then((m) => ({ Component: m.FileEmptyStatePage })),
      },
      {
        path: 'components/upload-progress',
        lazy: () => import('@/features/upload-progress/UploadProgressPage').then((m) => ({ Component: m.UploadProgressPage })),
      },
      {
        path: 'components/upload-progress-bar',
        lazy: () => import('@/features/upload-progress-bar/UploadProgressBarPage').then((m) => ({ Component: m.UploadProgressBarPage })),
      },
      {
        path: 'components/upload-status',
        lazy: () => import('@/features/upload-status/UploadStatusPage').then((m) => ({ Component: m.UploadStatusPage })),
      },
      {
        path: 'components/upload-success',
        lazy: () => import('@/features/upload-success/UploadSuccessPage').then((m) => ({ Component: m.UploadSuccessPage })),
      },
      {
        path: 'components/upload-error',
        lazy: () => import('@/features/upload-error/UploadErrorPage').then((m) => ({ Component: m.UploadErrorPage })),
      },
      {
        path: 'components/upload-queue',
        lazy: () => import('@/features/upload-queue/UploadQueuePage').then((m) => ({ Component: m.UploadQueuePage })),
      },
      {
        path: 'components/upload-retry-button',
        lazy: () => import('@/features/upload-retry-button/UploadRetryButtonPage').then((m) => ({ Component: m.UploadRetryButtonPage })),
      },
      {
        path: 'components/upload-cancel-button',
        lazy: () => import('@/features/upload-cancel-button/UploadCancelButtonPage').then((m) => ({ Component: m.UploadCancelButtonPage })),
      },
      {
        path: 'components/upload-loading',
        lazy: () => import('@/features/upload-loading/UploadLoadingPage').then((m) => ({ Component: m.UploadLoadingPage })),
      },
      {
        path: 'components/data-table',
        lazy: () => import('@/features/data-table-component/DataTableChecklistPage').then((m) => ({ Component: m.DataTableChecklistPage })),
      },
      {
        path: 'components/table-pagination',
        lazy: () => import('@/features/table-pagination/TablePaginationPage').then((m) => ({ Component: m.TablePaginationPage })),
      },
      {
        path: 'components/table-search',
        lazy: () => import('@/features/table-search/TableSearchPage').then((m) => ({ Component: m.TableSearchPage })),
      },
      {
        path: 'components/facet-filter',
        lazy: () => import('@/features/facet-filter/FacetFilterPage').then((m) => ({ Component: m.FacetFilterPage })),
      },
      {
        path: 'components/filter-chips',
        lazy: () => import('@/features/filter-chips/FilterChipsPage').then((m) => ({ Component: m.FilterChipsPage })),
      },
      {
        path: 'components/column-visibility-menu',
        lazy: () => import('@/features/column-visibility-menu/ColumnVisibilityMenuPage').then((m) => ({ Component: m.ColumnVisibilityMenuPage })),
      },
      {
        path: 'components/density-toggle',
        lazy: () => import('@/features/density-toggle/DensityTogglePage').then((m) => ({ Component: m.DensityTogglePage })),
      },
      {
        path: 'components/bulk-action-bar',
        lazy: () => import('@/features/bulk-action-bar/BulkActionBarPage').then((m) => ({ Component: m.BulkActionBarPage })),
      },
      {
        path: 'components/export-button',
        lazy: () => import('@/features/export-button/ExportButtonPage').then((m) => ({ Component: m.ExportButtonPage })),
      },
      {
        path: 'tables/data-table',
        lazy: () => import('@/features/tables/data-table/DataTablePage').then((m) => ({ Component: m.DataTablePage })),
      },
      {
        path: 'components/dialog',
        lazy: () => import('@/features/dialog/DialogPage').then((m) => ({ Component: m.DialogPage })),
      },
      {
        path: 'components/drawer',
        lazy: () => import('@/features/drawer/DrawerPage').then((m) => ({ Component: m.DrawerPage })),
      },
      {
        path: 'components/toast',
        lazy: () => import('@/features/toast/ToastPage').then((m) => ({ Component: m.ToastPage })),
      },
      { path: 'components/:slug', element: <ComponentPlaceholderPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
