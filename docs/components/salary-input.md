# Salary Input – Checklist

Code: `src/components/form/salary-input/`

## Basic
- Amount with the currency symbol (₹, $, € …), digits only
- Indian grouping for INR (12,50,000), US grouping for others
- In words below: "₹12.5 lakh per year", "1.2 crore", "$125K"
- Per year / per month switch – `period`, `onPeriodChange`
- Change against another amount – `compareTo`: "+25% over current"
- `salaryInWords()` helper

## In the form
- Current salary ("Last drawn salary" when not working) and expected salary
- Both share the currency and the period
