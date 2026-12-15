import { defineConfig } from "vite";
import { resolve, sep } from "node:path";
import { readContent } from "./content/load.mjs";
const id = "virtual:portfolio";
export default defineConfig(({ command }) => ({
  plugins: [
    {
      name: "portfolio-content",
      resolveId(source) {
        if (source === id) return "\0" + id;
      },
      load(source) {
        if (source === "\0" + id) {
          this.addWatchFile(resolve("src/content"));
          return (
            "export default " + JSON.stringify(readContent(command === "build"))
          );
        }
      },
      configureServer(server) {
        server.watcher.add(resolve("src/content"));
        server.watcher.on("all", (event, path) => {
          if (
            ["add", "change", "unlink"].includes(event) &&
            resolve(path).startsWith(resolve("src/content") + sep)
          ) {
            const mod = server.moduleGraph.getModuleById("\0" + id);
            if (mod) server.moduleGraph.invalidateModule(mod);
            server.ws.send({ type: "full-reload" });
          }
        });
      },
    },
  ],
}));
