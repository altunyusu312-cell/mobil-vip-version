import {redirect} from 'next/navigation';
import {session} from '../../lib/session';
import SeoDesk from '../seo-desk';
export const dynamic='force-dynamic';
export default async function Page(){const user=await session();if(!user)redirect('/');if(user.mustChange)redirect('/account/password');return <SeoDesk name={user.name}/>;}
