import {createFileRoute} from '@tanstack/react-router';
import {handleStudioApi} from '@/lib/studio-api.server';
export const Route=createFileRoute('/api/$')({server:{handlers:{GET:({request})=>handleStudioApi(request),POST:({request})=>handleStudioApi(request),PUT:({request})=>handleStudioApi(request),PATCH:({request})=>handleStudioApi(request),DELETE:({request})=>handleStudioApi(request)}}});
