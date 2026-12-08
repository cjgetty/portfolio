module.exports = {
  root: true,
  ignorePatterns: ["dist/", "node_modules/", ".astro/", "**/*.astro"],
  extends: ["eslint:recommended"],
  env: {
    browser: true,
    node: true,
    es2022: true,
  },
  parserOptions: {
    ecmaVersion: "latest",
    sourceType: "module",
  },
  overrides: [
    {
      files: ["*.ts"],
      parser: "@typescript-eslint/parser",
      plugins: ["@typescript-eslint"],
    },
  ],
};
