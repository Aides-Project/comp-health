import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {isDeepStrictEqual} from 'node:util'
import manifest from '../component/component.json' with {type:'json'}
import cases from './fixtures/contracts.json' with {type:'json'}

const read = file => readFileSync(new URL('../component/' + file, import.meta.url), 'utf8')
const json = file => JSON.parse(read(file))
const entry = 'skills/health/SKILL.md'
const text = read(entry)
const [en,zh] = text.split('\n## 简体中文\n')

test('Health has one bilingual guidance entry with no required or optional connection', () => {
  assert.equal(manifest.skills.length,1)
  const [guide] = manifest.skills
  assert.deepEqual(Object.keys(guide).sort(),['aliases','entry','examples','id','name'])
  assert.equal(guide.id,'health')
  assert.equal(guide.entry,entry)
  assert.equal(guide.name,json('locales/en.json')['skill.health.name'])
  assert.match(json('locales/zh-Hans.json')['skill.health.name'],/\p{Script=Han}/u)
  assert.match(text,/^---\nname: health\ndescription: [^\n]+\n---\n\n## English\n/)
  assert.deepEqual(guide.examples,[en,zh].map(section=>section.match(/^> (.+)$/m)[1]))
  assert.doesNotMatch(text,/https?:\/\/|\$data\.|\$state\.|connector:|\]\(/i)
})

for (const [lang,section,steps,coverage,privacy] of [
  ['en',en,
    ['Review health','Sleep','Primary account','7 days','Through','Run report','Primary','Last sync',
      'Current','Previous','Measured','Missing','Unknown','Average','Span','Change in average','Daily details','Asleep','Compare separately'],
    ['measured nights as its denominator','Missing nights never count as zero','Unknown or overlapping sleep is excluded',
      'no comparison is available','Only the primary source supplies totals'],
    ['Never call tools or connectors','write records','Give no diagnosis','Never request, repeat, compute, summarize',
      'local or cloud models','On denial or revocation, stop','**Clear**','**Settings → Accounts**']],
  ['zh-Hans',zh,
    ['健康回顾','睡眠','主账户','7 天','截至','生成报告','主来源','上次同步',
      '本期','前期','有效','缺测','未知','均值','卧床跨度','均值变化','逐日明细','睡着','并列查看'],
    ['以该期有效夜数为分母','缺测不算零','未知或区间重叠的夜晚不计入均值',
      '结果不完整时无法比较','只有主来源显示合计'],
    ['禁止调用工具或连接器','写入记录','不得提供诊断','禁止索取、复述、计算、摘要',
      '本地或云端模型','拒绝或撤权后停止','**清除**','**设置 → 账户**']]
]) {
  test(lang+' starts with a source, then leads to measured nights and per-period details', () => {
    let cursor = section.indexOf('1. ')
    assert.ok(cursor >= 0)
    const first = section.slice(cursor,section.indexOf('\n',cursor))
    for (const source of ['Polar Flow','Google Health']) assert.ok(first.includes(source),source)
    for (const step of steps) {
      cursor = section.indexOf('**'+step+'**',cursor+1)
      assert.notEqual(cursor,-1,step)
    }
    for (const rule of coverage) assert.ok(section.includes(rule),rule)
  })

  test(lang+' keeps readings, account selection, recovery and decisions out of chat', () => {
    for (const rule of privacy) assert.ok(section.includes(rule),rule)
    for (const provider of ['Fitbit','Pixel Watch','Google Health','Polar Flow']) {
      assert.ok(section.includes(provider),provider)
    }
    for (const step of lang==='en' ? ['Exercise','Weight','Unit','Origin','Manage sources…','Refresh']
      : ['运动','体重','单位','来源','管理来源…','刷新']) {
      assert.ok(section.includes('**'+step+'**'),step)
    }
  })
}

for (const provider of ['polar','googlehealth']) {
  test(provider+' authorizes its own native report only and denies identical agent inputs', () => {
    const source = manifest.connectors.find(c=>c.id===provider)
    const page = manifest.views.find(v=>v.id===provider)
    assert.deepEqual(page.requires,['connector:'+provider])
    const view = json(page.entry)
    const connector = json(source.entry)
    for (const op of connector.operations) {
      const feed = view.dataSources.find(s=>s.operation===op.id)
      assert.equal(feed.input.resource,op.input.properties.resource.enum[0])
      assert.deepEqual(op.availability,['view'])
      assert.equal(op.execution.action,'read')
      const rows = cases.filter(c=>c.connector===provider && c.operation===op.id)
      const allowed = rows.find(c=>c.caller==='view' && c.expect==='accept' && c.output?.status==='ok')
      assert.ok(allowed,op.id)
      assert.ok(rows.some(c=>c.caller==='agent' && c.expect==='deny' && !c.output &&
        isDeepStrictEqual(c.input,allowed.input)),op.id)
    }
  })
}
