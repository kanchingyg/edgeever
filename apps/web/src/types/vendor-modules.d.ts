declare module "@mixmark-io/domino" {
  export function createDocument(html?: string, force?: boolean): Document;
}

declare module "@joplin/turndown-plugin-gfm" {
  export const tables: (service: unknown) => void;
  export const taskListItems: (service: unknown) => void;
}
