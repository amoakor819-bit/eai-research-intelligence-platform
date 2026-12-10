import React from 'react';
import { NotificationItem, UserProfile } from '../types';
import {
  Bell,
  CheckCircle2,
  AlertTriangle,
  Info,
  Clock,
  Trash2,
  Check,
} from 'lucide-react';

interface NotificationsViewProps {
  currentUser: UserProfile;
  notifications: NotificationItem[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onClearNotifications: () => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  currentUser,
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onClearNotifications,
}) => {
  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300" id="notifications-view">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#D49A3D]">
              Institutional Dispatches
            </span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="text-xs text-slate-500">System & Governance Alerts</span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#0F2137] dark:text-slate-100">
            Notifications
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Audit logs, ethical review deadlines, project milestones, and access alerts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onMarkAllAsRead}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5"
          >
            <Check className="h-3.5 w-3.5" />
            <span>Mark All Read</span>
          </button>
          <button
            type="button"
            onClick={onClearNotifications}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 text-xs font-medium text-slate-500 flex items-center gap-1.5"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden shadow-2xs">
        {notifications.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500">
            No active dispatches or alerts for this session.
          </div>
        ) : (
          notifications.map((notif) => {
            const isUnread = !notif.read;
            return (
              <div
                key={notif.id}
                onClick={() => onMarkAsRead(notif.id)}
                className={`p-4 transition-colors flex items-start justify-between gap-4 cursor-pointer ${
                  isUnread
                    ? 'bg-amber-50/40 dark:bg-slate-800/60'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/30'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                      notif.type === 'warning'
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        : notif.type === 'success'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                    }`}
                  >
                    {notif.type === 'warning' ? (
                      <AlertTriangle className="h-4 w-4" />
                    ) : notif.type === 'success' ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <Info className="h-4 w-4" />
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        {notif.title}
                      </h4>
                      {isUnread && (
                        <span className="h-2 w-2 rounded-full bg-[#D49A3D]" />
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      {notif.message}
                    </p>
                    <span className="text-[10px] text-slate-400 font-mono mt-1.5 block">
                      {notif.timestamp}
                    </span>
                  </div>
                </div>

                {isUnread && (
                  <span className="text-[10px] font-semibold text-[#D49A3D] shrink-0">
                    Unread
                  </span>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
