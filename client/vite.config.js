import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import compression from "vite-plugin-compression";

function patchSourceMapFile(filePath) {
  const parsedMap = JSON.parse(fs.readFileSync(filePath, "utf8"));
  if (Array.isArray(parsedMap.sources) && parsedMap.sources.length === 0) {
    parsedMap.sources = [path.basename(filePath, ".map")];
    if (!Array.isArray(parsedMap.sourcesContent) || parsedMap.sourcesContent.length === 0) {
      parsedMap.sourcesContent = [null];
    }
    fs.writeFileSync(filePath, JSON.stringify(parsedMap));
  }
}

function patchOptimizedDepSourceMaps(root) {
  const viteCacheDirectory = path.join(root, "node_modules", ".vite");
  if (!fs.existsSync(viteCacheDirectory)) {
    return;
  }

  for (const entry of fs.readdirSync(viteCacheDirectory, { withFileTypes: true })) {
    if (!entry.isDirectory() || !entry.name.startsWith("deps")) {
      continue;
    }

    const directoryPath = path.join(viteCacheDirectory, entry.name);
    for (const fileEntry of fs.readdirSync(directoryPath, { withFileTypes: true })) {
      if (fileEntry.isFile() && fileEntry.name.endsWith(".map")) {
        patchSourceMapFile(path.join(directoryPath, fileEntry.name));
      }
    }
  }
}

function patchOptimizedDepSourceMapsPlugin() {
  return {
    name: "patch-optimized-dep-source-maps",
    configureServer(server) {
      const runPatch = () => {
        try {
          patchOptimizedDepSourceMaps(server.config.root);
        } catch {
          // Ignore dev cache patch failures and let Vite continue normally.
        }
      };

      for (const delay of [250, 1000, 3000]) {
        setTimeout(runPatch, delay);
      }

      server.watcher.on("add", (filePath) => {
        if (/node_modules[\\/]\.vite[\\/]deps/.test(filePath) && filePath.endsWith(".map")) {
          try {
            patchSourceMapFile(filePath);
          } catch {
            // Ignore individual sourcemap patch failures.
          }
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    patchOptimizedDepSourceMapsPlugin(),
    compression({ algorithm: "gzip" }),
    compression({ algorithm: "brotliCompress", ext: ".br" }),
  ],
  server: {
    port: 5173,
    host: "0.0.0.0",
    proxy: {
      "/api": { target: "http://127.0.0.1:5000", changeOrigin: true },
      "/images": { target: "http://127.0.0.1:5000", changeOrigin: true },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom", "react-router-dom"],
        },
      },
    },
  },
});
