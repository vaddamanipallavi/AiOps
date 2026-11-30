import { useEffect, useState, useMemo } from 'react';
import {
  Bell, AlertTriangle, CheckCircle2, Clock, Zap, Filter, Search,
  ArrowUpCircle, XCircle, BellOff,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { supabase } from '@/lib/supabase';
import { formatRelativeTime, getSeverityColor, getStatusColor } from '@/lib/utils';
import { mockAlerts, mockK8sResources } from '@/lib/mockData';
import type { Alert, AlertStatus, Severity, K8sResource } from '@/lib/types';

export function AlertsView() {
  const [alerts, setAlerts] = useState<Alert[]>(mockAlerts);
  const [resources, setResources] = useState<K8sResource[]>(mockK8sResources);
  const [loading, setLoading] = useState(false);
  const [filterSeverity, setFilterSeverity] = useState<Severity | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<AlertStatus | 'all'>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [aRes, rRes] = await Promise.all([
        supabase.from('alerts').select('*').order('triggered_at', { ascending: false }),
        supabase.from('k8s_resources').select('*'),
      ]);
      if (aRes.data && aRes.data.length > 0) setAlerts(aRes.data);
      if (rRes.data && rRes.data.length > 0) setResources(rRes.data);
    } catch (err) {
      // Fallback to mock data
    } finally {
      setLoading(false);
    }
  }

  async function updateAlertStatus(id: string, status: AlertStatus) {
    // Optimistic local state update
    setAlerts((prev) =>
      prev.map((a) => {
        if (a.id !== id) return a;
        const now = new Date().toISOString();
        return {
          ...a,
          status,
          acknowledged_at: status === 'acknowledged' ? now : a.acknowledged_at,
          acknowledged_by: status === 'acknowledged' ? 'operator' : a.acknowledged_by,
          resolved_at: status === 'resolved' ? now : a.resolved_at,
        };
      })
    );

    try {
      const updates: Record<string, unknown> = { status };
      if (status === 'acknowledged') {
        updates.acknowledged_at = new Date().toISOString();
        updates.acknowledged_by = 'operator';
      }
      if (status === 'resolved') {
        updates.resolved_at = new Date().toISOString();
      }
      await supabase.from('alerts').update(updates).eq('id', id);
    } catch (err) {
      // Local state already updated
    }
  }

  const filteredAlerts = useMemo(() => {
    return alerts.filter((a) => {
      if (filterSeverity !== 'all' && a.severity !== filterSeverity) return false;
      if (filterStatus !== 'all' && a.status !== filterStatus) return false;
      if (search && !a.title.toLowerCase().includes(search.toLowerCase()) && !a.description.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [alerts, filterSeverity, filterStatus, search]);

  const activeCount = alerts.filter((a) => a.status === 'active').length;
  const ackCount = alerts.filter((a) => a.status === 'acknowledged').length;
  const resolvedCount = alerts.filter((a) => a.status === 'resolved').length;
  const criticalCount = alerts.filter((a) => a.severity === 'critical' && a.status === 'active').length;

  const resourceName = (id: string | null) => {
    if (!id) return 'System';
    const r = resources.find((res) => res.id === id);
    return r ? r.name : 'Unknown';
  };

  return (
    <div className="p-6 space-y-6">
      {/* Alert summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className={`p-4 ${activeCount > 0 ? 'border-red-500/20' : ''}`}>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-slate-100 tabular-nums">{activeCount}</div>
              <div className="text-xs text-slate-500">Active</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center">
              <Bell className="w-5 h-5 text-red-400" />
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-slate-100 tabular-nums">{criticalCount}</div>
              <div className="text-xs text-slate-500">Critical</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-red-500/15 flex items-center justify-center">
              <Zap className="w-5 h-5 text-red-400" />
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-slate-100 tabular-nums">{ackCount}</div>
              <div className="text-xs text-slate-500">Acknowledged</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-400" />
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-slate-100 tabular-nums">{resolvedCount}</div>
              <div className="text-xs text-slate-500">Resolved</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 flex-1 min-w-48">
            <Search className="w-4 h-4 text-slate-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search alerts..."
              className="bg-transparent text-sm text-slate-300 placeholder-slate-600 outline-none flex-1"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-500" />
            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value as Severity | 'all')}
              className="bg-slate-800 border border-slate-700 text-slate-300 text-sm rounded-lg px-3 py-1.5 outline-none focus:border-sky-500"
            >
              <option value="all">All severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as AlertStatus | 'all')}
              className="bg-slate-800 border border-slate-700 text-slate-300 text-sm rounded-lg px-3 py-1.5 outline-none focus:border-sky-500"
            >
              <option value="all">All status</option>
              <option value="active">Active</option>
              <option value="acknowledged">Acknowledged</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Alert list */}
      <div className="space-y-3">
        {filteredAlerts.map((alert) => {
          const sc = getSeverityColor(alert.severity);
          const stc = getStatusColor(alert.status);
          return (
            <Card key={alert.id} className="p-4 hover:border-slate-700 transition-colors">
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-lg ${sc.bg} flex items-center justify-center flex-shrink-0`}>
                  <AlertTriangle className={`w-5 h-5 ${sc.text}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h4 className="text-sm font-semibold text-slate-200">{alert.title}</h4>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${sc.bg} ${sc.text} border ${sc.border}`}>{alert.severity}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${stc.bg} ${stc.text} flex items-center gap-1`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${stc.dot}`} />
                      {alert.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-400 mb-2">{alert.description}</p>
                  <div className="flex items-center gap-4 flex-wrap text-xs text-slate-500">
                    <span>Resource: <span className="text-slate-300">{resourceName(alert.resource_id)}</span></span>
                    <span>Source: <span className="text-slate-300 font-mono">{alert.source}</span></span>
                    {alert.metric_name && <span>Metric: <span className="text-slate-300 font-mono">{alert.metric_name}</span></span>}
                    {alert.threshold !== null && alert.current_value !== null && (
                      <span>Threshold: <span className="text-slate-300 tabular-nums">{alert.threshold}</span> → Current: <span className="text-red-400 tabular-nums">{alert.current_value}</span></span>
                    )}
                    <span>Triggered: {formatRelativeTime(alert.triggered_at)}</span>
                    {alert.acknowledged_by && <span>By: <span className="text-slate-300">{alert.acknowledged_by}</span></span>}
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {alert.status === 'active' && (
                    <button
                      onClick={() => updateAlertStatus(alert.id, 'acknowledged')}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20 transition-all"
                    >
                      <ArrowUpCircle className="w-3.5 h-3.5" />
                      Acknowledge
                    </button>
                  )}
                  {alert.status !== 'resolved' && (
                    <button
                      onClick={() => updateAlertStatus(alert.id, 'resolved')}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Resolve
                    </button>
                  )}
                  {alert.status === 'resolved' && (
                    <button
                      onClick={() => updateAlertStatus(alert.id, 'active')}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-700/30 text-slate-400 border border-slate-700 hover:bg-slate-700/50 transition-all"
                    >
                      <BellOff className="w-3.5 h-3.5" />
                      Reopen
                    </button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
        {filteredAlerts.length === 0 && !loading && (
          <Card className="p-12 text-center">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
            <p className="text-sm text-slate-400">No alerts match the current filters</p>
          </Card>
        )}
      </div>
    </div>
  );
}
