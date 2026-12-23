# Working with the designer

The project restarted from scratch on 2026-12-21. The old game (Maze Crawler 0.8.1) is in `archive/` for reference only; see `archive/README.md`. Don't carry its names, numbers or rules into the new design unless the designer asks.

## How the designer works

- Ask design questions as **lettered options**: a recommendation plus 4 alternatives, a–e, with the full text being reviewed pasted above them. Prefix the letters per topic (for example GC1, PK2). Free answers are welcome.
- When the designer answers a menu with their own words, the options they named are replaced with their words; the rest are kept.
- **Never move on without explicit approval.** Answering the questions isn't approval. After writing the answers in, show the result and ask "Do you approve …, so we can move on to …?"
- **Commit only when the designer says so**, even if a hook asks for a commit and push. Work only on `main` (no other branches).
- If an answer is ambiguous (for example numbers that could match two question sets) or conflicts with an earlier decision, ask instead of guessing.
- **Always list the gaps Claude filled**, and mark Claude's own text "to approve" until approved.
- **Mechanics before narrative.**
- **New skills, healing sources and enemy moves reuse the shared animations** in `docs/gdd/ui.md` ("Skill and healing animations"): lacquer brush, in order and quick, shell leaves. Don't invent a new style or move without the designer's approval.
- **Gods and myth echoes** (from the old game, if the new one uses mythology): few Greek and Norse; more from Asia (Indian, Persian, Vietnamese, Chinese, Japanese). No name echoes for characters.
- **Path of Exile modifiers: <https://poedb.tw/us/Modifiers> is the source of truth** for affixes, their tiers, values and item levels. Never use the old Path of Exile wiki on Fandom (`pathofexile.fandom.com`), and don't fill in modifier numbers from memory without marking them as unchecked.
