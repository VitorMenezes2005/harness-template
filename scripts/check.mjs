// Gate único do projeto: detecta a stack e roda formatação, lint, tipos e testes.
// Uso: node scripts/check.mjs [--fix]
// O agente, o hook de Stop e o CI rodam este mesmo arquivo.
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const fix = process.argv.includes('--fix')
const windows = process.platform === 'win32'
const has = (file) => existsSync(path.join(root, file))
const read = (file) => (has(file) ? readFileSync(path.join(root, file), 'utf8') : '')

const failures = []

function run(command) {
  console.log(`\n> ${command}`)
  // shell: true porque npm e mvnw são .cmd no Windows. Os comandos são fixos, sem entrada externa.
  const { status } = spawnSync(command, { cwd: root, shell: true, stdio: 'inherit' })
  if (status !== 0) failures.push(command)
}

function missing(message) {
  console.error(`\n! ${message}`)
  failures.push(message)
}

function checkNode() {
  const scripts = JSON.parse(read('package.json')).scripts ?? {}
  const pm = has('pnpm-lock.yaml') ? 'pnpm' : has('yarn.lock') ? 'yarn' : 'npm'
  if (fix && scripts.format) run(`${pm} run format`)
  for (const name of ['format:check', 'lint', 'typecheck']) {
    if (scripts[name]) run(`${pm} run ${name}`)
    else console.log(`\n- package.json sem o script "${name}": etapa pulada`)
  }
  if (scripts.test) run(`${pm} run test`)
  else missing('package.json sem o script "test"')
}

function checkMaven() {
  const mvn = has('mvnw') ? (windows ? '.\\mvnw.cmd' : 'sh ./mvnw') : 'mvn'
  if (read('pom.xml').includes('spotless-maven-plugin')) {
    run(`${mvn} -B -q spotless:${fix ? 'apply' : 'check'}`)
  } else {
    console.log('\n- pom.xml sem spotless-maven-plugin: formatação pulada')
  }
  run(`${mvn} -B verify`)
}

function checkPython() {
  const venv = windows ? '.venv\\Scripts\\python.exe' : '.venv/bin/python'
  const python = has('uv.lock') ? 'uv run python' : has(venv) ? venv : 'python'
  if (fix) run(`${python} -m ruff format .`)
  run(`${python} -m ruff format --check .`)
  run(`${python} -m ruff check .`)
  if (/\[tool\.mypy\]/.test(read('pyproject.toml')) || has('mypy.ini')) run(`${python} -m mypy .`)
  else console.log('\n- mypy não configurado: tipos pulados')
  // O pytest também falha quando não acha nenhum teste.
  run(`${python} -m pytest -q`)
}

const stacks = [
  ['Node', has('package.json'), checkNode],
  ['Java (Maven)', has('pom.xml'), checkMaven],
  ['Python', has('pyproject.toml') || has('requirements.txt'), checkPython],
].filter(([, found]) => found)

if (stacks.length === 0) {
  console.log('Nenhuma stack detectada (package.json, pom.xml, pyproject.toml ou requirements.txt). Nada a verificar.')
}
for (const [name, , check] of stacks) {
  console.log(`\n== ${name}`)
  check()
}

if (failures.length > 0) {
  console.error(`\nGATE FALHOU:\n${failures.map((f) => `  - ${f}`).join('\n')}`)
  process.exit(1)
}
if (stacks.length > 0) console.log('\nGATE OK')
