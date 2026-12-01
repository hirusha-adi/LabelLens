# Label Lens for Android

Kotlin, Jetpack Compose and Material 3.

The app works offline from first launch. The APK includes the additive catalogue, detail pages, Tesseract OCR engine and English recognition model. Searches, photo scans and personal checks run on the phone.

## Build and run

You need JDK 17 and the Android SDK (API 37).

`../scripts/dev.sh` builds, installs and opens the app on a connected device. To build by hand, run these commands from this directory.

```sh
./gradlew :app:installDebug
./gradlew :app:assembleRelease
```

The default release APK is unsigned. For a Google Play upload using your own configured keystore, pass `-PsignWithUploadKey=true` to the release build. F-Droid signs its own builds. [F-Droid build recipe and submission instructions](../fdroid/README.md)

Tests:

```sh
./gradlew :app:testDebugUnitTest          # on this computer
./gradlew :app:connectedDebugAndroidTest  # on a connected phone; removes the app's data on it
```

The device tests exercise label recognition, every bundled additive page, and backup and restore. They also check that the installed app lacks the internet permission.

## How it fits together

| Path under `app/src/main/` | Contents |
| --- | --- |
| `kotlin/.../data/Store.kt` | App state and every action that changes it. One instance for the whole process. |
| `kotlin/.../data/Models.kt` | The types in the bundled data and in the saved document. |
| `kotlin/.../data/Matcher.kt` | Finds E-numbers and additive names in the text read from a label. |
| `kotlin/.../data/Verdicts.kt` | Checks an additive against the person's allergies, diet and avoids. |
| `kotlin/.../data/Navigation.kt` | The list of screens and a plain back stack. |
| `kotlin/.../ui/theme/` | Colours, type and shapes from the design tokens. |
| `kotlin/.../ui/Components.kt` | Shared pieces: buttons, segmented list rows, status pills, icons. |
| `kotlin/.../ui/screens/` | One file per area: home, search, scan, results, detail, onboarding, preferences, history and saved, profile, settings. |

### The additive data

Gradle packages the same two JSON files used by the web app. `catalogue.json` holds the summaries and preference options. `details.json` holds all detail pages and is read on the first detail lookup. Both are checked in under [www/src/data](../www/src/data/).

After editing the source dataset or catalogue rules, regenerate the files and rebuild the app.

```sh
cd ../api && pnpm export:app
```

### Privacy

Your list, preferences, saved additives, scan history and theme live in the app's private storage. Scan history includes the date and the additive codes found. Gallery photos are read from the image you choose. Taking a photo uses a temporary file in the app's cache. The app processes photos and text locally and has no internet permission. If you choose to open a reference or support link, Android launches an external app.

| Event | What happens |
| --- | --- |
| App update | Nothing: updates never touch app data. |
| Reinstall, or a new phone | Android's own backup brings it back, if backup is on for the device. The manifest opts in and [backup_rules.xml](app/src/main/res/xml/backup_rules.xml) and [data_extraction_rules.xml](app/src/main/res/xml/data_extraction_rules.xml) limit it to that one file. |
| Backup is off, or the person wants their own copy | Settings has "Back up to a file" and "Restore from a file". |

Two limits worth knowing: Android backs up roughly once a day while the phone is idle, charging and on Wi-Fi, so the last few hours can be missing after a reinstall; and a person who has turned Android backup off gets nothing back unless they made a file.

## Fonts

Gabarito and Hanken Grotesk (SIL Open Font Licence) and a subset of Material Symbols Rounded (Apache 2.0) are bundled in `app/src/main/res/font/`. Icons are drawn from the Material Symbols font by name. To use an icon that isn't in the subset yet, add its name to [tools/symbols.txt](tools/symbols.txt) and run the [font generator](tools/generate_symbols.py). Its header lists the inputs.
