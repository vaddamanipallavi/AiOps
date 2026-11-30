import { useState, useEffect } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { DashboardView } from '@/views/DashboardView';
import { RealtimeView } from '@/views/RealtimeView';
import { AnomalyView } from '@/views/AnomalyView';
import { AlertsView } from '@/views/AlertsView';
import { ResourcesView } from '@/views/ResourcesView';
import { ServiceMapView } from '@/views/ServiceMapView';
import { TrendsView } from '@/views/TrendsView';
import { GrafanaView } from '@/views/GrafanaView';
import { supabase } from '@/lib/supabase';
import { mockAlerts, mockAnomalies } from '@/lib/mockData';
import type { ViewKey } from '@/lib/types';

export function App() {
  const [activeView, setActiveView] = useState<ViewKey>('dashboard');
  const [isLive, setIsLive] = useState(true);
  const [alertCount, setAlertCount] = useState(mockAlerts.filter((a) => a.status === 'active').length);
  const [anomalyCount, setAnomalyCount] = useState(mockAnomalies.filter((a) => a.status === 'active').length);

  useEffect(() => {
    async function fetchCounts() {
      try {
        const [alRes, anRes] = await Promise.all([
          supabase.from('alerts').select('*', { count: 'exact', head: true }).eq('status', 'active'),
          supabase.from('anomalies').select('*', { count: 'exact', head: true }).eq('status', 'active'),
        ]);
        if (typeof alRes.count === 'number' && alRes.count > 0) setAlertCount(alRes.count);
        if (typeof anRes.count === 'number' && anRes.count > 0) setAnomalyCount(anRes.count);
      } catch (err) {
        // Fallback to initial mock counts
      }
    }
    fetchCounts();
    const interval = setInterval(fetchCounts, 15000);
    return () => clearInterval(interval);
  }, []);

  const getViewTitle = (key: ViewKey): { title: string; subtitle: string } => {
    switch (key) {
      case 'dashboard':
        return {
          title: 'Cluster Overview & AIOps Summary',
          subtitle: 'Multi-resource telemetry aggregation & anomaly correlation',
        };
      case 'realtime':
        return {
          title: 'Real-Time Telemetry Stream',
          subtitle: 'High-frequency Prometheus metrics with live Isolation Forest scoring',
        };
      case 'anomalies':
        return {
          title: 'Isolation Forest Anomaly Detection',
          subtitle: 'Unsupervised ML identifying unusual behavior without labeled failure data',
        };
      case 'alerts':
        return {
          title: 'Intelligent Alert Management',
          subtitle: 'Suppressed false positives correlated with Kubernetes resources',
        };
      case 'resources':
        return {
          title: 'Kubernetes Workload Explorer',
          subtitle: 'Health and telemetry status across Pods, Services, Deployments, and Nodes',
        };
      case 'service-map':
        return {
          title: 'Distributed Service Topology',
          subtitle: 'OpenTelemetry traces and inter-service dependency error analysis',
        };
      case 'trends':
        return {
          title: 'Historical Trends & Noise Reduction',
          subtitle: 'Long-term telemetry baselines and false alert suppression comparison',
        };
      case 'grafana':
        return {
          title: 'Grafana Telemetry & PromQL Analytics',
          subtitle: 'Prometheus metrics exploration and OpenTelemetry datasource inspection',
        };
      default:
        return { title: 'AIOps Sentinel', subtitle: 'Kubernetes Telemetry & Anomaly Detection' };
    }
  };

  const { title, subtitle } = getViewTitle(activeView);

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-sky-500/30 selection:text-sky-200">
      <Sidebar
        activeView={activeView}
        onViewChange={setActiveView}
        alertCount={alertCount}
        anomalyCount={anomalyCount}
      />
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <TopBar
          title={title}
          subtitle={subtitle}
          isLive={isLive}
          onToggleLive={() => setIsLive((prev) => !prev)}
          onRefresh={() => window.location.reload()}
        />
        <main className="flex-1">
          {activeView === 'dashboard' && <DashboardView onNavigate={(v) => setActiveView(v as ViewKey)} />}
          {activeView === 'realtime' && <RealtimeView />}
          {activeView === 'anomalies' && <AnomalyView />}
          {activeView === 'alerts' && <AlertsView />}
          {activeView === 'resources' && <ResourcesView />}
          {activeView === 'service-map' && <ServiceMapView />}
          {activeView === 'trends' && <TrendsView />}
          {activeView === 'grafana' && <GrafanaView />}
        </main>
      </div>
    </div>
  );
}

export default App;
