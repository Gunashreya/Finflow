import { useState } from 'react';
import { Settings2, X, BellRing } from 'lucide-react';
import { cn } from '../lib/utils';

interface SettingsProps {
  threshold: number;
  onUpdate: (val: number) => void;
  onClose: () => void;
}

export function Settings({ threshold, onUpdate, onClose }: SettingsProps) {
  const [val, setVal] = useState(threshold.toString());

  const handleSave = () => {
    onUpdate(parseFloat(val) || 0);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-lavender-900/20 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="card w-full max-w-sm p-8 relative animate-in fade-in zoom-in duration-200">
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-2 hover:bg-lavender-50 rounded-full transition-colors"
        >
          <X className="w-5 h-5 text-lavender-400" />
        </button>

        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-lavender-50 rounded-xl flex items-center justify-center">
            <Settings2 className="w-5 h-5 text-lavender-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">Settings</h2>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-[10px] font-bold text-lavender-400 uppercase tracking-widest">
              <BellRing className="w-3 h-3" />
              <span>Low Balance Alert</span>
            </div>
            <p className="text-sm text-gray-500 mb-2 leading-relaxed">We'll notify you when your balance drops below this amount.</p>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lavender-300 font-bold">$</span>
              <input
                type="number"
                value={val}
                onChange={(e) => setVal(e.target.value)}
                className="w-full pl-8 pr-4 py-4 bg-lavender-50 border-none rounded-2xl focus:ring-2 focus:ring-lavender-200 outline-none transition-all font-bold text-gray-900"
                placeholder="0.00"
              />
            </div>
          </div>

          <button
            onClick={handleSave}
            className="w-full py-4 bg-lavender-600 text-white rounded-2xl font-bold uppercase tracking-widest hover:bg-lavender-700 transition-all shadow-lg shadow-lavender-200"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}
