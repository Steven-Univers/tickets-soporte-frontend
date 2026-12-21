import { useEffect, useRef, useState } from 'react'

type WorkerMessage<TResult> = {
  id: string
  result: TResult
}

type UseWorkerTaskOptions<TInput, TResult> = {
  input: TInput
  cacheKey: string
  createWorker: () => Worker
  fallback: (input: TInput) => TResult
}

export function useWorkerTask<TInput, TResult>({
  input,
  cacheKey,
  createWorker,
  fallback,
}: UseWorkerTaskOptions<TInput, TResult>) {
  const [state, setState] = useState<{ key: string; result: TResult | null }>({
    key: '',
    result: null,
  })
  const fallbackRef = useRef(fallback)

  useEffect(() => {
    fallbackRef.current = fallback
  })

  useEffect(() => {
    const worker = createWorker()

    worker.onmessage = (event: MessageEvent<WorkerMessage<TResult>>) => {
      if (event.data.id !== cacheKey) return
      setState({ key: cacheKey, result: event.data.result })
    }

    worker.onerror = () => {
      setState({ key: cacheKey, result: fallbackRef.current(input) })
    }

    worker.postMessage({ id: cacheKey, input })

    return () => {
      worker.terminate()
    }
  }, [cacheKey, createWorker, input])

  const ready = state.key === cacheKey && state.result !== null

  return {
    result: state.result,
    pending: !ready,
  }
}
