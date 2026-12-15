import { configureStore } from '@reduxjs/toolkit'
import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { PropsWithChildren } from 'react'
import { Provider } from 'react-redux'
import { usePollQueryUntil } from './usePollQueryUntil'

const createPollingTest = (
  fetchResult: () => { data: { ready: boolean } } | { error: string },
  errorGracePeriod?: { timeoutMs: number; resetKey: string; isExpectedError: (error: unknown) => boolean }
) => {
  const api = createApi({
    reducerPath: 'pollingTest',
    baseQuery: fakeBaseQuery<string>(),
    endpoints: (build) => ({
      getResult: build.query<{ ready: boolean }, string>({
        queryFn: fetchResult,
      }),
    }),
  })
  const store = configureStore({
    reducer: { [api.reducerPath]: api.reducer },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(api.middleware),
  })
  const wrapper = (props: PropsWithChildren) => <Provider store={store}>{props.children}</Provider>
  const hook = renderHook(
    () =>
      usePollQueryUntil(api.endpoints.getResult, 'example', {
        skip: false,
        intervalMs: 50,
        isReady: (data) => data.ready,
        retryOnError: true,
        errorGracePeriod,
      }),
    { wrapper }
  )

  return { ...hook, store, api }
}

describe('usePollQueryUntil', () => {
  it('polls until the predicate succeeds and then stops', async () => {
    const fetchResult = vi
      .fn()
      .mockReturnValueOnce({ data: { ready: false } })
      .mockReturnValue({
        data: { ready: true },
      })
    const { result, unmount, store, api } = createPollingTest(fetchResult)
    await waitFor(() => expect(result.current.hasDesiredResult).toBe(true))
    const callsWhenReady = fetchResult.mock.calls.length
    await new Promise((resolve) => setTimeout(resolve, 200))
    expect(fetchResult).toHaveBeenCalledTimes(callsWhenReady)

    unmount()
    store.dispatch(api.util.resetApiState())
  })

  it('resumes polling after a failed refresh when retryOnError is enabled', async () => {
    const fetchResult = vi
      .fn()
      .mockReturnValueOnce({ data: { ready: true } })
      .mockReturnValueOnce({ error: 'Request failed' })
      .mockReturnValue({ data: { ready: true } })
    const { result, unmount, store, api } = createPollingTest(fetchResult)

    await waitFor(() => expect(result.current.hasDesiredResult).toBe(true))
    await act(async () => {
      await result.current.query.refetch()
    })
    await waitFor(() => expect(fetchResult.mock.calls.length).toBeGreaterThanOrEqual(3))

    unmount()
    store.dispatch(api.util.resetApiState())
  })

  it('shows a persistent expected error after the retry window while continuing to poll', async () => {
    const fetchResult = vi.fn().mockReturnValue({ error: 'temporary' })
    const { result, unmount, store, api } = createPollingTest(fetchResult, {
      timeoutMs: 200,
      resetKey: 'example',
      isExpectedError: (error) => error === 'temporary',
    })

    await waitFor(() => expect(result.current.query.isError).toBe(true))
    expect(result.current.asyncState.isLoading).toBe(true)
    expect(result.current.asyncState.isError).toBe(false)
    await waitFor(() => expect(result.current.asyncState.isError).toBe(true))
    expect(result.current.asyncState.error).toBe('temporary')
    expect(fetchResult.mock.calls.length).toBeGreaterThan(1)

    unmount()
    store.dispatch(api.util.resetApiState())
  })

  it('recovers from an expected error when polling returns the desired result', async () => {
    const fetchResult = vi
      .fn()
      .mockReturnValueOnce({ error: 'temporary' })
      .mockReturnValue({ data: { ready: true } })
    const { result, unmount, store, api } = createPollingTest(fetchResult, {
      timeoutMs: 500,
      resetKey: 'example',
      isExpectedError: (error) => error === 'temporary',
    })

    await waitFor(() => expect(result.current.query.isError).toBe(true))
    expect(result.current.asyncState.isLoading).toBe(true)
    await waitFor(() => expect(result.current.hasDesiredResult).toBe(true))
    expect(result.current.asyncState.isError).toBe(false)

    unmount()
    store.dispatch(api.util.resetApiState())
  })
})
