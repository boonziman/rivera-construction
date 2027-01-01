/**
 * Neon connection strings set sslmode=require, and current node-postgres treats
 * that as verify-full. That check fails against Neon's certificate, so the
 * deploy-time migration never connects and the publish is reported as failed.
 * Strip sslmode and encrypt without verifying. Local databases stay unencrypted.
 *
 * Also cap the wait. The default is "forever", and a sleeping database makes
 * the whole publish check time out.
 */
/**
 * @param {string} connectionString
 */
export function pgPoolConfig(connectionString) {
  const cleaned = connectionString
    .replace(/([?&])sslmode=[^&]*/gi, "$1")
    .replace(/([?&])uselibpqcompat=[^&]*/gi, "$1")
    .replace(/\?&/g, "?")
    .replace(/[?&]$/, "");
  const local = /@(localhost|127\.0\.0\.1|\[::1\])([:/]|$)/.test(cleaned);
  return {
    connectionString: cleaned,
    max: 1,
    connectionTimeoutMillis: 8000,
    idleTimeoutMillis: 10000,
    ssl: local ? false : { rejectUnauthorized: false },
  };
}
