interface PollingQuery<Arg, Data, Result> {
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
  ) => Result
}

interface PollQueryUntilOptions<Data> {
  readonly skip: boolean
  readonly intervalMs: number
  readonly isReady: (data: Data) => boolean
  readonly retryOnError?: boolean
}

/**
 * Poll an RTK Query endpoint until its current data meets the predicate.
 * The endpoint must remain the same for the lifetime of the hook.
 */
export const usePollQueryUntil = <Arg, Data, Result>(
  endpoint: PollingQuery<Arg, Data, Result>,
  arg: Arg,
  options: PollQueryUntilOptions<Data>
) => {
  const { skip, intervalMs, isReady, retryOnError = false } = options
  const { currentData, isError } = endpoint.useQueryState(arg, { skip })
  const hasDesiredResult = !skip && currentData !== undefined && isReady(currentData)

  const query = endpoint.useQuery(arg, {
    skip,
    pollingInterval: hasDesiredResult && !(retryOnError && isError) ? 0 : intervalMs,
    refetchOnMountOrArgChange: true,
  })

  return { query, hasDesiredResult }
}
