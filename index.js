const { Text, TextInput } = require('bare-native')

const selectors = {
  Text: {
    description: 'text',
    match: (node) => (node instanceof Text ? content(node) : null)
  },
  PlaceholderText: {
    description: 'placeholder',
    match: (node) => (node instanceof TextInput ? node.placeholder : null)
  },
  DisplayValue: {
    description: 'value',
    match: (node) => (node instanceof TextInput ? node.value : null)
  }
}

// A root given as a function is read on each query, so that what is found is
// always current.
exports.within = function within(root) {
  const current = typeof root === 'function' ? root : () => root

  const result = {}

  for (const [name, selector] of Object.entries(selectors)) {
    const queryAll = (expected, opts = {}) => {
      const found = []

      for (const node of descendants(current())) {
        const actual = selector.match(node)

        if (actual !== null && matches(actual, expected, opts)) found.push(node)
      }

      return found
    }

    const get = (expected, opts) => {
      const found = queryAll(expected, opts)

      if (found.length === 0) {
        throw new Error(`Unable to find a node with ${selector.description} ${show(expected)}`)
      }

      return found
    }

    const getOne = (expected, opts) => {
      const found = get(expected, opts)

      if (found.length > 1) {
        throw new Error(
          `Found ${found.length} nodes with ${selector.description} ${show(expected)}`
        )
      }

      return found[0]
    }

    result[`getBy${name}`] = getOne
    result[`getAllBy${name}`] = get
    result[`queryBy${name}`] = (expected, opts) => queryAll(expected, opts)[0] || null
    result[`queryAllBy${name}`] = queryAll
    result[`findBy${name}`] = (expected, opts) =>
      exports.waitFor(() => getOne(expected, opts), opts)
    result[`findAllBy${name}`] = (expected, opts) =>
      exports.waitFor(() => get(expected, opts), opts)
  }

  return result
}

exports.waitFor = async function waitFor(fn, opts = {}) {
  const { timeout = 1000, interval = 50 } = opts

  const deadline = Date.now() + timeout

  while (true) {
    try {
      return await fn()
    } catch (err) {
      if (Date.now() >= deadline) throw err
    }

    await new Promise((resolve) => setTimeout(resolve, interval))
  }
}

// Unlike in React Native Testing Library, an element that is already removed is
// not an error, as what removes it has often been committed by the time a test
// gets to wait for it.
exports.waitForElementToBeRemoved = async function waitForElementToBeRemoved(fn, opts) {
  await exports.waitFor(() => {
    if (!removed(fn())) throw new Error('The element was not removed')
  }, opts)
}

function removed(found) {
  return found === null || (Array.isArray(found) && found.length === 0)
}

function* descendants(node) {
  if (node === null) return

  yield node

  // The children of a text node are runs of its text rather than nodes.
  if (node instanceof Text) return

  for (const child of node.children) yield* descendants(child)
}

// A text node shows its own text followed by that of its nested runs.
function content(fragment) {
  let text = fragment.text

  for (const child of fragment.children) text += content(child)

  return text
}

function matches(actual, expected, opts) {
  const { exact = true } = opts

  if (expected instanceof RegExp) return expected.test(actual)

  if (exact) return actual === expected

  return actual.toLowerCase().includes(expected.toLowerCase())
}

function show(expected) {
  return expected instanceof RegExp ? String(expected) : JSON.stringify(expected)
}
