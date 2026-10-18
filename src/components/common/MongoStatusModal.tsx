import React, { useState, useEffect } from 'react';
import { Database, ShieldCheck, RefreshCw, CheckCircle, AlertTriangle, Key, ExternalLink, X, Radio, Layers, Car, Calendar, ListOrdered, Check } from 'lucide-react';
import { useParking } from '../../context/ParkingContext';
import { configureMongo, reconnectMongo, fetchMongoCollectionDocs } from '../../utils/mongoService';

interface MongoStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type CollectionTab = 'entries' | 'slot_status' | 'booking' | 'vehicles';

export const MongoStatusModal: React.FC<MongoStatusModalProps> = ({ isOpen, onClose }) => {
  const { mongoStatus, isMongoConnected, locations, syncMongoSlot } = useParking();
  const [customUri, setCustomUri] = useState('mongodb://127.0.0.1:27017/smart_parking');
  const [isUpdating, setIsUpdating] = useState(false);
  const [activeTab, setActiveTab] = useState<CollectionTab>('entries');
  const [collectionDocs, setCollectionDocs] = useState<any[]>([]);
  const [isLoadingDocs, setIsLoadingDocs] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const sitLocation = locations.find((l) => l.id === 'loc-sit') || locations[0];
  const sitSlots = sitLocation?.floors[0]?.slots?.slice(0, 4) || [];

  // Load docs when activeTab changes or modal opens
  useEffect(() => {
    if (!isOpen) return;
    let isCurrent = true;
    setIsLoadingDocs(true);
    fetchMongoCollectionDocs(activeTab)
      .then((res) => {
        if (isCurrent && res && res.documents) {
          setCollectionDocs(res.documents);
        }
      })
      .catch(() => {
        if (isCurrent) setCollectionDocs([]);
      })
      .finally(() => {
        if (isCurrent) setIsLoadingDocs(false);
      });
    return () => {
      isCurrent = false;
    };
  }, [isOpen, activeTab, isMongoConnected]);

  if (!isOpen) return null;

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    setFeedback(null);

    try {
      const res = await configureMongo({ uri: customUri.trim() });
      if (res.connected) {
        setFeedback({
          type: 'success',
          message: 'Connected to local MongoDB Compass database "smart_parking"!',
        });
        // Refresh collection docs
        const docsRes = await fetchMongoCollectionDocs(activeTab);
        if (docsRes?.documents) setCollectionDocs(docsRes.documents);
      } else {
        setFeedback({
          type: 'error',
          message: res.error || 'Failed to connect to local MongoDB. Ensure MongoDB service / Compass is running on port 27017.',
        });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Connection error' });
    } finally {
      setIsUpdating(false);
    }
  };

  const collectionsList: { id: CollectionTab; label: string; number: number; icon: React.ReactNode; desc: string }[] = [
    { id: 'entries', label: 'entries', number: 1, icon: <ListOrdered className="w-3.5 h-3.5" />, desc: 'Live parking bay entries & assignments' },
    { id: 'slot_status', label: 'slot_status', number: 2, icon: <Radio className="w-3.5 h-3.5" />, desc: 'IoT sensor status, occupancy & surge price' },
    { id: 'booking', label: 'booking', number: 3, icon: <Calendar className="w-3.5 h-3.5" />, desc: 'Confirmed reservations & QR codes' },
    { id: 'vehicles', label: 'vehicles', number: 4, icon: <Car className="w-3.5 h-3.5" />, desc: 'Driver vehicle database & EV tags' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl bg-[#0E1726] border border-[#00F59B]/40 rounded-3xl p-5 sm:p-6 text-white shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Ambient Glow */}
        <div className="absolute -top-16 -right-16 w-48 h-48 bg-[#00F59B]/15 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#00F59B]/15 border border-[#00F59B]/30 flex items-center justify-center text-[#00F59B] shadow-inner">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-bold text-base text-white">
                  MongoDB Compass Database
                </h3>
                <span className={`px-2 py-0.5 rounded-md text-[9px] font-mono font-bold ${
                  isMongoConnected
                    ? 'bg-emerald-500/20 text-[#00F59B] border border-[#00F59B]/40'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                }`}>
                  {isMongoConnected ? '● COMPASS SERVER CONNECTED' : '○ DISCONNECTED / FALLBACK'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                Database: <span className="text-[#00F59B] font-semibold">smart_parking</span> · URI: <span className="text-slate-300">mongodb://localhost:27017</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Scroll Content */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4 no-scrollbar">
          {/* Compass Database Telemetry Banner */}
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono">
              <div className="p-2 rounded-xl bg-black/30 border border-white/5">
                <span className="text-slate-400 block text-[9.5px]">SERVER</span>
                <span className="text-white font-bold truncate block">127.0.0.1:27017</span>
              </div>
              <div className="p-2 rounded-xl bg-black/30 border border-white/5">
                <span className="text-slate-400 block text-[9.5px]">DATABASE</span>
                <span className="text-[#00F59B] font-bold truncate block">smart_parking</span>
              </div>
              <div className="p-2 rounded-xl bg-black/30 border border-white/5">
                <span className="text-slate-400 block text-[9.5px]">ATLAS CLUSTER</span>
                <span className="text-rose-400 font-bold truncate block">Disconnected ✕</span>
              </div>
              <div className="p-2 rounded-xl bg-black/30 border border-white/5">
                <span className="text-slate-400 block text-[9.5px]">COLLECTIONS</span>
                <span className="text-emerald-400 font-bold truncate block">4 Active ✓</span>
              </div>
            </div>
          </div>

          {/* 4 Collections Viewer Selector */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#00F59B]" />
                <span>Collections in "smart_parking"</span>
              </h4>
              <span className="text-[10px] text-slate-400 font-mono">Click a collection to inspect documents</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {collectionsList.map((col) => {
                const isSelected = activeTab === col.id;
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => setActiveTab(col.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all relative overflow-hidden ${
                      isSelected
                        ? 'border-[#00F59B] bg-[#00F59B]/10 shadow-lg shadow-[#00F59B]/10'
                        : 'border-white/10 bg-white/5 hover:bg-white/10 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded font-bold ${
                        isSelected ? 'bg-[#00F59B] text-slate-900' : 'bg-white/10 text-slate-400'
                      }`}>
                        [{col.number}]
                      </span>
                      <span className={isSelected ? 'text-[#00F59B]' : 'text-slate-400'}>
                        {col.icon}
                      </span>
                    </div>
                    <span className={`font-mono text-xs font-bold block truncate ${
                      isSelected ? 'text-white' : 'text-slate-200'
                    }`}>
                      {col.label}
                    </span>
                    <span className="text-[9.5px] text-slate-400 block mt-0.5 line-clamp-1">
                      {col.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Collection Documents Browser */}
          <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs pb-2 border-b border-white/10 font-mono">
              <span className="text-slate-300 flex items-center gap-1.5">
                <span>Collection:</span>
                <span className="text-[#00F59B] font-bold">db.smart_parking.{activeTab}</span>
              </span>
              <span className="text-[10px] text-slate-400">
                {isLoadingDocs ? 'Querying...' : `${collectionDocs.length} documents`}
              </span>
            </div>

            <div className="max-h-44 overflow-y-auto font-mono text-[11px] space-y-2 no-scrollbar">
              {isLoadingDocs ? (
                <div className="py-6 text-center text-slate-500 flex items-center justify-center gap-2">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#00F59B]" />
                  <span>Loading documents from collection "{activeTab}"...</span>
                </div>
              ) : collectionDocs.length === 0 ? (
                <div className="py-4 text-center text-slate-500 text-xs">
                  No documents found in "{activeTab}". Click reconnect or refresh to initialize.
                </div>
              ) : (
                collectionDocs.map((doc, idx) => (
                  <div key={doc._id || doc.id || idx} className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5 space-y-1 hover:border-[#00F59B]/30 transition-colors">
                    <div className="flex items-center justify-between text-[10px] text-slate-400 pb-1 border-b border-white/5">
                      <span className="text-slate-500 font-bold">#doc_{idx + 1}</span>
                      <span className="text-[#00F59B]">{doc.slotId || doc.id || doc.slotNumber || doc.plateNumber || 'record'}</span>
                    </div>
                    <pre className="text-[10px] text-slate-300 overflow-x-auto whitespace-pre-wrap leading-tight pt-1">
                      {JSON.stringify(doc, null, 2)}
                    </pre>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Slots 1, 2, 3, 4 Live Monitor */}
          <div>
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>Live Slots 1–4 Telemetry (Syncs to "entries" & "slot_status")</span>
              <span className="text-[10px] text-slate-400 font-mono">Real-Time</span>
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {sitSlots.map((slot, idx) => {
                const num = idx + 1;
                const isEmpty = slot.status === 'available';
                const isReserved = slot.status === 'reserved';
                const isOccupied = slot.status === 'occupied';

                return (
                  <div
                    key={slot.id}
                    className={`p-2.5 rounded-xl border ${
                      isEmpty
                        ? 'border-emerald-500/40 bg-emerald-950/20'
                        : isReserved
                        ? 'border-amber-500/40 bg-amber-950/20'
                        : 'border-rose-500/40 bg-rose-950/20'
                    } flex flex-col justify-between gap-1.5`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-xs text-white">Slot 0{num}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[8.5px] font-bold uppercase ${
                          isEmpty
                            ? 'bg-emerald-500 text-white'
                            : isReserved
                            ? 'bg-amber-500 text-white'
                            : 'bg-rose-500 text-white'
                        }`}
                      >
                        {isEmpty ? 'EMPTY' : isReserved ? 'RESERVED' : 'OCCUPIED'}
                      </span>
                    </div>

                    <div className="text-[10px] text-slate-400 truncate">
                      <span className="font-bold text-white">
                        {isEmpty ? 'Available' : isReserved ? (slot.currentPlate || 'Reserved') : (slot.currentPlate || 'Occupied')}
                      </span>
                    </div>

                    {/* Quick Live DB Toggle Button */}
                    <button
                      type="button"
                      onClick={async () => {
                        const next = isEmpty ? 'reserved' : isReserved ? 'occupied' : 'available';
                        await syncMongoSlot(num, next);
                        if (activeTab === 'entries' || activeTab === 'slot_status') {
                          const refreshed = await fetchMongoCollectionDocs(activeTab);
                          if (refreshed?.documents) setCollectionDocs(refreshed.documents);
                        }
                      }}
                      className="w-full mt-1 py-1 px-2 rounded-lg bg-white/10 hover:bg-white/20 text-[9.5px] font-semibold text-slate-200 flex items-center justify-center gap-1 transition-all"
                    >
                      <RefreshCw className="w-2.5 h-2.5 text-[#00F59B]" />
                      <span>Update DB</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Feedback banner */}
          {feedback && (
            <div
              className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                feedback.type === 'success'
                  ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300'
                  : 'bg-rose-950/40 border-rose-500/50 text-rose-300'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          {/* Local Compass Connection Configuration */}
          <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2.5">
            <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-[#00F59B]" />
              <span>MongoDB Compass Server URI</span>
            </h4>
            <p className="text-[11px] text-slate-400">
              Atlas disconnected. Pointing to local Compass database <strong className="text-white">smart_parking</strong> on port 27017:
            </p>

            <form onSubmit={handleConnect} className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customUri}
                  onChange={(e) => setCustomUri(e.target.value)}
                  placeholder="mongodb://127.0.0.1:27017/smart_parking"
                  className="flex-1 bg-[#070D18] border border-white/15 rounded-xl px-3 py-1.5 text-xs text-white placeholder:text-slate-600 font-mono focus:outline-none focus:border-[#00F59B]"
                />
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#00F59B] text-[#070D18] font-bold text-xs shadow-md hover:brightness-110 active:scale-98 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isUpdating ? 'animate-spin' : ''}`} />
                  <span>{isUpdating ? 'Connecting...' : 'Reconnect'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
          <span>MongoDB Compass: Local Port 27017 · Database: smart_parking</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium text-xs transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
