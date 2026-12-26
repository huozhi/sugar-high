// Play all three examples:  pnpm demo
import { spawn, spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'

process.chdir(import.meta.dirname)
const node = process.execPath
const command = text => console.log(`\x1b[90m$\x1b[0m ${text}`)

command('ai "write a debounce function" | node stream.js')
const stream = spawn(node, ['stream.js'], { stdio: ['pipe', 'inherit', 'inherit'] })
for (const chunk of readFileSync('samples/answer.md', 'utf8').match(/[\s\S]{1,6}/g)) {
  stream.stdin.write(chunk)
  await wait(30)
}
stream.stdin.end()
await new Promise(resolve => stream.on('close', resolve))
await wait(1200)

console.log()
command('node frame.js samples/cart.ts:5:10-28 "Expected a number, got a string"')
spawnSync(node, ['frame.js', 'samples/cart.ts:5:10-28', 'Expected a number, got a string'], { stdio: 'inherit' })
await wait(1200)

console.log()
command('git diff | node diff.js')
spawnSync(node, ['diff.js', ...process.argv.slice(2)], { input: readFileSync('samples/change.diff'), stdio: ['pipe', 'inherit', 'inherit'] })
