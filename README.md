# bare-native-query

Query the nodes of a <https://github.com/holepunchto/bare-native> tree by what they show, as in tests. The queries follow React Native Testing Library, so they read the same to anyone who has used it.

```
npm i [-D] bare-native-query
```

## Usage

```js
const { within, waitForElementToBeRemoved } = require('bare-native-query')

const queries = within(window.contentView)

const button = queries.getByText('Save')

const name = queries.getByPlaceholderText('Name')

await queries.findByText('Saved')

await waitForElementToBeRemoved(() => queries.queryByText('Saving'))
```

| Query               | Finds                                                    |
| :------------------ | :------------------------------------------------------- |
| `ByText`            | A `Text` by its text, including that of its nested text. |
| `ByPlaceholderText` | A `TextInput` by its placeholder.                        |
| `ByDisplayValue`    | A `TextInput` by its value.                              |

Each comes in six forms. `getByText()` throws unless exactly one node matches, `queryByText()` returns `null` if none does, and `findByText()` waits for a match for up to a second. `getAllByText()`, `queryAllByText()` and `findAllByText()` return every match. A query takes a string to match exactly, or a regular expression, and `{ exact: false }` matches part of a string, ignoring case.

`within()` also takes a function that returns the root, which is called on every query, so that the queries follow a tree that is replaced, such as by React.

`waitFor(fn)` calls `fn` until it stops throwing. Unlike in React Native Testing Library, `waitForElementToBeRemoved()` resolves at once if the element is already gone, as what removes it has often been committed by the time a test gets to wait for it.

## License

Apache-2.0
