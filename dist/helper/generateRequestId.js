"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateRequestId = generateRequestId;
const crypto_1 = require("crypto");
function generateRequestId() {
    const prefix = (0, crypto_1.randomBytes)(4).toString("hex");
    const suffix = (0, crypto_1.randomBytes)(4).toString("base64");
    return `${prefix}${suffix}`;
}
