import React, { useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  UserCheck,
  UserX,
  CheckCircle2,
  Search,
  Filter,
  Lock,
  Sparkles,
} from 'lucide-react';
import { useParking } from '../../context/ParkingContext';
import { AdminUser } from '../../types';

export const AdminApprovalsManager: React.FC = () => {
  const { adminUsers, currentAdmin, approveAdminRequest, rejectAdminRequest, revokeAdminAccess } = useParking();
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  const pendingCount = adminUsers.filter((a) => a.status === 'pending').length;
  const approvedCount = adminUsers.filter((a) => a.status === 'approved').length;
  const rejectedCount = adminUsers.filter((a) => a.status === 'rejected').length;

  const filteredAdmins = adminUsers.filter((admin) => {
    if (filter !== 'all' && admin.status !== filter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      admin.name.toLowerCase().includes(q) ||
      admin.email.toLowerCase().includes(q) ||
      admin.employeeId.toLowerCase().includes(q) ||
      admin.department.toLowerCase().includes(q) ||
      admin.role.toLowerCase().includes(q)
    );
  });

  const handleApprove = (admin: AdminUser) => {
    approveAdminRequest(admin.id, currentAdmin?.name || 'Master Super Admin');
    setActionFeedback(`Approved access for ${admin.name} (${admin.employeeId})!`);
    setTimeout(() => setActionFeedback(null), 4000);
  };

  const handleReject = (admin: AdminUser) => {
    rejectAdminRequest(admin.id, currentAdmin?.name || 'Master Super Admin');
    setActionFeedback(`Rejected access request for ${admin.name}. Account is locked.`);
    setTimeout(() => setActionFeedback(null), 4000);
  };

  const handleRevoke = (admin: AdminUser) => {
    revokeAdminAccess(admin.id);
    setActionFeedback(`Revoked administrative access for ${admin.name}.`);
    setTimeout(() => setActionFeedback(null), 4000);
  };

  return (
    <div className="space-y-4 animate-fade-in text-[#F1F5F9]">
      {/* 2x2 Stats Summary Grid for Mobile */}
      <div className="grid grid-cols-2 gap-2.5">
        {/* Total Accounts */}
        <div className="p-3 rounded-[14px] bg-[#1E293B] border border-[#334155] shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] text-[#94A3B8] block">Total Staff</span>
            <div className="text-[20px] font-bold text-[#F1F5F9] mt-0.5">
              {adminUsers.length}
            </div>
            <span className="text-[10px] text-[#94A3B8]">Registered</span>
          </div>
          <div className="w-8 h-8 rounded-[8px] bg-[#0E9F8E]/15 text-[#0E9F8E] flex items-center justify-center font-bold text-xs">
            {adminUsers.length}
          </div>
        </div>

        {/* Pending Approvals */}
        <div className="p-3 rounded-[14px] bg-[#1E293B] border border-[#334155] shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] text-[#F5A524] font-medium block">Pending</span>
            <div className="text-[20px] font-bold text-[#F5A524] mt-0.5">
              {pendingCount}
            </div>
            <span className="text-[10px] text-[#EF4444]">Action required</span>
          </div>
          <div className="w-8 h-8 rounded-[8px] bg-[#F5A524]/15 text-[#F5A524] flex items-center justify-center font-bold text-xs relative">
            {pendingCount}
            {pendingCount > 0 && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#EF4444] animate-ping" />
            )}
          </div>
        </div>

        {/* Authorized Active */}
        <div className="p-3 rounded-[14px] bg-[#1E293B] border border-[#334155] shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] text-[#22C55E] font-medium block">Approved</span>
            <div className="text-[20px] font-bold text-[#22C55E] mt-0.5">
              {approvedCount}
            </div>
            <span className="text-[10px] text-[#22C55E]">Active console</span>
          </div>
          <div className="w-8 h-8 rounded-[8px] bg-[#22C55E]/15 text-[#22C55E] flex items-center justify-center font-bold text-xs">
            {approvedCount}
          </div>
        </div>

        {/* Declined / Locked */}
        <div className="p-3 rounded-[14px] bg-[#1E293B] border border-[#334155] shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] text-[#EF4444] font-medium block">Declined</span>
            <div className="text-[20px] font-bold text-[#EF4444] mt-0.5">
              {rejectedCount}
            </div>
            <span className="text-[10px] text-[#EF4444]">Locked out</span>
          </div>
          <div className="w-8 h-8 rounded-[8px] bg-[#EF4444]/15 text-[#EF4444] flex items-center justify-center font-bold text-xs">
            {rejectedCount}
          </div>
        </div>
      </div>

      {/* Action Notification Toast */}
      {actionFeedback && (
        <div className="p-3 rounded-[12px] bg-[#22C55E]/15 border border-[#22C55E]/40 text-[#22C55E] flex items-center gap-2 text-xs font-medium animate-fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{actionFeedback}</span>
        </div>
      )}

      {/* Main Database Table & Filter Controls */}
      <div className="bg-[#1E293B] rounded-[16px] p-4 border border-[#334155] shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-[14px] text-[#F1F5F9] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#F5A524]" />
              <span>Staff Authorization Matrix</span>
            </h3>
            <p className="text-[11px] text-[#94A3B8]">
              Approve or revoke operator clearance
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative flex items-center bg-[#0F172A] rounded-[10px] px-3 py-2 border border-[#334155]">
          <Search className="w-3.5 h-3.5 text-[#94A3B8] mr-2 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search staff, ID, department..."
            className="w-full bg-transparent text-xs text-[#F1F5F9] placeholder-[#94A3B8] focus:outline-none"
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1 p-1 bg-[#0F172A] rounded-[10px] border border-[#334155] overflow-x-auto no-scrollbar">
          {(['all', 'pending', 'approved', 'rejected'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`flex-1 min-w-[70px] py-1 px-2 rounded-[7px] text-[11px] font-semibold capitalize transition-all text-center truncate ${
                filter === t
                  ? 'bg-[#F5A524] text-[#1A1203]'
                  : 'text-[#94A3B8] hover:text-[#F1F5F9]'
              }`}
            >
              {t} ({adminUsers.filter((a) => t === 'all' || a.status === t).length})
            </button>
          ))}
        </div>

        {/* Admin Records List */}
        <div className="space-y-2.5">
          {filteredAdmins.length === 0 ? (
            <div className="py-8 text-center text-[#94A3B8]">
              <ShieldAlert className="w-8 h-8 mx-auto text-[#94A3B8] mb-1.5 opacity-60" />
              <p className="text-xs">No records found matching filter.</p>
            </div>
          ) : (
            filteredAdmins.map((admin) => {
              const isPending = admin.status === 'pending';
              const isApproved = admin.status === 'approved';
              const isRejected = admin.status === 'rejected';

              const statusBadge = isPending
                ? 'bg-[#F5A524]/15 text-[#F5A524] border-[#F5A524]/30'
                : isApproved
                ? 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30'
                : 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30';

              return (
                <div
                  key={admin.id}
                  className="p-3 rounded-[12px] bg-[#0F172A] border border-[#334155] space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-semibold text-[13px] text-[#F1F5F9]">
                          {admin.name}
                        </span>
                        <span className="font-mono text-[10px] text-[#F5A524] px-1.5 py-0.2 rounded bg-[#F5A524]/10 border border-[#F5A524]/20">
                          {admin.employeeId}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#94A3B8] truncate mt-0.5">
                        {admin.department} · {admin.email}
                      </p>
                    </div>

                    <span
                      className={`text-[9.5px] font-bold uppercase px-2 py-0.5 rounded-[5px] border shrink-0 ${statusBadge}`}
                    >
                      {admin.status}
                    </span>
                  </div>

                  {admin.reasonForAccess && (
                    <p className="text-[10.5px] text-[#94A3B8] italic bg-[#1E293B] p-2 rounded-[8px] border border-[#334155]">
                      "{admin.reasonForAccess}"
                    </p>
                  )}

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 pt-1 border-t border-[#334155]">
                    {isPending && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleApprove(admin)}
                          className="flex-1 py-1.5 rounded-[8px] bg-[#22C55E] text-[#0F172A] text-xs font-bold hover:bg-[#16A34A] transition-colors flex items-center justify-center gap-1"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Approve Access</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReject(admin)}
                          className="flex-1 py-1.5 rounded-[8px] bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/40 text-xs font-semibold hover:bg-[#EF4444]/30 transition-colors flex items-center justify-center gap-1"
                        >
                          <UserX className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </>
                    )}

                    {isApproved && (
                      <button
                        type="button"
                        onClick={() => handleRevoke(admin)}
                        className="py-1 px-3 rounded-[8px] bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30 text-[11px] font-medium hover:bg-[#EF4444]/25 transition-colors flex items-center gap-1"
                      >
                        <Lock className="w-3 h-3" />
                        <span>Revoke Access</span>
                      </button>
                    )}

                    {isRejected && (
                      <button
                        type="button"
                        onClick={() => handleApprove(admin)}
                        className="py-1 px-3 rounded-[8px] bg-[#F5A524]/15 text-[#F5A524] border border-[#F5A524]/30 text-[11px] font-medium hover:bg-[#F5A524]/25 transition-colors flex items-center gap-1"
                      >
                        <UserCheck className="w-3 h-3" />
                        <span>Re-Authorize</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
