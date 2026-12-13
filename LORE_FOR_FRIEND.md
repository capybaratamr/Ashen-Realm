# Writing lore for Ashen Realm

All the story text lives in one file: **lore.js**. Open it in any text editor (Notepad works) and replace the text between the quotes.

## What you can write
| Section | Where it shows up in the game | Length |
|---|---|---|
| `INTRO` | Opening screen (and the H help screen) | A few sentences to 3 short paragraphs |
| `REGION_LORE` | Banner when you enter each of the 6 lands | 1 to 2 sentences |
| `BOSS_LORE` | Boss cutscene title card + health bar (`name`, `sub`) | Name, plus one short line |
| `CLASS_LORE` | The 8 starting classes: a name and a one-line description each (keep the keys) | 1 sentence each |
| `ENDING` | Ending screen after the final boss (a list of paragraphs) | 1 to 3 short paragraphs |
| `RELIC_LORE` | Name + description of each boss's reward | Name + 1 sentence |
| `CODEX` | A lore-book screen in the next update | Any number of entries |

## The world (so far)
You wake beneath **Hollow Keep**, a walled castle town at the southern edge of a large continent. After escaping the dungeon, explore Ironwake Market and find the inner throne gate. **Pargillion, the Soot**, guards the throne room; defeating him opens the northern keep gate and grants the curved blade **Death**. Beyond the gate lie nine distinct regions, with roads and rivers leading north toward **Vael Orrun, the Fallen Astronomer**, in the Northstar Observatory. The player is an "Emberless" who relights nine regional beacons. Leveling, equipment, flasks, and boss relics all contribute to progression. Everything is original: please don't use names or lore from other games.

## Rules so nothing breaks
- Don't rename the words on the **left** (`hollow`, `marsh`, `gate`, `tide`, `queen`, ...). Only change the text on the right.
- Keep every quote mark and comma. Use \' before an apostrophe inside single quotes (it\'s), or use "double quotes".
- Plain text only: no `<` or `>` characters.
- Don't rename the beacons (the tutorial looks for "Hollow Beacon").

## New in Phase 5: the Stranger
`MAN_NAME` and `MAN_LINES` in lore.js hold everything the Mysterious Man says. At the first meeting `greet`, `horse` and `pillar` play in order. Keep the FIRST line of `horse` as the moment he hands over the horse, and the SECOND line of `pillar` as the moment he hands over the Kindling Stone and ashmotes (the game triggers those on those lines). `again` is what he says when the player talks to him later. Keep the instructions (Y for the horse, G and + at the pillars) somewhere in his lines, since the tutorial relies on him to teach them.
