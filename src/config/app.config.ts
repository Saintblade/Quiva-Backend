import * as envVar from "./env";
export const config_variable = { ...envVar };
export function checkConfigs() {
  for (const [key, value] of Object.entries(config_variable)) {
    if (!value) {
      throw new Error(`Environment variable: ${key} missing.`);
    }
  }
}
