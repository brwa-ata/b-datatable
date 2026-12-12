import type { TableHeader } from '../types'

/**
 * Headers in the order the table draws them: start-pinned first, end-pinned last,
 * the rest as given. BTable renders in this order, so anything laid out next to it
 * (BDatatable's footer, the CSV export) uses it too.
 */
export function pinOrder<T extends Pick<TableHeader, 'fixed'>>(headers: ReadonlyArray<T>): T[] {
  const start: T[] = []
  const middle: T[] = []
  const end: T[] = []
  for (const header of headers) {
    if (header.fixed === 'start') start.push(header)
    else if (header.fixed === 'end') end.push(header)
    else middle.push(header)
  }
  return start.length || end.length ? [...start, ...middle, ...end] : [...headers]
}
