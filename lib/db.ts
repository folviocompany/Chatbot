import { neon, type NeonQueryFunction } from '@neondatabase/serverless';

// Lazily initialized to avoid throwing at module-load time during `next build`
// when DATABASE_URL is not yet configured.
let _sql: NeonQueryFunction<false, false> | null = null;

function getSql(): NeonQueryFunction<false, false> {
  if (!_sql) _sql = neon(process.env.DATABASE_URL!);
  return _sql;
}

// Tagged-template proxy with correct return types
const sql: NeonQueryFunction<false, false> = new Proxy(
  Object.assign(function () {}, { transaction: undefined }) as unknown as NeonQueryFunction<false, false>,
  {
    apply(_t, _this, args) {
      return getSql()(...(args as Parameters<NeonQueryFunction<false, false>>));
    },
    get(_t, prop) {
      return (getSql() as any)[prop];
    },
  }
);

export default sql;
