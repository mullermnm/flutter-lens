# React Native Android native-view preview research

Independent implementation. Not the Fabric runtime, not stable, and not in the released package. React Native 0.76.9 and React 18.3.1 test-renderer execute ordinary React components using RN's Jest preset. The captured host tree is translated into native Android TextView, ImageView, ScrollView and FlexboxLayout widgets, then rendered through Paparazzi/Layoutlib. No browser or emulator. This is a limited approximation, not exact React Native rendering. The pinned versions are for the feasibility experiment, not a recommendation to downgrade user projects.

Supported subset: View, plain Text, Image with bounded PNG data URI, vertical ScrollView, fixed numeric dimensions, flex direction/grow/shrink, alignment, padding/margin, simple colors, rounded borders and text style. Unrecognized host types and style keys fail. No native modules, percentage sizes, nested styled text, actual Fabric/Yoga semantics, gestures, arbitrary assets, iOS or platform parity. Properties other than styles/children and explicit image URI are not interpreted. The capture harness must be provided in a compatible project. This branch introduces a Flexbox test dependency in the Android fixture only.

Run in the research checkout with Node 22, JDK 17, Android SDK 34, Gradle 8.7:
```sh
npm install --prefix research/react-native-views/example --ignore-scripts
node --test research/react-native-views/test.mjs
```

CI executes the actual component fixture and uploads a fresh PNG if successful. Inspect it before claiming a working subset. The full Fabric renderer remains open: implement a version-pinned capture layer on the MIT React Native source, correct Yoga layout/measurement and native view managers, and test against device baselines. No unlicensed third-party renderer was copied.
