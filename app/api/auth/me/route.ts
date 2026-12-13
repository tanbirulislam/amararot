import { NextResponse } from 'next/server';
import { authenticateRequest } from '@/src/server/apiAuth';
import { authStore } from '@/src/server/authStore';

export async function GET(req: Request) {
  const authed = await authenticateRequest(req);
  if (!authed.ok) return authed.response;
  const { auth } = authed;
  const renewed = authStore.renewSessionIfDue(auth.session.sessionId);
  if (renewed) await authStore.flushPendingMongoSync();
  return NextResponse.json({
    ok: true,
    user: auth.user,
    arot: auth.arot,
    inspectedArot: auth.inspectedArot,
    inspectionReadOnly:
      auth.user.role === 'platform_super_admin' ? auth.session.inspectionReadOnly : false,
    expiresAt: new Date(renewed ? renewed.expiresAt : auth.session.expiresAt).toISOString(),
    ...(renewed ? { token: renewed.token } : {}),
  });
}
