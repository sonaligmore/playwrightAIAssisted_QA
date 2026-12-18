export const restfulBookerBaseUrl =
  process.env.API_BASE_URL || 'https://restful-booker.herokuapp.com';

export function restfulBookerUrl(path: string): string {
  return `${restfulBookerBaseUrl}${path}`;
}
