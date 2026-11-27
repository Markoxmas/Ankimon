import type { CreateVocabularyBody } from "./vocabulary";

export type BulkVocabularyLineError = {
  lineNumber: number;
  message: string;
};

export type ParsedBulkVocabularyRow = {
  lineNumber: number;
  body: CreateVocabularyBody;
};

export type ParseBulkVocabularyResult =
  | { ok: true; rows: ParsedBulkVocabularyRow[] }
  | { ok: false; errors: BulkVocabularyLineError[] };

const EMPTY_LINE = /^\s*$/;
const BRACKET_FIELD = /<([^>]*)>/g;

function parseBracketFields(line: string): string[] {
  const fields: string[] = [];
  for (const match of line.matchAll(BRACKET_FIELD)) {
    fields.push(match[1]?.trim() ?? "");
  }
  return fields;
}

function hasTextOutsideBrackets(line: string): boolean {
  return line.replace(BRACKET_FIELD, "").trim().length > 0;
}

export function parseBulkVocabularyText(
  text: string,
  languageId: string,
  usesNativeScript: boolean,
): ParseBulkVocabularyResult {
  const lines = text.split(/\r?\n/);
  const rows: ParsedBulkVocabularyRow[] = [];
  const errors: BulkVocabularyLineError[] = [];

  for (let index = 0; index < lines.length; index += 1) {
    const lineNumber = index + 1;
    const line = lines[index];

    if (EMPTY_LINE.test(line)) {
      continue;
    }

    if (hasTextOutsideBrackets(line)) {
      errors.push({
        lineNumber,
        message: "Put each field inside angle brackets, e.g. <taberu><to eat>.",
      });
      continue;
    }

    const fields = parseBracketFields(line);

    let script = "";
    let foreign = "";
    let native = "";
    let sentence = "";

    if (usesNativeScript) {
      if (fields.length < 3) {
        errors.push({
          lineNumber,
          message:
            "Script languages need <script> or <> first, then <foreign> and <native>.",
        });
        continue;
      }

      script = fields[0] ?? "";
      foreign = fields[1] ?? "";
      native = fields[2] ?? "";
      sentence =
        fields.length > 3 ? fields.slice(3).join(" ").trim() : "";
    } else if (fields.length < 2) {
      errors.push({
        lineNumber,
        message: "Need at least <foreign> and <native> on each line.",
      });
      continue;
    } else if (fields.length >= 3) {
      foreign = fields[0] ?? "";
      native = fields[1] ?? "";
      sentence = fields.slice(2).join(" ").trim();
    } else {
      foreign = fields[0] ?? "";
      native = fields[1] ?? "";
    }

    if (!foreign) {
      errors.push({ lineNumber, message: "Foreign is required." });
      continue;
    }
    if (!native) {
      errors.push({ lineNumber, message: "Native is required." });
      continue;
    }

    if (foreign.length > 500 || native.length > 500) {
      errors.push({ lineNumber, message: "Foreign or native is too long." });
      continue;
    }
    if (sentence.length > 2000) {
      errors.push({ lineNumber, message: "Sentence is too long." });
      continue;
    }

    rows.push({
      lineNumber,
      body: {
        languageId,
        writing: usesNativeScript && script ? script : undefined,
        foreign,
        native,
        sentence: sentence || undefined,
      },
    });
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  if (rows.length === 0) {
    return {
      ok: false,
      errors: [{ lineNumber: 0, message: "Paste at least one line." }],
    };
  }

  return { ok: true, rows };
}