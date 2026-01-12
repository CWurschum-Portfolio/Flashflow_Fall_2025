module.exports = {
  root: true,
  env: {
    node: true,
    es2021: true,
    jest: true
  },
  extends: ["eslint:recommended"],
  parserOptions: {
    ecmaVersion: 2021,
    sourceType: "module"
  },
  ignorePatterns: ["node_modules/"],
  rules: {
    "no-unused-vars": "warn",
    "no-console": "off"
  }
};