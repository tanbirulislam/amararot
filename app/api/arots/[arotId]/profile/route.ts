import { NextResponse } from 'next/server';
import { authStore } from '@/src/server/authStore';
import { authenticateRequest, readJsonBody, requireArotTenantAccess } from '@/src/server/apiAuth';

const FIELDS = ['bismillahText', 'name', 'ownerName', 'proxyName', 'phone', 'altPhone', 'address', 'founder', 'marka'] as const;
const MAX_LEN = 300;

/** Arot admin updates their own arot profile. Admin login fields are never touched here. */
export async function PATCH(req: Request, context: { params: Promise<{ arotId: string }> }) {
  const authed = await authenticateRequest(req);
  if (!authed.ok) return authed.response;
  const { auth } = authed;
  const { arotId: rawArotId } = await context.params;
  const arotId = String(rawArotId || '');

  const tenantErr = requireArotTenantAccess(auth, arotId, true);
  if (tenantErr) return tenantErr;

  if (auth.user.role !== 'arot_admin' && auth.user.role !== 'platform_super_admin') {
    return NextResponse.json({ ok: false, error: 'প্রোফাইল সম্পাদনার অনুমতি নেই।' }, { status: 403 });
  }

  const body = await readJsonBody(req);
  const updates: Partial<Record<(typeof FIELDS)[number], string>> = {};
  for (const key of FIELDS) {
    if (body[key] === undefined) continue;
    const value = String(body[key] ?? '');
    if (value.length > MAX_LEN) {
      return NextResponse.json({ ok: false, error: 'লেখা অনেক বড় হয়ে গেছে।' }, { status: 400 });
    }
    updates[key] = value;
  }
  if (updates.name !== undefined && !updates.name.trim()) {
    return NextResponse.json({ ok: false, error: 'আড়তের নাম খালি রাখা যাবে না।' }, { status: 400 });
  }

  const result = authStore.updateArotAndAdmin(auth.user, arotId, updates);
  if (!result.ok) return NextResponse.json(result, { status: 400 });
  await authStore.flushPendingMongoSync();
  return NextResponse.json(result);
}
