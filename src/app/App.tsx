import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '@/shared'
import { AuthProvider } from '@/modules/auth'
import { AppRouter } from './router'

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </QueryClientProvider>
  )
}
