import type { BaseQueryFn, TypedUseQueryHookResult } from '@reduxjs/toolkit/query/react'
import { useEffect, useState } from 'react'

interface PollingQuery<Arg, Data, BaseQuery extends BaseQueryFn> {
  readonly useQueryState: (
    arg: Arg,
    options: { skip: boolean }
  ) => {
    currentData?: Data
    isError: boolean
  }
  readonly useQuery: (
    arg: Arg,
    options: { skip: boolean; pollingInterval: number; refetchOnMountOrArgChange: boolean }
  ) => TypedUseQueryHookResult<Data, Arg, BaseQuery>
}

interface PollQueryUntilOptions<Data> {
  readonly skip?: boolean
  readonly intervalMs: number
  readonly isReady: (data: Data) => boolean
  readonly retryOnError?: boolean
  readonly errorGracePeriod?: {
    readonly timeoutMs: number
    readonly resetKey: string
    readonly isExpectedError: (error: unknown) => boolean
  }
}

/**
 * Poll an RTK Query endpoint until its current data meets the predicate.
 * The endpoint must remain the same for the lifetime of the hook.
 * asyncState delays expected errors until the grace period expires; query retains the raw RTK Query result.
 * hasTimedOut also allows callers to report data that never met the readiness predicate.
 */
export const usePollQueryUntil = <Arg, Data, BaseQuery extends BaseQueryFn>(
  endpoint: PollingQuery<Arg, Data, BaseQuery>,
  arg: NoInfer<Arg>,
  options: PollQueryUntilOptions<Data>
) => {
  const { skip, intervalMs, isReady, retryOnError = false, errorGracePeriod } = options
  const [timedOutKey, setTimedOutKey] = useState<string>()
  const { currentData, isError } = endpoint.useQueryState(arg, { skip: skip ?? false })
  const hasDesiredResult = !skip && currentData !== undefined && isReady(currentData)
  const timeoutMs = errorGracePeriod?.timeoutMs
  const resetKey = errorGracePeriod?.resetKey

  useEffect(() => {
    setTimedOutKey(undefined)
    if (skip || hasDesiredResult || timeoutMs === undefined || resetKey === undefined) return

    const timer = setTimeout(() => setTimedOutKey(resetKey), timeoutMs)
    return () => clearTimeout(timer)
  }, [skip, hasDesiredResult, timeoutMs, resetKey])

  const query = endpoint.useQuery(arg, {
    skip: skip ?? false,
    pollingInterval: hasDesiredResult && !(retryOnError && isError) ? 0 : intervalMs,
    refetchOnMountOrArgChange: true,
  })

  const isExpectedError =
    !skip && !hasDesiredResult && query.error !== undefined && Boolean(errorGracePeriod?.isExpectedError(query.error))
  const hasTimedOut = errorGracePeriod !== undefined && timedOutKey === resetKey
  const isWaitingForRetry = isExpectedError && !hasTimedOut
  const asyncState = {
    error: isWaitingForRetry ? undefined : query.error,
    isError: !isWaitingForRetry && (query.isError || (isExpectedError && hasTimedOut)),
    isLoading: isWaitingForRetry || (query.isLoading && !(isExpectedError && hasTimedOut)),
  }

  return { query, asyncState, hasDesiredResult, hasTimedOut }
}
