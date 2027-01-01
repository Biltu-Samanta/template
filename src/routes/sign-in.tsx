import {createFileRoute} from '@tanstack/react-router';
import {AuthPage} from '@/components/AuthPage';
import {pageHead} from '@/lib/page-head';
export const Route=createFileRoute('/sign-in')({head:()=>pageHead('Sign in','Sign in to save and publish GitSkin designs.'),component:()=> <AuthPage/>});
