// Inarekebisha moduli zinazokosa "version" kwenye publication (chanzo cha kosa la Gradle), na kuchapisha taarifa za uchunguzi.
const fs = require("fs"), path = require("path"), cp = require("child_process");
const files = cp.execSync("find node_modules -name expo-module.config.json", { encoding: "utf8" }).split("\n").filter(Boolean);
let patched = 0;
for (const f of files) {
  try {
    const dir = path.dirname(f);
    const c = JSON.parse(fs.readFileSync(f, "utf8"));
    const pk = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
    const p = c.android && c.android.publication;
    if (p && !p.version) {
      p.version = pk.version;
      fs.writeFileSync(f, JSON.stringify(c, null, 2));
      console.log("PATCHED publication version:", pk.name, pk.version);
      patched++;
    }
    const bg = path.join(dir, "android", "build.gradle");
    if (fs.existsSync(bg)) {
      const t = fs.readFileSync(bg, "utf8");
      if (!/^\s*version\s*=/m.test(t) && /^\s*group\s*=/m.test(t)) {
        fs.writeFileSync(bg, t.replace(/^(\s*group\s*=.*)$/m, `$1\nversion = \"${pk.version}\"`));
        console.log("PATCHED build.gradle version:", pk.name, pk.version);
        patched++;
      }
    }
  } catch (e) { console.log("skip", f, e.message); }
}
console.log("Expo modules checked:", files.length, "patched:", patched);
