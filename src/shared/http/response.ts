export type ApiResponse<T> = {
  data: T;
};

export function ok<T>(data: T): ApiResponse<T> {
  return { data };
}
