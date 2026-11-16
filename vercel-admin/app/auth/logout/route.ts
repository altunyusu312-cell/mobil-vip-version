import {NextResponse} from 'next/server';
import {sessionCookie,pendingCookie,cookieOptions} from '../../../lib/session';
export async function GET(request:Request){const r=NextResponse.redirect(new URL('/',process.env.APP_ORIGIN||new URL(request.url).origin),303);for(const name of[sessionCookie,pendingCookie])r.cookies.set(name,'',{...cookieOptions,maxAge:0});r.headers.set('Cache-Control','no-store');return r;}
