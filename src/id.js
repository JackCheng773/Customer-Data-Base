const crypto = require("node:crypto");

const STRUCTURED_UUID_REGEX = /^[0-9a-f]{16}-[0-9a-f]{32}$/;

function generateStructuredUuid() {
  const part16 = crypto.randomBytes(8).toString("hex");
  const part32 = crypto.randomBytes(16).toString("hex");
  return `${part16}-${part32}`;
}

function isStructuredUuid(value) {
  return STRUCTURED_UUID_REGEX.test(value);
}

module.exports = {
  STRUCTURED_UUID_REGEX,
  generateStructuredUuid,
  isStructuredUuid,
};
