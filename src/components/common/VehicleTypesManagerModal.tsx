import React, { useState } from 'react';
import { useParking } from '../../context/ParkingContext';
import {
  X,
  Plus,
  Trash2,
  Car,
  Bike,
  Truck,
  RotateCcw,
  Layers,
  Database,
  Check,
  Copy,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

interface VehicleTypesManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const VehicleTypesManagerModal: React.FC<VehicleTypesManagerModalProps> = ({
  isOpen,
  onClose,
}) => {
  const {
    vehicleTypes,
    addVehicleType,
    removeVehicleType,
    resetVehicleTypes,
    user,
    removeVehicle,
    addVehicle,
  } = useParking();

  const [activeTab, setActiveTab] = useState<'types' | 'vehicles' | 'raw_data'>('types');
  const [newTypeName, setNewTypeName] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Quick preset vehicle types suggestions
  const PRESET_SUGGESTIONS = [
    'Sedan',
    'Hatchback',
    'Truck',
    'Scooter',
    'Van',
    'Auto Rickshaw',
    'Minivan',
    'EV Bus',
    'Pickup',
    'Convertible',
  ];

  if (!isOpen) return null;

  const handleAddType = (nameToAdd?: string) => {
    const candidate = nameToAdd || newTypeName;
    if (!candidate.trim()) return;

    setErrorMessage(null);
    const success = addVehicleType(candidate);
    if (!success) {
      setErrorMessage(`Type "${candidate}" already exists or is invalid.`);
    } else {
      setNewTypeName('');
    }
  };

  const handleCopyJson = (keyName: string, jsonString: string) => {
    navigator.clipboard.writeText(jsonString);
    setCopiedKey(keyName);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const getVehicleIcon = (type: string) => {
    const t = type.toLowerCase();
    if (t.includes('bike') || t.includes('scooter') || t.includes('cycle')) {
      return <Bike className="w-4 h-4 text-[#00E5FF]" />;
    }
    if (t.includes('truck') || t.includes('pickup') || t.includes('bus') || t.includes('van')) {
      return <Truck className="w-4 h-4 text-[#FFAA00]" />;
    }
    return <Car className="w-4 h-4 text-[#00F59B]" />;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-4 animate-fade-in">
      <div className="relative w-full max-w-xl bg-white dark:bg-[#0E1726] rounded-3xl shadow-2xl border border-slate-200 dark:border-white/10 max-h-[92vh] flex flex-col overflow-hidden text-slate-800 dark:text-white">
        {/* Modal Header */}
        <div className="p-4 bg-gradient-to-r from-[#0B132B] via-[#12213A] to-[#1D4E8F] text-white flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#00E5FF]/20 border border-[#00E5FF]/40 text-[#00E5FF] flex items-center justify-center font-bold">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base flex items-center gap-2">
                Vehicle Types & Data Manager
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/30">
                  MANUAL
                </span>
              </h3>
              <p className="text-xs text-slate-300">
                Add, remove, or customize allowed vehicle categories & stored records.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors text-xs font-bold"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 p-2.5 bg-slate-100 dark:bg-[#070D18] border-b border-slate-200 dark:border-slate-800 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('types')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all ${
              activeTab === 'types'
                ? 'bg-white dark:bg-[#1A263D] text-[#00E5FF] shadow-sm font-bold border border-[#00E5FF]/30'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Vehicle Types ({vehicleTypes.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('vehicles')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all ${
              activeTab === 'vehicles'
                ? 'bg-white dark:bg-[#1A263D] text-[#00E5FF] shadow-sm font-bold border border-[#00E5FF]/30'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Car className="w-3.5 h-3.5" />
            <span>Garage Vehicles ({user.vehicles.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('raw_data')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all ${
              activeTab === 'raw_data'
                ? 'bg-white dark:bg-[#1A263D] text-[#00E5FF] shadow-sm font-bold border border-[#00E5FF]/30'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Raw Stored Data</span>
          </button>
        </div>

        {/* Tab 1: Vehicle Types Manager */}
        {activeTab === 'types' && (
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Input to Add New Type */}
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#131E33] border border-slate-200 dark:border-slate-800 space-y-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                Add Custom Vehicle Type
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Scooter, Truck, Minivan, Auto..."
                  value={newTypeName}
                  onChange={(e) => setNewTypeName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddType();
                    }
                  }}
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#070D18] text-xs font-semibold text-slate-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#00E5FF]"
                />
                <button
                  type="button"
                  onClick={() => handleAddType()}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#1D4E8F] text-white font-bold text-xs hover:opacity-90 transition-all flex items-center gap-1 shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Type</span>
                </button>
              </div>

              {errorMessage && (
                <p className="text-[11px] text-[#FF4757] flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errorMessage}
                </p>
              )}

              {/* Quick Preset Buttons */}
              <div className="pt-2">
                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block mb-1.5 flex items-center gap-1">
                  <Sparkles className="w-2.5 h-2.5 text-[#00E5FF]" /> Click to quickly add common categories:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_SUGGESTIONS.map((preset) => {
                    const isAlreadyAdded = vehicleTypes.includes(preset.toLowerCase().trim());
                    return (
                      <button
                        key={preset}
                        type="button"
                        disabled={isAlreadyAdded}
                        onClick={() => handleAddType(preset)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-semibold transition-all ${
                          isAlreadyAdded
                            ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed opacity-50'
                            : 'bg-white dark:bg-[#1A263D] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#00E5FF] hover:text-[#00E5FF]'
                        }`}
                      >
                        + {preset}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Active Vehicle Types List */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Active Allowed Categories ({vehicleTypes.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm('Reset vehicle types back to initial defaults?')) {
                      resetVehicleTypes();
                    }
                  }}
                  className="text-[11px] text-slate-400 hover:text-[#00E5FF] flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Restore Defaults</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {vehicleTypes.map((type) => {
                  const usageCount = user.vehicles.filter((v) => v.type.toLowerCase() === type).length;

                  return (
                    <div
                      key={type}
                      className="p-3 rounded-2xl bg-white dark:bg-[#131E33] border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 shadow-sm group hover:border-[#00E5FF]/40 transition-all"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-[#070D18] flex items-center justify-center flex-shrink-0">
                          {getVehicleIcon(type)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-xs uppercase text-slate-800 dark:text-white truncate">
                            {type}
                          </p>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {usageCount} in garage
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (
                            usageCount > 0 &&
                            !confirm(
                              `You have ${usageCount} vehicle(s) registered as "${type.toUpperCase()}". Remove this type anyway?`
                            )
                          ) {
                            return;
                          }
                          removeVehicleType(type);
                        }}
                        className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-rose-50 dark:bg-slate-800 dark:hover:bg-rose-950/40 text-slate-400 hover:text-rose-500 flex items-center justify-center text-xs transition-colors flex-shrink-0"
                        title={`Remove "${type}" type`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Vehicles List & Removal */}
        {activeTab === 'vehicles' && (
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Registered Vehicles in User Profile ({user.vehicles.length})
              </span>
            </div>

            <div className="space-y-2">
              {user.vehicles.map((veh) => (
                <div
                  key={veh.id}
                  className="p-3.5 rounded-2xl bg-white dark:bg-[#131E33] border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-[#070D18] flex items-center justify-center">
                      {getVehicleIcon(veh.type)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-slate-800 dark:text-white">
                          {veh.plateNumber}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#00E5FF]/15 text-[#00E5FF] border border-[#00E5FF]/30 uppercase">
                          {veh.type}
                        </span>
                        {veh.isEV && (
                          <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40">
                            EV
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">{veh.nickname}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(`Remove vehicle "${veh.plateNumber}" from your garage?`)) {
                        removeVehicle(veh.id);
                      }
                    }}
                    className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-600 hover:bg-rose-100 transition-colors flex items-center gap-1 text-xs font-semibold"
                    title="Remove Vehicle"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Raw Stored Data Inspector */}
        {activeTab === 'raw_data' && (
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-[#131E33] border border-slate-200 dark:border-slate-800 text-xs">
              <span className="font-bold text-[#00E5FF] block mb-1">
                Active Browser LocalStorage Keys
              </span>
              <p className="text-slate-500 leading-relaxed">
                VisionPark stores all state locally in your browser's persistent storage. You can view or copy the raw JSON payloads below.
              </p>
            </div>

            {/* Vehicle Types Key */}
            <div className="p-3 rounded-2xl bg-white dark:bg-[#070D18] border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-xs text-[#00E5FF]">
                  visionpark_vehicle_types_v3
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyJson('types', JSON.stringify(vehicleTypes, null, 2))
                  }
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#1A263D] hover:bg-slate-200 text-xs font-semibold flex items-center gap-1"
                >
                  {copiedKey === 'types' ? (
                    <Check className="w-3 h-3 text-[#00F59B]" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>{copiedKey === 'types' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0A1220] font-mono text-[11px] text-slate-700 dark:text-slate-300 overflow-x-auto max-h-28">
                {JSON.stringify(vehicleTypes, null, 2)}
              </pre>
            </div>

            {/* Vehicles in Garage Key */}
            <div className="p-3 rounded-2xl bg-white dark:bg-[#070D18] border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-xs text-[#00E5FF]">
                  visionpark_vehicles_v2
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyJson('vehicles', JSON.stringify(user.vehicles, null, 2))
                  }
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#1A263D] hover:bg-slate-200 text-xs font-semibold flex items-center gap-1"
                >
                  {copiedKey === 'vehicles' ? (
                    <Check className="w-3 h-3 text-[#00F59B]" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>{copiedKey === 'vehicles' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0A1220] font-mono text-[11px] text-slate-700 dark:text-slate-300 overflow-x-auto max-h-32">
                {JSON.stringify(user.vehicles, null, 2)}
              </pre>
            </div>
          </div>
        )}

        {/* Modal Footer */}
        <div className="p-3.5 bg-slate-50 dark:bg-[#070D18] border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <span className="text-[11px] text-slate-400">
            Changes are saved automatically to browser storage.
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#0B132B] dark:bg-[#00E5FF] text-white dark:text-[#070D18] font-bold text-xs hover:opacity-90 transition-opacity"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
