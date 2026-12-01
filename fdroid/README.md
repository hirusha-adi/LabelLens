# Submit Label Lens to F-Droid

The build recipe is [metadata/com.hirusha.labellens.yml](metadata/com.hirusha.labellens.yml). It builds the Android application from the public LabelLens Git repository. The package ID is `com.hirusha.labellens`. The [store listing](../fastlane/metadata/android/en-US/) lives in this repository so it can be updated with each release.

## First submission

1. Commit the app, shared catalogue, model, licence notices and listing together. Publish the commit and tag that same commit `v2.2.0` in the public LabelLens repository. The recipe expects version name `2.2.0` and version code `414`.
2. In the build recipe, set `commit` to the full commit hash returned by `git rev-parse 'v2.2.0^{commit}'`. Copy the recipe into `metadata/com.hirusha.labellens.yml` in a fork of [fdroiddata](https://gitlab.com/fdroid/fdroiddata). From that checkout, run the commands below in an F-Droid build environment.
3. Push the recipe branch to your fork. Once its pipeline passes, open a new-app merge request for F-Droid maintainers to review. See the [submission guide](https://f-droid.org/en/docs/Submitting_to_F-Droid_Quick_Start_Guide/).

```sh
fdroid lint com.hirusha.labellens
fdroid checkupdates com.hirusha.labellens
fdroid build com.hirusha.labellens:414
```

F-Droid generally looks for three months of active development. The first Android prototype in this history is dated 9 October 2026. If submitting earlier than 9 January 2027, include evidence of earlier development or an applicable exception, such as existing users or another F-Droid app maintained by the author. Reviewers decide eligibility. [Inclusion policy](https://f-droid.org/en/docs/Inclusion_Policy/)

## Build and updates

The release build is unsigned by default. F-Droid can build and sign it without access to the maintainer's keystore. Install updates from the same signing channel. Android requires a matching signature to update an existing installation.

The Gradle project packages the catalogue from `www/src/data/` and the OCR model from `android/app/src/main/assets/tessdata/`. It uses a versioned Tesseract4Android dependency from JitPack. The recipe removes two design reference archives from F-Droid's source copy. The [asset provenance and licence notices](../android/ASSETS.md) identify the bundled materials.

For subsequent releases, increase the version code, update the version name, add `fastlane/metadata/android/en-US/changelogs/<versionCode>.txt` and tag the release. The recipe uses tag-based update checks.
