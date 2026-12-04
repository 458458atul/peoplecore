'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

interface AttendanceEvent {
  id: number;
  event_type: string;
  event_time: string;
}

export default function AttendancePage() {
  const [history, setHistory] = useState<AttendanceEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  // Date ko state mein daala taaki Next.js warning na de
  const [today, setToday] = useState('');

  const fetchHistory = async () => {
    try {
      const response = await api.get('/attendance/my-history');
      setHistory(response.data.data);
    } catch (error) {
      console.error('Failed to fetch history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Component load hone par aaj ki date set karo
    setToday(new Date().toISOString().split('T')[0]);
    fetchHistory();
  }, []);

  const handleAction = async (action: 'check-in' | 'check-out') => {
    setActionLoading(true);
    setMessage({ type: '', text: '' });
    try {
      const response = await api.post(`/attendance/${action}`);
      setMessage({ type: 'success', text: response.data.message });
      fetchHistory(); // Refresh list
    } catch (err: any) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Action failed' });
    } finally {
      setActionLoading(false);
    }
  };

  // Check if user has already checked in/out today
  const hasCheckedIn = history.some(h => h.event_type === 'check_in' && h.event_time.startsWith(today));
  const hasCheckedOut = history.some(h => h.event_type === 'check_out' && h.event_time.startsWith(today));

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Attendance</h1>

      {/* Action Card */}
      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 mb-8 flex flex-col md:flex-row items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Today's Attendance</h2>
          <p className="text-gray-500 text-sm mb-4">
            {hasCheckedIn ? 'You have marked your attendance.' : 'Please mark your attendance.'}
          </p>
        </div>
        <div className="flex space-x-4">
          <button
            onClick={() => handleAction('check-in')}
            disabled={hasCheckedIn || actionLoading}
            className="bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            <span>🟢</span> <span>Check In</span>
          </button>
          <button
            onClick={() => handleAction('check-out')}
            disabled={!hasCheckedIn || hasCheckedOut || actionLoading}
            className="bg-red-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            <span>🔴</span> <span>Check Out</span>
          </button>
        </div>
      </div>

      {/* Message Alert */}
      {message.text && (
        <div className={`p-4 rounded-lg mb-6 ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          {message.text}
        </div>
      )}

      {/* History Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
          <h3 className="font-semibold text-gray-700">Recent Activity</h3>
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white border-b border-gray-100 text-gray-600 text-sm">
              <th className="px-6 py-4 font-semibold">Event</th>
              <th className="px-6 py-4 font-semibold">Date</th>
              <th className="px-6 py-4 font-semibold">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {history.map((event) => (
              <tr key={event.id} className="hover:bg-gray-50 transition">
                <td className="px-6 py-4 text-sm font-medium">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
                    event.event_type === 'check_in' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                  }`}>
                    {event.event_type.replace('_', ' ')}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  {new Date(event.event_time).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {new Date(event.event_time).toLocaleTimeString()}
                </td>
              </tr>
            ))}
            {history.length === 0 && !loading && (
              <tr>
                <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                  No attendance records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}