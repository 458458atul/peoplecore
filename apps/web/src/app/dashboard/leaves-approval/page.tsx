'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

export default function LeaveApprovalPage() {
  const [leaves, setLeaves] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  const fetchPendingLeaves = async () => {
    try {
      const res = await api.get('/leaves/pending');
      setLeaves(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingLeaves();
  }, []);

  const handleAction = async (id: number, status: 'approved' | 'rejected') => {
    try {
      await api.patch(`/leaves/${id}/status`, { status });
      setMessage({ type: 'success', text: `Leave ${status} successfully!` });
      fetchPendingLeaves(); // Refresh list
    } catch (err: any) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Action failed' });
    }
  };

  if (loading) return <div className="p-6 text-gray-600">Loading pending leaves...</div>;

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Leave Approvals</h1>

      {message.text && (
        <div className={`p-4 rounded-lg mb-6 ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          {message.text}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 text-sm">
              <th className="px-6 py-4 font-semibold">Employee</th>
              <th className="px-6 py-4 font-semibold">Leave Type</th>
              <th className="px-6 py-4 font-semibold">Dates</th>
              <th className="px-6 py-4 font-semibold">Reason</th>
              <th className="px-6 py-4 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {leaves.map((leave) => (
              <tr key={leave.id} className="hover:bg-gray-50 transition">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                  {leave.first_name} {leave.last_name}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">{leave.leave_type}</td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  {new Date(leave.start_date).toLocaleDateString()} - {new Date(leave.end_date).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">{leave.reason}</td>
                <td className="px-6 py-4 text-sm space-x-2">
                  <button 
                    onClick={() => handleAction(leave.id, 'approved')}
                    className="bg-green-100 text-green-700 px-3 py-1 rounded-lg text-xs font-medium hover:bg-green-200 transition"
                  >
                    Approve
                  </button>
                  <button 
                    onClick={() => handleAction(leave.id, 'rejected')}
                    className="bg-red-100 text-red-700 px-3 py-1 rounded-lg text-xs font-medium hover:bg-red-200 transition"
                  >
                    Reject
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {leaves.length === 0 && (
          <div className="text-center py-8 text-gray-500">No pending leave requests found.</div>
        )}
      </div>
    </div>
  );
}