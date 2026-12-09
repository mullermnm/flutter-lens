// Match common failures conservatively; do not invent dependencies or fixes.
export function classifyRenderFailure(error){
 const message=String(error?.message??error);
 const rules=[
 ['cancelled',/Render cancelled/i,'Retry only if the caller still needs the preview.'],
 ['lock-busy',/Project render lock is busy/i,'Wait for the active render. Inspect the owner before removing a crashed-process lock.'],
 ['timeout',/Render timed out/i,'Try a smaller isolated fixture; inspect startup and pending asynchronous work.'],
 ['missing-flutter-sdk',/flutter: spawn flutter ENOENT\b|^['"]?flutter['"]? is not recognized as an internal or external command/im,'Make the Flutter SDK available on PATH for the terminal or MCP server process. Restart the host after changing its environment and verify flutter --version in that environment.'],
 ['missing-provider',/ProviderNotFoundException|No ProviderScope found|Could not find the correct Provider|BlocProvider\.of\(\) called with a context/i,'Use an isolated buildPreview fixture with the actual provider, Riverpod scope, or BLoC and synthetic dependencies.'],
 ['missing-router',/No GoRouter found in context\b/i,'Use a buildPreview fixture with MaterialApp.router and a GoRouter configured for the screen and synthetic routes.'],
 ['missing-localizations',/No (?:Material|Widgets|Cupertino)Localizations found\b|widgets require (?:Material|Widgets|Cupertino)Localizations\b/i,'Use a buildPreview fixture with the appropriate MaterialApp or CupertinoApp. Reuse the app’s localizationsDelegates and supportedLocales for localized screens.'],
 ['missing-plugin',/MissingPluginException|No implementation found for method/i,'Inject a test double or use an actual device for native plugin integration. Do not call production services.'],
 ['network-image',/NetworkImageLoadException|HTTP request failed, statusCode: 400/i,'Use local fixture images or an explicit test image provider; widget tests do not provide normal network access.'],
 ['constructor',/Required named parameter|Too few positional arguments|No named parameter/i,'Run plan and supply explicit type-correct constructorArgs, or create an isolated fixture.'],
 ['dependency',/Couldn.t resolve the package|Error: Not found: .package:|package_config\.json.*(?:not found|No such file)/i,'Run doctor and flutter pub get in the trusted project; verify the selected package.'],
 ['layout-overflow',/A RenderFlex overflowed|overflowed by .* pixels/i,'Inspect the failing layout in a smaller fixture; use flexible constraints or scrolling, then render again.'],
 ['font',/Unable to load asset.*(?:ttf|otf)|font family.*not found/i,'Check declared font assets and use an explicit local font override if needed.'],
 ['missing-asset',/Unable to load asset:/i,'Verify the exact asset key and file in the selected Flutter project, including its pubspec.yaml assets. For a package asset, check the owning package’s declaration and package name. Use synthetic local assets for the preview fixture.']
 ];
 for(const [code,pattern,advice] of rules)if(pattern.test(message))return {code,advice,confidence:'heuristic'};
 return {code:'render-failed',advice:'Inspect the original Flutter test error and isolate the widget with an explicit preview fixture.',confidence:'fallback'};
}
export function formatRenderFailure(error){
 const info=classifyRenderFailure(error);return new Error(String(error?.message??error)+'\nFlutter Lens recovery ['+info.code+']: '+info.advice,{cause:error});
}
