# Screens for 0.2

Status: **approved** (2026-12-23): SR1 a, SR2 b and c, SR3 in the designer's words, SR4 e, SR5 a, SR6 a, SR7 c.

- **Entrance:** "Skill shop" becomes **Merchant**, and **Crafting bench** (key C) is a new station.
- **Merchant** (SR1 a): one station with tabs for gear, and skills and supports. Stock on the left with prices, the item preview in the middle with a Buy button, your gear on the right. Too expensive: the price is red and the button is off.
- **Selling and salvaging** (SR2 b and c): **one at a time** in the preview, with **Sell** (entrance only) and **Salvage** (anywhere) showing the amount, replacing Discard. Plus **one button for all Commons and one for all Magic items**: they act on the bag or the stash, whichever you're in, and only on gear, never on flasks or worn items. Each asks once, with the number of items and the total. In the maze they only salvage.
- **Crafting bench** (SR3, the designer's words): **a tab for each item class filters the list; then you choose the item and the action in any order.** The list holds everything you own: worn, bag and stash. Actions the chosen item can't take are dimmed, and so are items the chosen action can't change. Both stay chosen, so you can repeat an action. Prefixes and suffixes are listed apart, with how many are free. "See every affix and tier" opens the full list. Changed lines light up after an action.
- **"Are you sure?"** at the bench comes **only for rare currencies** (SR4 e).
- **Events** (SR5 a): each door shows the event and its offer. **Walk past** is a button below. Gambler then asks which worn item; Ritual shows its 5 items after the fight, in the loot screen.
- **Fights** (SR6 a): 5 flask buttons in one row under your life and ward, in belt order, each with its uses left. Utility flasks have their own icons. Active flask and Shrine bonuses join the other bonuses, with turns or fights left.
- **Passives:** taking back a point shows its Gold price; "Take back every point" shows 1 boss material.
- **Name colours** as in [items.md](items.md), on every screen.
- **Keys, all rebindable** (SR7 c, changes the table in ui.md):
  - **Fights:** **1–5 flasks** in belt order; **Q main skill, E and R secondary skills, T attack**. The totem switch moves from T to Z. Advance, wait, log and flee keep their keys.
  - **Maze:** 1–4 still pick paths, and Q still drinks a life flask. W walks past an event.
  - **Merchant and gear:** E buys, V sells, X salvages (was discard).
  - **Entrance and bench:** C opens the bench, Enter does the chosen action.

## Filled while building the merchant and the bench (to approve)

1. **Merchant tabs** sit above the three columns, because skills and supports use the full width. A character with no skills starts on that tab.
2. **On the right at the merchant** a switch shows the bag or the stash, so you can sell from both. On a phone, what you wear isn't shown there.
3. **Sell** and **Salvage** ask once more for a single item, like Discard did.
4. **All Commons / all Magic items:** at the entrance, the one question offers both Sell and Salvage, or Keep.
5. **The bench lists every action** in three groups: "You choose", "Random" and "Rare currencies". A dimmed action says why. Affixes you can choose open under their action.
6. **On a phone** the item stays at the top of the bench while you scroll through the actions.
7. **Tags** on an affix: "chosen" for the one you chose, "sealed" for a sealed one. Foreseen results show in a box under the item.
8. **A Discard key you changed** now salvages.
