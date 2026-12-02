/**
 * Minimal unsaved-changes guard for the Studio CMS.
 *
 * The app uses <BrowserRouter> (not a data router), so react-router's
 * useBlocker is unavailable. Editors register their dirty state here and the
 * admin navigation asks for confirmation before leaving. `beforeunload` covers
 * reloads and closing the tab.
 */
let dirty = false;

export function setUnsavedChanges(value: boolean): void {
  dirty = value;
}

export function hasUnsavedChanges(): boolean {
  return dirty;
}

/** Returns true when it is OK to navigate away (nothing dirty, or the user confirmed). */
export function confirmDiscardChanges(): boolean {
  if (!dirty) return true;
  const ok = window.confirm('You have unsaved changes. Leave this page and discard them?');
  if (ok) dirty = false;
  return ok;
}
