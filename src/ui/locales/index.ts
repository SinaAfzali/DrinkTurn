import { englishMessages } from "./en";

export const uiLocale = "en" as const;
export const uiDirection = "ltr" as const;
export type UiLocale = typeof uiLocale;
export type MessageKey = keyof typeof englishMessages;
export type MessageValue = string | number;

type MessageText<Key extends MessageKey> =
  (typeof englishMessages)[Key] extends string
    ? (typeof englishMessages)[Key]
    : (typeof englishMessages)[Key] extends {
          one: infer One;
          other: infer Other;
        }
      ? One | Other
      : never;

type InterpolationName<Text extends string> =
  Text extends `${string}{${infer Name}}${infer Rest}`
    ? Name | InterpolationName<Rest>
    : never;

type ValuesFor<Key extends MessageKey> = {
  [Name in InterpolationName<MessageText<Key>>]: Name extends "count"
    ? number
    : MessageValue;
};
type ArgsFor<Key extends MessageKey> = [
  InterpolationName<MessageText<Key>>,
] extends [never]
  ? [values?: Record<string, never>]
  : [values: ValuesFor<Key>];

export class MissingTranslationError extends Error {
  constructor(readonly key: string) {
    super(`Missing English translation: ${key}`);
    this.name = "MissingTranslationError";
  }
}

export function hasMessageKey(key: string): key is MessageKey {
  return Object.prototype.hasOwnProperty.call(englishMessages, key);
}

export function getMessage(
  key: string,
  values: Record<string, MessageValue> = {},
): string {
  if (!hasMessageKey(key)) throw new MissingTranslationError(key);

  const entry = englishMessages[key];
  let template: string;
  if (typeof entry === "string") {
    template = entry;
  } else {
    const count = values.count;
    if (typeof count !== "number") {
      throw new TypeError(`Translation ${key} requires a numeric count.`);
    }
    template = count === 1 ? entry.one : entry.other;
  }

  return template.replace(
    /\{([a-zA-Z][a-zA-Z0-9_]*)\}/g,
    (_match, name: string) => {
      if (!Object.prototype.hasOwnProperty.call(values, name)) {
        throw new TypeError(`Translation ${key} requires the ${name} value.`);
      }
      return String(values[name]);
    },
  );
}

export function t<Key extends MessageKey>(
  key: Key,
  ...args: ArgsFor<Key>
): string {
  return getMessage(key, (args[0] ?? {}) as Record<string, MessageValue>);
}
