import React from 'react';
import MainLayout from '../layouts/MainLayout';
import { BarChart3, AlertCircle, Sparkles, Layers, Database } from 'lucide-react';

const Reports: React.FC = () => {
  return (
    <MainLayout searchPlaceholder="Search reports...">
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
            <p className="text-sm text-gray-500 mt-1">Cross-service enterprise metrics and analytical intelligence.</p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold self-start sm:self-auto">
            <AlertCircle className="w-4 h-4" /> Dedicated Analytics Service Pending
          </span>
        </div>

        {/* Notice Card */}
        <div className="bg-slate-900 text-white rounded-2xl p-8 shadow-xl relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-[#6FFBBE]/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="w-12 h-12 bg-[#6FFBBE]/20 text-[#6FFBBE] rounded-xl flex items-center justify-center">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold">Enterprise Analytics & Cross-Service Reporting</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Hospital reporting requires aggregated event streaming and data warehousing across microservices. 
              Operational data is actively tracked and managed in real time within individual services:
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
              {[
                { label: 'Patient Records', detail: 'patient-service' },
                { label: 'Clinical Appointments', detail: 'appointment-service' },
                { label: 'Pharmacy & Stock', detail: 'pharmacy-service' },
                { label: 'Laboratory Results', detail: 'laboratory-service' },
                { label: 'Inpatient Admissions', detail: 'admissions-service' },
                { label: 'Hospital Supplies', detail: 'inventory-service' },
              ].map((item, i) => (
                <div key={i} className="bg-slate-800/80 border border-slate-700/60 rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <Database className="w-3.5 h-3.5 text-[#6FFBBE]" />
                    <p className="text-xs font-semibold text-white">{item.label}</p>
                  </div>
                  <p className="text-[10px] text-slate-400 font-mono mt-1">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Planned Analytical Reports */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-500" />
              Planned Analytical Pipelines
            </h3>
            <span className="text-xs font-medium text-gray-400">Roadmap Phase 2</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { title: 'Financial Revenue & Billing Audit', desc: 'Aggregates invoices, payment statuses, and department revenue projections.', icon: Layers },
              { title: 'Inpatient Bed Occupancy Trends', desc: 'Historical analysis of admission rates, length of stay, and ward utilization.', icon: BarChart3 },
              { title: 'Medication & Supply Consumption', desc: 'Predictive inventory reorder triggers and pharmacy usage logs.', icon: Database },
            ].map((card, i) => (
              <div key={i} className="border border-gray-100 rounded-xl p-5 bg-gray-50/50 space-y-2">
                <card.icon className="w-5 h-5 text-gray-400" />
                <h4 className="font-semibold text-sm text-gray-900">{card.title}</h4>
                <p className="text-xs text-gray-500">{card.desc}</p>
                <div className="pt-2">
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-gray-200 text-gray-600">Pending Pipeline</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </MainLayout>
  );
};

export default Reports;
