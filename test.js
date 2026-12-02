const { test } = require('bare-tap')
const { View, Text, TextFragment, TextInput } = require('bare-native')
const { within, waitForElementToBeRemoved } = require('.')

test('a text is found by all of its text, nested text included', (t) => {
  const text = new Text('Hello ')
  text.appendChild(new TextFragment('world'))

  const root = tree(t, text)

  t.strictEqual(within(root).getByText('Hello world'), text)
  t.strictEqual(within(root).queryByText('world'), null, 'as nested text is not a node of its own')
})

test('a query for one node throws unless exactly one matches', (t) => {
  const root = tree(t, new Text('Same'), new Text('Same'))

  const queries = within(root)

  t.throws(() => queries.getByText('Missing'), /Unable to find a node with text "Missing"/)
  t.throws(() => queries.getByText('Same'), /Found 2 nodes with text "Same"/)
  t.strictEqual(queries.getAllByText('Same').length, 2)
})

test('a string matches exactly unless told otherwise', (t) => {
  const text = new Text('Hello world')

  const queries = within(tree(t, text))

  t.strictEqual(queries.queryByText('hello'), null)
  t.strictEqual(queries.queryByText('hello', { exact: false }), text)
  t.strictEqual(queries.queryByText(/wor/), text)
})

test('an input is found by its placeholder and by its value', (t) => {
  const input = new TextInput()
  input.placeholder = 'Name'
  input.value = 'Jane'

  const queries = within(tree(t, input))

  t.strictEqual(queries.getByPlaceholderText('Name'), input)
  t.strictEqual(queries.getByDisplayValue('Jane'), input)
})

test('within only looks inside the node it is given', (t) => {
  const a = view(new Text('A'))
  const b = view(new Text('B'))

  const root = tree(t, a, b)

  t.strictEqual(within(a).queryByText('B'), null)
  t.ok(within(b).getByText('B'))
  t.strictEqual(within(root).getAllByText(/A|B/).length, 2)
})

test('a root given as a function is read on every query', (t) => {
  const a = tree(t, new Text('A'))
  const b = tree(t, new Text('B'))

  let current = a

  const queries = within(() => current)

  t.ok(queries.getByText('A'))

  current = b

  t.ok(queries.getByText('B'))
  t.strictEqual(queries.queryByText('A'), null)
})

test('a query that finds waits for a match', async (t) => {
  const text = new Text('Now')

  const queries = within(tree(t, text))

  setTimeout(() => {
    text.text = 'Later'
  }, 100)

  t.strictEqual(await queries.findByText('Later'), text)
  await t.rejects(queries.findByText('Never', { timeout: 100 }), /Unable to find/)
})

test('waiting for a node to be removed', async (t) => {
  const text = new Text('Gone')
  const root = tree(t, text)

  const queries = within(root)

  t.teardown(() => text.destroy())

  setTimeout(() => root.removeChild(text), 100)

  await waitForElementToBeRemoved(() => queries.queryByText('Gone'))

  t.strictEqual(queries.queryByText('Gone'), null)
})

function tree(t, ...children) {
  const root = view(...children)

  t.teardown(() => root.destroy())

  return root
}

function view(...children) {
  const node = new View()

  for (const child of children) node.appendChild(child)

  return node
}
