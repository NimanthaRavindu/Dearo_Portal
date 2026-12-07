import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// PATCH - requesthistory UPDATE
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: idStr } = await params;
  const id = Number(idStr);
  const { referenceNo, documentType, link, status } = await req.json();
  if (!id || !String(referenceNo || "").trim()) {
    return NextResponse.json({ success: false, error: "Missing data" }, { status: 400 });
  }
  try {
    await prisma.requesthistory.update({
      where: { id },
      data: {
        referenceNo: String(referenceNo).trim(),
        documentType: documentType || undefined,
        link: link || undefined,
        status: status || undefined,
      },
    });
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}

// DELETE - requesthistory DELETE
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: idStr } = await params;
  const id = Number(idStr);
  if (!id) return NextResponse.json({ success: false, error: "Missing id" }, { status: 400 });
  try {
    await prisma.requesthistory.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}