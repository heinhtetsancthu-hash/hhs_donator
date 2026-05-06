import { useState } from 'react';
import { ArrowLeft, Plus, Edit2, Trash2 } from 'lucide-react';

export default function SettingsPage({ onBack }: { onBack: () => void }) {
  const [header, setHeader] = useState(() => localStorage.getItem('donationHeader') || 'Donation Receipt');
  const [footer, setFooter] = useState(() => localStorage.getItem('donationFooter') || '');
  const [addresses, setAddresses] = useState<string[]>(() => {
    const saved = localStorage.getItem('addresses');
    try {
      return saved ? JSON.parse(saved) : ['အောင်သုခ', 'အောင်မင်္ဂလာ', 'အောင်ချမ်းသာ', 'သီရိရတနာ', 'သီရိဟေမာ', 'ဆိပ်ကြီး'];
    } catch {
      return saved ? saved.split('\n').filter(a => a.trim() !== '') : [];
    }
  });
  const [newAddress, setNewAddress] = useState('');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const saveSettings = () => {
    localStorage.setItem('donationHeader', header);
    localStorage.setItem('donationFooter', footer);
    localStorage.setItem('addresses', JSON.stringify(addresses));
    alert('Settings saved!');
  };

  const addAddress = () => {
    if (newAddress.trim()) {
      if (editingIndex !== null) {
        const updated = [...addresses];
        updated[editingIndex] = newAddress;
        setAddresses(updated);
        setEditingIndex(null);
      } else {
        setAddresses([...addresses, newAddress.trim()]);
      }
      setNewAddress('');
    }
  };

  const editAddress = (index: number) => {
    setNewAddress(addresses[index]);
    setEditingIndex(index);
  };

  const deleteAddress = (index: number) => {
    setAddresses(addresses.filter((_, i) => i !== index));
  };

  return (
    <div className="min-h-screen p-8 bg-warm-beige">
      <button onClick={onBack} className="flex items-center gap-2 mb-8 text-stone/60 hover:text-stone">
        <ArrowLeft className="w-5 h-5" /> Back
      </button>

      <div className="max-w-2xl mx-auto space-y-8">
        <h2 className="font-serif text-4xl text-stone italic">Settings</h2>

        <div className="bg-white p-6 rounded-2xl border border-stone/10 shadow-sm space-y-4">
          <div>
            <label className="block text-stone font-bold mb-2">Donation Header</label>
            <input
              type="text"
              value={header}
              onChange={(e) => setHeader(e.target.value)}
              className="w-full p-3 border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-stone font-bold mb-2">Donation Footer</label>
            <input
              type="text"
              value={footer}
              onChange={(e) => setFooter(e.target.value)}
              className="w-full p-3 border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-stone font-bold mb-2">Addresses</label>
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={newAddress}
                onChange={(e) => setNewAddress(e.target.value)}
                placeholder="Enter address"
                className="flex-1 p-3 border rounded-lg"
              />
              <button onClick={addAddress} className="p-3 bg-soft-gold text-white rounded-lg hover:bg-soft-gold/90">
                <Plus className="w-5 h-5" />
              </button>
            </div>
            <ul className="space-y-2">
              {addresses.map((addr, index) => (
                <li key={index} className="flex items-center justify-between p-3 border rounded-lg bg-gray-50">
                  {addr}
                  <div className="flex gap-2">
                    <button onClick={() => editAddress(index)} className="p-1 hover:bg-stone/10 rounded"><Edit2 className="w-4 h-4 text-stone" /></button>
                    <button onClick={() => deleteAddress(index)} className="p-1 hover:bg-stone/10 rounded"><Trash2 className="w-4 h-4 text-red-500" /></button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <button
            onClick={saveSettings}
            className="w-full py-3 bg-soft-gold text-white rounded-lg hover:bg-soft-gold/90"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
