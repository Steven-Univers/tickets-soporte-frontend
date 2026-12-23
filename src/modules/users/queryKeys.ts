export const userQueryKeys = {
  all: ['usuarios'] as const,
  list: () => [...userQueryKeys.all, 'list'] as const,
  detail: (userId: string) => [...userQueryKeys.all, userId] as const,
}
