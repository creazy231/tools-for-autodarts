# Board Skins: only visits at your board (#256)

## Why

Board Skins draws the skin on every board the match shows and keeps the view on the drawn board for every
visit, the opponent's included: whenever the site puts a camera up, it presses the camera button back. In an
online match you therefore never see your opponent's camera while Board Skins is on. The user asked for a
setting, off by default, that keeps the skin to your own board, so that an online opponent's visits show their
live board again. #256 asks for the same from the other side: opponents and spectators should see the real
board when they check a player's darts, not a skin.

The skin is only ever drawn in the browser that has it switched on, so nobody else sees yours (#256 assumes
otherwise). What the setting changes is what *you* see while somebody else is throwing.

## Behaviour

- A new setting in Board Skins, **Only visits at your board** (`boardSkins.onlyOwnBoard`), off by default. Off
  is the released behaviour, unchanged.
- On, a visit thrown at your board wears the skin, and the view is kept on the drawn board as before. "At your
  board" is what utils/own-board.ts says (`isPlayerUpInTheRoom`): you, guests you added, bots you added, and a
  friend with an account of their own at your board.
- A visit thrown anywhere else (an online opponent at their own board, or every player when you only watch)
  shows no skin, and Board Skins leaves the view alone. The site shows that board's camera 1 unless somebody
  switches, since it starts every board it has not been told about on camera 1.
- While it can't be told whose board the player up is at (the user id comes out of the access token, which can
  arrive after the match does), the skin shows, as it did before, but the camera button is not pressed: pressing
  an opponent's board onto the drawn one is the thing this setting exists to stop.
- Board View, Darts Zoom and Streaming Mode keep standing aside while Board Skins is on, as they do today.
- Pressing the camera button yourself still hands the view over to you until the next leg.

## Approaches

1. **Leave other boards' visits to autodarts** (chosen). Board Skins stops pressing during them and nothing
   else steps in, so the site's own choice shows, which is the player's camera. Nothing ever presses a button
   while another board is up, so a slow update can't cycle an opponent's board away from their camera.
2. **Keep a camera up for other boards' visits.** It would put the camera back if it ever went, but it presses
   the button during an opponent's visit, overrides a view the player picked for that board, and adds a second
   race at every change of turn (the press for one board landing on the next one's).
3. **Hand other boards' visits to Board View and Darts Zoom.** More flexible, but those two would then decide
   half of the match and stand aside for the other half, which is hard to explain in a settings line and easy to
   get wrong. Nobody asked for it.

## How

- `boardSkins.onlyOwnBoard?: boolean` in `IConfig`, `false` in the defaults. A config saved before it existed
  has no such field, which reads as off, so there is no migration (as with `wledFx.keepTurnEffect`).
- The skin's stylesheet is scoped to an attribute on `<html>`, `data-adt-board-skin`, raised while the skin
  shows. Off, it is always raised; on, it follows the player up. `dressBoardCopy`, which skins Darts Zoom's and
  Streaming Mode's copies of the board, does nothing while it is down.
- board-skins.ts follows the match data for the player up, asking for the user id again until it has one, the
  way Quiet Own Darts does.
- `keepBoardView(target, covers?)` keeps the view only while `covers()` is true, and checks again after every
  match update as well as every change on screen. `setBoardView` asks before every press, so a cycle that is
  still going when the turn passes stops on the spot.
- Settings: an `OptionRow` with a toggle under a new **Options** heading, in English, German and Dutch. README
  and CHANGELOG.

## Checked (2026-12-14, dev Chrome)

A 121 match over the API with three seats: you on the board this browser autoscores with, a guest seated on
another of the account's boards (an online opponent, as far as utils/own-board.ts can tell), and a bot. A
main-world recorder logged the attribute, the camera button's label and every click on it.

- Your visits wore the skin on the drawn board; the bot's did too.
- The other board's visits showed no skin, the button stayed on camera 1 and nothing pressed it, also when the
  page was loaded during one of them. That board was offline, so the site drew its own board for it; a real
  opponent's camera would show its picture there.
- Darts Zoom's copies wore the skin for your darts and not for the other board's.
- A real click on the camera button left the view to you; the next leg, your visit was put back on the drawn
  board.
- Switched off, the other board's visits wore the skin and were pressed onto the drawn board, as before.

Found on the way: `image.decode()` never settles in a tab that has not been shown, so a match opened in a
background tab with a skin started none of its features. Board Skins now waits for the picture to load there,
and in a hidden tab Board Skins and Darts Zoom both started at once.
