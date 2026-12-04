'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';

interface Employee {
  id: number; employee_code: string; first_name: string; last_name: string; email: string; role: string; status: string;
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [userRole, setUserRole] = useState('');
  
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formData, setFormData] = useState({ employee_code: '', first_name: '', last_name: '', email: '', password: '', role: 'employee', date_of_joining: '' });
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const [isSalaryModalOpen, setIsSalaryModalOpen] = useState(false);
  const [selectedEmpId, setSelectedEmpId] = useState<number | null>(null);
  const [salaryData, setSalaryData] = useState({ basic_salary: '', hra: '', allowances: '' });
  const [salaryMsg, setSalaryMsg] = useState({ type: '', text: '' });

  const fetchEmployees = async () => {
    try {
      const response = await api.get('/employees');
      setEmployees(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch employees');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const user = localStorage.getItem('user');
    if (user) setUserRole(JSON.parse(user).role);
    
    setFormData(prev => ({ ...prev, date_of_joining: new Date().toISOString().split('T')[0] }));
    fetchEmployees();
  }, []);

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault(); setFormError(''); setFormSuccess('');
    try {
      await api.post('/employees', formData);
      setFormSuccess('Employee added successfully!');
      setFormData({ employee_code: '', first_name: '', last_name: '', email: '', password: '', role: 'employee', date_of_joining: new Date().toISOString().split('T')[0] });
      fetchEmployees();
      setTimeout(() => { setIsAddModalOpen(false); setFormSuccess(''); }, 2000);
    } catch (err: any) { setFormError(err.response?.data?.message || 'Failed to add employee'); }
  };

  const handleSetSalary = async (e: React.FormEvent) => {
    e.preventDefault(); 
    setSalaryMsg({ type: '', text: '' });
    if (!selectedEmpId) return;
    
    try {
      await api.post('/payroll/set-salary', {
        employee_id: selectedEmpId, basic_salary: Number(salaryData.basic_salary), hra: Number(salaryData.hra), allowances: Number(salaryData.allowances)
      });
      // Success Message set karo
      setSalaryMsg({ type: 'success', text: 'Salary updated successfully!' });
      
      // 2 second baad modal band karo
      setTimeout(() => { 
        setIsSalaryModalOpen(false); 
        setSalaryMsg({ type: '', text: '' }); 
        setSalaryData({ basic_salary: '', hra: '', allowances: '' }); // form reset
      }, 2000);
    } catch (err: any) { 
      setSalaryMsg({ type: 'error', text: err.response?.data?.message || 'Failed to set salary' }); 
    }
  };

  if (loading) return <div className="text-gray-600 p-6">Loading employees data...</div>;
  if (error) return <div className="text-red-600 bg-red-50 p-4 rounded-lg m-6">{error}</div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Employees Directory</h1>
        {(userRole === 'administrator' || userRole === 'hr_officer') && (
          <button onClick={() => setIsAddModalOpen(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
            + Add Employee
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 text-sm">
              <th className="px-6 py-4 font-semibold">Emp Code</th>
              <th className="px-6 py-4 font-semibold">Name</th>
              <th className="px-6 py-4 font-semibold">Email</th>
              <th className="px-6 py-4 font-semibold">Role</th>
              {(userRole === 'administrator' || userRole === 'hr_officer') && (
                <th className="px-6 py-4 font-semibold">Actions</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {employees.map((emp) => (
              <tr key={emp.id} className="hover:bg-gray-50 transition">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{emp.employee_code}</td>
                <td className="px-6 py-4 text-sm text-gray-700">{emp.first_name} {emp.last_name}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{emp.email}</td>
                <td className="px-6 py-4 text-sm">
                  <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium capitalize">
                    {emp.role.replace('_', ' ')}
                  </span>
                </td>
                {(userRole === 'administrator' || userRole === 'hr_officer') && (
                  <td className="px-6 py-4 text-sm">
                    <button 
                      onClick={() => { setSelectedEmpId(emp.id); setIsSalaryModalOpen(true); }}
                      className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                    >
                      Set Salary
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {employees.length === 0 && (
          <div className="text-center py-8 text-gray-500">No employees found.</div>
        )}
      </div>

      {/* Add Employee Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Add New Employee</h2>
            {formError && <div className="bg-red-50 text-red-700 p-3 rounded mb-4 text-sm">{formError}</div>}
            {formSuccess && <div className="bg-green-50 text-green-700 p-3 rounded mb-4 text-sm">{formSuccess}</div>}
            <form onSubmit={handleAddEmployee} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Emp Code</label>
                  <input type="text" required value={formData.employee_code} onChange={e => setFormData({...formData, employee_code: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                  <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                    <option value="employee">Employee</option>
                    <option value="manager">Manager</option>
                    <option value="hr_officer">HR Officer</option>
                    <option value="administrator">Administrator</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                  <input type="text" required value={formData.first_name} onChange={e => setFormData({...formData, first_name: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                  <input type="text" required value={formData.last_name} onChange={e => setFormData({...formData, last_name: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input type="password" required value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div className="flex space-x-4 pt-4">
                <button type="button" onClick={() => setIsAddModalOpen(false)} className="w-1/2 bg-gray-100 text-gray-700 py-2 rounded-lg hover:bg-gray-200 transition font-medium">Cancel</button>
                <button type="submit" className="w-1/2 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition font-medium">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Set Salary Modal */}
      {isSalaryModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Set Salary Structure</h2>
            {salaryMsg.text && (
              <div className={`p-3 rounded mb-4 text-sm ${salaryMsg.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                {salaryMsg.text}
              </div>
            )}
            <form onSubmit={handleSetSalary} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Basic Salary (₹)</label>
                <input type="number" required value={salaryData.basic_salary} onChange={e => setSalaryData({...salaryData, basic_salary: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">HRA (₹)</label>
                <input type="number" required value={salaryData.hra} onChange={e => setSalaryData({...salaryData, hra: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Allowances (₹)</label>
                <input type="number" required value={salaryData.allowances} onChange={e => setSalaryData({...salaryData, allowances: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div className="flex space-x-4 pt-4">
                <button type="button" onClick={() => setIsSalaryModalOpen(false)} className="w-1/2 bg-gray-100 text-gray-700 py-2 rounded-lg hover:bg-gray-200 transition font-medium">Cancel</button>
                <button type="submit" className="w-1/2 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition font-medium">Save Salary</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}