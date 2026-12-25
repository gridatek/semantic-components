import { expect, test } from '@playwright/test';
// The File Input's own check, as a unit.
// eslint-disable-next-line @nx/enforce-module-boundaries
import {
  scFileAccepted,
  ɵdraggedTypeAccepted,
} from '../../../../packages/ui/src/lib/components/file-input/file-input-files';

/**
 * While files are dragged, only their types are known, not their names: does
 * `accept` take them? Yes, no, or not known before the drop (`null`). Plain
 * logic: no page.
 */
const OFFICE = 'application/vnd.openxmlformats-officedocument.';

test('an ending taken by its type, even where the two differ', () => {
  for (const [ending, type] of [
    ['.pdf', 'application/pdf'],
    ['.doc', 'application/msword'],
    ['.docx', `${OFFICE}wordprocessingml.document`],
    ['.xls', 'application/vnd.ms-excel'],
    ['.xlsx', `${OFFICE}spreadsheetml.sheet`],
    ['.ppt', 'application/vnd.ms-powerpoint'],
    ['.pptx', `${OFFICE}presentationml.presentation`],
    ['.jpg', 'image/jpeg'],
    ['.svg', 'image/svg+xml'],
    ['.tif', 'image/tiff'],
    ['.mp3', 'audio/mpeg'],
    ['.mov', 'video/quicktime'],
    ['.txt', 'text/plain'],
    ['.md', 'text/markdown'],
    ['.csv', 'text/csv'],
    // Windows' own name.
    ['.zip', 'application/x-zip-compressed'],
  ])
    expect(ɵdraggedTypeAccepted(type, [ending]), `${ending} ${type}`).toBe(
      true,
    );
});

// Refused, the browser doesn't let it be dropped at all.
test('refused only when it is sure', () => {
  expect(ɵdraggedTypeAccepted('image/png', ['.pdf', '.docx'])).toBe(false);
  expect(ɵdraggedTypeAccepted('text/plain', ['image/*', '.pdf'])).toBe(false);
  expect(ɵdraggedTypeAccepted('text/plain', ['text/csv'])).toBe(false);
  // An ending nobody told us about: the drop tells.
  expect(ɵdraggedTypeAccepted('application/x-sketch', ['.sketch'])).toBe(null);
  expect(ɵdraggedTypeAccepted('image/png', ['.pdf', '.sketch'])).toBe(null);
  // A type nobody told us about: systems have names of their own.
  expect(ɵdraggedTypeAccepted('application/wps-office.docx', ['.docx'])).toBe(
    null,
  );
  expect(ɵdraggedTypeAccepted('text/x-markdown', ['.md'])).toBe(null);
  // Excel's type: a CSV has it too on Windows, once Excel is installed.
  expect(ɵdraggedTypeAccepted('application/vnd.ms-excel', ['.csv'])).toBe(null);
  // No type: a file the system doesn't know, or a folder, read once dropped.
  expect(ɵdraggedTypeAccepted('', ['.md'])).toBe(null);
  expect(ɵdraggedTypeAccepted('', ['image/*'])).toBe(null);
  expect(ɵdraggedTypeAccepted('', ['image/png'])).toBe(null);
  // Another entry takes it: sure again.
  expect(ɵdraggedTypeAccepted('image/png', ['.sketch', 'image/*'])).toBe(true);
  expect(ɵdraggedTypeAccepted('image/heic', ['.heic'])).toBe(true);
  expect(ɵdraggedTypeAccepted('', [])).toBe(true);
});

test('dropped, its name decides', () => {
  const accept = ['image/*', '.docx'];
  expect(scFileAccepted({ name: 'CV.DOCX', type: '' }, accept)).toBe(true);
  expect(scFileAccepted({ name: 'a.png', type: 'image/png' }, accept)).toBe(
    true,
  );
  expect(
    scFileAccepted({ name: 'a.pdf', type: 'application/pdf' }, accept),
  ).toBe(false);
});
