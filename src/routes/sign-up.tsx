import {createFileRoute} from '@tanstack/react-router';
import {AuthPage} from '@/components/AuthPage';
import {pageHead} from '@/lib/page-head';
export const Route=createFileRoute('/sign-up')({head:()=>pageHead('Create account','Create your GitSkin Studio account.'),component:()=> <AuthPage signup/>});
