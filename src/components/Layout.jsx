import {pageGroup} from '@/lib/commerce';
import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';


export default function Layout() {
  const location = useLocation();
  useEffect(()=>{
    if(import.meta.env.VITE_MEASUREMENT_ENABLED!=='true'||navigator.doNotTrack==='1'||Reflect.get(navigator,'globalPrivacyControl'))return;
    const group=pageGroup(location.pathname);
    try{
      if(group&&localStorage.getItem('ffh-count')==='yes'){
        const timer=setTimeout(()=>fetch('/api/measure',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',body:group}).catch(()=>{}),800);
        return ()=>clearTimeout(timer)
      }
    }catch{/* Optional measurement stays off */}
  },[location.pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <a className="sr-only focus:not-sr-only focus:p-4" href="#content">Skip to content</a>
      <Navbar />
      <main id="content" tabIndex={-1} className="flex-1">
          <div
            key={location.pathname} className="page-frame"
          >
            <Suspense fallback={<div className="route-placeholder" role="status"><span className="sr-only">Loading page</span><i/><i/><i/></div>}>
              <Outlet />
            </Suspense>
          </div>
      </main>
      <Footer />
    </div>
  );
}