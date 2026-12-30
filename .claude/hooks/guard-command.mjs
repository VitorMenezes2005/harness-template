// PreToolUse (Bash|PowerShell): barra comandos perigosos.
// Exit 2 bloqueia e devolve o stderr ao agente. É lista negra: complementa o sandbox, não substitui.
import { readFileSync } from 'node:fs'

function block(reason) {
  console.error(`Bloqueado: ${reason}`)
  process.exit(2)
}

let command
try {
  command = JSON.parse(readFileSync(0, 'utf8')).tool_input.command
  if (typeof command !== 'string') throw new Error('sem comando')
} catch {
  // Sem conseguir ler o comando, bloqueia em vez de deixar passar.
  block('guard-command.mjs não conseguiu ler o comando.')
}

const text = command.replace(/\\\r?\n/g, ' ')
// Um comando por item, sem aspas nem redirecionamentos como 2>&1.
const segments = text
  .replace(/\d*>&[\d-]+/g, '')
  .replace(/["']/g, '')
  .split(/[;&|()`\n]+/)
  .map((s) => s.trim())

for (const s of segments) {
  const git = s.match(/(?:^|[\s/\\])git(?:\.exe)?\s+(?:-\S+\s+(?:[^-\s]\S*\s+)?)*?(push|commit)(?=\s|$)(.*)/)
  if (git?.[1] === 'push' && /\s(--force|-[a-zA-Z]*f[a-zA-Z]*|\+\S+)(?=\s|$)/.test(git[2])) {
    block('push forçado pode apagar commits no remoto. Peça ao dono do projeto.')
  }
  if (git && /\s--no-verify(?=\s|$)/.test(git[2])) {
    block('--no-verify pula as verificações. Corrija a causa da falha.')
  }

  const rm = s.match(/(?:^|\s)rm\s+(.*)/)
  if (rm) {
    const args = rm[1].split(/\s+/)
    const recursive = args.some((a) => a === '--recursive' || /^-[a-zA-Z]*[rR]/.test(a))
    const force = args.some((a) => a === '--force' || /^-[a-zA-Z]*f/.test(a))
    if (recursive && force) block('rm recursivo e forçado não tem volta. Apague arquivos específicos.')
  }
  if (/(?:^|\s)(remove-item|ri|del|rd|rmdir)\s/i.test(s) && /\s-r\w*/i.test(s) && /\s-fo\w*/i.test(s)) {
    block('remoção recursiva e forçada não tem volta. Apague arquivos específicos.')
  }
}

if (/\b(curl|wget|iwr|irm|invoke-webrequest|invoke-restmethod)\b[^;\n]*\|\s*(sudo\s+)?(\S*\/)?(sh|bash|zsh|iex|invoke-expression|node|python3?)\b/i.test(text)) {
  block('baixar e executar direto roda código sem revisão. Baixe, leia e só então execute.')
}

if (/\b(drop\s+(table|database|schema)|truncate\s+table)\b/i.test(text)) {
  block('DROP e TRUNCATE apagam dados. Use uma migração revisada.')
}

// Barra .env e variantes; libera .env.example, process.env e import.meta.env.
if (/(^|[^\w?.\])])\.env(?!\.example(?![\w.-]))(?!\w)/.test(text)) {
  block('o comando toca em .env, que guarda segredos. Use o .env.example para ver os nomes das variáveis.')
}
