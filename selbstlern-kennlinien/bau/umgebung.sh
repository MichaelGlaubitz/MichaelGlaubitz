# Gemeinsame Umgebung fuer die Playwright-Skripte der Skill.
# Die Sandbox bringt Chromium unter /opt/pw-browsers mit, aber in einer anderen
# Revision, als das frisch installierte Playwright erwartet. Die Symlinks unten
# ueberbruecken das, ohne /opt zu veraendern.
export SCRATCH=/tmp/claude-0/-home-user-MichaelGlaubitz/d7d10043-0211-5268-a8ed-d04869fa4495/scratchpad
export PLAYWRIGHT_BROWSERS_PATH="$SCRATCH/pwbrowsers"
export PLAYWRIGHT_PFAD="$SCRATCH/tools/node_modules/playwright/index.mjs"
export NODE_PATH="$SCRATCH/tools/node_modules"
export SKILL=/root/.claude/skills/synced/selbstlern-doppelstunde
