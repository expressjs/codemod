import type Js from '@codemod.com/jssg-types/src/langs/javascript'
import type { Edit, SgNode, SgRoot } from '@codemod.com/jssg-types/src/main'

const REQUEST_NAMES = new Set(['req', 'request'])
const HANDLER_SIBLING_NAMES = new Set(['res', 'response', 'next', 'err'])

function findParentFunctionParameters(node: SgNode<Js>): SgNode<Js, 'formal_parameters'> | null {
  let parent = node.parent()
  while (parent) {
    if (parent.is('formal_parameters')) return parent
    parent = parent.parent()
  }
  return null
}

/**
 * Conservative request check: the object must be a function parameter whose
 * name is a conventional request name (`req`/`request`) OR that sits beside
 * conventional handler siblings (`res`, `response`, `next`, `err`). This keeps
 * the transform off lookalike objects such as `new URL(...).host`,
 * `location.host`, `options.host`, and `(item) => item.host` map callbacks.
 */
function isRequestObject(obj: SgNode<Js>): boolean {
  const objDef = obj.definition({ resolveExternal: false })
  if (!objDef) return false

  const isParameter = objDef.node.matches({
    rule: { inside: { kind: 'formal_parameters', stopBy: 'end' } },
  })
  if (!isParameter) return false

  if (REQUEST_NAMES.has(obj.text())) return true

  const parameters = findParentFunctionParameters(objDef.node)
  if (!parameters) return false

  return parameters.findAll({ rule: { kind: 'identifier' } }).some((param) => HANDLER_SIBLING_NAMES.has(param.text()))
}

async function transform(root: SgRoot<Js>): Promise<string | null> {
  const rootNode = root.root()

  const nodes = rootNode.findAll({
    rule: {
      any: [{ pattern: '$OBJ.host' }, { pattern: '$OBJ?.host' }],
    },
  })

  if (!nodes.length) return null

  const edits: Edit[] = []

  for (const member of nodes) {
    const obj = member.getMatch('OBJ')
    if (!obj) continue
    if (!isRequestObject(obj)) continue

    // Preserve optional chaining: `req?.host` -> `req?.hostname`
    const chain = member.text().includes('?.') ? '?.' : '.'
    edits.push(member.replace(`${obj.text()}${chain}hostname`))
  }

  if (!edits.length) return null

  return rootNode.commitEdits(edits)
}

export default transform
