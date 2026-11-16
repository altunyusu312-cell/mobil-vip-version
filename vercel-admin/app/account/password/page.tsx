import {redirect} from 'next/navigation';
import {session} from '../../../lib/session';
import Login from '../../login';
export const dynamic='force-dynamic';
export default async function Page(){const user=await session();if(!user)redirect('/');return <Login change name={user.name}/>;}
