import {redirect} from 'next/navigation';
import {session} from '../lib/session';
import Newsroom from './newsroom';
import Login from './login';
export const dynamic='force-dynamic';
export default async function Page(){const user=await session();if(user?.mustChange)redirect('/account/password');return user?<Newsroom user={{name:user.name,email:user.email,role:user.role}}/>:<Login/>;}
