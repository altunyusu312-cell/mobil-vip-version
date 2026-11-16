declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    BUCKET?: R2Bucket;
    GATEWAY_MODE?: string;
    GATEWAY_URL?: string;
    ADMIN_SERVICE_KEY?: string;
    STUDIO_SERVICE_KEY?: string;
    ADMIN_VERCEL_ORIGIN?: string;
    MIGRATION_SECRET?: string;
    MIGRATION_EXPIRES?: string;
    NOVA_API_KEY?: string;
    FCM_SERVICE_ACCOUNT?: string;
  }
}
