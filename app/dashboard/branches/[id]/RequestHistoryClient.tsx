"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, FileText, Pencil, Trash2, X, Save, Loader2, AlertTriangle } from "lucide-react";

export default function RequestHistoryClient({ item }: { item: any }) {
  const router = useRouter();
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({
    referenceNo: item.referenceNo || "",
    documentType: item.documentType || "LOAN",
    link: item.link || "",
    status: item.status || "Viewed",
  });

  const handleSave = async () => {
    if (!form.referenceNo.trim()) return alert("Reference No eka one");
    setSaving(true);
    try {
      const res = await fetch(`/api/requesthistory/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || !j.success) throw new Error(j.error || "Update failed");
      setShowEdit(false);
      router.refresh();
    } catch (e: any) { alert(e.message); } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/requesthistory/${item.id}`, { method: "DELETE" });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || !j.success) throw new Error(j.error || "Delete failed");
      setShowDelete(false);
      router.refresh();
    } catch (e: any) { alert(e.message); } finally { setDeleting(false); }
  };

  return (
    <>
      <div className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg shrink-0"><FileText size={16} /></div>
          <div className="min-w-0">
            <p className="text-xs font-black uppercase text-slate-700 truncate">{item.documentType} Viewed</p>
            <p className="text-[10px] font-bold text-slate-400 truncate">REF: {item.referenceNo}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-6 shrink-0">
          <div className="text-right hidden sm:block">
            <p className="text-[9px] font-bold text-slate-400 uppercase italic">Status</p>
            <span className="text-[9px] font-black text-green-600 uppercase tracking-tighter">{item.status}</span>
          </div>
          <div className="text-right hidden md:block">
            <p className="text-[9px] font-bold text-slate-400 uppercase italic">Date</p>
            <p className="text-[9px] font-bold text-slate-500">{new Date(item.createdAt).toLocaleDateString()}</p>
          </div>
          <div className="flex items-center gap-1.5">
            <Link href={item.link} className="p-2 bg-slate-100 rounded-full hover:bg-blue-600 hover:text-white transition-all shadow-sm"><Eye size={14} /></Link>
            <button onClick={() => setShowEdit(true)} title="Edit" className="p-2 bg-white border border-slate-200 rounded-full text-slate-600 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-all"><Pencil size={14} /></button>
            <button onClick={() => setShowDelete(true)} title="Delete" className="p-2 bg-white border border-slate-200 rounded-full text-slate-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all"><Trash2 size={14} /></button>
          </div>
        </div>
      </div>

      {/* EDIT MODAL */}
      {showEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4" onClick={() => !saving && setShowEdit(false)}>
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 py-5 border-b flex justify-between items-center"><div><h3 className="font-black text-slate-900">Edit Request History</h3><p className="text-[11px] text-slate-400">requesthistory • ID #{item.id}</p></div><button onClick={() => setShowEdit(false)} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"><X size={15} /></button></div>
            <div className="p-6 space-y-4">
              <div><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Reference No *</label><input value={form.referenceNo} onChange={(e) => setForm({ ...form, referenceNo: e.target.value })} className="w-full mt-1.5 px-4 py-3 border border-slate-200 rounded-2xl text-[13px] font-bold outline-none focus:ring-2 focus:ring-slate-900/10" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Document Type</label><select value={form.documentType} onChange={(e) => setForm({ ...form, documentType: e.target.value })} className="w-full mt-1.5 px-4 py-3 border border-slate-200 rounded-2xl text-[13px] font-bold outline-none bg-white"><option value="ACCOUNT">ACCOUNT</option><option value="LOAN">LOAN</option><option value="INVESTMENT">INVESTMENT</option></select></div>
                <div><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</label><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full mt-1.5 px-4 py-3 border border-slate-200 rounded-2xl text-[13px] font-bold outline-none bg-white"><option value="Viewed">Viewed</option><option value="Pending">Pending</option><option value="Approved">Approved</option><option value="Returned">Returned</option></select></div>
              </div>
              <div><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Link</label><input value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} className="w-full mt-1.5 px-4 py-3 border border-slate-200 rounded-2xl text-[13px] outline-none focus:ring-2 focus:ring-slate-900/10" /></div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t flex gap-2"><button onClick={() => setShowEdit(false)} className="flex-1 py-3 bg-white border rounded-2xl font-bold text-[13px]">Cancel</button><button onClick={handleSave} disabled={saving} className="flex-1 py-3 bg-slate-900 text-white rounded-2xl font-bold text-[13px] flex items-center justify-center gap-2 disabled:opacity-60">{saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Save</button></div>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {showDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4" onClick={() => !deleting && setShowDelete(false)}>
          <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 flex flex-col items-center text-center gap-3"><span className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center"><AlertTriangle size={24} /></span><h3 className="font-black text-slate-900">Delete from Request History?</h3><p className="text-[12px] text-slate-500"><b className="text-slate-800">{item.referenceNo}</b> • {item.documentType}<br />requesthistory table ekenma iwath wenawa. Undo karanna baa.</p></div>
            <div className="px-6 pb-6 flex gap-2"><button onClick={() => setShowDelete(false)} className="flex-1 py-3 bg-slate-100 rounded-2xl font-bold text-[13px]">Cancel</button><button onClick={handleDelete} disabled={deleting} className="flex-1 py-3 bg-red-600 text-white rounded-2xl font-bold text-[13px] flex items-center justify-center gap-2 disabled:opacity-60">{deleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />} Yes, Delete</button></div>
          </div>
        </div>
      )}
    </>
  );
}