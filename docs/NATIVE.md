# Putting Hanling in the app stores

The web build is already a complete app: no server, no outside requests, works offline. For the stores we wrap it with Capacitor (MIT). Not done yet;
this is the plan. None of it changes game code.

## Steps
1. `npm install @capacitor/core && npm install -D @capacitor/cli && npx cap init Hanling <bundle-id> --web-dir dist`. The owner chooses the bundle id; it can never change after release.
2. `npm install @capacitor/ios @capacitor/android && npm run build && npx cap add ios && npx cap add android`
3. After every web change: `npm run build && npx cap sync`. iOS needs a Mac with Xcode, Android needs Android Studio.
4. Icons and splash from the art lane's brand files with `@capacitor/assets`.

## What differs inside the wrapper
| Topic | What to do |
|---|---|
| Saved progress | iOS can clear web storage when space is short. Add `@capacitor/preferences` behind the `disk` function in `src/shell/store.ts`; it is the only place that touches storage |
| Offline worker | Not needed, files ship in the app. iOS has no worker on the app's scheme and `pwa.ts` already skips it when missing. On Android, skip it when `window.Capacitor` exists |
| Back button (Android) | Browser history already drives it. Add `@capacitor/app` so back on the map closes the app |
| Progress file | Downloads do nothing in a web view. Use `@capacitor/filesystem` and `@capacitor/share` |
| Sound | Check that the silent switch on iOS behaves as players expect |
| Safe areas | Already handled with `viewport-fit=cover` and `env(safe-area-inset-*)` |

## Store review
- **Children.** Both stores have stricter rules for children's apps. We have no ads, purchases, accounts, tracking or outside links, which is the easy case. State an honest age range.
- **Privacy forms.** "No data collected" is true today. It stops being true the day any analytics or crash service is added.
- **Minimum functionality.** Apple rejects thin website wrappers. Offline play, haptics on strokes and a native share sheet help.
- **Licences.** `THIRD_PARTY.md` and the licence texts must be reachable in the app (Settings, About).
- **Costs** to the owner: a yearly Apple developer fee and a one-time Google fee. Check current prices.

## Before release
Real devices, not only emulators: one small iPhone, one older Android with 3 GB of memory, one tablet. Check writing latency, sound after a phone call,
text at the largest system size, and resuming after the system closed the app.
