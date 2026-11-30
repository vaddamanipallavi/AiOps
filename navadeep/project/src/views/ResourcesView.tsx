import { useEffect, useState, useMemo } from 'react';
import {
  Boxes, Server, Layers, Circle, Search, Filter, Cpu, MemoryStick,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { supabase } from '@/lib/supabase';
import { getStatusColor } from '@/lib/utils';
import { mockK8sResources } from '@/lib/mockData';
import type { K8sResource, ResourceKind } from '@/lib/types';

export function ResourcesView() {
  const [resources, setResources] = useState<K8sResource[]>(mockK8sResources);
  const [loading, setLoading] = useState(false);
  const [filterKind, setFilterKind] = useState<ResourceKind | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<K8sResource | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const { data } = await supabase.from('k8s_resources').select('*').order('kind').order('name');
      if (data && data.length > 0) setResources(data);
    } catch (err) {
      // Fallback to mock resources
    } finally {
      setLoading(false);
    }
  }

  const filtered = useMemo(() => {
    return resources.filter((r) => {
      if (filterKind !== 'all' && r.kind !== filterKind) return false;
      if (filterStatus !== 'all' && r.status !== filterStatus) return false;
      if (search && !r.name.toLowerCase().includes(search.toLowerCase()) && !r.namespace.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [resources, filterKind, filterStatus, search]);

  const counts = useMemo(() => {
    return {
      pods: resources.filter((r) => r.kind === 'pod').length,
      deployments: resources.filter((r) => r.kind === 'deployment').length,
      services: resources.filter((r) => r.kind === 'service').length,
      nodes: resources.filter((r) => r.kind === 'node').length,
    };
  }, [resources]);

  const kindIcon = (kind: string) => {
    switch (kind) {
      case 'pod': return <Circle className="w-4 h-4" />;
      case 'deployment': return <Layers className="w-4 h-4" />;
      case 'node': return <Server className="w-4 h-4" />;
      case 'service': return <Boxes className="w-4 h-4" />;
      default: return <Circle className="w-4 h-4" />;
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Resource type counts */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Nodes', count: counts.nodes, icon: <Server className="w-5 h-5" />, color: '#38bdf8' },
          { label: 'Deployments', count: counts.deployments, icon: <Layers className="w-5 h-5" />, color: '#a78bfa' },
          { label: 'Pods', count: counts.pods, icon: <Circle className="w-5 h-5" />, color: '#34d399' },
          { label: 'Services', count: counts.services, icon: <Boxes className="w-5 h-5" />, color: '#fbbf24' },
        ].map((item) => (
          <Card key={item.label} className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${item.color}15`, color: item.color }}>
              {item.icon}
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-100 tabular-nums">{item.count}</div>
              <div className="text-xs text-slate-500">{item.label}</div>
            </div>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 flex-1 min-w-48">
            <Search className="w-4 h-4 text-slate-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or namespace..."
              className="bg-transparent text-sm text-slate-300 placeholder-slate-600 outline-none flex-1"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-500" />
            <select
              value={filterKind}
              onChange={(e) => setFilterKind(e.target.value as ResourceKind | 'all')}
              className="bg-slate-800 border border-slate-700 text-slate-300 text-sm rounded-lg px-3 py-1.5 outline-none focus:border-sky-500"
            >
              <option value="all">All kinds</option>
              <option value="node">Nodes</option>
              <option value="deployment">Deployments</option>
              <option value="pod">Pods</option>
              <option value="service">Services</option>
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-slate-300 text-sm rounded-lg px-3 py-1.5 outline-none focus:border-sky-500"
            >
              <option value="all">All status</option>
              <option value="running">Running</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
              <option value="crashloop">CrashLoop</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Resource table + detail panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-4 lg:col-span-2 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-slate-500 border-b border-slate-800">
                  <th className="text-left font-medium pb-2 pr-3">Name</th>
                  <th className="text-left font-medium pb-2 pr-3">Kind</th>
                  <th className="text-left font-medium pb-2 pr-3">Namespace</th>
                  <th className="text-left font-medium pb-2 pr-3">Status</th>
                  <th className="text-right font-medium pb-2 pr-3">CPU</th>
                  <th className="text-right font-medium pb-2">Memory</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => {
                  const stc = getStatusColor(r.status);
                  const isSelected = selected?.id === r.id;
                  return (
                    <tr
                      key={r.id}
                      onClick={() => setSelected(isSelected ? null : r)}
                      className={`border-b border-slate-800/50 cursor-pointer transition-colors ${isSelected ? 'bg-sky-500/5' : 'hover:bg-slate-800/30'}`}
                    >
                      <td className="py-2.5 pr-3">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-500">{kindIcon(r.kind)}</span>
                          <span className="text-slate-200 font-medium">{r.name}</span>
                        </div>
                      </td>
                      <td className="py-2.5 pr-3">
                        <span className="text-xs text-slate-400 capitalize">{r.kind}</span>
                      </td>
                      <td className="py-2.5 pr-3">
                        <span className="text-xs text-slate-400 font-mono">{r.namespace}</span>
                      </td>
                      <td className="py-2.5 pr-3">
                        <span className={`inline-flex items-center gap-1.5 text-xs ${stc.text}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${stc.dot} ${r.status === 'crashloop' ? 'animate-pulse' : ''}`} />
                          {r.status}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 text-right">
                        <span className={`tabular-nums ${r.cpu_usage > 80 ? 'text-red-400' : r.cpu_usage > 60 ? 'text-amber-400' : 'text-slate-300'}`}>
                          {r.cpu_usage.toFixed(1)}%
                        </span>
                      </td>
                      <td className="py-2.5 text-right">
                        <span className={`tabular-nums ${r.memory_usage > 85 ? 'text-red-400' : r.memory_usage > 70 ? 'text-amber-400' : 'text-slate-300'}`}>
                          {r.memory_usage.toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filtered.length === 0 && !loading && (
              <p className="text-sm text-slate-500 text-center py-8">No resources match the current filters</p>
            )}
          </div>
        </Card>

        {/* Detail panel */}
        <Card className="p-5 h-fit">
          {selected ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-800">
                <div className="w-10 h-10 rounded-lg bg-sky-500/10 flex items-center justify-center text-sky-400">
                  {kindIcon(selected.kind)}
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-200">{selected.name}</h4>
                  <span className="text-xs text-slate-500 capitalize">{selected.kind} · {selected.namespace}</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">Status</span>
                  <Badge variant={selected.status === 'running' ? 'success' : selected.status === 'crashloop' || selected.status === 'failed' ? 'error' : 'warning'} dot>
                    {selected.status}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500 flex items-center gap-1.5"><Cpu className="w-3.5 h-3.5" /> CPU</span>
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${selected.cpu_usage > 80 ? 'bg-red-500' : selected.cpu_usage > 60 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                        style={{ width: `${selected.cpu_usage}%` }}
                      />
                    </div>
                    <span className="text-xs text-slate-300 tabular-nums">{selected.cpu_usage.toFixed(1)}%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500 flex items-center gap-1.5"><MemoryStick className="w-3.5 h-3.5" /> Memory</span>
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${selected.memory_usage > 85 ? 'bg-red-500' : selected.memory_usage > 70 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                        style={{ width: `${selected.memory_usage}%` }}
                      />
                    </div>
                    <span className="text-xs text-slate-300 tabular-nums">{selected.memory_usage.toFixed(1)}%</span>
                  </div>
                </div>
                {selected.node_name && (
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500">Node</span>
                    <span className="text-xs text-slate-300 font-mono">{selected.node_name}</span>
                  </div>
                )}
              </div>

              {Object.keys(selected.labels).length > 0 && (
                <div className="pt-3 border-t border-slate-800">
                  <div className="text-xs text-slate-500 mb-2">Labels</div>
                  <div className="flex flex-wrap gap-1.5">
                    {Object.entries(selected.labels).map(([k, v]) => (
                      <span key={k} className="text-xs px-2 py-0.5 bg-slate-800/50 text-slate-400 rounded font-mono">
                        {k}={v}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-slate-800">
                <div className="text-xs text-slate-500 mb-1">Created</div>
                <div className="text-xs text-slate-400">{new Date(selected.created_at).toLocaleString()}</div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <Boxes className="w-10 h-10 text-slate-600 mx-auto mb-3" />
              <p className="text-sm text-slate-500">Select a resource to view details</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
