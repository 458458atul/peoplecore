'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

interface LeaveType { id: number; name: string; }
interface LeaveRequest {
  id: number;
  leave_type: string;
  start_date: string;
  end_date: string;
  total_days: number;
  status: string;
  reason: string;
}

export default function LeavePage() {
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    leave_type_id: '',
    start_date: '',
    end_date: '',
    reason: ''
  });
  const [message, setMessage] = useState({ type: '', text: '' });

  const fetchData = async () => {
    try {
      const [leavesRes, typesRes] = await Promise.all([
        api.get('/leaves/my-leaves'),
        api.get('/leaves/types')
      ]);
      
      setLeaves(leavesRes.data.data);
      setLeaveTypes(typesRes.data.data);
      
      if (typesRes.data.data.length > 0) {
        setFormData(prev => ({ ...prev, leave_type_id: typesRes.data.data[0].id.toString() }));
      }
    } catch (error: any) {
      console.error("API Error:", error);
      setErrorMsg('Failed to connect to server. Please login again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation check
    if (!formData.leave_type_id || !formData.start_date || !formData.end_date) {
      setMessage({ type: 'error', text: 'Please fill all required fields' });
      return;
    }

    setMessage({ type: '', text: '' });
    
    try {
      console.log("Submitting:", formData); // Debugging ke liye
      const response = await api.post('/leaves/apply', formData);
      setMessage({ type: 'success', text: response.data.message });
      setIsModalOpen(false);
      
      // Form reset karo
      setFormData({
        leave_type_id: leaveTypes.length > 0 ? leaveTypes[0].id.toString() : '',
        start_date: '',
        end_date: '',
        reason: ''
      });

      fetchData(); // List refresh karo
    } catch (err: any) {
      console.error("Submit Error:", err.response?.data);
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to apply leave' });
    }
  };

  if (loading) return <div className="text-gray-600 p-6">Loading leave data...</div>;
  
  if (errorMsg) return (
    <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-lg m-6">
      <h2 className="font-bold text-lg mb-2">Error</h2>
      <p>{errorMsg}</p>
      <button onClick={() => window.location.reload()} className="mt-4 bg-red-600 text-white px-4 py-2 rounded">Refresh Page</button>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">My Leaves</h1>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          + Apply for Leave
        </button>
      </div>

      {message.text && (
        <div className={`p-4 rounded-lg mb-6 ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          {message.text}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 text-sm">
              <th className="px-6 py-4 font-semibold">Type</th>
              <th className="px-6 py-4 font-semibold">Dates</th>
              <th className="px-6 py-4 font-semibold">Days</th>
              <th className="px-6 py-4 font-semibold">Reason</th>
              <th className="px-6 py-4 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {leaves.map((leave) => (
              <tr key={leave.id} className="hover:bg-gray-50 transition">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{leave.leave_type}</td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  {new Date(leave.start_date).toLocaleDateString()} - {new Date(leave.end_date).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">{leave.total_days}</td>
                <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">{leave.reason}</td>
                <td className="px-6 py-4 text-sm">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
                    leave.status === 'approved' ? 'bg-green-50 text-green-700' : 
                    leave.status === 'rejected' ? 'bg-red-50 text-red-700' : 'bg-yellow-50 text-yellow-700'
                  }`}>
                    {leave.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {leaves.length === 0 && (
          <div className="text-center py-8 text-gray-500">No leave requests found.</div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Apply for Leave</h2>
            <form onSubmit={handleApply} className="space-y-4">
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Leave Type</label>
                <select 
                  value={formData.leave_type_id} 
                  onChange={e => setFormData({...formData, leave_type_id: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-800"
                  required
                >
                  <option value="">Select Leave Type</option>
                  {leaveTypes.map(type => (
                    <option key={type.id} value={type.id}>{type.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                  <input type="date" required value={formData.start_date} onChange={e => setFormData({...formData, start_date: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-800" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                  <input type="date" required value={formData.end_date} onChange={e => setFormData({...formData, end_date: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-800" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                <textarea required value={formData.reason} onChange={e => setFormData({...formData, reason: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-800" rows={3} placeholder="Reason for leave..."></textarea>
              </div>

              <div className="flex space-x-4 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="w-1/2 bg-gray-100 text-gray-700 py-2 rounded-lg hover:bg-gray-200 transition font-medium">
                  Cancel
                </button>
                <button type="submit" className="w-1/2 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition font-medium">
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}