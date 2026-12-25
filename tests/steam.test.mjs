import {test} from 'node:test'
import assert from 'node:assert/strict'
import {steamAwards} from '../desktop/steam.mjs'
test('local mode, achievement allowlist, delayed readiness and idempotence',()=>{
 let calls=0
 const load=()=>({init:()=>({achievement:{activate:()=>++calls>1}})})
 assert.equal(steamAwards(0,load)('ROOTS'),false)
 const grant=steamAwards(1,load)
 assert.equal(grant('bad'),false)
 assert.equal(grant('ROOTS'),false)
 assert.equal(grant('ROOTS'),true)
 assert.equal(grant('ROOTS'),true)
 assert.equal(calls,2)
})
