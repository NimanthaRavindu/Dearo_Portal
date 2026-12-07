"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Banknote, TrendingUp, Building2, Users, Pencil, Trash2, X, Save, Send, FileText, Search, AlertTriangle, CheckCircle2, User, Calendar, Wallet } from 'lucide-react';

type DocType = "ACCOUNT" | "LOAN" | "INVESTMENT";


const getDocNo = (item: any, type: DocType) => {
  if (type === "ACCOUNT") return item.account_number || "";
  return item.contract_no || ""; 
};
const getCustomer = (item: any) => item.customer_name || "-";
const getAmount = (item: any) => item.amount ?? 0;
const getDate = (item: any, type: DocType) => {
  if (type === "ACCOUNT") return item.date || "";
  if (type === "LOAN") return item.loan_date || "";
  return item.investment_date || "";
};

const CONFIG: Record<DocType, { label: string; badge: string; btn: string; iconBg: string; ring: string }> = {
  ACCOUNT: { label: "Pending Accounts", badge: "bg-blue-50 text-blue-700 border-blue-100", btn: "bg-blue-600 hover:bg-blue-700 shadow-blue-200", iconBg: "bg-blue-50 text-blue-600", ring: "focus:ring-blue-500" },
  LOAN: { label: "Pending Loans", badge: "bg-emerald-50 text-emerald-700 border-emerald-100", btn: "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200", iconBg: "bg-emerald-50 text-emerald-600", ring: "focus:ring-emerald-500" },
  INVESTMENT: { label: "Pending Investments", badge: "bg-violet-50 text-violet-700 border-violet-100", btn: "bg-violet-600 hover:bg-violet-700 shadow-violet-200", iconBg: "bg-violet-50 text-violet-600", ring: "focus:ring-violet-500" },
};

export default function BranchDetailsClient({ branch }: { branch: any; allRequests?: any[] }) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [loans, setLoans] = useState<any[]>([]);
  const [investments, setInvestments] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  const [editItem, setEditItem] = useState<{ item: any; type: DocType; index: number } | null>(null);
  const [form, setForm] = useState({ docNo: "", customer_name: "", amount: "", date: "", extra: "" });
  const [isSaving, setIsSaving] = useState(false);
  const [deleteItem, setDeleteItem] = useState<{ item: any; type: DocType; index: number } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (branch) { setAccounts(branch.account || []); setLoans(branch.loan || []); setInvestments(branch.investment || []); }
  }, [branch]);

  const showToast = (m: string) => { setToast(m); setTimeout(() => setToast(""), 3000); };
  const totalPending = accounts.length + loans.length + investments.length;
  const filterList = (list: any[], type: DocType) => !search ? list : list.filter((x) => `${getDocNo(x, type)} ${getCustomer(x)}`.toLowerCase().includes(search.toLowerCase()));

  const handleRequest = async (item: any, type: DocType, index: number) => {
    const docNo = getDocNo(item, type);
    const loadingKey = `${type}-${index}`;
    if (!confirm(`${docNo || "Me"} document eka submit karanna da?`)) return;
    setIsSubmitting(loadingKey);
    try {
      const res = await fetch('/api/document-request', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ docNumber: docNo, documentType: type, branchId: branch.id }) });
      if (!res.ok) throw new Error("Submit failed");
      if (type === "ACCOUNT") setAccounts((p) => p.filter((_, i) => i !== index));
      else if (type === "LOAN") setLoans((p) => p.filter((_, i) => i !== index));
      else setInvestments((p) => p.filter((_, i) => i !== index));
      showToast("Document eka submit kara."); router.refresh();
    } catch { alert("Submit karanna bari una."); } finally { setIsSubmitting(null); }
  };

  const openEdit = (item: any, type: DocType, index: number) => {
    setEditItem({ item, type, index });
    setForm({
      docNo: getDocNo(item, type),
      customer_name: item.customer_name || "",
      amount: String(item.amount ?? ""),
      date: getDate(item, type),
      extra: type === "LOAN" ? (item.loan_type || "") : type === "ACCOUNT" ? (item.bill_type || "") : (item.reason || ""),
    });
  };

  const handleSaveEdit = async () => {
    if (!editItem || !form.docNo.trim()) return alert("Document Number eka one");
    setIsSaving(true);
    try {
      const res = await fetch('/api/branch-items', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: editItem.type, id: editItem.item.id, docNo: form.docNo.trim(), customer_name: form.customer_name.trim(), amount: Number(form.amount) || 0, date: form.date, extra: form.extra.trim() }) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || !j.success) throw new Error(j.error || "Edit failed");
      const upd = (prev: any[]) => prev.map((x, i) => i === editItem.index ? { ...x, account_number: form.docNo.trim(), contract_no: form.docNo.trim(), customer_name: form.customer_name, amount: Number(form.amount) || 0, date: form.date, loan_date: form.date, investment_date: form.date, loan_type: form.extra, bill_type: form.extra, reason: form.extra } : x);
      if (editItem.type === "ACCOUNT") setAccounts(upd); else if (editItem.type === "LOAN") setLoans(upd); else setInvestments(upd);
      setEditItem(null); showToast("Document eka update kara."); router.refresh();
    } catch (e: any) { alert(e.message); } finally { setIsSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteItem) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/branch-items?type=${deleteItem.type}&id=${deleteItem.item.id}`, { method: 'DELETE' });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || !j.success) throw new Error(j.error || "Delete failed");
      if (deleteItem.type === "ACCOUNT") setAccounts((p) => p.filter((_, i) => i !== deleteItem.index));
      else if (deleteItem.type === "LOAN") setLoans((p) => p.filter((_, i) => i !== deleteItem.index));
      else setInvestments((p) => p.filter((_, i) => i !== deleteItem.index));
      setDeleteItem(null); showToast("Document eka delete kara."); router.refresh();
    } catch (e: any) { alert(e.message); } finally { setIsDeleting(false); }
  };

  const renderSection = (type: DocType, list: any[], Icon: any) => {
    const cfg = CONFIG[type];
    const filtered = filterList(list, type);
    return (
      <section className="bg-white rounded-3xl border border-slate-200/80 shadow-[0_8px_30px_rgba(0,0,0,0.04)] overflow-hidden">
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
          <div className="flex items-center gap-3"><span className={`w-10 h-10 rounded-2xl flex items-center justify-center ${cfg.iconBg}`}><Icon size={19} /></span><div><h2 className="text-[13px] font-black tracking-wide text-slate-900 uppercase">{cfg.label}</h2><p className="text-[11px] text-slate-400">{list.length} pending • {filtered.length} showing</p></div></div>
          <span className={`text-[10px] font-black px-2.5 py-1 rounded-full border uppercase tracking-wider ${cfg.badge}`}>{list.length} Pending</span>
        </div>
        <div className="divide-y divide-slate-100">
          {filtered.length > 0 ? filtered.map((item: any) => {
            const realIndex = list.indexOf(item);
            const docNo = getDocNo(item, type);
            const busy = isSubmitting === `${type}-${realIndex}`;
            return (
              <div key={item.id} className="group flex items-center justify-between gap-3 px-6 py-4 hover:bg-slate-50/80 transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center shrink-0 group-hover:bg-white group-hover:shadow-sm"><FileText size={16} /></span>
                  <div className="min-w-0">
                    <p className="font-black text-[13px] text-slate-900 truncate">{docNo || "-"}</p>
                    <p className="text-[11px] text-slate-500 truncate flex items-center gap-2 mt-0.5"><span className="inline-flex items-center gap-1"><User size={11} /> {getCustomer(item)}</span><span className="inline-flex items-center gap-1"><Wallet size={11} /> Rs. {Number(getAmount(item)).toLocaleString()}</span><span className="hidden md:inline-flex items-center gap-1"><Calendar size={11} /> {getDate(item, type) || "-"}</span></p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button onClick={() => openEdit(item, type, realIndex)} className="h-9 px-3 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white text-slate-600 text-[11px] font-bold hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 active:scale-95"><Pencil size={13} /><span className="hidden sm:inline">Edit</span></button>
                  <button onClick={() => setDeleteItem({ item, type, index: realIndex })} className="h-9 px-3 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white text-slate-600 text-[11px] font-bold hover:border-red-200 hover:bg-red-50 hover:text-red-600 active:scale-95"><Trash2 size={13} /><span className="hidden sm:inline">Delete</span></button>
                  <button onClick={() => handleRequest(item, type, realIndex)} disabled={busy} className={`h-9 px-4 inline-flex items-center gap-1.5 rounded-xl text-white text-[11px] font-black uppercase tracking-wider shadow-lg active:scale-95 disabled:opacity-60 ${cfg.btn}`}>{busy ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />} Submit</button>
                </div>
              </div>
            );
          }) : (
            <div className="py-10 flex flex-col items-center gap-2 text-center"><span className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-500 flex items-center justify-center"><CheckCircle2 size={22} /></span><p className="text-[13px] font-bold text-slate-700">All set!</p><p className="text-[11px] text-slate-400">No pending {type.toLowerCase()} documents.</p></div>
          )}
        </div>
      </section>
    );
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="rounded-3xl bg-slate-900 text-white p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-4"><span className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center"><Building2 size={22} /></span><div><h1 className="text-xl font-black tracking-tight">{branch?.branch_name || branch?.name || 'Branch Details'}</h1><p className="text-[12px] text-slate-400 mt-0.5">Branch Code: <span className="text-white font-bold">{branch?.branch_code || branch?.code || '-'}</span> • ID #{branch?.id}</p></div></div>
        <div className="flex items-center gap-2"><span className="px-3 py-2 rounded-xl bg-white/10 text-[11px] font-bold">Total Pending: <b>{totalPending}</b></span><span className="px-3 py-2 rounded-xl bg-amber-400 text-black text-[11px] font-black uppercase">Action Required</span></div>
      </div>
      <div className="relative"><Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by document no / customer name..." className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-[13px] outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 shadow-sm placeholder:text-slate-400" /></div>
      <div className="grid md:grid-cols-2 gap-6 items-start">{renderSection("ACCOUNT", accounts, Users)}{renderSection("LOAN", loans, Banknote)}<div className="md:col-span-2">{renderSection("INVESTMENT", investments, TrendingUp)}</div></div>
      {toast && <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] bg-slate-900 text-white text-[12px] font-bold px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-400" /> {toast}</div>}

      {editItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4" onClick={() => !isSaving && setEditItem(null)}>
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center"><div><h3 className="font-black text-slate-900">Edit {editItem.type}</h3><p className="text-[11px] text-slate-400">{CONFIG[editItem.type].label} • ID #{editItem.item.id}</p></div><button onClick={() => setEditItem(null)} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200"><X size={15} /></button></div>
            <div className="p-6 space-y-4">
              <div><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Document No *</label><input value={form.docNo} onChange={(e) => setForm({ ...form, docNo: e.target.value })} className="w-full mt-1.5 px-4 py-3 border border-slate-200 rounded-2xl text-[13px] font-bold outline-none focus:ring-2 focus:ring-slate-900/10" /></div>
              <div><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Customer Name</label><input value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} className="w-full mt-1.5 px-4 py-3 border border-slate-200 rounded-2xl text-[13px] outline-none focus:ring-2 focus:ring-slate-900/10" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Amount (Rs.)</label><input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="w-full mt-1.5 px-4 py-3 border border-slate-200 rounded-2xl text-[13px] outline-none focus:ring-2 focus:ring-slate-900/10" /></div>
                <div><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</label><input value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} placeholder="YYYY-MM-DD" className="w-full mt-1.5 px-4 py-3 border border-slate-200 rounded-2xl text-[13px] outline-none focus:ring-2 focus:ring-slate-900/10" /></div>
              </div>
              <div><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{editItem.type === "LOAN" ? "Loan Type" : editItem.type === "ACCOUNT" ? "Bill Type" : "Reason"}</label><input value={form.extra} onChange={(e) => setForm({ ...form, extra: e.target.value })} className="w-full mt-1.5 px-4 py-3 border border-slate-200 rounded-2xl text-[13px] outline-none focus:ring-2 focus:ring-slate-900/10" /></div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex gap-2"><button onClick={() => setEditItem(null)} className="flex-1 py-3 bg-white border border-slate-200 rounded-2xl font-bold text-[13px]">Cancel</button><button onClick={handleSaveEdit} disabled={isSaving} className="flex-1 py-3 bg-slate-900 text-white rounded-2xl font-bold text-[13px] flex items-center justify-center gap-2 disabled:opacity-60">{isSaving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Save Changes</button></div>
          </div>
        </div>
      )}

      {deleteItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4" onClick={() => !isDeleting && setDeleteItem(null)}>
          <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 flex flex-col items-center text-center gap-3"><span className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center"><AlertTriangle size={24} /></span><h3 className="font-black text-slate-900">Delete this document?</h3><p className="text-[12px] text-slate-500"><b className="text-slate-800">{getDocNo(deleteItem.item, deleteItem.type)}</b> • {getCustomer(deleteItem.item)}<br />DB ekenma delete wenawa. Undo karanna baa.</p></div>
            <div className="px-6 pb-6 flex gap-2"><button onClick={() => setDeleteItem(null)} className="flex-1 py-3 bg-slate-100 rounded-2xl font-bold text-[13px]">Cancel</button><button onClick={handleDelete} disabled={isDeleting} className="flex-1 py-3 bg-red-600 text-white rounded-2xl font-bold text-[13px] flex items-center justify-center gap-2 disabled:opacity-60">{isDeleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />} Yes, Delete</button></div>
          </div>
        </div>
      )}
    </div>
  );
}