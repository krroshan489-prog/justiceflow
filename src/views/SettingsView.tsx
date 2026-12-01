import React, { useState } from 'react';
import { 
  Settings, 
  User, 
  Sliders, 
  ShieldCheck, 
  RotateCcw, 
  CheckCircle2, 
  Bell, 
  SlidersHorizontal, 
  Scale, 
  Save, 
  KeyRound, 
  Building2 
} from 'lucide-react';
import { useCaseContext } from '../context/CaseContext';

export const SettingsView: React.FC = () => {
  const { user, settings, updateSettings, resetToInitialData } = useCaseContext();

  const [autoProcess, setAutoProcess] = useState(settings.autoProcessOCR);
  const [highThreshold, setHighThreshold] = useState(settings.urgencyThresholdHigh);
  const [mediumThreshold, setMediumThreshold] = useState(settings.urgencyThresholdMedium);
  const [defaultSort, setDefaultSort] = useState(settings.defaultSort);
  const [compactDensity, setCompactDensity] = useState(settings.compactDensity);
  const [soundAlerts, setSoundAlerts] = useState(settings.soundAlerts);

  const handleSave = () => {
    updateSettings({
      autoProcessOCR: autoProcess,
      urgencyThresholdHigh: highThreshold,
      urgencyThresholdMedium: mediumThreshold,
      defaultSort: defaultSort,
      compactDensity: compactDensity,
      soundAlerts: soundAlerts
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* View Header */}
      <div className="bg-white p-6 rounded-2xl border border-court-200/80 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-court-500">
              Judicial Configuration
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-court-900 tracking-tight mt-1">
            Registry Profile & Engine Calibration
          </h1>
          <p className="text-xs text-court-500 mt-0.5">
            Configure algorithmic scoring thresholds, automated OCR ingestion workflows, and official profile credentials.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-court-900 hover:bg-court-800 text-white font-bold text-xs shadow-md transition-all hover:scale-105"
        >
          <Save className="w-4 h-4 text-amber-400" />
          <span>Save Preferences</span>
        </button>
      </div>

      {/* User Profile Card (Prompt requirement: court.admin@highcourt.gov.in) */}
      <div className="bg-white p-6 md:p-8 rounded-2xl border border-court-200/80 shadow-subtle">
        <div className="flex items-center gap-2 pb-4 border-b border-court-100">
          <User className="w-4 h-4 text-court-600" />
          <h3 className="text-xs font-bold text-court-900 uppercase tracking-wider">
            Judicial Officer Profile
          </h3>
        </div>

        <div className="mt-6 flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className="w-20 h-20 rounded-2xl bg-court-900 text-amber-400 font-extrabold text-2xl flex items-center justify-center flex-shrink-0 shadow-md border-2 border-amber-400/30">
            {user?.name ? user.name.split(' ').map((n) => n[0]).join('').substring(0, 2) : 'AN'}
          </div>

          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-extrabold text-court-900">{user?.name}</h2>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                Active Certificate Verified
              </span>
            </div>

            <p className="text-xs font-mono text-court-600 font-semibold">{user?.email}</p>
            <p className="text-xs text-court-500">
              {user?.role} • {user?.designation} • {user?.courtName}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono text-court-400 pt-2">
              <span>Badge: <strong>{user?.badgeNumber}</strong></span>
              <span>•</span>
              <span>Auth: <strong>{user?.authMethod === 'eCourts_SSO' ? 'e-Courts National SSO' : 'Registry ID'}</strong></span>
              <span>•</span>
              <span>Assigned: <strong>{user?.bench}</strong></span>
            </div>
          </div>
        </div>
      </div>

      {/* Urgency Alert Threshold Slider Card (Prompt Requirement) */}
      <div className="bg-white p-6 md:p-8 rounded-2xl border border-court-200/80 shadow-subtle space-y-6">
        <div className="flex items-center gap-2 pb-3 border-b border-court-100">
          <Sliders className="w-4 h-4 text-amber-500" />
          <div>
            <h3 className="text-xs font-bold text-court-900 uppercase tracking-wider">
              Urgency Scoring Calibration & Thresholds
            </h3>
            <p className="text-xs text-court-500">Adjust the numerical tier partitions for automated Cause List promotion</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* High Priority Threshold */}
          <div className="p-4 rounded-xl bg-red-50/40 border border-red-200 space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-red-900">High Urgency Threshold:</span>
              <span className="font-mono text-sm font-black text-red-700 bg-white px-2 py-0.5 rounded border border-red-200">
                Score ≥ {highThreshold}
              </span>
            </div>
            <input
              type="range"
              min="60"
              max="90"
              step="5"
              value={highThreshold}
              onChange={(e) => setHighThreshold(parseInt(e.target.value))}
              className="w-full accent-red-600 cursor-pointer"
            />
            <p className="text-[11px] text-red-700 leading-snug">
              Matters at or above this score are flagged in deep crimson with active pulsing badges.
            </p>
          </div>

          {/* Medium Priority Threshold */}
          <div className="p-4 rounded-xl bg-amber-50/40 border border-amber-200 space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-amber-900">Medium Urgency Threshold:</span>
              <span className="font-mono text-sm font-black text-amber-700 bg-white px-2 py-0.5 rounded border border-amber-200">
                Score ≥ {mediumThreshold}
              </span>
            </div>
            <input
              type="range"
              min="30"
              max="60"
              step="5"
              value={mediumThreshold}
              onChange={(e) => setMediumThreshold(parseInt(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <p className="text-[11px] text-amber-700 leading-snug">
              Matters between {mediumThreshold} and {highThreshold - 1} points are placed into amber tier.
            </p>
          </div>
        </div>
      </div>

      {/* Platform Preferences & Ingestion Rules */}
      <div className="bg-white p-6 md:p-8 rounded-2xl border border-court-200/80 shadow-subtle space-y-5">
        <div className="flex items-center gap-2 pb-3 border-b border-court-100">
          <SlidersHorizontal className="w-4 h-4 text-court-600" />
          <h3 className="text-xs font-bold text-court-900 uppercase tracking-wider">
            Operational Preferences
          </h3>
        </div>

        <div className="space-y-4">
          {/* Auto Process OCR */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-court-50 border border-court-200">
            <div>
              <h4 className="text-xs font-bold text-court-900">Auto-Process OCR Ingestion</h4>
              <p className="text-[11px] text-court-500 mt-0.5">
                Automatically extract statutes, undertrial custody remand, and filing dates upon file drop.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={autoProcess}
                onChange={(e) => setAutoProcess(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-court-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-court-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-court-900"></div>
            </label>
          </div>

          {/* Default Sorting Rule */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-court-50 border border-court-200">
            <div>
              <h4 className="text-xs font-bold text-court-900">Default Registry Sorting</h4>
              <p className="text-[11px] text-court-500 mt-0.5">
                Baseline ordering for Case Repository and Cause List views.
              </p>
            </div>
            <select
              value={defaultSort}
              onChange={(e) => setDefaultSort(e.target.value as any)}
              className="text-xs font-semibold bg-white border border-court-200 rounded-lg px-3 py-1.5 focus:outline-none font-mono"
            >
              <option value="priority">Priority Score (Highest First)</option>
              <option value="pendency">Pendency Age (Oldest First)</option>
              <option value="filingDate">Filing Date (Newest First)</option>
              <option value="caseNo">Case Number</option>
            </select>
          </div>

          {/* High Density Table Mode */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-court-50 border border-court-200">
            <div>
              <h4 className="text-xs font-bold text-court-900">Compact Density Table Layout</h4>
              <p className="text-[11px] text-court-500 mt-0.5">
                Display 30% more rows on screen by reducing table padding for high-volume courtroom clerks.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={compactDensity}
                onChange={(e) => setCompactDensity(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-court-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-court-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-court-900"></div>
            </label>
          </div>
        </div>
      </div>

      {/* Dangerous Operations / Reset Demo State */}
      <div className="bg-white p-6 rounded-2xl border border-court-200/80 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-xs font-bold text-court-900 uppercase tracking-wider">
            Reset Sample Case Benchmark Data
          </h4>
          <p className="text-xs text-court-500 mt-0.5">
            Restores all 12 benchmark cases (POCSO, State vs Ramesh, Land Acquisition, Senior Citizen, etc.) to default initial state.
          </p>
        </div>

        <button
          onClick={() => {
            if (window.confirm("Restore sample benchmark dataset? Any added dockets will be reset.")) {
              resetToInitialData();
            }
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-court-300 text-court-700 hover:bg-court-100 text-xs font-bold transition-colors whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Sample Data</span>
        </button>
      </div>
    </div>
  );
};

