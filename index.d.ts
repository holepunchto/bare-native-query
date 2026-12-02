import { Node, Text, TextInput } from 'bare-native'

type Matcher = string | RegExp

interface MatchOptions {
  /** Match a string exactly. Otherwise, match a substring, ignoring case. Defaults to `true`. */
  exact?: boolean
}

interface WaitForOptions {
  /** How long to keep trying, in milliseconds. Defaults to `1000`. */
  timeout?: number
  /** How long to wait between tries, in milliseconds. Defaults to `50`. */
  interval?: number
}

/**
 * Queries for the nodes of a tree, by what they show: the text of a `Text`, and the placeholder or
 * value of a `TextInput`. `getBy` throws unless exactly one node matches, `queryBy` returns `null`
 * when none does, and `findBy` waits for a match. The `All` forms return every match.
 */
interface Queries {
  getByText(text: Matcher, opts?: MatchOptions): Text
  getAllByText(text: Matcher, opts?: MatchOptions): Text[]
  queryByText(text: Matcher, opts?: MatchOptions): Text | null
  queryAllByText(text: Matcher, opts?: MatchOptions): Text[]
  findByText(text: Matcher, opts?: MatchOptions & WaitForOptions): Promise<Text>
  findAllByText(text: Matcher, opts?: MatchOptions & WaitForOptions): Promise<Text[]>

  getByPlaceholderText(text: Matcher, opts?: MatchOptions): TextInput
  getAllByPlaceholderText(text: Matcher, opts?: MatchOptions): TextInput[]
  queryByPlaceholderText(text: Matcher, opts?: MatchOptions): TextInput | null
  queryAllByPlaceholderText(text: Matcher, opts?: MatchOptions): TextInput[]
  findByPlaceholderText(text: Matcher, opts?: MatchOptions & WaitForOptions): Promise<TextInput>
  findAllByPlaceholderText(
    text: Matcher,
    opts?: MatchOptions & WaitForOptions
  ): Promise<TextInput[]>

  getByDisplayValue(value: Matcher, opts?: MatchOptions): TextInput
  getAllByDisplayValue(value: Matcher, opts?: MatchOptions): TextInput[]
  queryByDisplayValue(value: Matcher, opts?: MatchOptions): TextInput | null
  queryAllByDisplayValue(value: Matcher, opts?: MatchOptions): TextInput[]
  findByDisplayValue(value: Matcher, opts?: MatchOptions & WaitForOptions): Promise<TextInput>
  findAllByDisplayValue(value: Matcher, opts?: MatchOptions & WaitForOptions): Promise<TextInput[]>
}

/**
 * The queries for `root` and the nodes inside it. A function is called on every query, so that the
 * queries follow a root that changes, and may return `null` when there is nothing to query.
 */
declare function within(root: Node.Any | (() => Node.Any | null)): Queries

/** Call `fn` until it stops throwing, and resolve with what it returns. */
declare function waitFor<T>(fn: () => T | Promise<T>, opts?: WaitForOptions): Promise<T>

/**
 * Wait until `fn` returns `null` or an empty array, such as `() => queryByText('Done')`. Resolves at
 * once if it already does.
 */
declare function waitForElementToBeRemoved(
  fn: () => Node.Any | Node.Any[] | null,
  opts?: WaitForOptions
): Promise<void>

export {
  type MatchOptions,
  type Matcher,
  type Queries,
  type WaitForOptions,
  waitFor,
  waitForElementToBeRemoved,
  within
}
