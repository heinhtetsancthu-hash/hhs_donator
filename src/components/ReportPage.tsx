/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useState, useMemo } from 'react';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';

interface Donator {
  id: string;
  name: string;
  address: string;
  amount: number;
  amountInWords: string;
  date: string;
}

const toMyanmarNumerals = (num: string): string => {
  const englishDigits = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  const myanmarDigits = ['၀', '၁', '၂', '၃', '၄', '၅', '၆', '၇', '၈', '၉'];
  return num.split('').map(char => {
    const index = englishDigits.indexOf(char);
    return index !== -1 ? myanmarDigits[index] : char;
  }).join('');
};

const numberToBurmeseWords = (num: number): string => {
  if (num === 0) return "သုည";
  const digits = ["", "တစ်", "နှစ်", "သုံး", "လေး", "ငါး", "ခြောက်", "ခုနစ်", "ရှစ်", "ကိုး"];
  const units = ["", "ဆယ်", "ရာ", "ထောင်", "သောင်း", "သိန်း", "သန်း"];
  let str = num.toString();
  let result = "";
  for (let i = 0; i < str.length; i++) {
    const digit = parseInt(str[str.length - 1 - i]);
    if (digit !== 0) {
      result = digits[digit] + (units[i] || "") + result;
    }
  }
  return result + "ကျပ်";
};

export default function ReportPage({ onBack }: { onBack: () => void }) {
  const [donators] = useState<Donator[]>(() => {
    const saved = localStorage.getItem('donators');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [filter, setFilter] = useState<'all' | 'today' | 'yesterday' | 'range'>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const filteredDonators = useMemo(() => {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const yesterday = new Date(now.setDate(now.getDate() - 1)).toISOString().split('T')[0];

    return donators.filter(d => {
      const dDate = d.date.split('T')[0];
      if (filter === 'all') return true;
      if (filter === 'today') return dDate === today;
      if (filter === 'yesterday') return dDate === yesterday;
      if (filter === 'range') {
        const start = startDate || '0000-00-00';
        const end = endDate || '9999-99-99';
        return dDate >= start && dDate <= end;
      }
      return true;
    });
  }, [donators, filter, startDate, endDate]);

  const totalAmount = filteredDonators.reduce((sum, d) => sum + d.amount, 0);

  const exportToCSV = () => {
    const headers = ["Serial No", "Name", "Address", "Amount", "Inword"];
    const rows = filteredDonators.map(d => [
      d.id,
      d.name,
      d.address,
      d.amount,
      d.amountInWords
    ]);
    const csvContent = "\uFEFF" + [
      headers.join(","),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "donators.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen p-8 bg-warm-beige">
      <button onClick={onBack} className="flex items-center gap-2 mb-8 text-stone/60 hover:text-stone">
        <ArrowLeft className="w-5 h-5" /> Back
      </button>

      <div className="max-w-6xl mx-auto space-y-8">
        <h2 className="font-serif text-4xl text-stone italic">Report</h2>

        <div className="flex gap-4 p-4 bg-white rounded-xl items-center no-print">
          <select value={filter} onChange={(e) => setFilter(e.target.value as any)} className="p-2 border rounded-lg">
            <option value="all">All</option>
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="range">Date Range</option>
          </select>
          {filter === 'range' && (
            <>
              <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="p-2 border rounded-lg" />
              <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="p-2 border rounded-lg" />
            </>
          )}
          <button 
            onClick={() => window.print()}
            className="p-2 bg-soft-gold text-white rounded-lg hover:bg-soft-gold/90 ml-auto"
          >
            Print Report
          </button>
          <button 
            onClick={exportToCSV}
            className="p-2 bg-stone text-white rounded-lg hover:bg-stone/90"
          >
            Export CSV
          </button>
        </div>

        <div id="printable-report" className="p-6 bg-white rounded-2xl border border-stone/10 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 p-4 bg-stone/5 rounded-lg">
            <div className="text-stone"><strong>Total Donators:</strong> {toMyanmarNumerals(filteredDonators.length.toString())}</div>
            <div className="text-stone"><strong>Total Amount:</strong> {toMyanmarNumerals(totalAmount.toString())} ကျပ်</div>
            <div className="text-stone"><strong>Total In Words:</strong> {numberToBurmeseWords(totalAmount)}</div>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-5 gap-4 px-4 py-2 font-bold text-stone border-b border-stone/20 text-sm">
              <span>Serial No</span>
              <span>Name</span>
              <span>Address</span>
              <span>Amount</span>
              <span>Inword</span>
            </div>
            {filteredDonators.map(d => (
              <div key={d.id} className="bg-white p-4 rounded-lg grid grid-cols-5 gap-4 items-center border border-stone/10 text-sm">
                <span className="font-bold text-stone">{toMyanmarNumerals(d.id)}</span>
                <span>{d.name}</span>
                <span>{d.address}</span>
                <span className="font-bold text-soft-gold">{toMyanmarNumerals(d.amount.toString())}</span>
                <span>{d.amountInWords}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
