// The lesson renderer gives each spec a filename based on its lesson ID.
export function block(label, code) {
  return { label, code: code.trim() };
}

export function specFile(code) {
  return { spec: true, code: code.trim() };
}

export function exampleTest(title, fixtures, body) {
  const indented = body.trim().split('\n').map(line => line ? '  ' + line : '').join('\n');
  return specFile([
    "import { test, expect } from '@playwright/test';",
    '',
    'test(' + JSON.stringify(title) + ', async ({ ' + fixtures + ' }) => {',
    indented,
    '});',
  ].join('\n'));
}
