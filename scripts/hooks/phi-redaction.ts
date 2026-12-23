import { block, readEdit } from './input.ts';

const { path, text } = readEdit();
if (/(^|\/)src\//.test(path)) {
  // [^;]* spans line breaks, so multi-line log calls are caught too.
  const found = /(console\.\w+|process\.std(out|err)\.write|\blog)\s*\([^;]*?(password|medicalHistory|token|note|\.body\b)/i.exec(text);
  // The offending code is not echoed, so no sensitive value is repeated.
  if (found) block(`PHI guard: line ${text.slice(0, found.index).split('\n').length} of the change logs a sensitive field. Log identifiers and status only (NFR-03).`);
}
