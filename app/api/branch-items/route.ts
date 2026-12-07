import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");
  const id = Number(searchParams.get("id"));
  if (!type || !id) return NextResponse.json({ success: false, error: "Missing type/id" }, { status: 400 });
  try {
    if (type === "ACCOUNT") await prisma.account.delete({ where: { id } });
    else if (type === "LOAN") await prisma.loan.delete({ where: { id } });
    else if (type === "INVESTMENT") await prisma.investment.delete({ where: { id } });
    else return NextResponse.json({ success: false, error: "Invalid type" }, { status: 400 });
    return NextResponse.json({ success: true });
  } catch (e: any) { return NextResponse.json({ success: false, error: e.message }, { status: 500 }); }
}

export async function PATCH(req: Request) {
  const { type, id, docNo, customer_name, amount, date, extra } = await req.json();
  const nid = Number(id);
  if (!type || !nid || !String(docNo || "").trim()) return NextResponse.json({ success: false, error: "Missing data" }, { status: 400 });
  try {
    const doc = String(docNo).trim();
    if (type === "ACCOUNT") {
      await prisma.account.update({ where: { id: nid }, data: { account_number: doc, customer_name: customer_name || undefined, amount: amount ? Number(amount) : undefined, date: date || undefined, bill_type: extra || undefined } });
    } else if (type === "LOAN") {
      await prisma.loan.update({ where: { id: nid }, data: { contract_no: doc, customer_name: customer_name || undefined, amount: amount ? Number(amount) : undefined, loan_date: date || undefined, loan_type: extra || undefined } });
    } else if (type === "INVESTMENT") {
      await prisma.investment.update({ where: { id: nid }, data: { contract_no: doc, customer_name: customer_name || undefined, amount: amount ? Number(amount) : undefined, investment_date: date || undefined, reason: extra || undefined } });
    } else return NextResponse.json({ success: false, error: "Invalid type" }, { status: 400 });
    return NextResponse.json({ success: true });
  } catch (e: any) { return NextResponse.json({ success: false, error: e.message }, { status: 500 }); }
}