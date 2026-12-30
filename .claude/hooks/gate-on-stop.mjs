// Stop: só deixa encerrar com o gate verde. Exit 2 faz o agente continuar.
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import path from 'node:path'

const root = path.resolve(process.env.CLAUDE_PROJECT_DIR ?? '.')

let input
try {
  input = JSON.parse(readFileSync(0, 'utf8'))
} catch {
  console.error('gate-on-stop.mjs não conseguiu ler a entrada; o gate não rodou.')
  process.exit(1)
}

// O agente já continuou por causa deste hook: libera, para não entrar em laço.
if (input.stop_hook_active === true) process.exit(0)

// Sem alteração pendente nem commit fora do remoto (só conversa ou leitura), não há o que verificar.
const git = (...args) => spawnSync('git', args, { cwd: root, encoding: 'utf8' })
const status = git('status', '--porcelain')
const unpushed = git('rev-list', '--count', 'HEAD', '--not', '--remotes')
if (status.status === 0 && status.stdout.trim() === '' && unpushed.stdout.trim() === '0') process.exit(0)

const gate = spawnSync(process.execPath, [path.join(root, 'scripts/check.mjs')], { cwd: root, encoding: 'utf8' })
if (gate.status !== 0) {
  const output = `${gate.stdout ?? ''}${gate.stderr ?? ''}`.trim().split('\n').slice(-60).join('\n')
  console.error('O gate falhou. Corrija a causa e rode "node scripts/check.mjs" antes de encerrar.')
  console.error('Se for só formatação, use --fix. Se não der para corrigir, diga ao dono do projeto o que falta.')
  console.error(output)
  process.exit(2)
}
