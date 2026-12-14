# Darts Zoom: camera close-ups on a drawn board (#265)

## Why

Before autodarts' rebuild, Darts Zoom could show the drawn board large and each dart's close-up as a camera
picture. Since the rebuild it is one or the other: a camera view puts the camera on the board as well, and the
drawn board gives drawn close-ups. #265 asks for the old combination back. The user asked to look into what is
possible.

The site only asks for a board's pictures while its board shows a camera: it subscribes to
`autodarts.boards.images`, topic `<board>.live?cam=N&warp=true`, for the board of the player up, and fetches each
picture from `boards.ws.autodarts.com`. With the drawn board up there are no pictures to take, which is why the
issue's owner comment guessed it was no longer possible.

It is possible. A connection of Tools' own gets them: `POST https://play.ws.autodarts.com/ms/v0/tickets` with the
page's token gives `{code}`, `wss://play.ws.autodarts.com/ms/v0/subscribe?code=<code>` opens a connection, and a
`{type: "subscribe", channel, topic}` on it brings one frame `{url, internalURL, bytes}` per picture, ~60 ms after the
dart's state. `GET https://boards.ws.autodarts.com<url>` with the token gives the 1000 × 1000 warped JPEG the site
would have shown (checked on a live tournament board, 2026-12-14: 15 pictures in 75 s, every fetch 200).

## Behaviour

- A new setting in Darts Zoom, **Keep the board drawn** (`zoom.keepBoardDrawn`), under *Board*, shown for a camera
  view in the top and bottom positions. Off by default: off is the released behaviour, unchanged.
- On, Darts Zoom keeps the board on the drawn one (unless Board Skins or Board View decides the view, as today),
  and fetches the chosen camera's pictures itself, for the board of the player up. The pictures go to their darts
  exactly as the site's do (the oldest dart still owed one, the board's pictures of itself skipped), and the
  *Picture wait* applies.
- With Board Skins or Board View on, the close-ups still show the chosen camera: that gives camera close-ups under
  a skinned board.
- No pictures are asked for while nothing would show them: a bot's visit (no board), your own visits when only
  opponents' darts are zoomed, the bull-off.

## Approaches

1. **A connection of Tools' own, in the page's world** (chosen). Requests made there are the page's own: both
   servers answer `https://play.autodarts.com` and nothing else (checked with a preflight), so it works the same in
   Chrome, Firefox and Safari. Nothing the site does is touched.
2. **Subscribe on the site's own connection.** No ticket, but the site's subscription bookkeeping would see a topic
   it never asked for, and its own unsubscribe of the same topic (the player cycling to the camera and back) would
   end ours.
3. **Fetch from the content script.** Works in Chrome, where a content script's request counts as the page's. A
   Firefox MV2 content script sends no page origin, so the servers' CORS answer refuses it. The background has no
   host permission for these hosts, and adding one would make every user accept a new permission on update.
4. **Keep the board on the camera and draw a board over it.** Would need a copy of the site's drawn board kept in
   step with it (hit highlights, the skin), and hides what the site draws.

## How

- `utils/board-pictures.ts`: names shared by both halves, and `servePictures()`, the page-world half. It runs from
  `entrypoints/websocket-capture.ts`, the script every autodarts page already loads into the page's world, so there
  is no new web-accessible resource and nothing to inject. It does nothing until `<html data-adt-board-pictures>`
  names a topic, then keeps one connection open for it: a ticket, the WebSocket, subscribe and unsubscribe as the
  topic changes, a retry with backoff (1 s to 30 s) when it drops, and a close after a minute with nothing to follow.
  Each picture is fetched in the order announced and handed over as `adt-board-picture` `{topic, src}` with a blob
  URL (the last eight are kept loadable), or `src: null` when it failed. `<html data-adt-board-pictures-live>` names
  the topic subscribed to over an open connection.
- The token: what auth-cookie last announced in the page's world comes first, since auth-cookie takes any token in a
  request it sees for a new one, and a request of ours with an older token would hand that to the rest of Tools.
  Until auth-cookie has seen one, the token Tools holds in storage, handed over as a string event by the content
  script (Firefox lets a string through) when it starts and whenever it changes. A token the servers turn down is
  not used again.
- `entrypoints/match.content/board-pictures.ts`: the content script's half, `followPictures(camera, onPicture)`, with
  `follow(board)`, `live()` and `stop()`.
- `zoom.ts`: `keepBoardView("image")` instead of the camera when the setting is on; the attribution in
  `watchPictures` became `pictureUp(src)`, fed by either source; a dart is owed a picture while `picturesComing()`
  (the site shows a camera, or the feed is live for the board up); `keepPicture` takes `null` as a picture that
  would not load, which still settles its dart so the next picture goes to the next one.
- `utils/image-ready.ts`: the hidden-tab wait from Board Skins, shared, so a close-up's picture is not held up by a
  `decode()` that never settles in a tab that has not been shown.
- `zoom.keepBoardDrawn?: boolean`, `false` in the defaults, no migration (as with `boardSkins.onlyOwnBoard`).
  Settings: a toggle under *View*, in English, German and Dutch. README and CHANGELOG.

## Checked (2026-12-14)

- **Live, dev Chrome**, spectating a tournament match between two players at their own boards, in a background tab,
  for about five minutes. The board stayed drawn (the camera button blank, no camera picture on the site's board).
  The feed followed the board up at every change of turn. Each dart's tile took the first picture after the dart's
  state, the board's own pictures after the takeout and the reset were skipped, and a crop of each tile's picture
  around the dart's coordinates, with a crosshair in the middle, put the tip of that dart on the crosshair. One board
  showed an offset of a few millimetres between its dart and its scored point, in the site's own pictures too.
  Twice a picture came after the 1.5 s wait, and the tile showed the board until it did, or for good when the visit
  ended first.
- **Under a Board Skin**, a second tournament match between two players at their own boards, with Board Skins on
  (qwellcode) and the same Darts Zoom settings, for about three minutes in a background tab. Board Skins kept the board
  on the drawn one, and Darts Zoom still opened its own feed ("fetching the pictures of camera-1 itself"), so the board
  wore the skin throughout while the tiles showed camera 1's pictures. The feed followed the board up at every change
  of turn. In the crops of 13 visits, every dart in the board had its tip on the crosshair, give or take the few
  millimetres a board's own scoring is off at times; a miss off the board showed no dart there. A few pictures came
  after the 1.5 s wait, and the tile showed the board until they did, or to the end of the visit.
- **Off**, the first match: the board went to camera 1, the site showed its pictures, no connection of Tools' own was
  opened, and the close-ups took the site's pictures as before.
- **The page-world half against fakes** (`fetch`, `WebSocket`, `<html>` and a virtual clock), 31 checks: a refused
  token waits for another, the order of pictures survives a slow fetch, a frame for another topic or another host is
  ignored, a turn change unsubscribes and subscribes, a bot's visit keeps the connection for a minute, a dropped
  connection comes back after a second with a new ticket, a picture refused with 401 moves on to the other token.
- Not tried: Firefox, Safari, or a board of your own.
