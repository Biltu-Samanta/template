import {useState,useEffect} from 'react';
import {supabase} from '@/integrations/supabase/client';
import StudioLink from './StudioLink';
export function AuthPage({signup=false}:{signup?:boolean}){const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[recovery,setRecovery]=useState(false);
useEffect(()=>{const {data}=supabase.auth.onAuthStateChange(event=>{if(event==='PASSWORD_RECOVERY')setRecovery(true);});return ()=>data.subscription.unsubscribe();},[]);
async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setMessage('');try{if(recovery){const {error}=await supabase.auth.updateUser({password});if(error)throw error;setMessage('Password updated. You can now sign in.');setRecovery(false);}else if(signup){const {error}=await supabase.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin+'/sign-in'}});if(error)throw error;setMessage('Check your email to verify your account before signing in.');}else{const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;window.location.assign('/builder');}}catch(e){setMessage(e instanceof Error?e.message:'Unable to sign in. Please try again.');}finally{setBusy(false);}}
async function reset(){if(!email){setMessage('Enter your email first.');return;}setBusy(true);const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+'/sign-in'});setMessage(error?.message??'Check your email for a secure password reset link.');setBusy(false);}
return (
  <main className="grid min-h-[calc(100dvh-var(--nav-h))] lg:grid-cols-2">
    <div className="flex items-center justify-center px-5 py-14">
      <form onSubmit={submit} className="w-full max-w-sm space-y-5">
        <div>
          <p className="eyebrow">{recovery?'Account recovery':signup?'Create account':'Sign in'}</p>
          <h1 className="display mt-3 text-5xl">{recovery?'Choose a new password':signup?'Join GitSkin Studio':'Welcome back'}</h1>
          <p className="mt-3 text-sm text-muted-foreground">Save your designs, publish skins, and keep your unlock history.</p>
        </div>
        {!recovery&&<label className="block text-sm font-medium">Email<input type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} className="field mt-1.5 font-normal"/></label>}
        <label className="block text-sm font-medium">Password<input type="password" required minLength={8} autoComplete={signup?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)} className="field mt-1.5 font-normal"/></label>
        {message&&<p role="status" className="rounded-lg bg-accent px-3 py-2 text-sm text-accent-foreground">{message}</p>}
        <button disabled={busy} className="btn btn-ink w-full">{busy?'Please wait…':recovery?'Update password':signup?'Create account':'Sign in'}</button>
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
          <span>{signup?'Already have an account?':'New to GitSkin?'} <StudioLink href={signup?'/sign-in':'/sign-up'} className="font-medium text-foreground underline decoration-primary decoration-2 underline-offset-4">{signup?'Sign in':'Create account'}</StudioLink></span>
          {!signup&&!recovery&&<button type="button" disabled={busy} onClick={reset} className="cursor-pointer underline underline-offset-4 hover:text-foreground">Forgot password?</button>}
        </div>
      </form>
    </div>
    <aside className="skin-stage-dark hidden flex-col justify-between p-12 text-ink-foreground lg:flex">
      <p className="eyebrow text-ink-foreground/60">GitSkin Studio</p>
      <p className="display max-w-md text-6xl">A profile that looks like <em className="text-primary">you</em> made it.</p>
      <p className="max-w-sm text-sm text-ink-foreground/70">Pick a skin, adjust every element, and paste one line into your README.</p>
    </aside>
  </main>
);
}
