import StudioLink from './StudioLink';
import {BrandMark} from './BrandMark';
import {supabase} from '@/integrations/supabase/client';
import {useEffect,useState} from 'react';

export function Navbar(){
  const [signedIn,setSignedIn]=useState(false);
  useEffect(()=>{
    supabase.auth.getSession().then(({data})=>setSignedIn(!!data.session));
    const {data}=supabase.auth.onAuthStateChange((_event,session)=>setSignedIn(!!session));
    return ()=>data.subscription.unsubscribe();
  },[]);
  return (
    <header className="site-nav">
      <div className="site-nav-inner">
        <StudioLink href="/" className="flex shrink-0 items-center gap-2.5" title="GitSkin Studio home">
          <BrandMark className="h-7 w-7"/>
          <span className="hidden font-display text-[22px] leading-none sm:inline">GitSkin</span>
        </StudioLink>
        <nav aria-label="Main" className="flex min-w-0 items-center sm:ml-4">
          <StudioLink href="/" className="nav-link">Marketplace</StudioLink>
          <StudioLink href="/builder" className="nav-link">Studio</StudioLink>
          <StudioLink href="/admin" className="nav-link">Dashboard</StudioLink>
        </nav>
        <div className="ml-auto shrink-0">
          {signedIn
            ? <button className="btn btn-line btn-sm" onClick={()=>supabase.auth.signOut().then(()=>window.location.assign('/'))}>Sign out</button>
            : <StudioLink href="/sign-in" className="btn btn-ink btn-sm">Sign in</StudioLink>}
        </div>
      </div>
    </header>
  );
}
