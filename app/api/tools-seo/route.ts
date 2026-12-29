import type { NextRequest } from 'next/server';
import { runLegacyHandler } from '../_lib/adapter';
import toolsSeoHandler from '../_lib/handlers/tools-seo';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  return runLegacyHandler(request, toolsSeoHandler);
}

export async function OPTIONS(request: NextRequest) {
  return runLegacyHandler(request, toolsSeoHandler);
}
