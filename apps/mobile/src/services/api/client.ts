import type {
  ApiErrorResponse,
  CategoryDimension,
  LoginRequest,
  LoginResponse,
  PublicCategoriesResponse,
  StoryDetailResponse,
  StoryListResponse,
} from '@story/contracts';

export interface StoryFilters {
  page?: number;
  pageSize?: number;
  emotion?: string;
  timeOfDay?: string;
  classicCharacter?: string;
}

export class ApiClientError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
  ) {
    super(code);
  }
}

export function createApiClient(
  baseUrl = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1',
) {
  const root = baseUrl.replace(/\/+$/, '');

  async function request<T>(path: string, init?: RequestInit): Promise<T> {
    let response: Response;
    try {
      response = await fetch(`${root}${path}`, init);
    } catch {
      throw new ApiClientError(0, 'NETWORK_ERROR');
    }
    if (!response.ok) {
      const error = (await response
        .json()
        .catch(() => null)) as ApiErrorResponse | null;
      throw new ApiClientError(
        response.status,
        error?.code ?? 'INTERNAL_ERROR',
      );
    }
    return (await response.json()) as T;
  }

  return {
    login: (body: LoginRequest) =>
      request<LoginResponse>('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }),
    categories: () => request<PublicCategoriesResponse>('/categories'),
    stories: (filters: StoryFilters = {}) => {
      const params = new URLSearchParams();
      const values: Record<string, string | number | undefined> = {
        page: filters.page,
        pageSize: filters.pageSize,
        emotion: filters.emotion,
        timeOfDay: filters.timeOfDay,
        classicCharacter: filters.classicCharacter,
      };
      for (const [key, value] of Object.entries(values)) {
        if (value !== undefined) params.set(key, String(value));
      }
      const query = params.toString();
      return request<StoryListResponse>(`/stories${query ? `?${query}` : ''}`);
    },
    story: (id: string) =>
      request<StoryDetailResponse>(`/stories/${encodeURIComponent(id)}`),
    mediaUrl: (id: string) => `${root}/audio/${encodeURIComponent(id)}/content`,
  };
}

export type CatalogApi = ReturnType<typeof createApiClient>;
export const catalogApi = createApiClient();
export const categoryDimensions: CategoryDimension[] = [
  'EMOTION',
  'TIME_OF_DAY',
  'CLASSIC_CHARACTER',
];
