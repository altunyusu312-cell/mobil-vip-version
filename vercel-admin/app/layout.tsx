import type {Metadata} from 'next';
import './newsroom.css';
import './seo.css';
export const metadata:Metadata={title:'Göktürk Studio · Yayın Masası',description:'Göktürk Dergisi özel içerik ve yayın yönetimi.',robots:{index:false,follow:false},icons:{icon:'/brand.png'}};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="tr" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:"try{document.documentElement.dataset.theme=JSON.parse(localStorage.getItem('gokturk_newsroom_dark')||'false')?'dark':'light'}catch{}"}}/></head><body style={{margin:0}}>{children}</body></html>;}
