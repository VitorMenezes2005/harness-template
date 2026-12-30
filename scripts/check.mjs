// Gate único do projeto: detecta a stack e roda formatação, lint, tipos e testes.
// Uso: node scripts/check.mjs [--fix]
// O agente, o hook de Stop e o CI rodam este mesmo arquivo.
// Princípio: o que não foi verificado é erro. Verde só quando tudo rodou de verdade.
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// Exceções conscientes: arquivos que podem ficar sem verificação. Mantenha curto e com o motivo ao lado.
// Ex.: /^src\/main\/resources\/static\// // JS de terceiros
const IGNORED = []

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

function fail(message) {
  console.error(`\n! ${message}`)
  failures.push(message)
}

function listFiles() {
  const git = spawnSync('git', ['ls-files', '-coz', '--exclude-standard'], { cwd: root, encoding: 'utf8' })
  if (git.status !== 0) {
    fail('não consegui listar os arquivos com o git para procurar código sem verificação')
    return []
  }
  const harness = /^(\.claude\/|\.github\/|docs\/|scripts\/(check|harness\.test)\.mjs$)/
  return git.stdout
    .split('\0')
    .filter((f) => f && has(f) && !harness.test(f) && !IGNORED.some((pattern) => pattern.test(f)))
}

const sample = (list) => list.slice(0, 5).join(', ') + (list.length > 5 ? ` e mais ${list.length - 5}` : '')

// Confere nos relatórios JUnit que os testes rodaram mesmo: há ferramentas que saem com 0 sem testar nada.
function checkReports(reports) {
  const total = { tests: 0, skipped: 0, failures: 0, errors: 0 }
  for (const report of reports) {
    for (const [suite] of readFileSync(report, 'utf8').matchAll(/<testsuite\s[^>]*>/g)) {
      for (const key of Object.keys(total)) total[key] += Number(suite.match(new RegExp(`\\s${key}="(\\d+)"`))?.[1] ?? 0)
    }
  }
  if (total.tests - total.skipped <= 0) fail('nenhum teste rodou')
  if (total.skipped > 0) fail(`${total.skipped} teste(s) pulado(s): corrija ou remova`)
  if (total.failures + total.errors > 0) fail(`${total.failures + total.errors} teste(s) falharam`)
}

function checkNode() {
  const scripts = JSON.parse(read('package.json')).scripts ?? {}
  const pm = has('pnpm-lock.yaml') ? 'pnpm' : has('yarn.lock') ? 'yarn' : 'npm'
  const typescript = files.some((f) => /(^|\/)tsconfig[^/]*\.json$|\.(ts|tsx|mts|cts)$/.test(f))
  if (fix && scripts.format) run(`${pm} run format`)

  for (const name of ['format:check', 'lint', ...(typescript ? ['typecheck'] : []), 'test']) {
    const script = scripts[name]
    if (!script) {
      fail(`package.json sem o script "${name}"`)
    } else if (/^\s*(echo|true|exit)\b|\|\|\s*(true|echo|exit\s+0|:)|;\s*(true|exit\s+0)|pass-?with-?no-?tests/i.test(script)) {
      fail(`o script "${name}" passa mesmo sem verificar nada: ${script}`)
    } else {
      run(`${pm} run ${name}`)
    }
  }

  const tests = files.filter((f) => /\.(test|spec)\.[cm]?[jt]sx?$|(^|\/)(__tests__|tests?)\/.*\.[cm]?[jt]sx?$/.test(f))
  if (tests.length === 0) fail('nenhum arquivo de teste Node no projeto')
  const partial = tests.filter((f) => /\b(it|test|describe|suite)\.(only|skip|todo)\b|\bx(it|test|describe)\s*\(|\bfdescribe\s*\(|\bfit\s*\(/.test(read(f)))
  if (partial.length > 0) fail(`testes pulados ou isolados (.skip, .only, .todo) em: ${sample(partial)}`)
}

function checkMaven() {
  const mvn = has('mvnw') ? (windows ? '.\\mvnw.cmd' : 'sh ./mvnw') : 'mvn'
  if (read('pom.xml').includes('spotless-maven-plugin')) {
    run(`${mvn} -B -q spotless:${fix ? 'apply' : 'check'}`)
  } else {
    fail('pom.xml sem spotless-maven-plugin: a formatação não é verificada')
  }

  // Só valem relatórios desta execução; os antigos ficam em target/. A folga cobre a precisão do relógio do disco.
  const start = Date.now() - 2000
  run(`${mvn} -B verify`)
  const reports = files
    .filter((f) => path.posix.basename(f) === 'pom.xml')
    .flatMap((f) => ['surefire-reports', 'failsafe-reports'].map((dir) => path.join(root, path.dirname(f), 'target', dir)))
    .filter(existsSync)
    .flatMap((dir) => readdirSync(dir).filter((f) => /^TEST-.*\.xml$/.test(f)).map((f) => path.join(dir, f)))
    .filter((report) => statSync(report).mtimeMs >= start)
  checkReports(reports)
}

function checkPython() {
  const venv = windows ? '.venv\\Scripts\\python.exe' : '.venv/bin/python'
  const python = has('uv.lock') ? 'uv run python' : has(venv) ? venv : 'python'
  if (fix) run(`${python} -m ruff format .`)
  run(`${python} -m ruff format --check .`)
  run(`${python} -m ruff check .`)
  if (/\[tool\.mypy\]/.test(read('pyproject.toml')) || has('mypy.ini')) run(`${python} -m mypy .`)
  else fail('mypy não configurado (pyproject.toml ou mypy.ini): os tipos não são verificados')

  const report = '.pytest_cache/gate.xml'
  rmSync(path.join(root, report), { force: true })
  run(`${python} -m pytest -q --junitxml=${report}`)
  checkReports(has(report) ? [path.join(root, report)] : [])
}

// Para adicionar uma linguagem: arquivo que a identifica, extensões que ela verifica, sinal de que a raiz
// também cobre as subpastas e a função que roda os comandos.
const STACKS = [
  {
    name: 'Node',
    manifests: ['package.json'],
    code: /\.([cm]?[jt]s|[jt]sx|vue|svelte)$/,
    workspace: () => has('pnpm-workspace.yaml') || /"workspaces"\s*:/.test(read('package.json')),
    check: checkNode,
  },
  {
    name: 'Java (Maven)',
    manifests: ['pom.xml'],
    code: /\.java$/,
    workspace: () => /<modules>/.test(read('pom.xml')),
    check: checkMaven,
  },
  {
    name: 'Python',
    manifests: ['pyproject.toml', 'requirements.txt'],
    code: /\.pyi?$/,
    workspace: () => /\[tool\.uv\.workspace\]/.test(read('pyproject.toml')),
    check: checkPython,
  },
]
const OTHER_CODE =
  /\.(go|rs|cs|fs|vb|php|rb|kts?|scala|groovy|gradle|swift|mm?|dart|c|cc|cpp|h|hpp|exs?|erl|hs|clj|lua|pl|r|jl|zig)$|(^|\/)(go\.mod|Cargo\.toml|composer\.json|Gemfile)$/i

const files = listFiles()
const found = STACKS.filter((stack) => stack.manifests.some(has))
const supported = STACKS.flatMap((stack) => stack.manifests).join(', ')
const howTo = 'Adicione a stack em scripts/check.mjs e em .github/workflows/ci.yml, ou registre a exceção em IGNORED'

if (found.length === 0) {
  // Sem stack, qualquer coisa além de documento, imagem e configuração oculta na raiz é suspeita.
  const notCode = /^\.[^/]+$|(^|\/)(LICENSE|NOTICE|CODEOWNERS)$|\.(md|txt|pdf|png|jpe?g|gif|svg|webp)$/i
  const unknown = files.filter((f) => !notCode.test(f))
  if (unknown.length > 0) fail(`arquivos sem verificação (${sample(unknown)}): nenhuma stack conhecida na raiz (${supported}). ${howTo}`)
  else if (failures.length === 0) console.log(`Nenhuma stack detectada (${supported}) e nenhum código no projeto. Nada a verificar.`)
} else {
  const missing = STACKS.filter((stack) => !found.includes(stack))
  const uncovered = files.filter((f) => OTHER_CODE.test(f) || missing.some((stack) => stack.code.test(f)))
  if (uncovered.length > 0) fail(`código que nenhuma stack da raiz verifica: ${sample(uncovered)}. ${howTo}`)

  for (const stack of STACKS) {
    const nested = files.filter((f) => f.includes('/') && stack.manifests.includes(path.posix.basename(f)))
    if (nested.length > 0 && !(found.includes(stack) && stack.workspace())) {
      fail(`projeto ${stack.name} em subpasta que o gate da raiz não alcança: ${sample(nested)}. ${howTo}`)
    }
  }
}

for (const stack of found) {
  console.log(`\n== ${stack.name}`)
  stack.check()
}

if (failures.length > 0) {
  console.error(`\nGATE FALHOU:\n${failures.map((f) => `  - ${f}`).join('\n')}`)
  process.exit(1)
}
if (found.length > 0) console.log('\nGATE OK')
