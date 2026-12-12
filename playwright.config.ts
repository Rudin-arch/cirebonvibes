import { defineConfig } from "@playwright/test";

// Bangun dua artifact terpisah agar salah referensi /assets tidak lolos di subpath.
const targets = [
  { name: "root", port: 4174, base: "/" },
  { name: "subpath", port: 4175, base: "/cirebon-vibes/" },
];
export default defineConfig({
  testDir: "tests/e2e",
  workers: 2,
  reporter: "list",
  use: { locale: "id-ID", timezoneId: "Asia/Jakarta", trace: "retain-on-failure" },
  projects: targets.flatMap(({ name, port, base }) =>
    [
      { name: "desktop", width: 1440, height: 900 },
      { name: "mobile", width: 390, height: 844 },
    ].map((size) => ({
      name: `${name}-${size.name}`,
      use: {
        baseURL: `http://127.0.0.1:${port}${base}`,
        viewport: { width: size.width, height: size.height },
      },
    })),
  ),
  webServer: targets.map(({ name, port, base }) => ({
    command: `npm run build -- --base=${base} --outDir=.cache/e2e-${name} && npm run preview -- --host 127.0.0.1 --strictPort --port=${port} --base=${base} --outDir=.cache/e2e-${name}`,
    url: `http://127.0.0.1:${port}${base}`,
    timeout: 60000,
  })),
});
