// wear/app/build.gradle.kts
// ÖNEMLİ: applicationId telefon uygulamasıyla AYNI olmalı (app.lexis.mobile).
// Play Console'da aynı uygulamanın Wear OS form-factor sürümü olarak yüklenir
// ve Data Layer yalnızca aynı paket adı + imza anahtarı ile eşleşir.
plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "app.lexis.wear"
    compileSdk = 35

    defaultConfig {
        applicationId = "app.lexis.mobile"
        minSdk = 30 // Wear OS 3 (Galaxy Watch4 ve üzeri)
        targetSdk = 34
        versionCode = (System.getenv("WEAR_VERSION_CODE") ?: "1").toInt()
        versionName = "1.0.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
    buildFeatures {
        compose = true
    }
}

dependencies {
    // Compose for Wear OS
    implementation("androidx.wear.compose:compose-material:1.4.0")
    implementation("androidx.wear.compose:compose-foundation:1.4.0")
    implementation("androidx.activity:activity-compose:1.9.3")

    // Tile
    implementation("androidx.wear.tiles:tiles:1.4.1")
    implementation("androidx.wear.protolayout:protolayout:1.2.1")
    implementation("androidx.wear.protolayout:protolayout-expression:1.2.1")
    implementation("com.google.guava:guava:33.3.1-android")

    // Komplikasyon
    implementation("androidx.wear.watchface:watchface-complications-data-source-ktx:1.2.1")

    // Telefonla Data Layer
    implementation("com.google.android.gms:play-services-wearable:18.2.0")
}
