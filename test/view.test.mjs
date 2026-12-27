import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync, readFileSync} from 'node:fs'

const file = path => new URL('../component/' + path, import.meta.url)
const read = path => JSON.parse(readFileSync(file(path)))
const manifest = read('component.json')
const ids = {
  polar: {sleep: 'sleep', training: 'training'},
  googlehealth: {googlesleep: 'sleep', exercise: 'activity', weight: 'weight'}
}
const keys = new Set()

// The renderer skips these sources. Only the trusted report assembles an
// interval and sends it through the matching connection after user selection.
for (const [id, metrics] of Object.entries(ids)) {
  const entry = 'views/' + id + '.json'
  const page = read(entry)
  const connector = read('connectors/' + id + '.json')
  test(id + ' declares exactly the display reads for this connection and no usable date defaults', () => {
    assert.equal(page.presentationVersion, 4)
    assert.deepEqual(page.state, {from:'', to:''})
    assert.deepEqual(page.dataSources.map(s => s.id), Object.keys(metrics))
    assert.deepEqual(connector.operations.map(op => op.id).sort(), Object.keys(metrics).sort())
    for (const source of page.dataSources) {
      const {id: operation} = source
      const op = connector.operations.find(op => op.id === operation)
      assert.equal(op.connection, id)
      assert.deepEqual(op.availability, ['view'])
      assert.deepEqual(op.input.properties.resource.enum, [metrics[operation]])
      assert.deepEqual(source, {
        id: operation, operation, name:'@l10n:page.' + id + '.' + operation,
        input:{resource:metrics[operation], from:'$state.from', to:'$state.to'}
      })
    }
  })

  test(id + ' has no ordinary actions, refresh, reading projections or sharing surfaces', () => {
    assert.deepEqual(Object.keys(page).sort(),
      ['accessibility','dataSources','emptyState','errorState','layout','presentationVersion','state','title'])
    assert.equal(page.title, '@l10n:view.' + id + '.name')
    assert.equal(page.accessibility, '@l10n:page.' + id + '.accessibility')
    assert.equal(page.emptyState, '@l10n:page.empty')
    assert.equal(page.errorState, '@l10n:page.error')
    const [connection, review, privacy] = page.layout
    assert.equal(page.layout.length, 3)
    assert.deepEqual(connection, {type:'binding', title:'@l10n:page.' + id + '.connection'})
    assert.deepEqual(review, {type:'group', title:'@l10n:page.' + id + '.review', children:[
      {type:'text', text:'@l10n:page.start'},
      {type:'text', text:'@l10n:page.' + id + '.details'},
      {type:'text', text:'@l10n:page.coverage'}
    ]})
    assert.deepEqual(privacy, {type:'group', title:'@l10n:page.privacy', children:[
      {type:'text', text:'@l10n:page.clear'},
      {type:'text', text:'@l10n:page.change'},
      {type:'text', text:'@l10n:page.' + id + '.revoke'}
    ]})
  })

  for (const match of JSON.stringify(page).matchAll(/@l10n:([A-Za-z0-9_.]+)/g)) keys.add(match[1])
}

// Before assembly the package owner stages these files separately. Once
// either is present the integration checks require the complete set.
if (manifest.views || existsSync(file('locales'))) {
  test('each source remains usable without the other connector', () => {
    assert.deepEqual(manifest.views.map(v => v.id).sort(), Object.keys(ids).sort())
    for (const view of manifest.views) {
      assert.deepEqual(view.requires, ['connector:' + view.id])
      assert.equal(view.optionalRequires, undefined)
      assert.equal(view.entry, 'views/' + view.id + '.json')
      assert.equal(view.name, read('locales/en.json')['view.' + view.id + '.name'])
    }
  })
  test('all report, privacy and recovery labels are available in both languages', () => {
    const en = read('locales/en.json')
    const zh = read('locales/zh-Hans.json')
    for (const key of keys) {
      assert.ok(en[key]?.trim(), key)
      assert.ok(zh[key]?.trim(), key)
      assert.notEqual(en[key], zh[key], key)
    }
  })
}
