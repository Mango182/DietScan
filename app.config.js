// app.config.js
// Dynamic config so Codemagic can build distinct dev/release variants
// (different bundle IDs/app names so they can be installed side-by-side).
//
// APP_VARIANT is set as an env var per Codemagic workflow:
//   "development" -> com.mango182.dietscan.dev  (DietScan Dev)
//   unset/"production" -> com.mango182.dietscan (DietScan)

const APP_VARIANT = process.env.APP_VARIANT ?? "production";
const IS_DEV = APP_VARIANT === "development";

const BASE_BUNDLE_ID = "com.mango182.dietscan";
const BUNDLE_ID = IS_DEV ? `${BASE_BUNDLE_ID}.dev` : BASE_BUNDLE_ID;
const APP_NAME = IS_DEV ? "DietScan Dev" : "DietScan";

export default {
  expo: {
    name: APP_NAME,
    slug: "dietscan",
    platforms: ["ios", "android"],
    owner: "mango1823192",
    version: "1.0.0",
    runtimeVersion: {
      policy: "appVersion",
    },
    updates: {
      url: "https://u.expo.dev/3422f5ef-dd3e-455a-8f59-8b801016c33f",
      requestHeaders: {
        "expo-channel-name": IS_DEV ? "development" : "production",
      },
    },
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "automatic",
    assetBundlePatterns: ["**/*"],
    ios: {
      supportsTablet: false,
      bundleIdentifier: BUNDLE_ID,
      infoPlist: {
        NSCameraUsageDescription:
          "DietScan needs camera access to scan paper documents and identify dietary restriction fields.",
        ITSAppUsesNonExemptEncryption: false,
      },
    },
    android: {
      package: BUNDLE_ID,
      permissions: ["CAMERA"],
      adaptiveIcon: {
        foregroundImage: "./assets/android-icon-foreground.png",
        backgroundImage: "./assets/android-icon-background.png",
        monochromeImage: "./assets/android-icon-monochrome.png",
      },
    },
    plugins: [
      // Only the dev app registers the exp+dietscan:// link used by the
      // `expo start` QR code; otherwise the release app can open it instead.
      ["expo-dev-client", { addGeneratedScheme: IS_DEV }],
      "expo-sqlite",
      "expo-router",
      "expo-status-bar",
      [
        "expo-camera",
        {
          cameraPermission:
            "DietScan needs camera access to scan paper documents.",
        },
      ],
      "react-native-document-scanner-plugin",
      [
        "expo-splash-screen",
        {
          image: "./assets/splash-icon.png",
          resizeMode: "contain",
          backgroundColor: "#ffffff",
        },
      ],
    ],
    extra: {
      appVariant: APP_VARIANT,
      eas: {
        projectId: "3422f5ef-dd3e-455a-8f59-8b801016c33f",
      },
    },
    scheme: "dietscan",
  },
};