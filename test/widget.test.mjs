import assert from 'node:assert/strict'
import {readFileSync, readdirSync} from 'node:fs'
import {test} from 'node:test'
import contracts from './fixtures/contracts.json' with {type:'json'}

const component = new URL('../component/',import.meta.url)
const read = path => JSON.parse(readFileSync(new URL(path,component)))
const sources = ['googlehealth','polar']

test('One local card per source, with no unrelated health surfaces', () => {
  assert.deepEqual(readdirSync(new URL('widgets/',component)).sort(), sources.map(id=>id+'.json'))
})

for (const id of sources) {
  const card = read('widgets/'+id+'.json')
  const connector = read('connectors/'+id+'.json')

  test(id+' fallback links only to its own view and cannot read, refresh, bind or export a result', () => {
    // The native one-shot summary is not a DSL operation. Reject new paths
    // such as nested controls, state references, chat projections or timers.
    assert.deepEqual(Object.keys(card).sort(), [
      'accessibility','emptyState','errorState','layout','presentationVersion','target','title'
    ])
    assert.equal(card.presentationVersion,4)
    assert.equal(card.target,id)
    assert.equal(card.title,'@l10n:widget.'+id+'.name')
    assert.equal(card.accessibility,'@l10n:tile.'+id+'.access')
    assert.equal(card.emptyState,'@l10n:tile.empty')
    assert.equal(card.errorState,'@l10n:tile.error')
    assert.deepEqual(card.layout,[
      {type:'text',text:'@l10n:tile.hidden'},
      {type:'text',text:'@l10n:tile.'+id+'.review'}
    ])
  })

  test(id+' denies direct widget access even with the exact input of a valid view request', () => {
    const cases = contracts.filter(row=>row.connector===card.target)
    const denied = cases.filter(row=>row.caller==='widget')
    assert.ok(denied.length>0 && denied.every(row=>row.expect==='deny'))
    for (const op of connector.operations) {
      assert.deepEqual(op.availability,['view'])
      const request = denied.find(row=>row.operation===op.id)
      assert.ok(request,op.id)
      const allowed = cases.find(row=>row.caller==='view' && row.operation===op.id &&
        row.expect==='accept' && row.output?.status==='ok')
      assert.ok(allowed,op.id)
      assert.deepEqual(request.input,allowed.input)
    }
  })
}
