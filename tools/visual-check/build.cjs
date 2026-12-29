const esbuild = require(process.env.TASSLA_UI_TOOLS + '/node_modules/esbuild');
const fs = require('fs');
const path = require('path');
const root=path.resolve(__dirname, '../..');
const output=process.env.TASSLA_UI_OUTPUT || '/tmp/tassla-preview/site';
const toolRoot=process.env.TASSLA_UI_TOOLS;
const appConfig=require(path.join(root,'app.json'));
const fontPlugin=appConfig.expo.plugins.find((plugin)=>Array.isArray(plugin)&&plugin[0]==='expo-font');
const configuredFonts=fontPlugin?.[1]?.fonts??[];
const configuredFamilies=fontPlugin?.[1]?.android?.fonts??[];
const fontFamily=configuredFamilies[0]?.fontFamily;
const androidFontDefinitions=configuredFamilies.flatMap(({fontDefinitions})=>fontDefinitions);
if(!fontFamily) throw new Error('Missing configured Expo font family');
fs.mkdirSync(output,{recursive:true});
const fontFaceCss=configuredFonts.map((fontPath)=>{
 const definition=androidFontDefinitions.find((font)=>path.normalize(font.path)===path.normalize(fontPath));
 if(!definition) throw new Error(`Missing Android font weight for ${fontPath}`);
 const fileName=path.basename(fontPath);
 fs.copyFileSync(path.resolve(root,fontPath),path.join(output,fileName));
 return `@font-face{font-family:${fontFamily};src:url(${fileName});font-weight:${definition.weight};font-style:normal;font-display:swap}`;
}).join('');
const entry=process.env.TASSLA_UI_ENTRY ? path.resolve(root,process.env.TASSLA_UI_ENTRY) : path.join(__dirname,'app.tsx');
const defines={'process.env':'{}',global:'globalThis',__DEV__:'true','process.env.NODE_ENV':'"development"','process.env.EXPO_OS':'"web"'};
defines['process.env.EXPO_PUBLIC_TASSLA_REVIEW_CONTENT']=process.env.TASSLA_UI_REVIEW==='true'?'"true"':'"false"';
const reactNativeWeb=toolRoot+'/node_modules/react-native-web/dist/index.js';
const reactNativeShim=path.join(output,'react-native-web-shim.js');
fs.writeFileSync(reactNativeShim,`export * from ${JSON.stringify(reactNativeWeb)};\nimport * as ReactNativeWeb from ${JSON.stringify(reactNativeWeb)};\nexport const Alert = { ...ReactNativeWeb.Alert, alert(title, message, buttons = []) { globalThis.__tasslaAlertOptions = buttons.map(({ text }) => text); globalThis.__tasslaLastAlert = { title, message, buttons: buttons.map(({ text, style }) => style ? { text, style } : { text }) }; const queued = globalThis.__tasslaAlertActions ?? []; const choice = queued.shift(); globalThis.__tasslaAlertActions = queued; const selected = buttons.find(({ text }) => text === choice) ?? buttons[0]; selected?.onPress?.(); } };\n// React Native's native focus handle has no web equivalent; retain modal content checks without simulating native focus.\nexport const findNodeHandle = () => null;\n`);
// The AppFlow fixture substitutes only its own service and destination imports.
const plugins = path.basename(entry) === 'app-start.tsx' ? [{
  name: 'synthetic-startup',
  setup(build) {
    build.onResolve({ filter: /\b(expo-font|expo-linking|app-data|preview-policy|SignInScreen|ProfileScreen|DevelopmentPreview|ProductWorkspace|AuthProvider|passport-export|referral-secure-storage|analytics-service)$/ }, args => {
      if (path.basename(args.importer) === 'AppFlow.tsx') return { path: entry };
    });
  },
}] : [];
esbuild.build({entryPoints:[entry],plugins,bundle:true,outdir:output,loader:{'.png':'file','.jpg':'file','.ttf':'file'},resolveExtensions:['.web.tsx','.web.ts','.web.jsx','.web.js','.tsx','.ts','.jsx','.js','.css','.json'],jsx:'automatic',platform:'browser',define:defines,nodePaths:[root+'/node_modules',toolRoot+'/node_modules'],alias:{'react-native':reactNativeShim,'react':root+'/node_modules/react','react-dom':toolRoot+'/node_modules/react-dom','@expo/vector-icons':path.join(__dirname,'icons.jsx'),'@expo/vector-icons/Ionicons':path.join(__dirname,'icons.jsx'),'expo-haptics':path.join(__dirname,'native.jsx'),'expo-font':path.join(__dirname,'native.jsx'),'react-native-safe-area-context':path.join(__dirname,'native.jsx'),'expo-file-system':path.join(__dirname,'native.jsx'),'expo-crypto':path.join(__dirname,'native.jsx'),'expo-image-picker':path.join(__dirname,'native.jsx'),'expo-image-manipulator':path.join(__dirname,'native.jsx'),'expo-print':path.join(__dirname,'native.jsx'),'expo-sharing':path.join(__dirname,'native.jsx'),'expo-secure-store':path.join(__dirname,'native.jsx')}}).then(()=>{
 fs.copyFileSync(root+'/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf',path.join(output,'Ionicons.ttf'));
 const scriptName=path.basename(entry).replace(/\.[^.]+$/,'.js');
 fs.writeFileSync(path.join(output,'index.html'),`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${fontFaceCss}@font-face{font-family:Ionicons;src:url(Ionicons.ttf)}html,body,#root{margin:0;height:100%;background:#F7F1E7}body{font-family:${fontFamily},system-ui}#root{display:flex;flex-direction:column}</style></head><body><div id="root"></div><script src="${scriptName}"></script></body></html>`);
});
