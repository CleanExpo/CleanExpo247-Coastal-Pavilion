import {gateHallRequest} from './tools/coastal/hall-access.mjs';
// No asset/API exclusions: raw HTML aliases and private content are gated too.
export const config={matcher:'/(.*)',runtime:'nodejs'};
export default function middleware(request){return gateHallRequest(request);}
