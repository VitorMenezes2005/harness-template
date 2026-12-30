// PostToolUse (Edit|Write): formata só o arquivo editado, se o formatador do projeto estiver instalado.
// Exit 2 devolve o erro ao agente. Java é formatado pelo build, por ser lento demais para rodar a cada edição.
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

const root = path.resolve(process.env.CLAUDE_PROJECT_DIR ?? '.')

let file
try {
  file = path.resolve(root, JSON.parse(readFileSync(0, 'utf8')).tool_input.file_path)
} catch {
  console.error('format-file.mjs não conseguiu ler o arquivo editado.')
  process.exit(1)
}

const relative = path.relative(root, file)
if (relative.startsWith('..') || path.isAbsolute(relative) || !existsSync(file)) process.exit(0)

function run(bin, args) {
  const result = spawnSync(bin, args, { cwd: root, encoding: 'utf8' })
  if (result.error || result.status !== 0) {
    console.error(`Falha ao verificar ${relative}. Corrija o código, sem desligar a regra:`)
    console.error(result.error?.message ?? `${result.stdout}${result.stderr}`)
    process.exit(2)
  }
}

const ext = path.extname(file)

if (['.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx', '.css', '.html', '.vue'].includes(ext)) {
  // Chama o JS do pacote direto: os atalhos .cmd do Windows não rodam sem shell.
  const prettier = path.join(root, 'node_modules/prettier/bin/prettier.cjs')
  if (existsSync(prettier)) run(process.execPath, [prettier, '--write', '--ignore-unknown', file])
}

if (ext === '.py') {
  const ruff = [path.join(root, '.venv/Scripts/ruff.exe'), path.join(root, '.venv/bin/ruff')].find(existsSync)
  if (ruff) {
    run(ruff, ['format', file])
    // F401 fica para o gate: o import costuma ser escrito antes do uso.
    run(ruff, ['check', '--extend-ignore', 'F401', file])
  }
}
