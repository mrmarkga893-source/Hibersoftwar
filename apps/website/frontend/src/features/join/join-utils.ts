import {
  CONTACT_EMAIL,
  type FormField,
  type JoinTab,
} from '@/content/site';

export type JoinValues = Record<string, string>;
export type MessagePayload = {
  kind: JoinTab['id'];
  [key: string]: string;
};

/** Build the readable body used by the email app and the copy button. */
export function buildMessageBody(
  fields: FormField[],
  values: JoinValues,
): string {
  return fields
    .filter((field) => values[field.key]?.trim())
    .map((field) => `${field.label}: ${values[field.key].trim()}`)
    .join('\n');
}

/** Build a mailto link for the current tab and message. */
export function buildMailto(subject: string, body: string): string {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    subject,
  )}&body=${encodeURIComponent(body)}`;
}

/** Remove empty values and add the API kind for the NestJS route. */
export function buildMessagePayload(
  tab: JoinTab,
  values: JoinValues,
): MessagePayload {
  const payload: MessagePayload = { kind: tab.id };

  tab.fields.forEach((field) => {
    const value = values[field.key]?.trim();
    if (value) payload[field.key] = value;
  });

  return payload;
}
