'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';
import {
  Mail,
  Phone,
  Trash2,
  CheckCircle2,
  Clock,
  Search,
  MessageSquare,
  RefreshCw,
} from 'lucide-react';
import { db } from '@/lib/firebase';
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon';

export interface CustomerInquiry {
  id: string;
  type?: string;
  userId?: string;
  userName?: string;
  userEmail?: string;
  userPhone?: string;
  message?: string;
  productTitle?: string;
  category?: string;
  orderType?: string;
  quantity?: number;
  totalPrice?: number;
  status?: string;
  createdAt?: { seconds?: number; nanoseconds?: number; toDate?: () => Date } | null;
}

interface AdminInquiriesTabProps {
  showToast: (msg: string) => void;
  onCountChange?: (total: number, pending: number) => void;
}

function getCreatedAtMs(inq: CustomerInquiry): number {
  if (!inq.createdAt) return 0;
  if (typeof inq.createdAt.toDate === 'function') {
    return inq.createdAt.toDate().getTime();
  }
  if (typeof inq.createdAt.seconds === 'number') {
    return inq.createdAt.seconds * 1000;
  }
  return 0;
}

function formatDate(inq: CustomerInquiry): string {
  const ms = getCreatedAtMs(inq);
  if (!ms) return '';
  return new Date(ms).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function normalizePhoneForWhatsApp(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

function getTypeLabel(type?: string): string {
  if (type === 'contact_message') return 'Contact Us';
  if (type === 'craft_consultation') return 'Consultation';
  if (type === 'buy_now_order' || type === 'order') return 'Order';
  return 'Inquiry';
}

export default function AdminInquiriesTab({
  showToast,
  onCountChange,
}: AdminInquiriesTabProps) {
  const [inquiries, setInquiries] = useState<CustomerInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'resolved'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const colRef = collection(db, 'inquiries');
    const unsubscribe = onSnapshot(
      colRef,
      (snapshot) => {
        const docs: CustomerInquiry[] = snapshot.docs.map((d) => ({
          ...(d.data() as Omit<CustomerInquiry, 'id'>),
          id: d.id,
        }));
        docs.sort((a, b) => getCreatedAtMs(b) - getCreatedAtMs(a));
        setInquiries(docs);
        setLoading(false);
        setError(null);
        if (onCountChange) {
          const pending = docs.filter((i) => (i.status || 'Pending').toLowerCase() !== 'resolved').length;
          onCountChange(docs.length, pending);
        }
      },
      (err) => {
        setError(err?.message || 'Failed to load customer messages.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inquiries.filter((inq) => {
      const isResolved = (inq.status || '').toLowerCase() === 'resolved';
      if (statusFilter === 'pending' && isResolved) return false;
      if (statusFilter === 'resolved' && !isResolved) return false;
      if (!q) return true;
      return [
        inq.userName,
        inq.userEmail,
        inq.userPhone,
        inq.message,
        inq.productTitle,
      ]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(q));
    });
  }, [inquiries, statusFilter, searchQuery]);

  const handleToggleStatus = async (inq: CustomerInquiry) => {
    const isResolved = (inq.status || '').toLowerCase() === 'resolved';
    const nextStatus = isResolved ? 'Pending' : 'Resolved';
    setUpdatingId(inq.id);
    try {
      await updateDoc(doc(db, 'inquiries', inq.id), { status: nextStatus });
      showToast(`Marked as ${nextStatus}.`);
    } catch (err: any) {
      showToast(`Failed to update status: ${err?.message || 'Error'}`);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setUpdatingId(id);
    try {
      await deleteDoc(doc(db, 'inquiries', id));
      setDeleteConfirmId(null);
      showToast('Message deleted from server.');
    } catch (err: any) {
      showToast(`Failed to delete message: ${err?.message || 'Error'}`);
    } finally {
      setUpdatingId(null);
    }
  };

  const pendingCount = inquiries.filter(
    (i) => (i.status || 'Pending').toLowerCase() !== 'resolved'
  ).length;
  const resolvedCount = inquiries.length - pendingCount;

  return (
    <div className="space-y-6 text-left">
      {/* Header & Summary */}
      <div className="bg-white rounded-2xl border border-neutral-200/90 shadow-2xs p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-black text-neutral-900">
            Customer Messages ({inquiries.length})
          </h3>
          <p className="text-xs text-neutral-500 mt-0.5">
            View problems and inquiries submitted from the website and reply by call, WhatsApp, or email.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold shrink-0">
          <span className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200">
            Pending: {pendingCount}
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200">
            Resolved: {resolvedCount}
          </span>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-2xl border border-neutral-200/90 shadow-2xs p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          {(['all', 'pending', 'resolved'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors cursor-pointer ${
                statusFilter === tab
                  ? 'bg-[#617b54] text-white'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, phone, email, message..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#617b54]"
          />
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-neutral-200/90 p-12 text-center text-neutral-500 text-xs flex items-center justify-center gap-2">
          <RefreshCw className="w-4 h-4 animate-spin text-[#617b54]" />
          <span>Loading customer messages...</span>
        </div>
      ) : error ? (
        <div className="bg-red-50 rounded-2xl border border-red-200 p-6 text-xs text-red-800 font-semibold">
          {error}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-neutral-200/90 p-12 text-center space-y-2">
          <div className="w-10 h-10 rounded-full bg-[#FAF5EC] text-[#ac632e] border border-[#eedec9] flex items-center justify-center mx-auto">
            <MessageSquare className="w-5 h-5" />
          </div>
          <p className="text-sm font-bold text-neutral-800">No messages found</p>
          <p className="text-xs text-neutral-500">
            {inquiries.length === 0
              ? 'Messages sent from the Contact Us form will appear here.'
              : 'Try changing your filter or search query.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((inq) => {
            const isResolved = (inq.status || '').toLowerCase() === 'resolved';
            const cleanPhone = inq.userPhone?.trim() || '';
            const waPhone = cleanPhone ? normalizePhoneForWhatsApp(cleanPhone) : '';
            const cleanEmail = inq.userEmail?.trim() || '';
            const dateStr = formatDate(inq);
            const busy = updatingId === inq.id;

            return (
              <div
                key={inq.id}
                className={`bg-white rounded-2xl border shadow-2xs p-5 space-y-4 transition-colors ${
                  isResolved ? 'border-neutral-200/80 opacity-85' : 'border-[#eedec9]'
                }`}
              >
                {/* Top Row */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-extrabold text-neutral-900">
                        {inq.userName || 'Anonymous Customer'}
                      </h4>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FAF5EC] text-[#ac632e] border border-[#eedec9]">
                        {getTypeLabel(inq.type)}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 ${
                          isResolved
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {isResolved ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                        {isResolved ? 'Resolved' : inq.status || 'Pending'}
                      </span>
                    </div>
                    {dateStr && (
                      <p className="text-[11px] text-neutral-400 font-medium">{dateStr}</p>
                    )}
                  </div>

                  {/* Status + Delete */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleToggleStatus(inq)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50 ${
                        isResolved
                          ? 'bg-neutral-100 hover:bg-neutral-200 text-neutral-700'
                          : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      }`}
                    >
                      {isResolved ? 'Reopen' : 'Mark Resolved'}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setDeleteConfirmId(inq.id)}
                      className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                      title="Delete message"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Message / Problem Body */}
                {(inq.message || inq.productTitle) && (
                  <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-100 space-y-1.5">
                    {inq.productTitle && inq.type !== 'contact_message' && (
                      <p className="text-[11px] font-bold text-[#495f3e]">
                        Subject: {inq.productTitle}
                      </p>
                    )}
                    {inq.message && (
                      <p className="text-xs sm:text-sm text-neutral-800 whitespace-pre-wrap leading-relaxed">
                        {inq.message}
                      </p>
                    )}
                  </div>
                )}

                {/* Contact Info & Action Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-neutral-600 font-semibold">
                    {cleanPhone && (
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-[#ac632e]" />
                        {cleanPhone}
                      </span>
                    )}
                    {cleanEmail && (
                      <span className="inline-flex items-center gap-1.5 break-all">
                        <Mail className="w-3.5 h-3.5 text-[#ac632e]" />
                        {cleanEmail}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {cleanPhone && (
                      <a
                        href={`tel:${cleanPhone}`}
                        className="px-3 py-1.5 rounded-lg bg-[#617b54] hover:bg-[#4f6644] text-white text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        Call
                      </a>
                    )}
                    {waPhone && (
                      <a
                        href={`https://wa.me/${waPhone}?text=${encodeURIComponent(
                          `Hello ${inq.userName || ''}, thank you for contacting us. Regarding your message: `
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors"
                      >
                        <WhatsAppIcon className="w-3.5 h-3.5" />
                        WhatsApp
                      </a>
                    )}
                    {cleanEmail && (
                      <a
                        href={`mailto:${cleanEmail}?subject=${encodeURIComponent(
                          'Reply to your message'
                        )}&body=${encodeURIComponent(
                          `Hello ${inq.userName || ''},\n\nThank you for reaching out regarding:\n"${inq.message || inq.productTitle || ''}"\n\n`
                        )}`}
                        className="px-3 py-1.5 rounded-lg bg-[#ac632e] hover:bg-[#925123] text-white text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        Email
                      </a>
                    )}
                  </div>
                </div>

                {/* Delete Confirmation */}
                {deleteConfirmId === inq.id && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold">
                      Delete this message permanently?
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDelete(inq.id)}
                        className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg cursor-pointer disabled:opacity-50"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(null)}
                        className="px-3 py-1 bg-neutral-200 hover:bg-neutral-300 text-neutral-700 font-bold rounded-lg cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
