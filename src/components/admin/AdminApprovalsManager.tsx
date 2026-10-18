import React, { useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Clock,
  UserCheck,
  UserX,
  CheckCircle2,
  XCircle,
  Building,
  Mail,
  Phone,
  Search,
  Filter,
  BadgeCheck,
  AlertCircle,
  Lock,
  Unlock,
  Sparkles,
} from 'lucide-react';
import { useParking } from '../../context/ParkingContext';
import { AdminUser, AdminApprovalStatus } from '../../types';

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
    setActionFeedback(`Approved access for ${admin.name} (${admin.employeeId})! Permission updated in database.`);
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
    <div className="space-y-6 animate-fade-in">
      {/* Top Banner & Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Registrations */}
        <div className="p-4 rounded-3xl bg-white dark:bg-[#142036] border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-[#2E9CCA] flex items-center justify-center font-bold text-lg border border-blue-200 dark:border-blue-900/50">
            {adminUsers.length}
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium">Total Staff Accounts</span>
            <h4 className="font-display font-bold text-lg text-[#12213A] dark:text-white">
              {adminUsers.length} Registered
            </h4>
          </div>
        </div>

        {/* Pending Approval (Pulsing Amber) */}
        <div className="p-4 rounded-3xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/40 shadow-sm flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-900/40 text-amber-600 flex items-center justify-center font-bold text-lg border border-amber-300 relative">
            {pendingCount}
            {pendingCount > 0 && (
              <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-amber-500 animate-ping" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-amber-700 dark:text-amber-400 font-bold">Pending Permission</span>
              <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-amber-200 dark:bg-amber-900 text-amber-800 dark:text-amber-300 font-bold">
                Action Req.
              </span>
            </div>
            <h4 className="font-display font-bold text-lg text-amber-900 dark:text-amber-200">
              {pendingCount} Awaiting Review
            </h4>
          </div>
        </div>

        {/* Approved Staff */}
        <div className="p-4 rounded-3xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/40 shadow-sm flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 flex items-center justify-center font-bold text-lg border border-emerald-300">
            {approvedCount}
          </div>
          <div>
            <span className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">Authorized Admins</span>
            <h4 className="font-display font-bold text-lg text-emerald-900 dark:text-emerald-200">
              {approvedCount} Active
            </h4>
          </div>
        </div>

        {/* Rejected / Revoked */}
        <div className="p-4 rounded-3xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/40 shadow-sm flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-900/40 text-rose-600 flex items-center justify-center font-bold text-lg border border-rose-300">
            {rejectedCount}
          </div>
          <div>
            <span className="text-xs text-rose-700 dark:text-rose-400 font-medium">Declined / Revoked</span>
            <h4 className="font-display font-bold text-lg text-rose-900 dark:text-rose-200">
              {rejectedCount} Locked
            </h4>
          </div>
        </div>
      </div>

      {/* Action Notification Toast */}
      {actionFeedback && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 flex items-center gap-2.5 text-xs font-semibold animate-fade-in shadow-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{actionFeedback}</span>
        </div>
      )}

      {/* Main Database Table & Filter Controls */}
      <div className="bg-white dark:bg-[#142036] rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="font-display font-bold text-base text-[#12213A] dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#2E9CCA]" />
              <span>Admin Database Authorization & Access Matrix</span>
            </h3>
            <p className="text-xs text-slate-500">
              Only authorized staff accepted in this database can log in to the VisionPark Admin Control Hub.
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-[#1E2D48] rounded-xl overflow-x-auto">
            {(['all', 'pending', 'approved', 'rejected'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setFilter(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all whitespace-nowrap ${
                  filter === t
                    ? 'bg-white dark:bg-[#12213A] text-[#12213A] dark:text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {t === 'all' ? `All (${adminUsers.length})` : `${t} (${adminUsers.filter((a) => a.status === t).length})`}
              </button>
            ))}
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative flex items-center bg-slate-50 dark:bg-[#10192A] rounded-xl px-3 py-2 border border-slate-200 dark:border-slate-700">
          <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by staff name, employee ID, department, or email..."
            className="w-full bg-transparent text-xs sm:text-sm font-medium text-[#12213A] dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
        </div>

        {/* Admin Records List */}
        <div className="space-y-3">
          {filteredAdmins.length === 0 ? (
            <div className="py-10 text-center text-slate-400">
              <ShieldAlert className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
              <p className="text-sm font-semibold">No administrator records found matching filter.</p>
            </div>
          ) : (
            filteredAdmins.map((admin) => {
              const isPending = admin.status === 'pending';
              const isApproved = admin.status === 'approved';
              const isRejected = admin.status === 'rejected';

              const statusBadge = isPending
                ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border-amber-300 dark:border-amber-800'
                : isApproved
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border-emerald-300 dark:border-emerald-800'
                : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border-rose-300 dark:border-rose-800';

              return (
                <div
                  key={admin.id}
                  className={`p-4 rounded-2xl border transition-all duration-200 ${
                    isPending
                      ? 'border-amber-300 dark:border-amber-900/60 bg-amber-50/30 dark:bg-amber-950/10'
                      : isApproved
                      ? 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#162235]'
                      : 'border-rose-200 dark:border-rose-900/40 bg-rose-50/20 dark:bg-rose-950/10 opacity-75'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    {/* Admin Profile Info */}
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#12213A] to-[#1D4E8F] text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-sm">
                        {admin.name.slice(0, 2).toUpperCase()}
                      </div>

                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-display font-bold text-sm text-[#12213A] dark:text-white">
                            {admin.name}
                          </h4>
                          <span className="text-[10px] font-mono font-bold px-2 py-0.2 rounded-md bg-slate-100 dark:bg-[#1E2D48] text-[#12213A] dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                            {admin.employeeId}
                          </span>
                          <span className={`text-[9px] font-mono font-extrabold uppercase px-2 py-0.5 rounded-full border ${statusBadge}`}>
                            {admin.status === 'pending' ? 'PENDING APPROVAL' : admin.status.toUpperCase()}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                          <span className="flex items-center gap-1">
                            <Mail className="w-3 h-3 text-[#2E9CCA]" />
                            <span>{admin.email}</span>
                          </span>
                          <span className="flex items-center gap-1">
                            <Building className="w-3 h-3 text-[#2E9CCA]" />
                            <span>{admin.department}</span>
                          </span>
                          <span className="capitalize font-medium text-[#1D4E8F] dark:text-[#2E9CCA]">
                            • Role: {admin.role.replace('_', ' ')}
                          </span>
                        </div>

                        {/* Reason / Notes */}
                        {admin.reasonForAccess && (
                          <p className="text-[11px] text-slate-600 dark:text-slate-300 italic pt-1">
                            "{admin.reasonForAccess}"
                          </p>
                        )}

                        <div className="text-[10px] text-slate-400 flex items-center gap-2 pt-0.5 font-mono">
                          <span>Requested: {admin.requestedAt}</span>
                          {admin.reviewedBy && (
                            <span>• Reviewed by: {admin.reviewedBy}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-200 dark:border-slate-800">
                      {isPending && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleApprove(admin)}
                            className="px-3.5 py-2 rounded-xl bg-[#2FAE7B] hover:bg-[#259769] text-white text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Accept & Grant Access</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReject(admin)}
                            className="px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-300 dark:border-rose-800 text-xs font-semibold flex items-center gap-1 transition-all"
                          >
                            <XCircle className="w-4 h-4" />
                            <span>Reject</span>
                          </button>
                        </>
                      )}

                      {isApproved && admin.role !== 'super_admin' && (
                        <button
                          type="button"
                          onClick={() => handleRevoke(admin)}
                          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-rose-50 dark:bg-slate-800 dark:hover:bg-rose-950/40 text-slate-600 hover:text-rose-600 dark:text-slate-300 dark:hover:text-rose-400 text-xs font-medium transition-all flex items-center gap-1 border border-slate-200 dark:border-slate-700 hover:border-rose-300"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          <span>Revoke Access</span>
                        </button>
                      )}

                      {isRejected && (
                        <button
                          type="button"
                          onClick={() => handleApprove(admin)}
                          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 dark:bg-slate-800 dark:hover:bg-emerald-950/40 text-slate-600 hover:text-emerald-600 dark:text-slate-300 dark:hover:text-emerald-400 text-xs font-medium transition-all flex items-center gap-1 border border-slate-200 dark:border-slate-700 hover:border-emerald-300"
                        >
                          <Unlock className="w-3.5 h-3.5" />
                          <span>Re-Authorize</span>
                        </button>
                      )}
                    </div>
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
