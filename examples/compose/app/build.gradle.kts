plugins {
    id("com.android.library") version "8.3.2"
    id("org.jetbrains.kotlin.android") version "1.9.24"
    id("app.cash.paparazzi") version "1.3.4"
}
android {
    namespace = "example.lens"
    compileSdk = 34
    defaultConfig { minSdk = 23 }
    buildFeatures { compose = true }
    composeOptions { kotlinCompilerExtensionVersion = "1.5.14" }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    kotlinOptions { jvmTarget = "17" }
}
dependencies {
    implementation("androidx.compose.foundation:foundation:1.6.8")
    implementation("androidx.compose.ui:ui:1.6.8")
    testImplementation("junit:junit:4.13.2")
    testImplementation("com.google.android.flexbox:flexbox:3.0.0")
}

// Keep full native-render failure causes in CI.
tasks.withType<org.gradle.api.tasks.testing.Test>().configureEach {
    testLogging { events("failed", "standardError"); exceptionFormat = org.gradle.api.tasks.testing.logging.TestExceptionFormat.FULL; showCauses = true; showStackTraces = true }
}
