const HTML_ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (char) => HTML_ENTITIES[char]);

export const maskName = (name: string): string => `${name.charAt(0)}•••`;

export const maskEmail = (email: string): string => `${email.charAt(0)}•••@•••`;
