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
      'accessibility','emptyState','errorState','layout','presentationVersion','size','target','title','widgetPresentation'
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

  test(id+' uses only localized static examples for all three preview sizes', () => {
    assert.equal(card.size,'medium')
    const metric = id==='polar' ? 'sleep' : 'weight'
    const rows = [metric,'coverage','updated'].map(field => ({
      title:'@l10n:widget.'+id+'.sample.'+field+'.title',
      value:'@l10n:widget.'+id+'.sample.'+field+'.value'
    }))
    assert.deepEqual(card.widgetPresentation,{
      version:1,
      variants:{small:{maxRows:1},medium:{maxRows:3},large:{maxRows:6}},
      sample:{rows}
    })
    for (const locale of ['en','zh-Hans']) {
      const labels = read('locales/'+locale+'.json')
      const value = key => labels[key.slice('@l10n:'.length)]
      for (const row of rows) {
        for (const key of [row.title,row.value]) assert.ok(value(key)?.trim(),key)
      }
      const units = id==='polar' ? {en:/min$/, 'zh-Hans':/分$/} : {en:/kg$/, 'zh-Hans':/千克$/}
      assert.match(value(rows[0].value),units[locale])
      assert.match(value(rows[1].value),/7/)
      assert.match(value(rows[2].value),/^\d{2}:\d{2}$/)
    }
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
