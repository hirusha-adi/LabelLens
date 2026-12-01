import java.util.Properties

plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.compose)
    alias(libs.plugins.kotlin.serialization)
}

android {
    namespace = "com.hirusha.labellens"
    compileSdk = 37

    defaultConfig {
        applicationId = "com.hirusha.labellens"
        minSdk = 28
        targetSdk = 37
        versionCode = 414
        versionName = "2.2.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    // Both clients ship the same generated catalogue and detail pages.
    sourceSets.getByName("main").assets.srcDir("../../www/src/data")
    sourceSets.getByName("main").assets.srcDir("../../www/public/attribution")

    signingConfigs {
        if (providers.gradleProperty("signWithUploadKey").orNull == "true") {
            val keystoreFile = rootProject.file("../secrets/keystore.properties")
            val keystore = Properties().apply { keystoreFile.inputStream().use { load(it) } }
            create("upload") {
                storeFile = keystoreFile.resolveSibling(keystore.getProperty("storeFile"))
                storePassword = keystore.getProperty("storePassword")
                keyAlias = keystore.getProperty("keyAlias")
                keyPassword = keystore.getProperty("keyPassword")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.findByName("upload")
        }
    }

    // F-Droid's APK scanner rejects the encrypted dependency metadata signing block.
    dependenciesInfo {
        includeInApk = false
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.activity.compose)

    implementation(platform(libs.compose.bom))
    implementation(libs.compose.ui)
    implementation(libs.compose.foundation)
    implementation(libs.compose.material3)

    implementation(libs.kotlinx.coroutines.android)
    implementation(libs.kotlinx.serialization.json)

    implementation(libs.tesseract4android)

    testImplementation(libs.junit)
    androidTestImplementation(libs.androidx.test.runner)
    androidTestImplementation(libs.androidx.test.ext.junit)
}
