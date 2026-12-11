import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  Users,
  IndianRupee,
  Award,
  Plus,
  Trash2,
  Edit3,
  Search,
  LogOut,
  CheckCircle2,
  Building2,
  Mail,
  UserPlus,
  BookOpen,
  CalendarCheck,
  KeyRound,
  UserCheck,
  UserX,
  Camera,
  FileText,
  Download
} from 'lucide-react';
import CertificatesCenter from './CertificatesCenter';

const CLASSES = ['Play Group', 'Nursery', 'Junior KG', 'Senior KG'];

const DEMO_STAFF = [
  { user: 'newnaroda.head', pin: '1234', label: 'New Naroda (Mrs. Sarita)' },
  { user: 'raghuvir.head', pin: '1234', label: 'Raghuvir (Mrs. Anjali)' },
  { user: 'hirawadi.head', pin: '1234', label: 'Hirawadi (Mrs. Manisha)' },
  { user: 'kathwada.head', pin: '1234', label: 'Kathwada (Mrs. Priyanka)' }
];

export default function AdminDashboard({ branches = [], siteInfo, onSiteDataChanged }) {
  const [token, setToken] = useState(() => sessionStorage.getItem('lb_admin_token') || '');
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('lb_admin_session') || 'null');
    } catch {
      return null;
    }
  });

  const [loginMode, setLoginMode] = useState('trustee'); // 'trustee' | 'staff'
  const [password, setPassword] = useState('');
  const [staffUser, setStaffUser] = useState('');
  const [staffPin, setStaffPin] = useState('');
  const [loginError, setLoginError] = useState('');

  const [subTab, setSubTab] = useState('students');
  const [dashboard, setDashboard] = useState(null);
  const [students, setStudents] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [feeAlerts, setFeeAlerts] = useState([]);
  const [galleryItems, setGalleryItems] = useState([]);
  const [galleryForm, setGalleryForm] = useState({
    title: '',
    category: 'Annual Function',
    branch_name: 'All Branches',
    event_date: new Date().toISOString().slice(0, 10),
    description: '',
    image_base64: ''
  });

  // Attendance state
  const [attDate, setAttDate] = useState(new Date().toISOString().slice(0, 10));
  const [attMonth, setAttMonth] = useState(new Date().toISOString().slice(0, 7));
  const [attBranch, setAttBranch] = useState('ALL');
  const [attClass, setAttClass] = useState('ALL');
  const [attRows, setAttRows] = useState([]);

  const [search, setSearch] = useState('');
  const [feeFilter, setFeeFilter] = useState('all');
  const [branchFilter, setBranchFilter] = useState('ALL');
  const [classFilter, setClassFilter] = useState('ALL');
  const [feeBranchFilter, setFeeBranchFilter] = useState('ALL');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [csvText, setCsvText] = useState('');
  const [toast, setToast] = useState('');

  const [newStudent, setNewStudent] = useState({
    name: '',
    dob: '2021-06-15',
    gender: 'Male',
    class_name: 'Play Group',
    branch_name: branches[0]?.name || 'Naroda',
    roll_no: '',
    parent_name: '',
    parent_phone: '',
    parent_email: '',
    address: '',
    blood_group: 'B+',
    attendance_pct: 95,
    total_fee: 24000,
    paid_fee: 0,
    fee_discount: 0,
    teacher_remarks: '',
    admin_notes: ''
  });

  const [markForm, setMarkForm] = useState({
    term: 'Term 1',
    subject: 'Rhymes & Storytelling',
    max_marks: 100,
    obtained_marks: 90,
    remarks: ''
  });

  const [feeForm, setFeeForm] = useState({
    amount: '',
    payment_date: new Date().toISOString().slice(0, 10),
    payment_mode: 'UPI',
    remarks: ''
  });

  const [newStaff, setNewStaff] = useState({
    name: '',
    role: 'Center Head',
    branch_name: branches[0]?.name || 'Naroda',
    username: '',
    password: '',
    phone: '',
    can_register_students: true,
    can_take_attendance: true,
    can_enter_marks: true,
    can_manage_fees: true
  });

  const [newLeader, setNewLeader] = useState({
    category: 'trustee',
    name: '',
    role: '',
    qualification: '',
    bio: '',
    phone: '',
    email: '',
    accent_color: '#E91E63'
  });

  const [editBranch, setEditBranch] = useState(null);
  const [newBranchForm, setNewBranchForm] = useState({
    name: '',
    code: '',
    address: '',
    phone: '',
    head_name: '',
    timings: '8:30 AM - 1:00 PM'
  });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const fetchAdminData = useCallback(async () => {
    if (!token) return;
    try {
      const headers = { 'x-admin-token': token };
      const meRes = await fetch('/api/admin/me', { headers });
      if (meRes.status === 401 || meRes.status === 403) {
        sessionStorage.removeItem('lb_admin_token');
        sessionStorage.removeItem('lb_admin_session');
        setToken('');
        setSession(null);
        return;
      }
      const meData = await meRes.json();
      setSession(meData.session);
      sessionStorage.setItem('lb_admin_session', JSON.stringify(meData.session));

      const [dashRes, stuRes, enqRes] = await Promise.all([
        fetch('/api/admin/dashboard', { headers }),
        fetch('/api/admin/students', { headers }),
        fetch('/api/admin/enquiries', { headers })
      ]);

      const [dashData, stuData, enqData] = await Promise.all([dashRes.json(), stuRes.json(), enqRes.json()]);
      setDashboard(dashData);
      setStudents(Array.isArray(stuData) ? stuData : []);
      setEnquiries(Array.isArray(enqData) ? enqData : []);

      if (selectedStudent && Array.isArray(stuData)) {
        const updatedSel = stuData.find((s) => s.id === selectedStudent.id);
        if (updatedSel) setSelectedStudent(updatedSel);
      }

      const alertsRes = await fetch('/api/admin/fee-alerts', { headers });
      if (alertsRes.ok) {
        setFeeAlerts(await alertsRes.json());
      }

      const galRes = await fetch('/api/gallery');
      if (galRes.ok) {
        setGalleryItems(await galRes.json());
      }

      if (meData.session.role === 'trustee' || meData.session.role === 'Center Head' || meData.session.role === 'Branch Admin') {
        const staffRes = await fetch('/api/admin/staff', { headers });
        if (staffRes.ok) {
          setStaffList(await staffRes.json());
        }
      }
    } catch (err) {
      console.error(err);
    }
  }, [token, selectedStudent]);

  const fetchAttendance = useCallback(async () => {
    if (!token) return;
    const headers = { 'x-admin-token': token };
    const res = await fetch(
      `/api/admin/attendance?date=${encodeURIComponent(attDate)}&branch=${encodeURIComponent(attBranch)}&class_name=${encodeURIComponent(attClass)}`,
      { headers }
    );
    if (res.ok) {
      const data = await res.json();
      setAttRows(data.rows || []);
    }
  }, [token, attDate, attBranch, attClass]);

  useEffect(() => {
    if (token) fetchAdminData();
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (token && subTab === 'attendance') {
      fetchAttendance();
    }
  }, [token, subTab, attDate, attBranch, attClass, fetchAttendance]);

  const performLogin = async (payload) => {
    setLoginError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      sessionStorage.setItem('lb_admin_token', data.token);
      sessionStorage.setItem('lb_admin_session', JSON.stringify(data.session));
      setToken(data.token);
      setSession(data.session);
      setPassword('');
      setStaffPin('');
    } catch (err) {
      setLoginError(err.message);
    }
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (loginMode === 'trustee') {
      performLogin({ mode: 'trustee', password });
    } else {
      performLogin({ mode: 'staff', username: staffUser, password: staffPin });
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('lb_admin_token');
    sessionStorage.removeItem('lb_admin_session');
    setToken('');
    setSession(null);
  };

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/admin/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(newStudent)
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || 'Error creating student');
      return;
    }
    notify(`Student created! Unique ID: ${data.unique_id}`);
    setShowAddStudent(false);
    setNewStudent({
      name: '',
      dob: '2021-06-15',
      gender: 'Male',
      class_name: 'Play Group',
      branch_name: session?.role === 'trustee' ? (branches[0]?.name || 'Naroda') : session?.branch_name,
      roll_no: '',
      parent_name: '',
      parent_phone: '',
      parent_email: '',
      address: '',
      blood_group: 'B+',
      attendance_pct: 95,
      total_fee: 24000,
      paid_fee: 0,
      fee_discount: 0,
      teacher_remarks: '',
      admin_notes: ''
    });
    fetchAdminData();
  };

  const handleDeleteStudent = async (id) => {
    if (!confirm('Are you sure you want to delete this student record?')) return;
    const res = await fetch(`/api/admin/students/${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-token': token }
    });
    if (!res.ok) {
      const d = await res.json();
      alert(d.error || 'Cannot delete');
      return;
    }
    if (selectedStudent?.id === id) setSelectedStudent(null);
    notify('Student deleted');
    fetchAdminData();
  };

  const handleSaveStudentNotes = async (e) => {
    e.preventDefault();
    if (!selectedStudent) return;
    await fetch(`/api/admin/students/${selectedStudent.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify({
        name: selectedStudent.name,
        dob: selectedStudent.dob,
        roll_no: selectedStudent.roll_no,
        parent_name: selectedStudent.parent_name,
        parent_phone: selectedStudent.parent_phone,
        gender: selectedStudent.gender,
        address: selectedStudent.address,
        attendance_pct: selectedStudent.attendance_pct,
        total_fee: selectedStudent.total_fee,
        fee_discount: selectedStudent.fee_discount || 0,
        teacher_remarks: selectedStudent.teacher_remarks,
        admin_notes: selectedStudent.admin_notes,
        class_name: selectedStudent.class_name,
        branch_name: selectedStudent.branch_name
      })
    });
    notify('Student profile updated');
    fetchAdminData();
  };

  const handleAddMark = async (e) => {
    e.preventDefault();
    if (!selectedStudent) return;
    const res = await fetch(`/api/admin/students/${selectedStudent.id}/marks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(markForm)
    });
    const data = await res.json();
    if (res.ok) {
      notify(`Marks saved for ${selectedStudent.name}! Visible in Student Portal.`);
      fetchAdminData();
    } else {
      alert(data.error || 'Failed');
    }
  };

  const handleDeleteMark = async (markId) => {
    await fetch(`/api/admin/marks/${markId}`, {
      method: 'DELETE',
      headers: { 'x-admin-token': token }
    });
    notify('Mark deleted');
    fetchAdminData();
  };

  const handleRecordFee = async (e) => {
    e.preventDefault();
    if (!selectedStudent) return;
    const res = await fetch(`/api/admin/students/${selectedStudent.id}/fees`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(feeForm)
    });
    const data = await res.json();
    if (res.ok) {
      notify(data.message || `Fee recorded! Receipt: ${data.receipt_no}`);
      setFeeForm({ ...feeForm, amount: '', remarks: '' });
      fetchAdminData();
    } else {
      alert(data.error);
    }
  };

  const handleApproveFee = async (paymentId, action) => {
    const res = await fetch(`/api/admin/fees/${paymentId}/approve`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify({ action })
    });
    const data = await res.json();
    if (res.ok) {
      notify(data.message);
      fetchAdminData();
    } else {
      alert(data.error || 'Failed');
    }
  };

  const handleBulkImport = async (e) => {
    e.preventDefault();
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;
    const rows = [];
    for (let i = 0; i < lines.length; i++) {
      const cols = lines[i].split(',').map((c) => c.trim());
      if (i === 0 && cols[0].toLowerCase().includes('name')) continue; // skip header
      if (cols.length < 4) continue;
      rows.push({
        name: cols[0],
        dob: cols[1] || '2021-01-01',
        class_name: cols[2] || 'Play Group',
        branch_name: cols[3] || 'New Naroda',
        parent_name: cols[4] || 'Parent',
        parent_phone: cols[5] || '',
        total_fee: Number(cols[6] || 24000),
        paid_fee: Number(cols[7] || 0)
      });
    }
    const res = await fetch('/api/admin/students/bulk-import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify({ rows })
    });
    const data = await res.json();
    if (res.ok) {
      notify(data.message);
      setCsvText('');
      setShowBulkImport(false);
      fetchAdminData();
    } else {
      alert(data.error || 'Import failed');
    }
  };

  const handleSaveAttendance = async () => {
    const res = await fetch('/api/admin/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify({
        date: attDate,
        records: attRows.map((r) => ({ student_id: r.id, status: r.status }))
      })
    });
    const data = await res.json();
    if (res.ok) {
      notify(`Attendance saved/updated for ${attDate}! Updated on Student Portal.`);
      fetchAdminData();
      fetchAttendance();
    } else {
      alert(data.error || 'Error saving attendance');
    }
  };

  const handleDownloadAttendanceExcel = async () => {
    try {
      const res = await fetch(
        `/api/admin/attendance/export?month=${encodeURIComponent(attMonth)}&branch=${encodeURIComponent(attBranch)}&class_name=${encodeURIComponent(attClass)}`,
        { headers: { 'x-admin-token': token } }
      );
      if (!res.ok) throw new Error('Could not export Excel');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `LittleBud_Attendance_${attMonth}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      notify(`Downloaded colorful Excel for ${attMonth}!`);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/admin/staff', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(newStaff)
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || 'Could not add staff');
      return;
    }
    notify(`Authorized ${newStaff.name} (${newStaff.role})!`);
    setNewStaff({
      name: '',
      role: session?.role === 'trustee' ? 'Center Head' : 'Teacher',
      branch_name: session?.role === 'trustee' ? (branches[0]?.name || 'Naroda') : session?.branch_name,
      username: '',
      password: '',
      phone: '',
      can_register_students: true,
      can_take_attendance: true,
      can_enter_marks: true,
      can_manage_fees: session?.role === 'trustee'
    });
    fetchAdminData();
  };

  const handleToggleStaffAuth = async (st) => {
    const nextAuth = st.is_authorized === 1 ? 0 : 1;
    const res = await fetch(`/api/admin/staff/${st.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify({ is_authorized: nextAuth })
    });
    if (res.ok) {
      notify(`${st.name} is now ${nextAuth ? 'ALLOWED' : 'REVOKED'}`);
      fetchAdminData();
    }
  };

  const handleDeleteStaff = async (id) => {
    if (!confirm('Remove this staff account?')) return;
    await fetch(`/api/admin/staff/${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-token': token }
    });
    notify('Staff removed');
    fetchAdminData();
  };

  const handleAddLeadership = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/admin/leadership', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(newLeader)
    });
    if (res.ok) {
      notify('Trustee / Management profile added!');
      setNewLeader({ category: 'trustee', name: '', role: '', qualification: '', bio: '', phone: '', email: '', accent_color: '#E91E63' });
      if (onSiteDataChanged) onSiteDataChanged();
    }
  };

  const handleDeleteLeadership = async (id) => {
    if (!confirm('Delete this Trustee/Management profile?')) return;
    await fetch(`/api/admin/leadership/${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-token': token }
    });
    notify('Profile removed');
    if (onSiteDataChanged) onSiteDataChanged();
  };

  const handleUpdateEnquiryStatus = async (id, status) => {
    await fetch(`/api/admin/enquiries/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify({ status })
    });
    notify('Enquiry status updated');
    fetchAdminData();
  };

  const handleSaveBranch = async (e) => {
    e.preventDefault();
    if (!editBranch) return;
    await fetch(`/api/admin/branches/${editBranch.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(editBranch)
    });
    notify(`${editBranch.name} branch updated`);
    setEditBranch(null);
    if (onSiteDataChanged) onSiteDataChanged();
  };

  const handleCreateBranch = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/admin/branches', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(newBranchForm)
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || 'Could not add branch');
      return;
    }
    notify(`Branch "${newBranchForm.name}" added!`);
    setNewBranchForm({ name: '', code: '', address: '', phone: '', head_name: '', timings: '8:30 AM - 1:00 PM' });
    if (onSiteDataChanged) onSiteDataChanged();
  };

  const handleGalleryFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setGalleryForm((prev) => ({ ...prev, image_base64: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleUploadGallery = async (e) => {
    e.preventDefault();
    if (!galleryForm.image_base64) {
      alert('Please select a photo file first.');
      return;
    }
    const res = await fetch('/api/admin/gallery', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(galleryForm)
    });
    const data = await res.json();
    if (res.ok) {
      notify(data.message);
      setGalleryForm({
        title: '',
        category: 'Annual Function',
        branch_name: isTrustee ? 'All Branches' : session?.branch_name,
        event_date: new Date().toISOString().slice(0, 10),
        description: '',
        image_base64: ''
      });
      fetchAdminData();
    } else {
      alert(data.error || 'Upload failed');
    }
  };

  const handleDeleteGallery = async (id) => {
    if (!confirm('Remove this photo from the gallery?')) return;
    const res = await fetch(`/api/admin/gallery/${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-token': token }
    });
    if (res.ok) {
      notify('Photo removed');
      fetchAdminData();
    }
  };

  // ==================== LOGIN SCREEN ====================
  if (!token) {
    return (
      <div className="max-w-lg mx-auto px-4 py-14">
        <div className="bg-white rounded-3xl shadow-xl border-2 border-pink-100 p-8 space-y-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#E91E63] to-[#F57C00] text-white mx-auto flex items-center justify-center shadow-lg">
            <ShieldCheck className="w-9 h-9" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold text-[#1A237E]">Admin &amp; Branch Portal</h1>
            <p className="text-sm text-slate-500 font-semibold mt-1">
              Trustee Super Admin • Center Head • Branch Admin • Authorized Teachers
            </p>
          </div>

          {/* Login Mode Toggle */}
          <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-100">
            <button
              type="button"
              onClick={() => {
                setLoginMode('trustee');
                setLoginError('');
              }}
              className={`py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                loginMode === 'trustee' ? 'bg-[#1A237E] text-white shadow' : 'text-slate-600'
              }`}
            >
              Trustee (Super Admin)
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginMode('staff');
                setLoginError('');
              }}
              className={`py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                loginMode === 'staff' ? 'bg-[#E91E63] text-white shadow' : 'text-slate-600'
              }`}
            >
              Branch Head / Teacher
            </button>
          </div>

          {loginError && (
            <div className="p-3 rounded-xl bg-red-50 text-red-700 text-sm font-bold border border-red-200">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4 text-left">
            {loginMode === 'trustee' ? (
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Trustee Master Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter Trustee password"
                  className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-[#1A237E] focus:outline-none font-bold"
                />
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Staff Username</label>
                  <input
                    type="text"
                    required
                    value={staffUser}
                    onChange={(e) => setStaffUser(e.target.value)}
                    placeholder="e.g. naroda.head"
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-[#E91E63] focus:outline-none font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Access PIN / Password</label>
                  <input
                    type="password"
                    required
                    value={staffPin}
                    onChange={(e) => setStaffPin(e.target.value)}
                    placeholder="Enter PIN"
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-[#E91E63] focus:outline-none font-bold"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#E91E63] to-[#F57C00] text-white font-bold shadow-lg hover:opacity-95 cursor-pointer"
            >
              {loginMode === 'trustee' ? 'Login as Trustee (All Commands)' : 'Login to Branch Portal'}
            </button>
          </form>

          {loginMode === 'trustee' ? (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900">
              Authorized Trustee Access Only • Protected Master Controls
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs font-bold text-[#1A237E]">
              Enter your Unique Staff UserID &amp; PIN assigned by the Trustee / Center Head.
            </div>
          )}
        </div>
      </div>
    );
  }

  const isTrustee = session?.role === 'trustee';
  const isCenterHead = session?.role === 'Center Head' || session?.role === 'Branch Admin';
  const perms = session?.permissions || {};

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.unique_id.toLowerCase().includes(search.toLowerCase()) ||
      s.branch_name.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (isTrustee && branchFilter !== 'ALL' && s.branch_name !== branchFilter) return false;
    if (classFilter !== 'ALL' && s.class_name !== classFilter) return false;
    if (feeFilter === 'pending') return s.pending_fee > 0;
    if (feeFilter === 'paid') return s.pending_fee === 0;
    return true;
  });

  const summary = dashboard?.summary || {
    totalStudents: students.length,
    totalBranches: isTrustee ? branches.length : 1,
    totalFee: 0,
    totalPaid: 0,
    totalPending: 0,
    newEnquiries: 0
  };

  const pendingReviewCount = feeAlerts.filter((f) => f.approval_status === 'Pending Review').length;

  const tabs = [
    { id: 'students', label: 'Students, Marks & Fees', icon: Users, show: true },
    { id: 'attendance', label: 'Daily Attendance', icon: CalendarCheck, show: perms.can_take_attendance },
    {
      id: 'fee-alerts',
      label: isTrustee
        ? `Fee Approvals (${pendingReviewCount} Pending)`
        : `Fee Review Log (${pendingReviewCount} Pending)`,
      icon: IndianRupee,
      show: true
    },
    { id: 'gallery', label: 'Photo Gallery Upload', icon: Camera, show: true },
    { id: 'certificates', label: 'Certificates & Letterhead', icon: FileText, show: isTrustee || isCenterHead },
    { id: 'staff', label: 'Branch Admin & Staff Auth', icon: KeyRound, show: isTrustee || isCenterHead },
    { id: 'leadership', label: 'Trustees & Mgmt', icon: Award, show: isTrustee },
    { id: 'enquiries', label: `Enquiries (${enquiries.length})`, icon: Mail, show: true },
    { id: 'branches', label: `Manage ${branches.length} Branches`, icon: Building2, show: isTrustee }
  ].filter((t) => t.show);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8 print-container">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl bg-[#1A237E] text-white font-bold shadow-2xl flex items-center gap-2 border-2 border-[#FFB300]">
          <CheckCircle2 className="w-5 h-5 text-[#FFD54F]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-pink-100 text-[#E91E63] text-xs font-extrabold uppercase">
              {isTrustee ? 'Trustee Super Admin (All Commands)' : `${session?.role} • ${session?.branch_name} Branch`}
            </span>
            <span className="px-3 py-1 rounded-full bg-amber-100 text-[#1A237E] text-xs font-bold">
              Logged in as: {session?.name}
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1A237E] mt-1.5">
            {isTrustee ? 'Little Bud Trustee Control Center' : `${session?.branch_name} Branch Administration`}
          </h1>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-sm hover:bg-red-50 hover:text-red-600 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 no-print">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <div className="text-xs font-bold text-slate-500">{isTrustee ? 'Total Students' : 'Branch Students'}</div>
          <div className="font-display text-3xl font-bold text-[#1A237E] mt-1">{summary.totalStudents}</div>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <div className="text-xs font-bold text-slate-500">{isTrustee ? 'Total Branches' : 'Assigned Branch'}</div>
          <div className="font-display text-2xl font-bold text-[#E91E63] mt-1 truncate">
            {isTrustee ? summary.totalBranches : session?.branch_name}
          </div>
        </div>
        <div className="bg-green-50 rounded-2xl p-4 shadow-sm border border-green-200">
          <div className="text-xs font-bold text-[#2E7D32]">Fees Collected</div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-[#2E7D32] mt-1">
            ₹{Number(summary.totalPaid).toLocaleString('en-IN')}
          </div>
        </div>
        <div className="bg-orange-50 rounded-2xl p-4 shadow-sm border border-orange-200">
          <div className="text-xs font-bold text-[#F57C00]">Fees Pending</div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-[#F57C00] mt-1">
            ₹{Number(summary.totalPending).toLocaleString('en-IN')}
          </div>
        </div>
        <div className="bg-sky-50 rounded-2xl p-4 shadow-sm border border-sky-200">
          <div className="text-xs font-bold text-[#0288D1]">New Enquiries</div>
          <div className="font-display text-3xl font-bold text-[#0288D1] mt-1">{summary.newEnquiries}</div>
        </div>
      </div>

      {/* Branch-wise Registered Students & Fee Summary (Visible to Trustee & Teachers/Center Heads) */}
      {dashboard?.branchCounts?.length > 0 && (
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-amber-200 space-y-3 no-print overflow-x-auto">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-[#1A237E]">
                {isTrustee ? 'Branch-wise Registration & Fee Summary' : `${session?.branch_name} Branch — Registration & Fee Summary`}
              </h3>
              <p className="text-[11px] text-slate-500 font-semibold">
                {isTrustee
                  ? 'Click any branch row to filter its registered students below.'
                  : 'Live count of registered students, collected fees, and pending fees in your branch.'}
              </p>
            </div>
            {isTrustee && branchFilter !== 'ALL' && (
              <button
                type="button"
                onClick={() => setBranchFilter('ALL')}
                className="px-3 py-1 rounded-xl bg-pink-50 text-[#E91E63] text-xs font-bold border border-pink-200 cursor-pointer"
              >
                Show All Branches
              </button>
            )}
          </div>

          <table className="w-full text-xs sm:text-sm text-left">
            <thead>
              <tr className="border-b-2 border-amber-200 text-xs text-slate-500 bg-[#FFFBF2]">
                <th className="py-2 px-3">Branch Name</th>
                <th className="py-2 px-3 text-center">Registered Students</th>
                <th className="py-2 px-3 text-right">Total Fee</th>
                <th className="py-2 px-3 text-right">Fees Collected</th>
                <th className="py-2 px-3 text-right">Pending Fee</th>
              </tr>
            </thead>
            <tbody>
              {dashboard.branchCounts.map((bc) => (
                <tr
                  key={bc.name}
                  onClick={() => {
                    if (isTrustee) {
                      setBranchFilter(bc.name);
                      setSubTab('students');
                    }
                  }}
                  className={`border-b border-slate-100 transition-colors ${
                    isTrustee ? 'cursor-pointer hover:bg-amber-50/70' : ''
                  } ${branchFilter === bc.name ? 'bg-amber-50 font-bold' : ''}`}
                >
                  <td className="py-2.5 px-3 font-bold text-[#1A237E]">{bc.name}</td>
                  <td className="py-2.5 px-3 text-center">
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#1A237E] font-extrabold">
                      {bc.count}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-slate-700">
                    ₹{Number(bc.totalFee || 0).toLocaleString('en-IN')}
                  </td>
                  <td className="py-2.5 px-3 text-right font-extrabold text-[#2E7D32]">
                    ₹{Number(bc.paidFee || 0).toLocaleString('en-IN')}
                  </td>
                  <td className="py-2.5 px-3 text-right font-extrabold text-[#F57C00]">
                    ₹{Number(bc.pendingFee || 0).toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
            {isTrustee && (
              <tfoot>
                <tr className="bg-[#1A237E] text-white font-extrabold">
                  <td className="py-2.5 px-3 rounded-l-xl">GRAND TOTAL ({dashboard.branchCounts.length} Branches)</td>
                  <td className="py-2.5 px-3 text-center">{summary.totalStudents}</td>
                  <td className="py-2.5 px-3 text-right">₹{Number(summary.totalFee || 0).toLocaleString('en-IN')}</td>
                  <td className="py-2.5 px-3 text-right text-[#A5D6A7]">₹{Number(summary.totalPaid || 0).toLocaleString('en-IN')}</td>
                  <td className="py-2.5 px-3 text-right text-[#FFD54F] rounded-r-xl">₹{Number(summary.totalPending || 0).toLocaleString('en-IN')}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      )}

      {/* Admin Sub-Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 no-print">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm cursor-pointer transition-colors ${
                active
                  ? 'bg-[#1A237E] text-white shadow'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-amber-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: STUDENTS, MARKS & FEES */}
      {subTab === 'students' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <div className="relative flex-1 min-w-[220px] max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by Name, Unique ID, or Branch..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold focus:border-[#E91E63] focus:outline-none"
                />
              </div>
              {isTrustee && (
                <select
                  value={branchFilter}
                  onChange={(e) => setBranchFilter(e.target.value)}
                  className="px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-bold text-[#1A237E]"
                >
                  <option value="ALL">All Branches ({branches.length})</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.name}>{b.name}</option>
                  ))}
                </select>
              )}
              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-bold text-slate-700"
              >
                <option value="ALL">All Classes</option>
                {CLASSES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <select
                value={feeFilter}
                onChange={(e) => setFeeFilter(e.target.value)}
                className="px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-bold text-slate-700"
              >
                <option value="all">All Fee Status</option>
                <option value="pending">Pending Fees Only</option>
                <option value="paid">Fully Paid Only</option>
              </select>
            </div>

            <div className="flex flex-wrap gap-2">
              {isTrustee && (
                <button
                  onClick={() => setShowBulkImport(!showBulkImport)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1A237E] text-white font-bold text-sm shadow cursor-pointer"
                >
                  <span>{showBulkImport ? 'Close Import' : 'Bulk Excel/CSV Import'}</span>
                </button>
              )}
              {perms.can_register_students && (
                <button
                  onClick={() => {
                    setNewStudent((prev) => ({
                      ...prev,
                      branch_name: isTrustee ? prev.branch_name : session?.branch_name
                    }));
                    setShowAddStudent(!showAddStudent);
                  }}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#E91E63] to-[#F57C00] text-white font-bold text-sm shadow cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{showAddStudent ? 'Close Form' : 'Register Student & Generate ID'}</span>
                </button>
              )}
            </div>
          </div>

          {showBulkImport && isTrustee && (
            <form onSubmit={handleBulkImport} className="bg-white rounded-3xl p-6 shadow-lg border-2 border-sky-200 space-y-3">
              <h3 className="font-display text-xl font-bold text-[#1A237E]">
                Bulk Import Students from Excel / CSV
              </h3>
              <p className="text-xs text-slate-600 font-semibold">
                Paste CSV rows (one student per line) in format:{' '}
                <code className="bg-slate-100 px-1.5 py-0.5 rounded">
                  Name, DOB(YYYY-MM-DD), Class, Branch, Parent Name, Phone, Total Fee, Paid Fee
                </code>
              </p>
              <textarea
                rows={5}
                required
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                placeholder={`Rohan Verma, 2021-04-12, Nursery, New Naroda, Suresh Verma, 9879011122, 24000, 12000\nMeera Patel, 2020-09-05, Junior KG, Kathwada, Rajesh Patel, 9879033344, 26000, 26000`}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs font-mono"
              />
              <div className="flex justify-end">
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#2E7D32] text-white font-bold text-xs cursor-pointer">
                  Import All &amp; Generate Unique IDs
                </button>
              </div>
            </form>
          )}

          {showAddStudent && (
            <form
              onSubmit={handleCreateStudent}
              className="bg-white rounded-3xl p-6 shadow-lg border-2 border-pink-200 grid sm:grid-cols-2 lg:grid-cols-4 gap-4"
            >
              <div className="sm:col-span-2 lg:col-span-4 border-b border-slate-100 pb-3">
                <h3 className="font-display text-xl font-bold text-[#1A237E]">
                  Register New Student ({isTrustee ? 'All Branches' : `${session?.branch_name} Branch`})
                </h3>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Student Full Name *</label>
                <input
                  type="text"
                  required
                  value={newStudent.name}
                  onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Date of Birth *</label>
                <input
                  type="date"
                  required
                  value={newStudent.dob}
                  onChange={(e) => setNewStudent({ ...newStudent, dob: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Class *</label>
                <select
                  value={newStudent.class_name}
                  onChange={(e) => setNewStudent({ ...newStudent, class_name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
                >
                  {CLASSES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Branch *</label>
                {isTrustee ? (
                  <select
                    value={newStudent.branch_name}
                    onChange={(e) => setNewStudent({ ...newStudent, branch_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.name}>{b.name}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    disabled
                    value={session?.branch_name || ''}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold bg-slate-100 text-slate-700"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Gender *</label>
                <select
                  value={newStudent.gender}
                  onChange={(e) => setNewStudent({ ...newStudent, gender: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Parent Name *</label>
                <input
                  type="text"
                  required
                  value={newStudent.parent_name}
                  onChange={(e) => setNewStudent({ ...newStudent, parent_name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Parent Phone *</label>
                <input
                  type="tel"
                  required
                  value={newStudent.parent_phone}
                  onChange={(e) => setNewStudent({ ...newStudent, parent_phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Total Annual Fee (₹)</label>
                <input
                  type="number"
                  value={newStudent.total_fee}
                  onChange={(e) => setNewStudent({ ...newStudent, total_fee: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#7B1FA2] mb-1">
                  Fee Discount (₹) (Internal Only)
                </label>
                <input
                  type="number"
                  min="0"
                  value={newStudent.fee_discount}
                  onChange={(e) => setNewStudent({ ...newStudent, fee_discount: e.target.value })}
                  placeholder="Hidden from Parents"
                  className="w-full px-3 py-2 rounded-xl border border-purple-200 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Initial Paid Fee (₹)</label>
                <input
                  type="number"
                  value={newStudent.paid_fee}
                  onChange={(e) => setNewStudent({ ...newStudent, paid_fee: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 mb-1">Full Address *</label>
                <input
                  type="text"
                  required
                  value={newStudent.address}
                  onChange={(e) => setNewStudent({ ...newStudent, address: e.target.value })}
                  placeholder="House/Flat No, Society, Area, Ahmedabad"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 mb-1">Teacher Remarks (Visible to Parent)</label>
                <input
                  type="text"
                  value={newStudent.teacher_remarks}
                  onChange={(e) => setNewStudent({ ...newStudent, teacher_remarks: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#E91E63] mb-1">Admin Private Notes (Hidden from Student)</label>
                <input
                  type="text"
                  value={newStudent.admin_notes}
                  onChange={(e) => setNewStudent({ ...newStudent, admin_notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 text-sm font-semibold"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#2E7D32] text-white font-bold text-sm shadow hover:opacity-95 cursor-pointer"
                >
                  Save Student &amp; Generate Unique ID
                </button>
              </div>
            </form>
          )}

          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 bg-white rounded-3xl p-5 shadow-md border border-slate-100 space-y-3 max-h-[680px] overflow-y-auto">
              <h3 className="font-display text-lg font-bold text-[#1A237E]">Students ({filteredStudents.length})</h3>
              {filteredStudents.length === 0 ? (
                <div className="p-6 text-center bg-amber-50/60 rounded-2xl border border-amber-100 text-xs font-bold text-slate-600">
                  No students found in this selection. Click &ldquo;Register Student &amp; Generate ID&rdquo; above to add a student.
                </div>
              ) : (
                filteredStudents.map((s) => {
                  const isSelected = selectedStudent?.id === s.id;
                  const pendingRevAmt = (s.fee_payments || [])
                    .filter((fp) => fp.approval_status === 'Pending Review')
                    .reduce((sum, fp) => sum + Number(fp.amount || 0), 0);
                  return (
                    <div
                      key={s.id}
                      onClick={() => setSelectedStudent(s)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                        isSelected ? 'bg-amber-50 border-[#FFB300] shadow-sm' : 'bg-slate-50/70 border-slate-200 hover:bg-amber-50/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#1A237E] text-white text-[11px] font-extrabold">
                              {s.unique_id}
                            </span>
                            {pendingRevAmt > 0 && (
                              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-[#F57C00] text-[10px] font-extrabold border border-amber-300">
                                ⏳ ₹{pendingRevAmt.toLocaleString('en-IN')} Approval Pending
                              </span>
                            )}
                          </div>
                          <h4 className="font-bold text-[#1A237E] text-base mt-1">{s.name}</h4>
                          <div className="text-xs text-slate-600 font-semibold">
                            {s.class_name} • {s.branch_name} • Attendance: {s.attendance_pct}%
                          </div>
                        </div>
                        <div className="text-right">
                          {s.pending_fee === 0 ? (
                            <span className="px-2.5 py-0.5 rounded-full bg-green-100 text-[#2E7D32] text-xs font-extrabold">Paid</span>
                          ) : (
                            <span className="px-2.5 py-0.5 rounded-full bg-orange-100 text-[#F57C00] text-xs font-extrabold">
                              Due ₹{Number(s.pending_fee).toLocaleString('en-IN')}
                            </span>
                          )}
                          <div className="text-[11px] text-slate-500 font-bold mt-1">
                            ₹{Number(s.paid_fee).toLocaleString('en-IN')} / ₹{Number(s.total_fee).toLocaleString('en-IN')}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="lg:col-span-6">
              {!selectedStudent ? (
                <div className="bg-white rounded-3xl p-10 shadow-md border border-slate-100 text-center text-slate-500 space-y-2">
                  <BookOpen className="w-10 h-10 mx-auto text-[#FFB300]" />
                  <h3 className="font-display text-xl font-bold text-[#1A237E]">Select a Student</h3>
                  <p className="text-sm font-semibold">
                    Click any student on the left to update Marks, record Fee Payments, or edit Remarks.
                  </p>
                </div>
              ) : (
                <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 space-y-6">
                  <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-4">
                    <div>
                      <span className="text-xs font-extrabold text-[#E91E63]">{selectedStudent.unique_id}</span>
                      <h3 className="font-display text-2xl font-bold text-[#1A237E]">{selectedStudent.name}</h3>
                      <p className="text-xs text-slate-500 font-semibold">
                        {selectedStudent.class_name} • {selectedStudent.branch_name} Branch
                      </p>
                    </div>
                    {isTrustee && (
                      <button
                        onClick={() => handleDeleteStudent(selectedStudent.id)}
                        className="p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                        title="Delete Student"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleSaveStudentNotes} className="space-y-3 bg-slate-50 p-4 rounded-2xl">
                    <div className="text-xs font-extrabold uppercase text-[#1A237E]">Edit Student Profile, Address &amp; Fees</div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold text-slate-500">Student Name</label>
                        <input
                          type="text"
                          value={selectedStudent.name || ''}
                          onChange={(e) => setSelectedStudent({ ...selectedStudent, name: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-sm font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500">Class</label>
                        <select
                          value={selectedStudent.class_name || 'Play Group'}
                          onChange={(e) => setSelectedStudent({ ...selectedStudent, class_name: e.target.value })}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-sm font-bold"
                        >
                          {CLASSES.map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500">Date of Birth</label>
                        <input
                          type="date"
                          value={selectedStudent.dob || ''}
                          onChange={(e) => setSelectedStudent({ ...selectedStudent, dob: e.target.value })}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-sm font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500">Parent Name</label>
                        <input
                          type="text"
                          value={selectedStudent.parent_name || ''}
                          onChange={(e) => setSelectedStudent({ ...selectedStudent, parent_name: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-sm font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500">Parent Phone</label>
                        <input
                          type="tel"
                          value={selectedStudent.parent_phone || ''}
                          onChange={(e) => setSelectedStudent({ ...selectedStudent, parent_phone: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-sm font-semibold"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500">Gender</label>
                        <select
                          value={selectedStudent.gender || 'Male'}
                          onChange={(e) => setSelectedStudent({ ...selectedStudent, gender: e.target.value })}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-sm font-bold"
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500">Attendance %</label>
                        <input
                          type="number"
                          step="0.5"
                          value={selectedStudent.attendance_pct}
                          onChange={(e) => setSelectedStudent({ ...selectedStudent, attendance_pct: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-sm font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500">Total Fee (₹)</label>
                        <input
                          type="number"
                          value={selectedStudent.total_fee}
                          onChange={(e) => setSelectedStudent({ ...selectedStudent, total_fee: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-sm font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#7B1FA2]">Discount (₹) (Internal)</label>
                        <input
                          type="number"
                          min="0"
                          value={selectedStudent.fee_discount || 0}
                          onChange={(e) => setSelectedStudent({ ...selectedStudent, fee_discount: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg border border-purple-200 bg-white text-sm font-bold"
                        />
                      </div>
                    </div>
                    {Number(selectedStudent.fee_discount || 0) > 0 && (
                      <div className="text-xs font-bold text-[#7B1FA2] bg-purple-50 border border-purple-200 rounded-xl px-3 py-2">
                        Internal Net Fee (After ₹{Number(selectedStudent.fee_discount).toLocaleString('en-IN')} Discount):{' '}
                        <strong>
                          ₹{Math.max(0, Number(selectedStudent.total_fee) - Number(selectedStudent.fee_discount)).toLocaleString('en-IN')}
                        </strong>{' '}
                        (Parents only see Total Fee ₹{Number(selectedStudent.total_fee).toLocaleString('en-IN')})
                      </div>
                    )}
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500">Full Address</label>
                      <input
                        type="text"
                        value={selectedStudent.address || ''}
                        onChange={(e) => setSelectedStudent({ ...selectedStudent, address: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500">Teacher Remarks (Shown to Student)</label>
                      <input
                        type="text"
                        value={selectedStudent.teacher_remarks}
                        onChange={(e) => setSelectedStudent({ ...selectedStudent, teacher_remarks: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-sm font-semibold"
                      />
                    </div>
                    {isTrustee && (
                      <div>
                        <label className="block text-[11px] font-bold text-[#E91E63]">Admin Internal Notes (Hidden)</label>
                        <input
                          type="text"
                          value={selectedStudent.admin_notes}
                          onChange={(e) => setSelectedStudent({ ...selectedStudent, admin_notes: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg border border-pink-200 bg-white text-sm font-semibold"
                        />
                      </div>
                    )}
                    <button type="submit" className="px-4 py-2 rounded-xl bg-[#1A237E] text-white text-xs font-bold cursor-pointer">
                      Save Profile Updates
                    </button>
                  </form>

                  {perms.can_enter_marks && (
                    <div className="space-y-3 border-t border-slate-100 pt-4">
                      <div className="flex items-center gap-2 text-sm font-extrabold text-[#1A237E]">
                        <Award className="w-4 h-4 text-[#E91E63]" />
                        <span>Add / Update Marks (Live on Student Portal)</span>
                      </div>
                      <form onSubmit={handleAddMark} className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <input
                          type="text"
                          value={markForm.term}
                          onChange={(e) => setMarkForm({ ...markForm, term: e.target.value })}
                          placeholder="Term 1"
                          className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                        />
                        <input
                          type="text"
                          required
                          value={markForm.subject}
                          onChange={(e) => setMarkForm({ ...markForm, subject: e.target.value })}
                          placeholder="Subject"
                          className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                        />
                        <input
                          type="number"
                          required
                          value={markForm.obtained_marks}
                          onChange={(e) => setMarkForm({ ...markForm, obtained_marks: e.target.value })}
                          placeholder="Marks / 100"
                          className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                        />
                        <input
                          type="text"
                          value={markForm.remarks}
                          onChange={(e) => setMarkForm({ ...markForm, remarks: e.target.value })}
                          placeholder="Subject remark (optional)"
                          className="col-span-2 sm:col-span-3 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                        />
                        <button
                          type="submit"
                          className="px-3 py-2 rounded-xl bg-[#E91E63] text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" /> Save Mark
                        </button>
                      </form>

                      {selectedStudent.marks?.length > 0 && (
                        <div className="space-y-1.5 max-h-40 overflow-y-auto">
                          {selectedStudent.marks.map((m) => (
                            <div key={m.id} className="flex items-center justify-between text-xs bg-amber-50/70 px-3 py-2 rounded-xl border border-amber-100">
                              <span className="font-bold text-[#1A237E]">
                                [{m.term}] {m.subject}: {m.obtained_marks}/{m.max_marks} ({m.grade})
                              </span>
                              <button onClick={() => handleDeleteMark(m.id)} className="text-red-500 hover:text-red-700 cursor-pointer">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="space-y-3 border-t border-slate-100 pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-extrabold text-[#2E7D32]">
                        <IndianRupee className="w-4 h-4" />
                        <span>{isTrustee ? 'Record Fee Payment (Direct Approve)' : 'Submit Fee Payment (For Trustee Review)'}</span>
                      </div>
                      <span className="text-xs font-extrabold text-[#F57C00]">
                        Balance Due: ₹{Number(selectedStudent.pending_fee).toLocaleString('en-IN')}
                      </span>
                    </div>

                    <form onSubmit={handleRecordFee} className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <input
                        type="number"
                        required
                        min="1"
                        value={feeForm.amount}
                        onChange={(e) => setFeeForm({ ...feeForm, amount: e.target.value })}
                        placeholder="Amount ₹"
                        className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                      />
                      <input
                        type="date"
                        value={feeForm.payment_date}
                        onChange={(e) => setFeeForm({ ...feeForm, payment_date: e.target.value })}
                        className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                      />
                      <select
                        value={feeForm.payment_mode}
                        onChange={(e) => setFeeForm({ ...feeForm, payment_mode: e.target.value })}
                        className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white"
                      >
                        <option value="UPI">UPI</option>
                        <option value="Cash">Cash</option>
                        <option value="Cheque">Cheque</option>
                        <option value="Bank Transfer">Bank Transfer</option>
                      </select>
                      <button type="submit" className="px-3 py-2 rounded-xl bg-[#2E7D32] text-white text-xs font-bold cursor-pointer">
                        {isTrustee ? '+ Add & Approve' : 'Send for Review'}
                      </button>
                    </form>

                    {selectedStudent.fee_payments?.length > 0 && (
                      <div className="space-y-1.5 max-h-44 overflow-y-auto pt-1">
                        {selectedStudent.fee_payments.map((fp) => (
                          <div key={fp.id} className="flex flex-wrap items-center justify-between gap-2 text-xs px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
                            <div>
                              <span className="font-bold text-[#1A237E]">₹{Number(fp.amount).toLocaleString('en-IN')}</span>{' '}
                              <span className="text-slate-500">({fp.payment_date} • {fp.payment_mode})</span>
                              {fp.recorded_by && (
                                <div className="text-[10px] text-slate-400 font-semibold">By: {fp.recorded_by}</div>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                  fp.approval_status === 'Approved'
                                    ? 'bg-green-100 text-[#2E7D32]'
                                    : fp.approval_status === 'Rejected'
                                    ? 'bg-red-100 text-red-700'
                                    : 'bg-amber-100 text-[#F57C00]'
                                }`}
                              >
                                {fp.approval_status || 'Approved'}
                              </span>
                              {isTrustee && fp.approval_status === 'Pending Review' && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleApproveFee(fp.id, 'Approved')}
                                    className="px-2 py-0.5 rounded-lg bg-[#2E7D32] text-white text-[10px] font-bold cursor-pointer"
                                  >
                                    ✓ Approve
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleApproveFee(fp.id, 'Rejected')}
                                    className="px-2 py-0.5 rounded-lg bg-red-600 text-white text-[10px] font-bold cursor-pointer"
                                  >
                                    ✗ Reject
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DAILY ATTENDANCE */}
      {subTab === 'attendance' && (
        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-2xl font-bold text-[#1A237E]">Daily Student Attendance</h3>
              <p className="text-xs text-slate-500 font-semibold">
                Pick any date to mark or edit past attendance, or export a colorful Month-wise Excel sheet.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <input
                type="date"
                value={attDate}
                onChange={(e) => setAttDate(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold"
                title="Select Date to Mark or Edit"
              />
              <select
                value={attClass}
                onChange={(e) => setAttClass(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold bg-white"
              >
                <option value="ALL">All Classes</option>
                {CLASSES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              {isTrustee && (
                <select
                  value={attBranch}
                  onChange={(e) => setAttBranch(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold bg-white"
                >
                  <option value="ALL">All Branches</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.name}>{b.name}</option>
                  ))}
                </select>
              )}
              <button
                type="button"
                onClick={() => setAttRows((prev) => prev.map((r) => ({ ...r, status: 'Present' })))}
                className="px-3.5 py-2 rounded-xl bg-green-100 text-[#2E7D32] border border-green-300 font-bold text-xs cursor-pointer hover:bg-green-200"
              >
                ✓ Select All Present
              </button>
              <button
                type="button"
                onClick={() => setAttRows((prev) => prev.map((r) => ({ ...r, status: 'Absent' })))}
                className="px-3.5 py-2 rounded-xl bg-red-100 text-red-700 border border-red-300 font-bold text-xs cursor-pointer hover:bg-red-200"
              >
                ✗ Select All Absent
              </button>
              <button
                onClick={handleSaveAttendance}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#2E7D32] to-[#0288D1] text-white font-bold text-sm shadow cursor-pointer"
              >
                Save / Update Attendance
              </button>
            </div>
          </div>

          {/* Month-wise Colorful Excel Export & Live Day Stats */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#FFFBF2] border border-amber-200">
            <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
              <span className="px-3 py-1 rounded-full bg-green-100 text-[#2E7D32]">
                Present: {attRows.filter((r) => r.status === 'Present').length}
              </span>
              <span className="px-3 py-1 rounded-full bg-red-100 text-red-700">
                Absent: {attRows.filter((r) => r.status === 'Absent').length}
              </span>
              <span className="px-3 py-1 rounded-full bg-orange-100 text-[#F57C00]">
                Leave: {attRows.filter((r) => r.status === 'Leave').length}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#1A237E]">Month Export:</span>
              <input
                type="month"
                value={attMonth}
                onChange={(e) => setAttMonth(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-amber-300 bg-white text-xs font-bold text-[#1A237E]"
              />
              <button
                type="button"
                onClick={handleDownloadAttendanceExcel}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#E91E63] to-[#F57C00] text-white font-bold text-xs shadow cursor-pointer hover:opacity-95"
              >
                <Download className="w-4 h-4" />
                <span>Download Colorful Excel (.xlsx)</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2 pr-3">Present?</th>
                  <th className="py-2 pr-3">Unique ID</th>
                  <th className="py-2 pr-3">Student Name</th>
                  <th className="py-2 pr-3">Class &amp; Branch</th>
                  <th className="py-2 pr-3">Record Status</th>
                  <th className="py-2 pr-3">Overall %</th>
                  <th className="py-2 text-right">Mark / Edit ({attDate})</th>
                </tr>
              </thead>
              <tbody>
                {attRows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-xs font-bold text-slate-500">
                      No students found for this selection. Register students first to mark attendance.
                    </td>
                  </tr>
                ) : (
                  attRows.map((r, idx) => (
                    <tr key={r.id} className="border-b border-slate-100">
                      <td className="py-3 pr-3">
                        <input
                          type="checkbox"
                          checked={r.status === 'Present'}
                          onChange={(e) => {
                            const copy = [...attRows];
                            copy[idx] = { ...copy[idx], status: e.target.checked ? 'Present' : 'Absent' };
                            setAttRows(copy);
                          }}
                          className="w-4 h-4 accent-[#2E7D32] cursor-pointer"
                          title="Tick for Present, Untick for Absent"
                        />
                      </td>
                      <td className="py-3 pr-3 font-bold text-[#1A237E]">{r.unique_id}</td>
                      <td className="py-3 pr-3 font-bold">{r.name}</td>
                      <td className="py-3 pr-3 text-xs font-semibold text-slate-600">
                        {r.class_name} • {r.branch_name}
                      </td>
                      <td className="py-3 pr-3">
                        {r.marked_by ? (
                          <span className="px-2 py-0.5 rounded-full bg-sky-50 text-[#0288D1] text-[10px] font-bold border border-sky-200">
                            Saved ({r.marked_by})
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[10px] font-bold">
                            Not Marked Yet
                          </span>
                        )}
                      </td>
                      <td className="py-3 pr-3 font-bold text-[#2E7D32]">{r.attendance_pct}%</td>
                      <td className="py-3 text-right space-x-1.5">
                        {['Present', 'Absent', 'Leave'].map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => {
                              const copy = [...attRows];
                              copy[idx] = { ...copy[idx], status: st };
                              setAttRows(copy);
                            }}
                            className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer border ${
                              r.status === st
                                ? st === 'Present'
                                  ? 'bg-[#2E7D32] text-white border-[#2E7D32]'
                                  : st === 'Absent'
                                  ? 'bg-red-600 text-white border-red-600'
                                  : 'bg-[#F57C00] text-white border-[#F57C00]'
                                : 'bg-white text-slate-600 border-slate-200'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: CERTIFICATES & OFFICIAL LETTERHEAD */}
      {subTab === 'certificates' && (
        <CertificatesCenter students={students} branches={branches} />
      )}

      {/* TAB: PHOTO GALLERY UPLOAD (TRUSTEE, CENTER HEAD & TEACHERS) */}
      {subTab === 'gallery' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleUploadGallery}
            className="lg:col-span-5 bg-white rounded-3xl p-6 shadow-md border border-slate-100 space-y-4 self-start"
          >
            <h3 className="font-display text-xl font-bold text-[#1A237E]">
              Upload Activity / Celebration Photo
            </h3>
            <p className="text-xs text-slate-500 font-semibold">
              Uploaded photos appear immediately on the public <strong>Activity &amp; Celebration</strong> page!
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Celebration / Activity Title *</label>
              <input
                type="text"
                required
                value={galleryForm.title}
                onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
                placeholder="e.g. Annual Function Dance 2026"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Category</label>
                <select
                  value={galleryForm.category}
                  onChange={(e) => setGalleryForm({ ...galleryForm, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
                >
                  <option value="Annual Function">Annual Function</option>
                  <option value="Sports Day">Sports Day</option>
                  <option value="Picnic">Picnic</option>
                  <option value="Festival Celebration">Festival Celebration</option>
                  <option value="Art & Craft">Art &amp; Craft</option>
                  <option value="Color Day">Color Day</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Event Date</label>
                <input
                  type="date"
                  value={galleryForm.event_date}
                  onChange={(e) => setGalleryForm({ ...galleryForm, event_date: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Branch</label>
              {isTrustee ? (
                <select
                  value={galleryForm.branch_name}
                  onChange={(e) => setGalleryForm({ ...galleryForm, branch_name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
                >
                  <option value="All Branches">All Branches</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.name}>{b.name}</option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  disabled
                  value={session?.branch_name || ''}
                  className="w-full px-3 py-2 rounded-xl border bg-slate-100 text-sm font-bold"
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Select Photo File *</label>
              <input
                type="file"
                accept="image/*"
                required
                onChange={handleGalleryFileChange}
                className="w-full text-xs font-semibold text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:bg-pink-50 file:text-[#E91E63] file:font-bold cursor-pointer"
              />
              {galleryForm.image_base64 && (
                <img
                  src={galleryForm.image_base64}
                  alt="Preview"
                  className="mt-2 h-32 w-full object-cover rounded-xl border border-slate-200"
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Description</label>
              <textarea
                rows={2}
                value={galleryForm.description}
                onChange={(e) => setGalleryForm({ ...galleryForm, description: e.target.value })}
                placeholder="Short highlight about this celebration..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#E91E63] to-[#F57C00] text-white font-bold text-sm shadow cursor-pointer"
            >
              Upload to Activity Gallery
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-3xl p-6 shadow-md border border-slate-100 space-y-4">
            <h3 className="font-display text-xl font-bold text-[#1A237E]">
              Published Gallery Photos ({galleryItems.length})
            </h3>
            <div className="grid sm:grid-cols-2 gap-4 max-h-[600px] overflow-y-auto">
              {galleryItems.map((g) => (
                <div key={g.id} className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50 flex flex-col">
                  <img src={g.image_url} alt={g.title} className="h-36 w-full object-cover" />
                  <div className="p-3 flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-extrabold text-[#E91E63] uppercase">{g.category}</span>
                      <h4 className="font-bold text-xs text-[#1A237E]">{g.title}</h4>
                      <div className="text-[10px] text-slate-500 font-semibold">{g.branch_name} • {g.uploaded_by}</div>
                    </div>
                    {(isTrustee || g.branch_name === session?.branch_name) && (
                      <button
                        onClick={() => handleDeleteGallery(g.id)}
                        className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer shrink-0"
                        title="Delete Photo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: BRANCH ADMINISTRATION & STAFF AUTHORIZATION */}
      {subTab === 'staff' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddStaff}
            className="lg:col-span-5 bg-white rounded-3xl p-6 shadow-md border border-slate-100 space-y-4 self-start"
          >
            <h3 className="font-display text-xl font-bold text-[#1A237E]">
              {isTrustee ? 'Authorize Center Head / Branch Admin / Teacher' : `Authorize Teacher (${session?.branch_name})`}
            </h3>
            <p className="text-xs text-slate-500 font-semibold">
              Create login credentials and allow branch-wise access for student registration, attendance, marks, and fees.
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={newStaff.name}
                onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
                placeholder="e.g. Mrs. Meera Patel"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Role</label>
                {isTrustee ? (
                  <select
                    value={newStaff.role}
                    onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
                  >
                    <option value="Center Head">Center Head</option>
                    <option value="Branch Admin">Branch Admin</option>
                    <option value="Teacher">Teacher</option>
                  </select>
                ) : (
                  <input type="text" disabled value="Teacher" className="w-full px-3 py-2 rounded-xl border bg-slate-100 text-sm font-bold" />
                )}
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Branch</label>
                {isTrustee ? (
                  <select
                    value={newStaff.branch_name}
                    onChange={(e) => setNewStaff({ ...newStaff, branch_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.name}>{b.name}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    disabled
                    value={session?.branch_name || ''}
                    className="w-full px-3 py-2 rounded-xl border bg-slate-100 text-sm font-bold"
                  />
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Unique UserID *</label>
                <input
                  type="text"
                  required
                  value={newStaff.username}
                  onChange={(e) => setNewStaff({ ...newStaff, username: e.target.value })}
                  placeholder="e.g. LB-NKL-110"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Unique PIN *</label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    required
                    value={newStaff.password}
                    onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })}
                    placeholder="4-digit PIN"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const code = newStaff.branch_name.slice(0, 3).toUpperCase().replace(/[^A-Z]/g, 'X');
                      const num = Math.floor(110 + Math.random() * 880);
                      const pin = String(Math.floor(1000 + Math.random() * 9000));
                      setNewStaff({ ...newStaff, username: `LB-${code}-${num}`, password: pin });
                    }}
                    className="px-2.5 py-2 rounded-xl bg-amber-100 text-[#1A237E] text-[11px] font-extrabold shrink-0 cursor-pointer hover:bg-amber-200"
                    title="Auto-Generate Unique ID & PIN"
                  >
                    Auto
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-2 bg-amber-50/70 p-3 rounded-2xl border border-amber-100 text-xs font-bold text-slate-700">
              <div className="text-[#1A237E] uppercase">Permissions</div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newStaff.can_register_students}
                  onChange={(e) => setNewStaff({ ...newStaff, can_register_students: e.target.checked })}
                />
                <span>Can Register Students (Generate Unique ID)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newStaff.can_take_attendance}
                  onChange={(e) => setNewStaff({ ...newStaff, can_take_attendance: e.target.checked })}
                />
                <span>Can Take Daily Attendance</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newStaff.can_enter_marks}
                  onChange={(e) => setNewStaff({ ...newStaff, can_enter_marks: e.target.checked })}
                />
                <span>Can Enter Marks &amp; Remarks</span>
              </label>
              {isTrustee && (
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newStaff.can_manage_fees}
                    onChange={(e) => setNewStaff({ ...newStaff, can_manage_fees: e.target.checked })}
                  />
                  <span>Can Record Fee Payments</span>
                </label>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#E91E63] to-[#F57C00] text-white font-bold text-sm shadow cursor-pointer"
            >
              Add &amp; Authorize Staff
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-3xl p-6 shadow-md border border-slate-100 space-y-4">
            <h3 className="font-display text-xl font-bold text-[#1A237E]">
              Authorized Branch Staff ({staffList.length})
            </h3>
            <div className="space-y-3">
              {staffList.map((st) => (
                <div key={st.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#1A237E] text-white text-[11px] font-bold">
                        {st.branch_name}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-[#7B1FA2] text-[11px] font-bold">
                        {st.role}
                      </span>
                    </div>
                    <h4 className="font-bold text-[#1A237E] mt-1">{st.name}</h4>
                    <div className="text-xs text-slate-500 font-semibold">
                      Username: <code className="bg-white px-1.5 py-0.5 rounded border">{st.username}</code> • PIN:{' '}
                      <code className="bg-white px-1.5 py-0.5 rounded border">{st.password}</code>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleStaffAuth(st)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
                        st.is_authorized === 1
                          ? 'bg-green-100 text-[#2E7D32] border border-green-300'
                          : 'bg-red-100 text-red-700 border border-red-300'
                      }`}
                    >
                      {st.is_authorized === 1 ? <UserCheck className="w-3.5 h-3.5" /> : <UserX className="w-3.5 h-3.5" />}
                      <span>{st.is_authorized === 1 ? 'Allowed' : 'Revoked'}</span>
                    </button>
                    {isTrustee && (
                      <button
                        onClick={() => handleDeleteStaff(st.id)}
                        className="p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: FEE COLLECTION ALERTS & TRUSTEE APPROVALS */}
      {subTab === 'fee-alerts' && (
        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 space-y-4 overflow-x-auto">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-2xl font-bold text-[#1A237E]">
                {isTrustee ? 'Branch-wise Fee Approvals' : 'Branch Fee Review Status'}
              </h3>
              <p className="text-xs text-slate-500 font-semibold">
                {isTrustee
                  ? 'Select a branch to view and approve fee entries submitted by Center Heads & Teachers. Only Approved fees update the Student Portal.'
                  : 'Track fee entries sent to Trustee for review. Once approved by Trustee, they reflect in Student Portal.'}
              </p>
            </div>
            {isTrustee && (
              <select
                value={feeBranchFilter}
                onChange={(e) => setFeeBranchFilter(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-bold text-[#1A237E] bg-white"
              >
                <option value="ALL">All Branches</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.name}>{b.name}</option>
                ))}
              </select>
            )}
          </div>
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="py-2 pr-3">Receipt &amp; Date</th>
                <th className="py-2 pr-3">Branch</th>
                <th className="py-2 pr-3">Student (Unique ID)</th>
                <th className="py-2 pr-3">Amount</th>
                <th className="py-2 pr-3">Mode</th>
                <th className="py-2 pr-3">Submitted By</th>
                <th className="py-2 pr-3">Status</th>
                {isTrustee && <th className="py-2 text-right">Trustee Action</th>}
              </tr>
            </thead>
            <tbody>
              {feeAlerts
                .filter((fa) => !isTrustee || feeBranchFilter === 'ALL' || fa.branch_name === feeBranchFilter)
                .map((fa) => (
                <tr key={fa.id} className="border-b border-slate-100">
                  <td className="py-3 pr-3">
                    <div className="font-bold text-[#1A237E]">{fa.receipt_no}</div>
                    <div className="text-xs text-slate-500">{fa.payment_date}</div>
                  </td>
                  <td className="py-3 pr-3 font-bold text-[#E91E63]">{fa.branch_name}</td>
                  <td className="py-3 pr-3">
                    <div className="font-bold">{fa.student_name}</div>
                    <div className="text-xs text-slate-500">{fa.unique_id} • {fa.class_name}</div>
                  </td>
                  <td className="py-3 pr-3 font-extrabold text-[#2E7D32]">
                    +₹{Number(fa.amount).toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 pr-3">
                    <span className="px-2 py-0.5 rounded-md bg-sky-50 text-[#0288D1] text-xs font-bold">
                      {fa.payment_mode}
                    </span>
                  </td>
                  <td className="py-3 pr-3 text-xs font-bold text-slate-700">{fa.recorded_by || 'Trustee'}</td>
                  <td className="py-3 pr-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                        fa.approval_status === 'Approved'
                          ? 'bg-green-100 text-[#2E7D32]'
                          : fa.approval_status === 'Rejected'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-amber-100 text-[#F57C00]'
                      }`}
                    >
                      {fa.approval_status || 'Approved'}
                    </span>
                  </td>
                  {isTrustee && (
                    <td className="py-3 text-right space-x-1.5">
                      {fa.approval_status === 'Pending Review' ? (
                        <>
                          <button
                            onClick={() => handleApproveFee(fa.id, 'Approved')}
                            className="px-3 py-1 rounded-lg bg-[#2E7D32] text-white text-xs font-bold cursor-pointer"
                          >
                            ✓ Approve
                          </button>
                          <button
                            onClick={() => handleApproveFee(fa.id, 'Rejected')}
                            className="px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer"
                          >
                            ✗ Reject
                          </button>
                        </>
                      ) : (
                        <span className="text-xs text-slate-400 font-semibold">
                          {fa.approved_by ? `By ${fa.approved_by}` : 'Done'}
                        </span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 4: TRUSTEES & MANAGEMENT CRUD (TRUSTEE ONLY) */}
      {subTab === 'leadership' && isTrustee && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={handleAddLeadership} className="lg:col-span-5 bg-white rounded-3xl p-6 shadow-md border border-slate-100 space-y-3 self-start">
            <h3 className="font-display text-xl font-bold text-[#1A237E]">Add Trustee / Management</h3>
            <select
              value={newLeader.category}
              onChange={(e) => setNewLeader({ ...newLeader, category: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold bg-white"
            >
              <option value="trustee">Board of Trustees</option>
              <option value="management">Management Team</option>
            </select>
            <input
              type="text"
              required
              placeholder="Full Name *"
              value={newLeader.name}
              onChange={(e) => setNewLeader({ ...newLeader, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
            />
            <input
              type="text"
              required
              placeholder="Role (e.g. Managing Trustee) *"
              value={newLeader.role}
              onChange={(e) => setNewLeader({ ...newLeader, role: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
            />
            <input
              type="text"
              placeholder="Qualification"
              value={newLeader.qualification}
              onChange={(e) => setNewLeader({ ...newLeader, qualification: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
            />
            <textarea
              rows={2}
              placeholder="Short Bio"
              value={newLeader.bio}
              onChange={(e) => setNewLeader({ ...newLeader, bio: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#1A237E] text-white font-bold text-sm cursor-pointer">
              + Add Profile
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-3xl p-6 shadow-md border border-slate-100 space-y-4">
            <h3 className="font-display text-xl font-bold text-[#1A237E]">Current Trustees &amp; Management</h3>
            <div className="space-y-3">
              {[...(siteInfo?.trustees || []), ...(siteInfo?.management || [])].map((l) => (
                <div key={l.id} className="p-4 rounded-2xl border border-slate-200 flex items-center justify-between gap-3">
                  <div>
                    <span className="px-2 py-0.5 rounded-full bg-purple-100 text-[#7B1FA2] text-[10px] font-extrabold uppercase">
                      {l.category}
                    </span>
                    <h4 className="font-bold text-[#1A237E] mt-1">{l.name}</h4>
                    <div className="text-xs text-slate-500 font-semibold">{l.role}</div>
                  </div>
                  <button
                    onClick={() => handleDeleteLeadership(l.id)}
                    className="p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: ENQUIRIES */}
      {subTab === 'enquiries' && (
        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 overflow-x-auto">
          <h3 className="font-display text-xl font-bold text-[#1A237E] mb-4">Admission &amp; Contact Enquiries</h3>
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="py-2 pr-3">Parent &amp; Child</th>
                <th className="py-2 pr-3">Branch</th>
                <th className="py-2 pr-3">Program &amp; Reason</th>
                <th className="py-2 pr-3">Phone</th>
                <th className="py-2 pr-3">Message</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {enquiries.map((eq) => (
                <tr key={eq.id} className="border-b border-slate-100">
                  <td className="py-3 pr-3">
                    <div className="font-bold text-[#1A237E]">{eq.parent_name}</div>
                    <div className="text-xs text-slate-500">Child: {eq.child_name} ({eq.child_age || 'N/A'})</div>
                  </td>
                  <td className="py-3 pr-3 font-bold text-[#E91E63]">{eq.branch_name}</td>
                  <td className="py-3 pr-3">
                    <div className="font-semibold">{eq.program}</div>
                    <div className="text-xs text-slate-500">{eq.reason}</div>
                  </td>
                  <td className="py-3 pr-3 font-semibold">{eq.phone}</td>
                  <td className="py-3 pr-3 text-xs text-slate-600 max-w-xs">{eq.message || '-'}</td>
                  <td className="py-3">
                    <select
                      value={eq.status}
                      onChange={(e) => handleUpdateEnquiryStatus(eq.id, e.target.value)}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-bold bg-white"
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Enrolled">Enrolled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 6: MANAGE BRANCHES (TRUSTEE ONLY) */}
      {subTab === 'branches' && isTrustee && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateBranch}
            className="bg-white rounded-3xl p-6 shadow-md border-2 border-amber-100 grid sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
          >
            <div className="sm:col-span-2 lg:col-span-6">
              <h3 className="font-display text-lg font-bold text-[#1A237E]">+ Add New Branch</h3>
            </div>
            <input
              type="text"
              required
              placeholder="Branch Name *"
              value={newBranchForm.name}
              onChange={(e) => setNewBranchForm({ ...newBranchForm, name: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
            />
            <input
              type="text"
              required
              placeholder="Code (e.g. VSL) *"
              value={newBranchForm.code}
              onChange={(e) => setNewBranchForm({ ...newBranchForm, code: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
            />
            <input
              type="text"
              placeholder="Center Head Name"
              value={newBranchForm.head_name}
              onChange={(e) => setNewBranchForm({ ...newBranchForm, head_name: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
            />
            <input
              type="text"
              placeholder="Phone"
              value={newBranchForm.phone}
              onChange={(e) => setNewBranchForm({ ...newBranchForm, phone: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
            />
            <input
              type="text"
              placeholder="Address"
              value={newBranchForm.address}
              onChange={(e) => setNewBranchForm({ ...newBranchForm, address: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
            />
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#2E7D32] text-white font-bold text-xs cursor-pointer">
              + Add Branch
            </button>
          </form>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {branches.map((b) => (
            <div key={b.id} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-display text-lg font-bold text-[#1A237E]">{b.name}</h4>
                <button
                  onClick={() => setEditBranch({ ...b })}
                  className="p-1.5 rounded-lg bg-amber-50 text-[#F57C00] hover:bg-amber-100 cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              </div>
              <div className="text-xs text-slate-600 font-semibold">{b.address}</div>
              <div className="text-xs font-bold text-[#2E7D32]">Head: {b.head_name}</div>
              <div className="text-xs font-bold text-[#0288D1]">{b.phone}</div>
            </div>
          ))}
          </div>

          {editBranch && (
            <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
              <form onSubmit={handleSaveBranch} className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
                <h3 className="font-display text-2xl font-bold text-[#1A237E]">Edit {editBranch.name}</h3>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Branch Head</label>
                  <input
                    type="text"
                    value={editBranch.head_name}
                    onChange={(e) => setEditBranch({ ...editBranch, head_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Phone</label>
                  <input
                    type="text"
                    value={editBranch.phone}
                    onChange={(e) => setEditBranch({ ...editBranch, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Address</label>
                  <textarea
                    rows={2}
                    value={editBranch.address}
                    onChange={(e) => setEditBranch({ ...editBranch, address: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setEditBranch(null)} className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold text-sm cursor-pointer">
                    Cancel
                  </button>
                  <button type="submit" className="px-5 py-2 rounded-xl bg-[#E91E63] text-white font-bold text-sm cursor-pointer">
                    Save Branch
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
