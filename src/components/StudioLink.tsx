import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
export default function StudioLink({href, ...props}: {href:string;children?:ReactNode;className?:string;title?:string}) {
 const [path, query] = href.split('?');
 const search = Object.fromEntries(new URLSearchParams(query));
 if(path?.startsWith('/skins/')) return <Link to="/skins/$slug" params={{slug:decodeURIComponent(path.slice(7))}} search={search} {...props}/>;
 if(path==='/builder') return <Link to="/builder" search={search} {...props}/>;
 if(path==='/admin') return <Link to="/admin" {...props}/>;
 if(path==='/sign-in') return <Link to="/sign-in" {...props}/>;
 if(path==='/sign-up') return <Link to="/sign-up" {...props}/>;
 if(path==='/') return <Link to="/" {...props}/>;
 return <a href={href} {...props}/>;
}
