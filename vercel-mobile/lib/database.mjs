import {createClient} from '@libsql/client/web';
export function d1Adapter(client){
  return {prepare(sql){let args=[];const statement={
    bind(...values){args=values;return statement;},
    async all(){const result=await client.execute({sql,args});return {results:result.rows.map(r=>({...r})),meta:{changes:result.rowsAffected}};},
    async first(column){const result=await statement.all();const row=result.results[0]||null;return column&&row?row[column]:row;},
    async run(){const result=await client.execute({sql,args});return {results:result.rows.map(r=>({...r})),meta:{changes:result.rowsAffected,last_row_id:Number(result.lastInsertRowid||0)}};}
  };return statement;}};
}
let singleton;
export function database(){
  if(!singleton){if(!process.env.TURSO_DATABASE_URL||!process.env.TURSO_AUTH_TOKEN)throw Error('Database configuration missing');singleton=createClient({url:process.env.TURSO_DATABASE_URL,authToken:process.env.TURSO_AUTH_TOKEN,intMode:'number'});}
  return singleton;
}
export const tables={
  records:['id','kind','title','body','category','image','url','external_id','status','updated_at','created_at','placement','metadata'],
  reports:['id','title','category','location','description','photos','status','note','created_at','updated_at'],
  settings:['id','value','updated_at'],audit:['id','actor','action','target','created_at'],limits:['id','count','expires']
};
export const schema=[
  'CREATE TABLE IF NOT EXISTS audit (id TEXT PRIMARY KEY NOT NULL,actor TEXT NOT NULL,action TEXT NOT NULL,target TEXT NOT NULL,created_at TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS limits (id TEXT PRIMARY KEY NOT NULL,count INTEGER NOT NULL,expires INTEGER NOT NULL)',
  "CREATE TABLE IF NOT EXISTS records (id TEXT PRIMARY KEY NOT NULL,kind TEXT NOT NULL,title TEXT NOT NULL,body TEXT NOT NULL DEFAULT '',category TEXT NOT NULL DEFAULT '',image TEXT NOT NULL DEFAULT '',url TEXT NOT NULL DEFAULT '',external_id TEXT,status TEXT NOT NULL DEFAULT 'draft',updated_at TEXT NOT NULL,created_at TEXT NOT NULL,placement TEXT NOT NULL DEFAULT 'feed',metadata TEXT NOT NULL DEFAULT '{}')",
  "CREATE TABLE IF NOT EXISTS reports (id TEXT PRIMARY KEY NOT NULL,title TEXT NOT NULL,category TEXT NOT NULL,location TEXT NOT NULL,description TEXT NOT NULL,photos TEXT NOT NULL DEFAULT '[]',status TEXT NOT NULL DEFAULT 'new',note TEXT NOT NULL DEFAULT '',created_at TEXT NOT NULL,updated_at TEXT NOT NULL)",
  'CREATE TABLE IF NOT EXISTS settings (id TEXT PRIMARY KEY NOT NULL,value TEXT NOT NULL,updated_at TEXT NOT NULL)',
  'CREATE INDEX IF NOT EXISTS records_updated ON records(updated_at)',
  'CREATE INDEX IF NOT EXISTS reports_created ON reports(created_at)',
  'CREATE INDEX IF NOT EXISTS limits_expiry ON limits(expires)'
];
