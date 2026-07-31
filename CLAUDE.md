# CLAUDE.md - Project Rules

## Rules Learned from This Exercise

### Rule 1: Always Specify File Structure
When requesting components, explicitly state file paths and naming conventions.
- Example: "Create `src/components/SettingsForm.jsx` with validation in `src/utils/validation.js`"
- This prevents import errors and maintains consistency across the project

**Test**: If a developer couldn't find a file based on the instructions, the rule was too vague.

### Rule 2: Validation Logic Must Be Framework-Agnostic
Keep validation functions pure (no React hooks, no DOM dependencies).
- Export functions that take values and return error strings
- Example: `validateEmail(email)` returns `string`
- This makes testing easier and code more reusable across projects

**Test**: If validation can't be imported and used in a Node.js script without React, it violates this rule.

### Rule 3: Always Request Tests with Code
Every component should include test coverage.
- Test validation logic, form submission, and edge cases
- Explicitly request: "Write tests for the validation functions"
- Tests catch bugs before they reach production

**Test**: If a PR doesn't include tests for new functionality, it fails review.

### Rule 4: Always List Dependencies Explicitly
Specify which packages are required for the code to work.
- Example: "Use lucide-react for icons (install with `npm install lucide-react`)"
- Prevents build failures and confusion

**Test**: If a new developer can't get the project running by following the instructions, the dependencies weren't clear.

## Rule Application
- These rules apply to all future React component development
- Use this prompt preamble in all AI interactions:
  "I need a React component. Follow these rules: [list rules]. Specifically: [feature details]."