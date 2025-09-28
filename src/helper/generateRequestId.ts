import { randomBytes } from "crypto";
export function generateRequestId(): string {
  const prefix = randomBytes(4).toString("hex");
  const suffix = randomBytes(4).toString("base64");

  return `${prefix}${suffix}`;
}
