# Bundled data and notices

The APK includes its OCR data, fonts and additive catalogue. Both **Settings → Open-source licences** and **Home → More options → Licences** display the packaged licences offline. The Android-specific notices are in [assets/licenses](app/src/main/assets/licenses/). The app and website share the [font and catalogue notices](../www/public/attribution/licenses/).

## English text recognition

The APK ships the unmodified `eng.traineddata` file from the Apache-2.0-licensed [tessdata_fast snapshot](https://github.com/tesseract-ocr/tessdata_fast/tree/87416418657359cb625c412a48b6e1d6d41c29bd). Its SHA-256 is `7d4322bd2a7749724879683fc3912cb542f19906c83bcc1a52132556427170b2`. It is byte-identical to `/usr/share/tesseract-ocr/5/tessdata/eng.traineddata` in Debian main's [tesseract-ocr-eng 1:4.1.0-2](https://packages.debian.org/trixie/tesseract-ocr-eng).

To restore that file from the repository root, run these commands.

```sh
curl -fL https://raw.githubusercontent.com/tesseract-ocr/tessdata_fast/87416418657359cb625c412a48b6e1d6d41c29bd/eng.traineddata -o android/app/src/main/assets/tessdata/eng.traineddata
echo '7d4322bd2a7749724879683fc3912cb542f19906c83bcc1a52132556427170b2  android/app/src/main/assets/tessdata/eng.traineddata' | sha256sum -c -
```

[Tesseract4Android 4.9.0](https://github.com/adaptech-cz/Tesseract4Android/tree/15c534717b1cb58261b58d4e4c1200c7f81f668c) supplies the recognition engine and JNI wrappers. Its source tree contains the Tesseract, Leptonica, libjpeg and libpng sources for this release. The [packaged credits](app/src/main/assets/licenses/Credits.txt) identify the corresponding licence texts and contributors.

## Fonts and symbols

| Android resource | Source used for the shipped file | Licence |
| --- | --- | --- |
| `gabarito.ttf` | Unmodified Gabarito 1.000, `Gabarito[wght].ttf` from [Google Fonts](https://github.com/google/fonts/tree/3be84ecb1cb6f259e6766badc72d86fcb28f5232/ofl/gabarito) | OFL-1.1 |
| `hanken_grotesk.ttf` | Unmodified Hanken Grotesk 3.013, `HankenGrotesk[wght].ttf` from [Google Fonts](https://github.com/google/fonts/tree/3be84ecb1cb6f259e6766badc72d86fcb28f5232/ofl/hankengrotesk) | OFL-1.1 |
| `material_symbols_rounded.ttf` | Subset of Material Symbols Rounded 2.973 from [Google Material Design Icons](https://github.com/google/material-design-icons/tree/737e3324305806514d7909874fa1818ae1808232/variablefont) | Apache-2.0 |

The [Android font generator](tools/generate_symbols.py) rebuilds the Material Symbols subset using the Rounded variable TTF and matching `.codepoints` file from the pinned revision, with the [icon list](tools/symbols.txt) and [shape tokens](tools/shapes.json) included in the source tree. FontTools 4.68.0 reproduces its SHA-256 of `2f1e40522639a5bffdc11a2a58a3b64f07f2ab8bc7cca9d6a4596f1bab5af8fe`.

The [web font generator](../www/scripts/build-fonts.py) uses the same two text fonts, [Material Symbols Rounded 2.975](https://github.com/google/material-design-icons/tree/49d4db35df873165d6bd6ba09b063c7dafbac2f4/variablefont) and [JetBrains Mono 2.211](https://github.com/google/fonts/tree/3be84ecb1cb6f259e6766badc72d86fcb28f5232/ofl/jetbrainsmono). Its output is distributed in WOFF2 format with the [JetBrains Mono licence](../www/public/fonts/JetBrains-Mono-LICENSE.txt) and the shared notices.

## Additive data

The source dataset records the upstream repository and revision in [SOURCE.json](../api/data/SOURCE.json) and carries its own [MIT licence](../api/data/LICENSE). The [exporter](../api/scripts/export-app-data.js) generates both JSON assets using the files in this repository.
