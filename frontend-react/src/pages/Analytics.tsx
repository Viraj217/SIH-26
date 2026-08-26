import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import StatCard from '@/components/ui/StatCard';


const volumeData = [
  { month: 'Jan', submitted: 120, verified: 90 },
  { month: 'Feb', submitted: 180, verified: 140 },
  { month: 'Mar', submitted: 250, verified: 200 },
  { month: 'Apr', submitted: 380, verified: 310 },
  { month: 'May', submitted: 450, verified: 390 },
  { month: 'Jun', submitted: 520, verified: 480 },
];

const deficiencyData = [
  { name: 'Spatial Area', value: 45 },
  { name: 'Missing Equipment', value: 25 },
  { name: 'Invalid Documents', value: 15 },
  { name: 'Faculty Shortage', value: 10 },
  { name: 'Other', value: 5 },
];

const COLORS = ['#C53030', '#B7791F', '#155EEF', '#16834B', '#8A94A6'];

export default function Analytics() {
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-2xl font-semibold tracking-tight text-brand-navy">System Analytics</h1>
          <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest text-text-muted border border-border-default rounded bg-surface-elevated">
            DEMO DATA
          </span>
        </div>
        <p className="text-text-secondary mt-1">Simulated metrics dashboard for tracking processing volume and deficiency trends.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard title="Total Volume YTD" value="1,900" color="blue" />
        <StatCard title="AI Verification Rate" value="86.2%" color="green" trend="+2.1%" trendDirection="up" />
        <StatCard title="Average Processing" value="1.2 hrs" color="neutral" trend="-0.4 hrs" trendDirection="down" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="panel p-6">
          <h3 className="text-base font-semibold mb-6 text-text-primary">Application Processing Volume</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={volumeData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" stroke="#8A94A6" tick={{ fill: '#5B6475', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis stroke="#8A94A6" tick={{ fill: '#5B6475', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', color: '#172033', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                  itemStyle={{ color: '#172033' }}
                />
                <Bar dataKey="submitted" name="Submitted" fill="#155EEF" radius={[4, 4, 0, 0]} />
                <Bar dataKey="verified" name="Auto-Verified" fill="#16834B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel p-6">
          <h3 className="text-base font-semibold mb-6 text-text-primary">Top Deficiency Categories</h3>
          <div className="h-[300px] w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={deficiencyData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={110}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {deficiencyData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', color: '#172033', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Custom Legend */}
            <div className="flex flex-col gap-3 ml-8">
              {deficiencyData.map((item, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }}></div>
                  <span className="text-sm text-text-secondary">{item.name}</span>
                  <span className="text-sm font-medium text-text-primary ml-auto">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
