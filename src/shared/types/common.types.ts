/** Shared API envelope types. */
export type Page<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

export type ProblemDetail = Partial<{
  status: number;
  title: string;
  detail: string;
  code: string;
  fields: Record<string, string>;
}>;
