# Keep Jetpack Compose & Room entities safe if minify is enabled later
-keepclassmembers class * {
    @androidx.room.* <fields>;
    @androidx.room.* <methods>;
}
