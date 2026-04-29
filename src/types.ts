export type Book = {
  id: number;
  title: string;
  author: string;
  series: string;
  publisher: string;
  isbn: string;
  pages: string;
  read: boolean;
  shelf: string;
  shelfName: string;
  cubby: string;
  cubbyName: string;
  cubbyShelf: string;
};

export type LayoutCubby = {
  id: string;
  span: number;
  decor?: boolean;
  name?: string;
};

export type LayoutRow = {
  row: number;
  cubbies: LayoutCubby[];
};

export type Layout = {
  Black: LayoutRow[];
  White: LayoutRow[];
};

export type LibraryData = {
  books: Book[];
  shelves: Record<string, string>;
  cubbies: Record<string, { name: string; shelf: string }>;
  layout: Layout;
};

export type UserData = {
  read: Record<number, boolean>;
  notes: Record<number, string>;
};
