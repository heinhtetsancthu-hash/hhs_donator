/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useState, useEffect } from 'react';
import { ArrowLeft, Edit, Trash2, Printer, Volume2 } from 'lucide-react';
import { motion } from 'motion/react';

const myanmarNumerals = ['၀', '၁', '၂', '၃', '၄', '၅', '၆', '၇', '၈', '၉'];

function toMyanmarNumerals(num: string) {
  return num
    .split('')
    .map((char) => {
      const digit = parseInt(char, 10);
      return !isNaN(digit) ? myanmarNumerals[digit] : char;
    })
    .join('');
}

interface Donator {
  id: string;
  name: string;
  amount: number;
  amountInWords: string;
  address: string;
  date: string;
}

export default function DonatorListPage({ onNavigate }: { onNavigate: (page: 'home' | 'donator-list' | 'settings' | 'report') => void }) {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [addresses, setAddresses] = useState<string[]>([]);
  const [amount, setAmount] = useState<number>(0);
  const [amountInWords, setAmountInWords] = useState('');
  const [filter, setFilter] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [donators, setDonators] = useState<Donator[]>(() => {
    const saved = localStorage.getItem('donators');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    const savedAddresses = localStorage.getItem('addresses');
    if (savedAddresses) {
      try {
        setAddresses(JSON.parse(savedAddresses));
      } catch {
        setAddresses(savedAddresses.split('\n').filter(a => a.trim() !== ''));
      }
    }
  }, []);

  const numberToBurmeseWords = (num: number): string => {
    if (num <= 0) return '';
    const burmeseDigits = ['', 'တစ်', 'နှစ်', 'သုံး', 'လေး', 'ငါး', 'ခြောက်', 'ခုနစ်', 'ရှစ်', 'ကိုး'];
    const units = ['', 'ဆယ်', 'ရာ', 'ထောင်', 'သောင်း', 'သိန်း', 'သန်း'];
    
    let words = '';
    let numStr = num.toString();
    for (let i = 0; i < numStr.length; i++) {
        const digit = parseInt(numStr[i]);
        const position = numStr.length - 1 - i;
        if (digit !== 0) {
            words += burmeseDigits[digit] + units[position];
        }
    }
    return words + 'ကျပ်';
  };

  useEffect(() => {
    if (amount > 0) {
      setAmountInWords(numberToBurmeseWords(amount));
    } else {
      setAmountInWords('');
    }
  }, [amount]);

  useEffect(() => {
    localStorage.setItem('donators', JSON.stringify(donators));
  }, [donators]);

  const addDonator = () => {
    if (name && amount > 0) {
      if (editingId) {
        setDonators(donators.map(d => d.id === editingId ? { ...d, name, address, amount, amountInWords } : d));
        setEditingId(null);
      } else {
        const maxId = Math.max(0, ...donators.map(d => parseInt(d.id)));
        const nextId = (maxId + 1).toString().padStart(4, '0');
        setDonators([
          ...donators,
          { id: nextId, name, address, amount, amountInWords, date: new Date().toISOString() },
        ]);
      }
      setName('');
      setAddress('');
      setAmount(0);
    }
  };

  const deleteDonator = (id: string) => {
    setDonators(donators.filter(d => d.id !== id));
  };

  const editDonator = (donator: Donator) => {
    setEditingId(donator.id);
    setName(donator.name);
    setAddress(donator.address);
    setAmount(donator.amount);
  };

  const printDonator = async (d: Donator) => {
    const header = localStorage.getItem('donationHeader') || 'Donation Receipt';
    const footer = localStorage.getItem('donationFooter') || '';
    
    // Create a container that is technically in the document, but not visible.
    const container = document.createElement('div');
    container.style.width = '148mm'; // A5 width
    container.style.minHeight = '210mm'; // A5 height
    container.style.padding = '10mm';
    container.style.boxSizing = 'border-box';
    container.style.backgroundColor = 'white';
    container.style.position = 'absolute';
    container.style.top = '-9999px'; // Move far off screen
    container.style.left = '-9999px';
    container.style.zIndex = '-1';
    
    container.innerHTML = `
      <div style="padding: 10px; font-family: sans-serif; display: flex; flex-direction: column; align-items: center; width: 100%;">
        <h1 style="font-size: 16pt; margin: 0 0 10px 0; text-align: center;">${header} (Donator Copy)</h1>
        <table style="width: 90%; border-collapse: collapse; font-size: 12pt;">
          <tr><td style="width: 35%; padding: 4px 0;">Serial NO</td><td style="padding: 4px 0;">: ${toMyanmarNumerals(d.id)}</td></tr>
          <tr><td style="padding: 4px 0;">Name</td><td style="padding: 4px 0;">: ${d.name}</td></tr>
          <tr><td style="padding: 4px 0;">Address</td><td style="padding: 4px 0;">: ${d.address}</td></tr>
          <tr><td style="padding: 4px 0;">Amount</td><td style="padding: 4px 0;">: ${toMyanmarNumerals(d.amount.toString())} ကျပ်</td></tr>
          <tr><td style="padding: 4px 0;">In Words</td><td style="padding: 4px 0;">: ${d.amountInWords}</td></tr>
        </table>
        ${footer ? `<p style="margin-top: 15px; font-size: 10pt; color: #555; text-align: center;">${footer}</p>` : ''}
      </div>
      <div style="border-top: 2px dashed #ccc; margin: 20px 0;"></div>
      <div style="padding: 10px; font-family: sans-serif; display: flex; flex-direction: column; align-items: center; width: 100%;">
        <h1 style="font-size: 16pt; margin: 0 0 10px 0; text-align: center;">${header} (Cashier Copy)</h1>
        <table style="width: 90%; border-collapse: collapse; font-size: 12pt;">
          <tr><td style="width: 35%; padding: 4px 0;">Serial NO</td><td style="padding: 4px 0;">: ${toMyanmarNumerals(d.id)}</td></tr>
          <tr><td style="padding: 4px 0;">Name</td><td style="padding: 4px 0;">: ${d.name}</td></tr>
          <tr><td style="padding: 4px 0;">Address</td><td style="padding: 4px 0;">: ${d.address}</td></tr>
          <tr><td style="padding: 4px 0;">Amount</td><td style="padding: 4px 0;">: ${toMyanmarNumerals(d.amount.toString())} ကျပ်</td></tr>
          <tr><td style="padding: 4px 0;">In Words</td><td style="padding: 4px 0;">: ${d.amountInWords}</td></tr>
        </table>
        ${footer ? `<p style="margin-top: 15px; font-size: 10pt; color: #555; text-align: center;">${footer}</p>` : ''}
      </div>
    `;
    
    document.body.appendChild(container);

    const { jsPDF } = await import("jspdf");
    const html2canvas = (await import("html2canvas")).default;
    
    const canvas = await html2canvas(container, {
        scale: 2,
        useCORS: true
    });
    
    const imgData = canvas.toDataURL('image/png');
    const doc = new jsPDF('p', 'mm', 'a5');
    
    const imgProps = doc.getImageProperties(imgData);
    const pdfWidth = doc.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    
    doc.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    doc.save(`${toMyanmarNumerals(d.id)}_${d.name}.pdf`);
    
    document.body.removeChild(container);
  };

  const announce = (d: Donator) => {
    if ('speechSynthesis' in window) {
      const text = `${d.name}၊ ${d.address}၊ ${d.amountInWords} လှူဒါန်းပါသည်။`;
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Try to find a Burmese voice, otherwise fallback to default
      const voices = window.speechSynthesis.getVoices();
      const burmeseVoice = voices.find(v => v.lang.startsWith('my'));
      if (burmeseVoice) {
        utterance.voice = burmeseVoice;
      } else {
        utterance.lang = 'my';
      }
      
      window.speechSynthesis.speak(utterance);
    } else {
      console.error("Speech synthesis not supported in this browser.");
      alert("သင့်ဘရောက်ဆာတွင် အသံဖြင့်ဖတ်ကြားမှုစနစ် (Speech Synthesis) မပါဝင်ပါ။");
    }
  };

  const backup = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(donators));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "donators.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const restore = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        setDonators(JSON.parse(content));
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="min-h-screen flex bg-warm-beige">
      {/* Sidebar */}
      <div className="w-64 border-r border-stone/10 bg-white/50 p-6 flex flex-col gap-6">
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 text-stone/60 hover:text-stone"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>

        <div className="space-y-4">
          <h3 className="font-bold text-stone">Database</h3>
          <button onClick={backup} className="w-full text-left px-4 py-2 bg-stone/5 rounded-lg hover:bg-stone/10 transition-colors">
            Backup
          </button>
          <label className="block w-full text-left px-4 py-2 bg-stone/5 rounded-lg hover:bg-stone/10 transition-colors cursor-pointer">
            Restore
            <input type="file" onChange={restore} className="hidden" accept=".json" />
          </label>
        </div>


        <div className="space-y-4">
          <h3 className="font-bold text-stone">Filter</h3>
          <input
            type="text"
            placeholder="Search by name..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full p-2 border rounded-lg"
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8">
        <div className="max-w-2xl mx-auto space-y-8">
          <h2 className="font-serif text-4xl text-stone italic">Donater List</h2>
          
          <div className="bg-white p-6 rounded-2xl border border-stone/10 shadow-sm space-y-4">
            <input
              type="text"
              placeholder="အမည် (Name)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-3 border rounded-lg"
            />
            <select
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full p-3 border rounded-lg"
            >
              <option value="">လိပ်စာ (Address)</option>
              {addresses.map((addr) => (
                <option key={addr} value={addr}>{addr}</option>
              ))}
            </select>
            <input
              type="number"
              placeholder="လှူဒါန်းငွေပမာဏ (Amount)"
              value={amount === 0 ? '' : amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full p-3 border rounded-lg"
            />
            <input
              type="text"
              placeholder="( လှူဒါန်းငွေပမာဏအား စာဖြင့်ဖေါ်ပြပါမည် )"
              value={amountInWords}
              readOnly
              className="w-full p-3 border rounded-lg bg-gray-50"
            />
            <button
              onClick={addDonator}
              className="w-full py-3 bg-soft-gold text-white rounded-lg hover:bg-soft-gold/90"
            >
              {editingId ? 'Update Donator' : 'Add Donator'}
            </button>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-6 gap-2 px-4 py-2 font-bold text-stone border-b border-stone/20 text-sm">
              <span>Serial No</span>
              <span>Name</span>
              <span>Address</span>
              <span>Amount</span>
              <span>Inword</span>
              <span>Actions</span>
            </div>
            {donators.filter(d => d.name.toLowerCase().includes(filter.toLowerCase())).map((d) => (
              <div key={d.id} className="bg-white p-4 rounded-lg grid grid-cols-6 gap-2 items-center border border-stone/10 text-sm">
                <span className="font-bold text-stone">{toMyanmarNumerals(d.id)}</span>
                <span>{d.name}</span>
                <span>{d.address}</span>
                <span className="font-bold text-soft-gold">{toMyanmarNumerals(d.amount.toString())}</span>
                <span>{d.amountInWords}</span>
                <div className="flex gap-1">
                  <button onClick={() => editDonator(d)} className="p-1 hover:bg-stone/10 rounded"><Edit className="w-4 h-4 text-stone" /></button>
                  <button onClick={() => deleteDonator(d.id)} className="p-1 hover:bg-stone/10 rounded"><Trash2 className="w-4 h-4 text-red-500" /></button>
                  <button onClick={() => printDonator(d)} className="p-1 hover:bg-stone/10 rounded"><Printer className="w-4 h-4 text-stone" /></button>
                  <button onClick={() => announce(d)} className="p-1 hover:bg-stone/10 rounded"><Volume2 className="w-4 h-4 text-stone" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
