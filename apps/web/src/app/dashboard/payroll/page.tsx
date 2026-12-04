'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

export default function PayrollPage() {
  const [payslips, setPayslips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  const fetchPayslips = async () => {
    try {
      const res = await api.get('/payroll/my-payslips');
      setPayslips(res.data.data);
    } catch (err) {
      console.error('Failed to fetch payslips');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayslips();
  }, []);

  // Payroll run karne ka function
  const handleRunPayroll = async () => {
    const month = new Date().getMonth() + 1;
    const year = new Date().getFullYear();
    
    try {
      const res = await api.post('/payroll/run', { month, year });
      setMessage({ type: 'success', text: res.data.message });
      fetchPayslips();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to run payroll' });
    }
  };

  if (loading) return <div className="p-6 text-gray-600">Loading payroll data...</div>;

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Payroll & Payslips</h1>
        
        {/* Sirf Admin/HR ke liye button */}
        <button 
          onClick={handleRunPayroll}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
        >
          Run Payroll for This Month
        </button>
      </div>

      {message.text && (
        <div className={`p-4 rounded-lg mb-6 ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          {message.text}
        </div>
      )}

      {/* Payslips Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 text-sm">
              <th className="px-6 py-4 font-semibold">Month/Year</th>
              <th className="px-6 py-4 font-semibold">Gross Salary</th>
              <th className="px-6 py-4 font-semibold">Deductions</th>
              <th className="px-6 py-4 font-semibold">Net Salary</th>
              <th className="px-6 py-4 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {payslips.map((slip) => (
              <tr key={slip.id} className="hover:bg-gray-50 transition">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                  {slip.month}/{slip.year}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  ₹{Number(slip.gross_salary).toFixed(2)}
                </td>
                <td className="px-6 py-4 text-sm text-red-600">
                  - ₹{Number(slip.total_deductions).toFixed(2)}
                </td>
                <td className="px-6 py-4 text-sm font-bold text-green-600">
                  ₹{Number(slip.net_salary).toFixed(2)}
                </td>
                <td className="px-6 py-4 text-sm">
                  <span className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-medium">
                    Paid
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {payslips.length === 0 && (
          <div className="text-center py-8 text-gray-500">No payslips generated yet.</div>
        )}
      </div>
    </div>
  );
}