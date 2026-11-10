import { defineConfig, type Plugin } from "vite";
import vue from "@vitejs/plugin-vue";

/**
 * Plugin inline pour injecter automatiquement le CSS compilé
 * directement à l'intérieur du script JS (format IIFE / UMD)
 * afin d'obtenir un fichier unique autonome prêt à l'emploi.
 */
function cssInjectedByJs(): Plugin {
  return {
    name: "vite-plugin-css-injected-by-js",
    apply: "build",
    enforce: "post",
    generateBundle(_, bundle) {
      let combinedCss = "";
      for (const [fileName, asset] of Object.entries(bundle)) {
        if (fileName.endsWith(".css") && asset.type === "asset") {
          combinedCss += asset.source;
          delete bundle[fileName];
        }
      }
      if (combinedCss) {
        for (const chunk of Object.values(bundle)) {
          if (chunk.type === "chunk" && chunk.isEntry) {
            const injectionCode = `(function(){try{var el=document.createElement('style');el.setAttribute('data-lase-layout-style','true');el.appendChild(document.createTextNode(${JSON.stringify(combinedCss)}));document.head.appendChild(el);}catch(e){console.warn('CSS layout injection error',e);}})();\n`;
            chunk.code = injectionCode + chunk.code;
            break;
          }
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [vue(), cssInjectedByJs()],
  build: {
    lib: {
      entry: "src/main.ts",
      name: "LaseCustomLayout",
      formats: ["iife", "umd"],
      fileName: (format) => `custom-layout.${format}.js`,
    },
    rollupOptions: {
      external: ["vue"],
      output: {
        globals: {
          vue: "Vue",
        },
        exports: "named",
      },
    },
  },
  preview: {
    cors: true,
    headers: {
      "Access-Control-Allow-Origin": "*",
    },
  },
});
