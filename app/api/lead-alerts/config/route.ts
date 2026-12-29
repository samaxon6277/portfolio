import type { NextRequest } from 'next/server';
import { runLegacyHandler } from '../../_lib/adapter';
import { handleLeadAlertsConfig } from '../../_lib/handlers/site-config';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  return runLegacyHandler(request, handleLeadAlertsConfig);
}

export async function POST(request: NextRequest) {
  return runLegacyHandler(request, handleLeadAlertsConfig);
}

export async function OPTIONS(request: NextRequest) {
  return runLegacyHandler(request, handleLeadAlertsConfig);
}
