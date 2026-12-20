# Fix-pass review (regressions introduced by the fixes only)

Method: read happi-closet.js, home.html, wardrobe.html in full; grepped all .agents/*.html and happi-*.js; ran jsdom probes (scratchpad rr1..rr6.js) over wardrobe, home (sheet/account/story/signout/help/story-finish), onboarding-hatch h12(), and the 6 pages that call Closet.

Clean, no finding (probed): lock()/inert never stuck (sheet over account, close sheet with account open, signout = closeSheet then closeAcct, signin, help, Esc, story keep/wear, story over external arrive); no `.focus()` on null anywhere (`#bal`, `#acct`, `#nrg` always exist); `finish()` has `w`, `o`, `lock`, `refresh` in scope; no references to SOONER_MS in happi-*.js, no `.sooner`, no `showBack`; the old openSheet/closeSheet signatures are unchanged for all callers; onboarding-hatch.html h12() runs with its own TRIP/SOONER loop, gift once, replay pays nothing; abc/BA/thought-catcher/onboarding/fear-ladder/thought-reframing load with no new errors (onboarding's ResizeObserver error is a jsdom gap); S.prev with '' values is safe for itemTile, trying(), dress(), describe(), applyTo()/H.outfit, buy/sell render, Den segment (setSeg resets it); wearLook/emit/render order is correct (state cleared before C.wearLook, chip focused after); `data-act="save"` guard is redundant with the disabled attribute but harmless; buy/sell/ledger focus returns correctly after render-before-closeSheet.

## CONFIRMED

### 1. Look preview leaks after tapping an owned Item (wardrobe.html:388)
Scenario (probe rr1): tap `Xmas` chip, then tap owned `beanie`. `S.look=null` removes the Look card and Wear button, but `S.prev` still holds the whole Look (glasses/neck/outfit/shoes ids plus '' for slots the Look leaves empty). Stage keeps showing the unbought pieces, `#tag` "Trying on" stays on, and `''` entries keep hiding anything the user really wears in those slots. No card, so no way to wear or dismiss it except Clear or a tab change.
Fix: in tapItem's owned branch replace `delete S.prev[it.slot];S.look=null` with `if(S.look)S.prev={};else delete S.prev[it.slot];S.look=null`.

### 2. "Wear this Look" with zero owned pieces strips the outfit (wardrobe.html:266 + happi-closet.js:172)
Scenario (probe rr1): preview `Explorer` (owns none), press Wear this Look: `closet.equipped` becomes `{}`, Happi goes bare and the preview vanishes, nothing was "worn". If the user was wearing a beanie, it is taken off.
Fix: render the `data-wearlook` button only when `own.length>0` (lookCard already has `own`), e.g. `${own.length?'<button class="btn wide" ... data-wearlook>Wear this Look</button>':''}`.

### 3. Story finish() bail-out loses focus (home.html:506)
Scenario (probe rr2): open the story, settle the trip elsewhere (`Closet.arrive()` or another tab), press Skip. Story is removed and main is un-inerted, but `document.activeElement` is BODY (the Skip button was removed). Every other exit path lands on `#nrg`.
Fix: `if(!res.ok){w.destroy();o.remove();lock();refresh();$('#nrg').focus();return}`.

### 4. Hatch accent is lost when Home or Wardrobe ran first (happi-closet.js:291, wardrobe.html:192, home.html:415)
Scenario (probe rr5): open wardrobe.html (or home.html with an onboarding record), which calls `hatchGift()` with no accent and sets `gifted=true`; then run the hatch flow. `hatchGift('peach')` returns `{already:true}`, accent stays lavender, and the "hatchday gift" toast never shows. Replay-protection is right; the cause is the auto-calls from Home/Wardrobe consuming the one-time hatch.
Fix: have the auto-calls store `gifted:"auto"` (e.g. `hatchGift(accentId, auto)` sets `closet.gifted = auto ? "auto" : true`) and let a real hatch proceed (apply accent, skip the extra gift) when `closet.gifted==="auto"`.

## PLAUSIBLE (needs a browser)

### 5. Stale "still exploring" chip after the trip has expired (happi-closet.js:251-258, 362)
earn() calls rollDay() but never normalises `away` to `back`; `out.phase` is the stored phase. On pages that do not call `day()` (thought-catcher, abc, BA, fear-ladder, reframing), the first save after 30+ minutes reads "Logged. Happi is still exploring." though the story is waiting. No pay-out error, only the message.
Fix: after `rollDay()` in earn: `if(dayState.phase==="away"&&Date.now()>=dayState.back)dayState.phase="back";`.

### 6. closeSheet focus fallback ignores an open Account view (home.html:357)
When the opener is `document.body` (Safari/Firefox-mac do not focus buttons on click) or was removed, the fallback is `#bal`, which is inert while `#acctv` is open, so focus silently stays nowhere. Chrome keyboard flow is fine (probe: focus returns to the row/button).
Fix: `(...:(!$('#acctv').hidden?$('#acctv [data-acctback]'):$('#bal')||$('#acct'))).focus()`.

### 7. Saving the 3rd look drops focus (wardrobe.html:273, 355)
Pressing Save look the third time re-renders the button as `disabled` while it is focused; render()'s `n.focus()` is a no-op on a disabled node, so keyboard focus falls to BODY.
Fix: in render's restore, `if(n&&!n.disabled&&n!==document.activeElement)n.focus(...)` and else focus `$('#view .tools .ghost:not(:disabled)')`.

### 8. `52dvh` has no fallback (home.html:146)
`height:clamp(420px,52dvh,480px)` is dropped entirely by browsers without dvh (iOS < 15.4, Chrome < 108), leaving `.scene` at auto height (collapsed Den).
Fix: add `height:clamp(420px,52vh,480px);` on the line before it.
