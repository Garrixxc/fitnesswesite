import { NextRequest, NextResponse } from 'next/server';
import ExcelJS from 'exceljs';
import { prisma } from '@/lib/prisma';
import { requireAdmin, requireAuth, errorResponse, AuthError } from '@/lib/rbac';
import { logger } from '@/lib/logger';
import { ROLE_LABEL, BATTING_LABEL, BOWLING_LABEL } from '@/lib/cricket';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const PAYMENT_LABEL: Record<string, string> = {
  PENDING: 'Awaiting payment',
  UNDER_REVIEW: 'To verify',
  COMPLETED: 'Paid',
  FAILED: 'Rejected',
  REFUNDED: 'Refunded',
};

const ist = (d: Date | null | undefined) =>
  d ? d.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) : '';

/**
 * GET /api/admin/registrations/export
 * Same filters as GET /api/admin/registrations (eventId, status, paymentStatus, search).
 * Returns an .xlsx file with every registration detail, including photo and payment screenshot links.
 */
export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth();
    requireAdmin(user);

    const { searchParams } = new URL(req.url);
    const eventId = searchParams.get('eventId');
    const status = searchParams.get('status');
    const paymentStatus = searchParams.get('paymentStatus');
    const search = searchParams.get('search');

    const where: any = {};
    if (eventId) where.eventId = eventId;
    if (status) where.status = status;
    if (paymentStatus) where.payment = { status: paymentStatus };
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
        { event: { title: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const regs = await prisma.registration.findMany({
      where,
      orderBy: { createdAt: 'asc' },
      include: {
        event: { select: { title: true } },
        registrationOption: { select: { name: true, price: true } },
        discountCode: { select: { code: true } },
        payment: {
          select: { amount: true, status: true, upiUtr: true, proofUrl: true, submittedAt: true, verifiedAt: true },
        },
      },
    });

    const wb = new ExcelJS.Workbook();
    wb.creator = 'AthleteCult';
    wb.created = new Date();
    const ws = wb.addWorksheet('Registrations', { views: [{ state: 'frozen', ySplit: 1 }] });

    ws.columns = [
      { header: 'Registered on', key: 'createdAt', width: 20 },
      { header: 'Name', key: 'name', width: 24 },
      { header: 'Phone', key: 'phone', width: 15 },
      { header: 'Email', key: 'email', width: 28 },
      { header: 'Age', key: 'age', width: 6 },
      { header: 'Event', key: 'event', width: 28 },
      { header: 'Registration status', key: 'status', width: 14 },
      { header: 'Payment status', key: 'payment', width: 16 },
      { header: 'Fee (₹)', key: 'fee', width: 9 },
      { header: 'Coupon', key: 'coupon', width: 14 },
      { header: 'Discount (₹)', key: 'discount', width: 11 },
      { header: 'Amount to pay (₹)', key: 'amount', width: 14 },
      { header: 'UTR', key: 'utr', width: 15 },
      { header: 'Reference', key: 'ref', width: 12 },
      { header: 'Paid / submitted on', key: 'submittedAt', width: 20 },
      { header: 'Verified on', key: 'verifiedAt', width: 20 },
      { header: 'Role', key: 'role', width: 14 },
      { header: 'Batting', key: 'batting', width: 12 },
      { header: 'Bowling', key: 'bowling', width: 16 },
      { header: 'Jersey name', key: 'jerseyName', width: 14 },
      { header: 'Jersey #', key: 'jerseyNumber', width: 9 },
      { header: 'T-shirt', key: 'tshirt', width: 8 },
      { header: 'Experience', key: 'experience', width: 36 },
      { header: 'Player photo', key: 'photo', width: 14 },
      { header: 'Payment screenshot', key: 'proof', width: 18 },
    ];

    const link = (url: string | null | undefined, text: string) =>
      url ? { text, hyperlink: url, tooltip: url } : '';

    for (const r of regs) {
      const a = (r.formAnswers ?? {}) as Record<string, any>;
      const jerseyNo = a.jerseyNumber === '' || a.jerseyNumber == null ? '' : Number(a.jerseyNumber);
      ws.addRow({
        createdAt: ist(r.createdAt),
        name: r.name,
        phone: r.phone,
        email: r.email,
        age: r.age ?? '',
        event: r.event.title,
        status: r.status,
        payment: r.payment ? PAYMENT_LABEL[r.payment.status] ?? r.payment.status : '',
        fee: r.registrationOption?.price ?? '',
        coupon: r.discountCode?.code ?? '',
        discount: r.discountAmount || '',
        amount: r.payment?.amount ?? '',
        utr: r.payment?.upiUtr ?? '',
        ref: r.referenceCode ?? '',
        submittedAt: ist(r.payment?.submittedAt),
        verifiedAt: ist(r.payment?.verifiedAt),
        role: ROLE_LABEL[a.role] ?? a.role ?? '',
        batting: BATTING_LABEL[a.battingHand] ?? a.battingHand ?? '',
        bowling: BOWLING_LABEL[a.bowlingStyle] ?? a.bowlingStyle ?? '',
        jerseyName: a.jerseyName ?? '',
        jerseyNumber: Number.isFinite(jerseyNo) ? jerseyNo : a.jerseyNumber,
        tshirt: a.tshirtSize ?? '',
        experience: a.experience ?? '',
        photo: link(r.photoUrl, 'View photo'),
        proof: link(r.payment?.proofUrl, 'View screenshot'),
      });
    }

    const header = ws.getRow(1);
    header.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F2937' } };
    header.alignment = { vertical: 'middle' };
    ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: ws.columns.length } };
    // UTRs and phone numbers are text so Excel doesn't turn them into 4.12E+11.
    ws.getColumn('utr').numFmt = '@';
    ws.getColumn('phone').numFmt = '@';
    for (const key of ['photo', 'proof']) {
      ws.getColumn(key).eachCell((cell, row) => {
        if (row > 1 && cell.value) cell.font = { color: { argb: 'FF2563EB' }, underline: true };
      });
    }

    const buf = await wb.xlsx.writeBuffer();
    const stamp = new Date().toISOString().slice(0, 10);
    return new NextResponse(Buffer.from(buf as ArrayBuffer), {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="registrations-${stamp}.xlsx"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error: any) {
    if (error instanceof AuthError) return errorResponse(error.status, error.code, error.message);
    logger.error('Registrations export error', { error });
    return errorResponse(500, 'SERVER_ERROR', 'Could not build the Excel file');
  }
}
