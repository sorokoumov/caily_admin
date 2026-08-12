/* eslint-disable @typescript-eslint/sort-type-constituents */

export type EnvFnType = <T>(key: string, defaultValue?: T) => string | T | undefined

export type UtilsFnType = Record<string, (...args: Array<unknown>) => unknown>
