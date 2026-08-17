# GSD Global Project Template

A production-grade template system built on top of [GSD (Get Shit Done)](https://github.com/gsd-build/get-shit-done) — the context engineering layer for Claude Code.

## What This Is

GSD gives you the workflow engine. This template gives you the *decisions already made* — design standards, component choices, testing strategy, accessibility rules, DB timing — so Claude never guesses and you never repeat yourself.

Two layers:

- **Global Standards** (`global-standards/`) — your permanent engineering philosophy. Install once. Every project inherits it.
- **Project Template** (`project-template/`) — copy this per project. Fill in the blanks. Everything else is pre-decided.

---

## Directory Structure

```
gsd-template/
├── README.md                          ← You are here
│
├── global-standards/                  ← Install once globally (~/.claude/)
│   ├── GLOBAL-STANDARDS.md            ← Master reference Claude always reads
│   ├── DESIGN-SYSTEM.md               ← Component library, tokens, patterns
│   ├── TESTING-STANDARDS.md           ← When/how to test everything
│   ├── ACCESSIBILITY-STANDARDS.md     ← WCAG rules, component a11y checklist
│   ├── ARCHITECTURE-STANDARDS.md      ← Folder structure, naming, data flow
│   └── SECURITY-STANDARDS.md          ← Auth, env vars, API security
│
└── project-template/                  ← Copy per project
    ├── CLAUDE.md                       ← Project-specific overrides (auto-loaded)
    ├── .planning/
    │   ├── PROJECT.md                  ← Fill in: vision, goals, users
    │   ├── REQUIREMENTS.md             ← Fill in: v1/v2 scope
    │   ├── ROADMAP.md                  ← Fill in: phases
    │   ├── STATE.md                    ← Current state/decisions
    │   ├── config.json                 ← GSD config (pre-configured)
    │   └── phases/XX-phase-name/       ← Auto-created by GSD per phase
    └── docs/
        ├── PHASE-CHECKLIST.md          ← Per-phase exit criteria
        └── DB-DECISION-GUIDE.md        ← When to create schema/migrate
```

---

## How to Use This

### One-time Global Setup

```bash
# 1. Install GSD globally
npx get-shit-done-cc@latest

# 2. Copy global standards to Claude's global config directory
mkdir -p ~/.claude/standards/
cp global-standards/* ~/.claude/standards/

# 3. Reference them in your global CLAUDE.md
cat >> ~/.claude/CLAUDE.md << 'EOF'

## Global Engineering Standards
Always read and apply these before writing any code:
- ~/.claude/standards/GLOBAL-STANDARDS.md
- ~/.claude/standards/DESIGN-SYSTEM.md
- ~/.claude/standards/TESTING-STANDARDS.md
- ~/.claude/standards/ACCESSIBILITY-STANDARDS.md
- ~/.claude/standards/ARCHITECTURE-STANDARDS.md
- ~/.claude/standards/SECURITY-STANDARDS.md
EOF
```

### Per-Project Setup

```bash
# 1. Copy project template
cp -r project-template/ my-new-project/
cd my-new-project/

# 2. Fill in the blanks (look for FILL-IN markers)
# Edit: .planning/PROJECT.md, REQUIREMENTS.md, ROADMAP.md
# Edit: CLAUDE.md for project-specific overrides

# 3. Start GSD
claude --dangerously-skip-permissions
/gsd:new-project
```

### Per-Phase Workflow

```
/gsd:discuss-phase N    → Faster: Claude already knows your standards
/gsd:plan-phase N       → Plans respect your components, tests, a11y rules
/gsd:execute-phase N    → Code follows your conventions automatically
/gsd:verify-work N      → Check PHASE-CHECKLIST.md before advancing
```

---

## Core Philosophy

GSD solves context rot. This template solves *decision rot* — the repeated conversations where you re-explain the same preferences every project.

Global standards are defined once. Projects only specify what differs.
