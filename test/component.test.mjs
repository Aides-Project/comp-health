import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import manifest from '../component/component.json' with {type:'json'}
import fixtures from './fixtures/contracts.json' with {type:'json'}

const sources = {
  polar: {name:'Polar', origin:'https://www.polaraccesslink.com', metrics:{sleep:'sleep',training:'training'}}
}
const read = path => JSON.parse(readFileSync(new URL('../component/'+path,import.meta.url)))
const fields = object => Object.keys(object).sort()

test('Health 1.0 needs the group-aware host and only native service profiles', () => {
  assert.equal(manifest.id,'health')
  assert.equal(manifest.version,'1.0.0')
  assert.equal(manifest.minAidesVersion,'0.8.3')
  assert.deepEqual(manifest.connectors.map(c=>c.id).sort(),fields(sources))
  assert.equal(manifest.datasets,undefined)
})

for (const {id,entry} of manifest.connectors) {
  const connector = read(entry)
  const {origin,metrics,name} = sources[id]
  test(id + ' requires a separate connection and a selected metric', () => {
    assert.equal(entry,'connector/'+id+'.json')
    assert.deepEqual(fields(connector),['connections','operations','resources'])
    assert.deepEqual(connector.connections,[{id,origin}])
    assert.deepEqual(connector.resources,[{id:'metric',type:'resource'}])
    assert.deepEqual(connector.operations.map(op=>op.id).sort(),fields(metrics))
  })

  for (const op of connector.operations) {
    const metric = metrics[op.id]
    const rows = fixtures.filter(row=>row.connector===id && row.operation===op.id)
    test(id+'/'+op.id+' is a read-only, metric-specific native display', () => {
      assert.deepEqual(op.execution,{adapter:'host',version:1,capability:'service',action:'read',profile:{id}})
      assert.deepEqual(op.effects,['read','outbound'])
      assert.deepEqual(op.availability,['view'])
      assert.equal(op.connection,id)
      assert.deepEqual(op.resources,['metric'])
      assert.deepEqual(op.input.required,['resource','from','to'])
      for (const shape of [op.input,op.output]) {
        assert.equal(shape.additionalProperties,false)
        assert.deepEqual(shape.properties.resource,{type:'string',format:'resource',enum:[metric]})
        assert.equal(shape.properties.from.format,'date')
        assert.equal(shape.properties.to.format,'date')
      }
      const result = op.output.properties
      assert.deepEqual(result.source.enum,[name])
      assert.equal(result.items.items.additionalProperties,false)
      assert.ok(result.items.maxItems>0 && result.items.maxItems<=512)
      assert.deepEqual(fields(op.input.properties),['resource','from','to',
        ...(op.id==='training'?['heartRate']:op.id==='weight'?['unit','origin']:[])].sort())
      for (const key of ['notes','location','latitude','longitude','subject','account','email','token','route']) {
        assert.ok(!(key in result || key in result.items.items.properties))
      }
    })
    test(id+'/'+op.id+' rejects other callers, wrong metrics and location disclosure', () => {
      const denied = rows.filter(r=>r.expect==='deny')
      for (const caller of ['agent','widget','automation','script']) {
        assert.ok(denied.some(r=>r.caller===caller))
      }
      assert.ok(denied.some(r=>r.input.resource!==metric))
      assert.ok(denied.some(r=>r.output?.items[0]?.location))
      const positive = rows.filter(r=>r.expect==='accept')
      assert.deepEqual(new Set(positive.map(r=>r.output.status)),new Set(['ok','empty','partial','offline','rateLimited']))
      for (const {caller,input,output} of positive) {
        assert.equal(caller,'view')
        assert.equal(input.resource,metric)
        assert.equal(output.resource,metric)
        assert.equal(output.source,name)
        assert.equal(output.from,input.from)
        assert.equal(output.to,input.to)
        assert.ok(output.to>output.from)
        for (const item of output.items) {
          assert.ok(item.date>=input.from && item.date<input.to)
          if (input.heartRate!=='yes') assert.equal(item.averageBpm,undefined)
          if (metric==='sleep') {
            assert.equal((Date.parse(item.end)-Date.parse(item.start))/1000,item.spanSeconds)
            if (item.asleepSeconds!=null) assert.ok(item.asleepSeconds<=item.spanSeconds)
          }
        }
      }
    })
  }
}

test('training only exposes session average bpm on request', () => {
  const rows = fixtures.filter(r=>r.operation==='training' && r.expect==='accept' && r.output.status==='ok')
  assert.ok(rows.some(r=>r.input.heartRate==='yes' && Number.isInteger(r.output.items[0].averageBpm)))
  assert.ok(rows.some(r=>r.input.heartRate==='no' && !('averageBpm' in r.output.items[0])))
})
