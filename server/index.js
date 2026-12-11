const express = require('express');
const cors = require('cors');
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
const ExcelJS = require('exceljs');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Hemprakash@123';

// Map<token, { role, name, branch_name, staff_id, permissions }>
const activeSessions = new Map();

app.use(cors());
app.use(express.json({ limit: '12mb' }));

app.use('/images', express.static(path.join(__dirname, '..', 'public', 'images')));

function requireAuth(req, res, next) {
  const token = req.headers['x-admin-token'];
  const session = token ? activeSessions.get(token) : null;
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized: Login required' });
  }
  if (session.role !== 'trustee' && session.staff_id) {
    const staff = db.prepare('SELECT * FROM staff_users WHERE id = ?').get(session.staff_id);
    if (!staff || staff.is_authorized !== 1) {
      activeSessions.delete(token);
      return res.status(403).json({ error: 'Access revoked by Trustee/Center Head.' });
    }
    session.permissions = {
      can_register_students: Boolean(staff.can_register_students),
      can_take_attendance: Boolean(staff.can_take_attendance),
      can_enter_marks: Boolean(staff.can_enter_marks),
      can_manage_fees: Boolean(staff.can_manage_fees)
    };
  }
  req.session = session;
  next();
}

function requireTrustee(req, res, next) {
  if (req.session.role !== 'trustee') {
    return res.status(403).json({ error: 'Trustee (Super Admin) permission required.' });
  }
  next();
}

function generateUniqueStudentId() {
  const year = new Date().getFullYear();
  const rows = db.prepare('SELECT unique_id FROM students').all();
  let maxNum = 0;
  for (const r of rows) {
    const match = r.unique_id.match(/(\d+)$/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  const nextNum = String(maxNum + 1).padStart(3, '0');
  return `LBPS-${year}-${nextNum}`;
}

function sanitizeStudentForPortal(student) {
  if (!student) return null;
  const { admin_notes, fee_discount, ...publicProfile } = student;
  const marks = db.prepare('SELECT * FROM marks WHERE student_id = ? ORDER BY term, id').all(student.id);
  const fee_payments = db
    .prepare("SELECT id, amount, payment_date, payment_mode, receipt_no, remarks FROM fee_payments WHERE student_id = ? AND approval_status = 'Approved' ORDER BY payment_date DESC, id DESC")
    .all(student.id);
  const recent_attendance = db
    .prepare('SELECT attendance_date, status, marked_by FROM attendance_logs WHERE student_id = ? ORDER BY attendance_date DESC LIMIT 12')
    .all(student.id);
  const pending_fee = Math.max(0, Number(student.total_fee || 0) - Number(student.paid_fee || 0));
  return {
    ...publicProfile,
    pending_fee,
    marks,
    fee_payments,
    recent_attendance
  };
}

// ==================== PUBLIC SITE INFO ====================
app.get('/api/site-info', (req, res) => {
  const branches = db.prepare('SELECT * FROM branches ORDER BY id').all();
  const trustees = db.prepare("SELECT * FROM leadership WHERE category = 'trustee' ORDER BY display_order, id").all();
  const management = db.prepare("SELECT * FROM leadership WHERE category = 'management' ORDER BY display_order, id").all();
  const studentCount = db.prepare('SELECT COUNT(*) AS count FROM students').get().count;

  res.json({
    schoolName: 'Little Bud Pre-School',
    tagline: 'No-1 Pre-School Chain Ahmedabad',
    affiliationNumber: 'GJ/AHM/U/2025/0462',
    affiliationTitle: 'Gujarat State Pre-Primary Affiliation Number: GJ/AHM/U/2025/0462',
    branches,
    trustees,
    management,
    stats: {
      totalBranches: branches.length,
      totalStudents: studentCount,
      programsCount: 4,
      yearsExcellence: '10+'
    }
  });
});

// ==================== ENQUIRIES ====================
app.post('/api/enquiries', (req, res) => {
  const { parent_name, child_name, child_age = '', program = 'Play Group', branch_name = 'Naroda', reason = 'New Admission', phone, email = '', message = '' } = req.body;
  if (!parent_name || !child_name || !phone) {
    return res.status(400).json({ error: 'Parent name, child name, and phone number are required.' });
  }
  const result = db
    .prepare('INSERT INTO enquiries (parent_name, child_name, child_age, program, branch_name, reason, phone, email, message) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run(parent_name, child_name, child_age, program, branch_name, reason, phone, email, message);
  res.status(201).json({ id: result.lastInsertRowid, message: 'Thank you! Your enquiry has been received.' });
});

// ==================== STUDENT PORTAL ====================
app.post('/api/student/login', (req, res) => {
  const { unique_id, dob } = req.body;
  if (!unique_id) {
    return res.status(400).json({ error: 'Please enter your Unique Student ID.' });
  }
  const cleanId = String(unique_id).trim().toUpperCase();
  const student = db.prepare('SELECT * FROM students WHERE UPPER(unique_id) = ?').get(cleanId);
  if (!student) {
    return res.status(404).json({ error: `No student found with ID "${cleanId}".` });
  }
  if (dob && student.dob !== dob.trim()) {
    return res.status(401).json({ error: 'Date of Birth does not match our records.' });
  }
  res.json(sanitizeStudentForPortal(student));
});

app.get('/api/student/profile/:uniqueId', (req, res) => {
  const cleanId = String(req.params.uniqueId).trim().toUpperCase();
  const student = db.prepare('SELECT * FROM students WHERE UPPER(unique_id) = ?').get(cleanId);
  if (!student) {
    return res.status(404).json({ error: 'Student not found.' });
  }
  res.json(sanitizeStudentForPortal(student));
});

// ==================== ROLE-BASED ADMIN / STAFF AUTH ====================
app.post('/api/admin/login', (req, res) => {
  const { mode = 'trustee', username = '', password = '' } = req.body;

  if (mode === 'trustee') {
    if (password !== ADMIN_PASSWORD) {
      return res.status(401).json({ error: 'Invalid Trustee password.' });
    }
    const token = crypto.randomBytes(24).toString('hex');
    const session = {
      role: 'trustee',
      name: 'Board of Trustees (Super Admin)',
      branch_name: 'ALL',
      staff_id: null,
      permissions: {
        can_register_students: true,
        can_take_attendance: true,
        can_enter_marks: true,
        can_manage_fees: true
      }
    };
    activeSessions.set(token, session);
    return res.json({ token, session });
  }

  // Staff login (Center Head / Branch Admin / Teacher)
  const cleanUser = String(username).trim().toLowerCase();
  const staff = db.prepare('SELECT * FROM staff_users WHERE LOWER(username) = ?').get(cleanUser);
  if (!staff || staff.password !== password) {
    return res.status(401).json({ error: 'Invalid username or PIN/password.' });
  }
  if (staff.is_authorized !== 1) {
    return res.status(403).json({
      error: `Access for ${staff.name} (${staff.role} - ${staff.branch_name}) is currently NOT authorized by Trustee/Center Head.`
    });
  }

  const token = crypto.randomBytes(24).toString('hex');
  const session = {
    role: staff.role,
    name: staff.name,
    branch_name: staff.branch_name,
    staff_id: staff.id,
    permissions: {
      can_register_students: Boolean(staff.can_register_students),
      can_take_attendance: Boolean(staff.can_take_attendance),
      can_enter_marks: Boolean(staff.can_enter_marks),
      can_manage_fees: Boolean(staff.can_manage_fees)
    }
  };
  activeSessions.set(token, session);
  res.json({ token, session });
});

app.get('/api/admin/me', requireAuth, (req, res) => {
  res.json({ session: req.session });
});

// ==================== ADMIN DASHBOARD & STUDENTS ====================
app.get('/api/admin/dashboard', requireAuth, (req, res) => {
  const isTrustee = req.session.role === 'trustee';
  const students = isTrustee
    ? db.prepare('SELECT * FROM students ORDER BY id DESC').all()
    : db.prepare('SELECT * FROM students WHERE branch_name = ? ORDER BY id DESC').all(req.session.branch_name);
  const enquiries = isTrustee
    ? db.prepare('SELECT * FROM enquiries ORDER BY id DESC').all()
    : db.prepare('SELECT * FROM enquiries WHERE branch_name = ? ORDER BY id DESC').all(req.session.branch_name);
  const branches = db.prepare('SELECT * FROM branches ORDER BY id').all();

  let totalFee = 0;
  let totalPaid = 0;
  for (const s of students) {
    totalFee += Number(s.total_fee || 0);
    totalPaid += Number(s.paid_fee || 0);
  }
  const totalPending = Math.max(0, totalFee - totalPaid);

  const branchMap = new Map();
  for (const s of students) {
    const cur = branchMap.get(s.branch_name) || { count: 0, totalFee: 0, paidFee: 0, pendingFee: 0 };
    const tFee = Number(s.total_fee || 0);
    const pFee = Number(s.paid_fee || 0);
    cur.count += 1;
    cur.totalFee += tFee;
    cur.paidFee += pFee;
    cur.pendingFee += Math.max(0, tFee - pFee);
    branchMap.set(s.branch_name, cur);
  }
  const targetBranches = isTrustee ? branches : branches.filter((b) => b.name === req.session.branch_name);
  const branchCounts = targetBranches.map((b) => {
    const stats = branchMap.get(b.name) || { count: 0, totalFee: 0, paidFee: 0, pendingFee: 0 };
    return {
      name: b.name,
      ...stats
    };
  });

  res.json({
    summary: {
      totalStudents: students.length,
      totalBranches: isTrustee ? branches.length : 1,
      totalFee,
      totalPaid,
      totalPending,
      newEnquiries: enquiries.filter((e) => e.status === 'New').length
    },
    branchCounts,
    recentEnquiries: enquiries.slice(0, 5)
  });
});

app.get('/api/admin/students', requireAuth, (req, res) => {
  const isTrustee = req.session.role === 'trustee';
  const students = isTrustee
    ? db.prepare('SELECT * FROM students ORDER BY id DESC').all()
    : db.prepare('SELECT * FROM students WHERE branch_name = ? ORDER BY id DESC').all(req.session.branch_name);
  const enriched = students.map((s) => {
    const marks = db.prepare('SELECT * FROM marks WHERE student_id = ? ORDER BY term, id').all(s.id);
    const fee_payments = db.prepare('SELECT * FROM fee_payments WHERE student_id = ? ORDER BY payment_date DESC, id DESC').all(s.id);
    return {
      ...s,
      pending_fee: Math.max(0, Number(s.total_fee || 0) - Number(s.paid_fee || 0)),
      marks,
      fee_payments
    };
  });
  res.json(enriched);
});

app.post('/api/admin/students', requireAuth, (req, res) => {
  if (!req.session.permissions.can_register_students) {
    return res.status(403).json({ error: 'You do not have permission to register students.' });
  }
  const isTrustee = req.session.role === 'trustee';
  const {
    unique_id,
    name,
    dob,
    gender = 'Male',
    class_name = 'Play Group',
    branch_name = 'Naroda',
    roll_no = '',
    parent_name,
    parent_phone,
    parent_email = '',
    address = '',
    blood_group = '',
    attendance_pct = 95,
    total_fee = 25000,
    paid_fee = 0,
    fee_discount = 0,
    teacher_remarks = '',
    admin_notes = ''
  } = req.body;

  if (!name || !dob || !parent_name || !parent_phone) {
    return res.status(400).json({ error: 'Student name, DOB, parent name, and parent phone are required.' });
  }

  const assignedBranch = isTrustee ? branch_name : req.session.branch_name;
  const finalId = unique_id && unique_id.trim() ? unique_id.trim().toUpperCase() : generateUniqueStudentId();

  try {
    const result = db
      .prepare(`
        INSERT INTO students (
          unique_id, name, dob, gender, class_name, branch_name, roll_no,
          parent_name, parent_phone, parent_email, address, blood_group,
          attendance_pct, total_fee, paid_fee, fee_discount, teacher_remarks, admin_notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        finalId, name, dob, gender, class_name, assignedBranch, roll_no,
        parent_name, parent_phone, parent_email, address, blood_group,
        Number(attendance_pct), Number(total_fee), Number(paid_fee), Number(fee_discount), teacher_remarks, admin_notes
      );

    if (Number(paid_fee) > 0) {
      const receiptNo = `REC-${new Date().getFullYear()}-${String(result.lastInsertRowid).padStart(3, '0')}`;
      db.prepare(
        'INSERT INTO fee_payments (student_id, branch_name, amount, payment_date, payment_mode, receipt_no, remarks, recorded_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      ).run(result.lastInsertRowid, assignedBranch, Number(paid_fee), new Date().toISOString().slice(0, 10), 'Cash/UPI', receiptNo, 'Initial Admission Fee', `${req.session.name} (${req.session.role})`);
    }

    const created = db.prepare('SELECT * FROM students WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ ...created, pending_fee: Math.max(0, created.total_fee - created.paid_fee), marks: [], fee_payments: [] });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/admin/students/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM students WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Student not found' });
  if (req.session.role !== 'trustee' && existing.branch_name !== req.session.branch_name) {
    return res.status(403).json({ error: 'Cannot edit student from another branch.' });
  }

  const fields = [
    'name', 'dob', 'gender', 'class_name', 'branch_name', 'roll_no',
    'parent_name', 'parent_phone', 'parent_email', 'address', 'blood_group',
    'attendance_pct', 'total_fee', 'fee_discount', 'teacher_remarks', 'admin_notes'
  ];
  const updated = { ...existing };
  for (const f of fields) {
    if (req.body[f] !== undefined) updated[f] = req.body[f];
  }
  if (req.session.role !== 'trustee') {
    updated.branch_name = existing.branch_name;
  }

  db.prepare(`
    UPDATE students SET
      name = ?, dob = ?, gender = ?, class_name = ?, branch_name = ?, roll_no = ?,
      parent_name = ?, parent_phone = ?, parent_email = ?, address = ?, blood_group = ?,
      attendance_pct = ?, total_fee = ?, fee_discount = ?, teacher_remarks = ?, admin_notes = ?
    WHERE id = ?
  `).run(
    updated.name, updated.dob, updated.gender, updated.class_name, updated.branch_name, updated.roll_no,
    updated.parent_name, updated.parent_phone, updated.parent_email, updated.address, updated.blood_group,
    Number(updated.attendance_pct), Number(updated.total_fee), Number(updated.fee_discount || 0), updated.teacher_remarks, updated.admin_notes, id
  );

  res.json({ message: 'Student updated successfully' });
});

app.delete('/api/admin/students/:id', requireAuth, requireTrustee, (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM students WHERE id = ?').run(id);
  res.json({ message: 'Student deleted' });
});

// ==================== DAILY ATTENDANCE ====================
app.get('/api/admin/attendance', requireAuth, (req, res) => {
  const date = req.query.date || new Date().toISOString().slice(0, 10);
  const isTrustee = req.session.role === 'trustee';
  const branchFilter = isTrustee ? req.query.branch || 'ALL' : req.session.branch_name;
  const classFilter = req.query.class_name || 'ALL';

  let query = 'SELECT id, unique_id, name, class_name, branch_name, attendance_pct FROM students WHERE 1=1';
  const params = [];
  if (branchFilter !== 'ALL') {
    query += ' AND branch_name = ?';
    params.push(branchFilter);
  }
  if (classFilter !== 'ALL') {
    query += ' AND class_name = ?';
    params.push(classFilter);
  }
  query += ' ORDER BY branch_name, class_name, name';

  const students = db.prepare(query).all(...params);

  const logs = db.prepare('SELECT student_id, status, marked_by FROM attendance_logs WHERE attendance_date = ?').all(date);
  const logMap = new Map(logs.map((l) => [l.student_id, l]));

  const rows = students.map((s) => ({
    ...s,
    status: logMap.get(s.id)?.status || 'Present',
    marked_by: logMap.get(s.id)?.marked_by || null
  }));
  res.json({ date, rows });
});

app.post('/api/admin/attendance', requireAuth, (req, res) => {
  if (!req.session.permissions.can_take_attendance) {
    return res.status(403).json({ error: 'You do not have permission to take attendance.' });
  }
  const { date, records = [] } = req.body;
  if (!date || !Array.isArray(records)) {
    return res.status(400).json({ error: 'Date and attendance records are required.' });
  }

  const upsert = db.prepare(`
    INSERT INTO attendance_logs (student_id, branch_name, attendance_date, status, marked_by)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(student_id, attendance_date)
    DO UPDATE SET status = excluded.status, marked_by = excluded.marked_by
  `);

  for (const r of records) {
    const stu = db.prepare('SELECT id, branch_name FROM students WHERE id = ?').get(Number(r.student_id));
    if (!stu) continue;
    if (req.session.role !== 'trustee' && stu.branch_name !== req.session.branch_name) continue;

    upsert.run(stu.id, stu.branch_name, date, r.status || 'Present', req.session.name);

    const stats = db
      .prepare("SELECT COUNT(*) AS total, SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) AS present_cnt FROM attendance_logs WHERE student_id = ?")
      .get(stu.id);
    if (stats.total > 0) {
      const pct = Math.round((Number(stats.present_cnt) / Number(stats.total)) * 1000) / 10;
      db.prepare('UPDATE students SET attendance_pct = ? WHERE id = ?').run(pct, stu.id);
    }
  }

  res.json({ message: `Attendance saved for ${date}` });
});

app.get('/api/admin/attendance/export', requireAuth, async (req, res) => {
  const month = req.query.month || new Date().toISOString().slice(0, 7); // YYYY-MM
  const [yrStr, moStr] = month.split('-');
  const year = Number(yrStr) || new Date().getFullYear();
  const monthNum = Number(moStr) || new Date().getMonth() + 1;
  const daysInMonth = new Date(year, monthNum, 0).getDate();

  const isTrustee = req.session.role === 'trustee';
  const branchFilter = isTrustee ? req.query.branch || 'ALL' : req.session.branch_name;
  const classFilter = req.query.class_name || 'ALL';

  let query = 'SELECT id, unique_id, name, class_name, branch_name FROM students WHERE 1=1';
  const params = [];
  if (branchFilter !== 'ALL') {
    query += ' AND branch_name = ?';
    params.push(branchFilter);
  }
  if (classFilter !== 'ALL') {
    query += ' AND class_name = ?';
    params.push(classFilter);
  }
  query += ' ORDER BY branch_name, class_name, name';
  const students = db.prepare(query).all(...params);

  const logs = db
    .prepare('SELECT student_id, attendance_date, status FROM attendance_logs WHERE attendance_date LIKE ?')
    .all(`${month}-%`);
  const logMap = new Map();
  for (const l of logs) {
    logMap.set(`${l.student_id}_${l.attendance_date}`, l.status);
  }

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(`Attendance ${month}`, {
    views: [{ state: 'frozen', xSplit: 5, ySplit: 3 }]
  });

  const totalCols = 5 + daysInMonth + 4;
  const monthLabel = new Date(year, monthNum - 1, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' });

  // Row 1: Main Title Banner
  sheet.mergeCells(1, 1, 1, totalCols);
  const titleCell = sheet.getCell(1, 1);
  titleCell.value = `LITTLE BUD PRE-SCHOOL — MONTHLY ATTENDANCE REGISTER (${monthLabel.toUpperCase()})`;
  titleCell.font = { name: 'Calibri', size: 15, bold: true, color: { argb: 'FFFFFFFF' } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1A237E' } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
  sheet.getRow(1).height = 30;

  // Row 2: Subtitle Banner
  sheet.mergeCells(2, 1, 2, totalCols);
  const subCell = sheet.getCell(2, 1);
  subCell.value = `Branch: ${branchFilter === 'ALL' ? 'All Branches' : branchFilter}  |  Class: ${classFilter === 'ALL' ? 'All Classes' : classFilter}  |  Managed by Devendu-Narayan Trust (Reg. No. E/24227/Ahmedabad)`;
  subCell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
  subCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE91E63' } };
  subCell.alignment = { vertical: 'middle', horizontal: 'center' };
  sheet.getRow(2).height = 22;

  // Row 3: Headers
  const headers = ['Sr.', 'Unique ID', 'Student Name', 'Class', 'Branch'];
  for (let d = 1; d <= daysInMonth; d++) {
    headers.push(String(d).padStart(2, '0'));
  }
  headers.push('Present', 'Absent', 'Leave', 'Att. %');

  const headerRow = sheet.getRow(3);
  headerRow.height = 24;
  headers.forEach((h, i) => {
    const cell = headerRow.getCell(i + 1);
    cell.value = h;
    cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF1A237E' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFB300' } };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    cell.border = {
      top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      bottom: { style: 'medium', color: { argb: 'FF1A237E' } },
      left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      right: { style: 'thin', color: { argb: 'FFCBD5E1' } }
    };
  });

  // Column widths
  sheet.getColumn(1).width = 5;
  sheet.getColumn(2).width = 16;
  sheet.getColumn(3).width = 22;
  sheet.getColumn(4).width = 12;
  sheet.getColumn(5).width = 22;
  for (let d = 1; d <= daysInMonth; d++) sheet.getColumn(5 + d).width = 4.2;
  sheet.getColumn(5 + daysInMonth + 1).width = 9;
  sheet.getColumn(5 + daysInMonth + 2).width = 9;
  sheet.getColumn(5 + daysInMonth + 3).width = 8;
  sheet.getColumn(5 + daysInMonth + 4).width = 9;

  // Data Rows
  students.forEach((s, idx) => {
    const rowNum = 4 + idx;
    const row = sheet.getRow(rowNum);
    row.height = 20;
    const rowBg = idx % 2 === 0 ? 'FFFFFBF2' : 'FFFFFFFF';

    const baseVals = [idx + 1, s.unique_id, s.name, s.class_name, s.branch_name];
    baseVals.forEach((val, i) => {
      const c = row.getCell(i + 1);
      c.value = val;
      c.font = { name: 'Calibri', size: 10, bold: i === 1 || i === 2, color: { argb: 'FF1E293B' } };
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: rowBg } };
      c.alignment = { vertical: 'middle', horizontal: i === 2 || i === 4 ? 'left' : 'center' };
      c.border = {
        top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        right: { style: 'thin', color: { argb: 'FFE2E8F0' } }
      };
    });

    let pCount = 0;
    let aCount = 0;
    let lCount = 0;

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${month}-${String(d).padStart(2, '0')}`;
      const st = logMap.get(`${s.id}_${dateStr}`);
      const c = row.getCell(5 + d);
      c.alignment = { vertical: 'middle', horizontal: 'center' };
      c.border = {
        top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        right: { style: 'thin', color: { argb: 'FFE2E8F0' } }
      };

      if (st === 'Present') {
        pCount++;
        c.value = 'P';
        c.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF166534' } };
        c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDCFCE7' } };
      } else if (st === 'Absent') {
        aCount++;
        c.value = 'A';
        c.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF991B1B' } };
        c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEE2E2' } };
      } else if (st === 'Leave') {
        lCount++;
        c.value = 'L';
        c.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF92400E' } };
        c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF3C7' } };
      } else {
        c.value = '-';
        c.font = { name: 'Calibri', size: 10, color: { argb: 'FF94A3B8' } };
        c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: rowBg } };
      }
    }

    const totalMarked = pCount + aCount + lCount;
    const pct = totalMarked > 0 ? Math.round((pCount / totalMarked) * 100) : 0;

    const summaryCells = [
      { val: pCount, bg: 'FFDCFCE7', fg: 'FF166534' },
      { val: aCount, bg: 'FFFEE2E2', fg: 'FF991B1B' },
      { val: lCount, bg: 'FFFEF3C7', fg: 'FF92400E' },
      { val: `${pct}%`, bg: 'FFE0F2FE', fg: 'FF0369A1' }
    ];
    summaryCells.forEach((sc, i) => {
      const c = row.getCell(5 + daysInMonth + i + 1);
      c.value = sc.val;
      c.font = { name: 'Calibri', size: 10, bold: true, color: { argb: sc.fg } };
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: sc.bg } };
      c.alignment = { vertical: 'middle', horizontal: 'center' };
      c.border = {
        top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        right: { style: 'thin', color: { argb: 'FFE2E8F0' } }
      };
    });
  });

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="LittleBud_Attendance_${month}.xlsx"`);
  await workbook.xlsx.write(res);
  res.end();
});

// ==================== ADMIN MARKS ====================
app.post('/api/admin/students/:id/marks', requireAuth, (req, res) => {
  if (!req.session.permissions.can_enter_marks) {
    return res.status(403).json({ error: 'You do not have permission to enter marks.' });
  }
  const studentId = Number(req.params.id);
  const stu = db.prepare('SELECT id, branch_name FROM students WHERE id = ?').get(studentId);
  if (!stu) return res.status(404).json({ error: 'Student not found' });
  if (req.session.role !== 'trustee' && stu.branch_name !== req.session.branch_name) {
    return res.status(403).json({ error: 'Cannot edit marks for another branch.' });
  }

  const { term = 'Term 1', subject, max_marks = 100, obtained_marks, grade, remarks = '' } = req.body;
  if (!subject || obtained_marks === undefined) {
    return res.status(400).json({ error: 'Subject and obtained marks are required.' });
  }
  const pct = (Number(obtained_marks) / Number(max_marks || 100)) * 100;
  const computedGrade = grade || (pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B+' : pct >= 60 ? 'B' : 'C');

  const existing = db.prepare('SELECT id FROM marks WHERE student_id = ? AND term = ? AND subject = ?').get(studentId, term, subject);
  if (existing) {
    db.prepare(
      "UPDATE marks SET max_marks = ?, obtained_marks = ?, grade = ?, remarks = ?, updated_at = datetime('now') WHERE id = ?"
    ).run(Number(max_marks), Number(obtained_marks), computedGrade, remarks, existing.id);
  } else {
    db.prepare(
      'INSERT INTO marks (student_id, term, subject, max_marks, obtained_marks, grade, remarks) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(studentId, term, subject, Number(max_marks), Number(obtained_marks), computedGrade, remarks);
  }
  res.status(201).json({ message: 'Marks saved successfully' });
});

app.delete('/api/admin/marks/:markId', requireAuth, (req, res) => {
  db.prepare('DELETE FROM marks WHERE id = ?').run(Number(req.params.markId));
  res.json({ message: 'Mark entry deleted' });
});

// ==================== ADMIN FEES & TRUSTEE APPROVAL WORKFLOW ====================
app.post('/api/admin/students/:id/fees', requireAuth, (req, res) => {
  const studentId = Number(req.params.id);
  const stu = db.prepare('SELECT id, name, branch_name, total_fee, paid_fee FROM students WHERE id = ?').get(studentId);
  if (!stu) return res.status(404).json({ error: 'Student not found' });
  if (req.session.role !== 'trustee' && stu.branch_name !== req.session.branch_name) {
    return res.status(403).json({ error: 'Cannot record fees for another branch.' });
  }

  const { amount, payment_date, payment_mode = 'UPI', receipt_no, remarks = '' } = req.body;
  const numAmount = Number(amount);
  if (!numAmount || numAmount <= 0) {
    return res.status(400).json({ error: 'Valid positive fee amount is required.' });
  }

  const pendingReviewSum = db
    .prepare("SELECT COALESCE(SUM(amount), 0) AS total FROM fee_payments WHERE student_id = ? AND approval_status = 'Pending Review'")
    .get(studentId).total;
  const officialPending = Math.max(0, Number(stu.total_fee || 0) - Number(stu.paid_fee || 0));
  const availableToSubmit = Math.max(0, officialPending - Number(pendingReviewSum || 0));

  if (numAmount > availableToSubmit) {
    return res.status(400).json({
      error: `Cannot submit ₹${numAmount}. Remaining balance (after pending reviews) for ${stu.name} is ₹${availableToSubmit}.`
    });
  }

  const dateStr = payment_date || new Date().toISOString().slice(0, 10);
  const finalReceipt = receipt_no && receipt_no.trim()
    ? receipt_no.trim()
    : `REC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const recordedBy = `${req.session.name} (${req.session.role})`;
  const isTrustee = req.session.role === 'trustee';
  const approvalStatus = isTrustee ? 'Approved' : 'Pending Review';

  db.prepare(
    'INSERT INTO fee_payments (student_id, branch_name, amount, payment_date, payment_mode, receipt_no, remarks, recorded_by, approval_status, approved_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(
    studentId,
    stu.branch_name,
    numAmount,
    dateStr,
    payment_mode,
    finalReceipt,
    remarks,
    recordedBy,
    approvalStatus,
    isTrustee ? 'Trustee' : ''
  );

  let totalPaid = Number(stu.paid_fee || 0);
  if (isTrustee) {
    totalPaid = db
      .prepare("SELECT COALESCE(SUM(amount), 0) AS total FROM fee_payments WHERE student_id = ? AND approval_status = 'Approved'")
      .get(studentId).total;
    db.prepare('UPDATE students SET paid_fee = ? WHERE id = ?').run(totalPaid, studentId);
  }

  const expectedBalance = Math.max(0, Number(stu.total_fee || 0) - totalPaid - (isTrustee ? 0 : Number(pendingReviewSum) + numAmount));

  res.status(201).json({
    message: isTrustee
      ? `Fee approved & updated! Receipt: ${finalReceipt}`
      : `Fee entry (₹${numAmount}) sent to Trustee for Review! Expected balance after approval: ₹${expectedBalance}`,
    approval_status: approvalStatus,
    paid_fee: totalPaid,
    expected_balance: expectedBalance,
    receipt_no: finalReceipt
  });
});

app.put('/api/admin/fees/:paymentId/approve', requireAuth, requireTrustee, (req, res) => {
  const paymentId = Number(req.params.paymentId);
  const { action = 'Approved' } = req.body;
  if (!['Approved', 'Rejected'].includes(action)) {
    return res.status(400).json({ error: 'Invalid action' });
  }
  const payment = db.prepare('SELECT * FROM fee_payments WHERE id = ?').get(paymentId);
  if (!payment) return res.status(404).json({ error: 'Payment record not found' });

  db.prepare('UPDATE fee_payments SET approval_status = ?, approved_by = ? WHERE id = ?').run(
    action,
    req.session.name,
    paymentId
  );

  const totalPaid = db
    .prepare("SELECT COALESCE(SUM(amount), 0) AS total FROM fee_payments WHERE student_id = ? AND approval_status = 'Approved'")
    .get(payment.student_id).total;
  db.prepare('UPDATE students SET paid_fee = ? WHERE id = ?').run(totalPaid, payment.student_id);

  res.json({ message: `Payment ${action}! Student & Branch portals updated.`, paid_fee: totalPaid });
});

app.get('/api/admin/fee-alerts', requireAuth, (req, res) => {
  const isTrustee = req.session.role === 'trustee';
  const query = `
    SELECT
      fp.id, fp.amount, fp.payment_date, fp.payment_mode, fp.receipt_no, fp.remarks,
      fp.recorded_by, fp.approval_status, fp.approved_by, fp.created_at,
      s.unique_id, s.name AS student_name, s.class_name, s.branch_name, s.total_fee, s.paid_fee
    FROM fee_payments fp
    JOIN students s ON s.id = fp.student_id
    ${isTrustee ? '' : 'WHERE s.branch_name = ?'}
    ORDER BY CASE WHEN fp.approval_status = 'Pending Review' THEN 0 ELSE 1 END, fp.id DESC
    LIMIT 100
  `;
  const rows = isTrustee ? db.prepare(query).all() : db.prepare(query).all(req.session.branch_name);
  res.json(rows);
});

// ==================== BULK CSV / EXCEL IMPORT (TRUSTEE) ====================
app.post('/api/admin/students/bulk-import', requireAuth, requireTrustee, (req, res) => {
  const { rows = [] } = req.body;
  if (!Array.isArray(rows) || rows.length === 0) {
    return res.status(400).json({ error: 'No student rows provided.' });
  }
  const insertStu = db.prepare(`
    INSERT INTO students (
      unique_id, name, dob, gender, class_name, branch_name, roll_no,
      parent_name, parent_phone, total_fee, paid_fee, teacher_remarks, admin_notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertPay = db.prepare(
    "INSERT INTO fee_payments (student_id, branch_name, amount, payment_date, payment_mode, receipt_no, remarks, recorded_by, approval_status, approved_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Approved', 'Trustee')"
  );

  let imported = 0;
  for (const r of rows) {
    if (!r.name || !r.parent_name || !r.parent_phone) continue;
    const uid = r.unique_id && r.unique_id.trim() ? r.unique_id.trim().toUpperCase() : generateUniqueStudentId();
    const totalFee = Number(r.total_fee || 24000);
    const paidFee = Math.min(totalFee, Math.max(0, Number(r.paid_fee || 0)));
    const validClasses = ['Play Group', 'Nursery', 'Junior KG', 'Senior KG'];
    const cls = validClasses.includes(r.class_name) ? r.class_name : 'Play Group';
    try {
      const resStu = insertStu.run(
        uid,
        r.name.trim(),
        r.dob || '2021-01-01',
        r.gender || 'Male',
        cls,
        r.branch_name || 'New Naroda',
        r.roll_no || '',
        r.parent_name.trim(),
        String(r.parent_phone).trim(),
        totalFee,
        paidFee,
        r.teacher_remarks || '',
        'Imported from Excel/CSV'
      );
      if (paidFee > 0) {
        insertPay.run(
          resStu.lastInsertRowid,
          r.branch_name || 'New Naroda',
          paidFee,
          new Date().toISOString().slice(0, 10),
          'Opening Balance',
          `IMP-${uid}`,
          'Initial Paid Fee (Excel Import)',
          'Trustee'
        );
      }
      imported++;
    } catch {
      // Skip duplicate unique_id
    }
  }
  res.status(201).json({ imported, message: `Successfully imported ${imported} students!` });
});

// ==================== STAFF AUTHORIZATION (TRUSTEE & CENTER HEAD) ====================
app.get('/api/admin/staff', requireAuth, (req, res) => {
  if (req.session.role === 'trustee') {
    return res.json(db.prepare('SELECT * FROM staff_users ORDER BY branch_name, role, id DESC').all());
  }
  if (req.session.role === 'Center Head' || req.session.role === 'Branch Admin') {
    return res.json(
      db.prepare('SELECT * FROM staff_users WHERE branch_name = ? ORDER BY role, id DESC').all(req.session.branch_name)
    );
  }
  return res.status(403).json({ error: 'Only Trustee or Center Head can view staff authorization.' });
});

app.post('/api/admin/staff', requireAuth, (req, res) => {
  const isTrustee = req.session.role === 'trustee';
  const isCenterHead = req.session.role === 'Center Head' || req.session.role === 'Branch Admin';
  if (!isTrustee && !isCenterHead) {
    return res.status(403).json({ error: 'Only Trustee or Center Head can authorize staff.' });
  }

  const {
    name,
    role = 'Teacher',
    branch_name = 'Naroda',
    username,
    password = '1234',
    phone = '',
    is_authorized = 1,
    can_register_students = 1,
    can_take_attendance = 1,
    can_enter_marks = 1,
    can_manage_fees = 0
  } = req.body;

  if (!name || !username || !password) {
    return res.status(400).json({ error: 'Name, username, and PIN/password are required.' });
  }

  const finalRole = isTrustee ? role : 'Teacher';
  const finalBranch = isTrustee ? branch_name : req.session.branch_name;

  try {
    const result = db
      .prepare(`
        INSERT INTO staff_users (
          name, role, branch_name, username, password, phone,
          is_authorized, can_register_students, can_take_attendance, can_enter_marks, can_manage_fees, authorized_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        name,
        finalRole,
        finalBranch,
        String(username).trim().toLowerCase(),
        password,
        phone,
        is_authorized ? 1 : 0,
        can_register_students ? 1 : 0,
        can_take_attendance ? 1 : 0,
        can_enter_marks ? 1 : 0,
        can_manage_fees ? 1 : 0,
        req.session.name
      );
    res.status(201).json({ id: result.lastInsertRowid, message: 'Staff member added & authorized' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/admin/staff/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM staff_users WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Staff member not found' });

  const isTrustee = req.session.role === 'trustee';
  const isCenterHead = req.session.role === 'Center Head' || req.session.role === 'Branch Admin';
  if (!isTrustee && !(isCenterHead && existing.branch_name === req.session.branch_name && existing.role === 'Teacher')) {
    return res.status(403).json({ error: 'Not allowed to modify this staff member.' });
  }

  const {
    is_authorized,
    can_register_students,
    can_take_attendance,
    can_enter_marks,
    can_manage_fees
  } = req.body;

  db.prepare(`
    UPDATE staff_users SET
      is_authorized = ?,
      can_register_students = ?,
      can_take_attendance = ?,
      can_enter_marks = ?,
      can_manage_fees = ?
    WHERE id = ?
  `).run(
    is_authorized !== undefined ? (is_authorized ? 1 : 0) : existing.is_authorized,
    can_register_students !== undefined ? (can_register_students ? 1 : 0) : existing.can_register_students,
    can_take_attendance !== undefined ? (can_take_attendance ? 1 : 0) : existing.can_take_attendance,
    can_enter_marks !== undefined ? (can_enter_marks ? 1 : 0) : existing.can_enter_marks,
    can_manage_fees !== undefined ? (can_manage_fees ? 1 : 0) : existing.can_manage_fees,
    id
  );
  res.json({ message: 'Staff authorization updated' });
});

app.delete('/api/admin/staff/:id', requireAuth, requireTrustee, (req, res) => {
  db.prepare('DELETE FROM staff_users WHERE id = ?').run(Number(req.params.id));
  res.json({ message: 'Staff removed' });
});

// ==================== ADMIN BRANCHES, LEADERSHIP & ENQUIRIES ====================
app.post('/api/admin/branches', requireAuth, requireTrustee, (req, res) => {
  const { name, code, address = '', phone = '', head_name = '', timings = '8:30 AM - 1:00 PM', color = '#E91E63' } = req.body;
  if (!name || !code) {
    return res.status(400).json({ error: 'Branch name and code are required.' });
  }
  try {
    const result = db
      .prepare('INSERT INTO branches (name, code, address, phone, head_name, timings, capacity, color) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .run(name.trim(), code.trim().toUpperCase(), address, phone, head_name, timings, 120, color);
    res.status(201).json({ id: result.lastInsertRowid, message: 'New branch added' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/admin/branches/:id', requireAuth, requireTrustee, (req, res) => {
  const id = Number(req.params.id);
  const { address, phone, head_name, timings } = req.body;
  const existing = db.prepare('SELECT * FROM branches WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Branch not found' });

  db.prepare('UPDATE branches SET address = ?, phone = ?, head_name = ?, timings = ? WHERE id = ?').run(
    address ?? existing.address,
    phone ?? existing.phone,
    head_name ?? existing.head_name,
    timings ?? existing.timings,
    id
  );
  res.json({ message: 'Branch updated' });
});

app.post('/api/admin/leadership', requireAuth, requireTrustee, (req, res) => {
  const { category = 'trustee', name, role, qualification = '', bio = '', phone = '', email = '', accent_color = '#E91E63' } = req.body;
  if (!name || !role) return res.status(400).json({ error: 'Name and role are required.' });
  const result = db
    .prepare('INSERT INTO leadership (category, name, role, qualification, bio, phone, email, accent_color) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .run(category, name, role, qualification, bio, phone, email, accent_color);
  res.status(201).json({ id: result.lastInsertRowid });
});

app.put('/api/admin/leadership/:id', requireAuth, requireTrustee, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM leadership WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Record not found' });
  const { name, role, qualification, bio, phone, email } = req.body;
  db.prepare('UPDATE leadership SET name = ?, role = ?, qualification = ?, bio = ?, phone = ?, email = ? WHERE id = ?').run(
    name ?? existing.name,
    role ?? existing.role,
    qualification ?? existing.qualification,
    bio ?? existing.bio,
    phone ?? existing.phone,
    email ?? existing.email,
    id
  );
  res.json({ message: 'Leadership profile updated' });
});

app.delete('/api/admin/leadership/:id', requireAuth, requireTrustee, (req, res) => {
  db.prepare('DELETE FROM leadership WHERE id = ?').run(Number(req.params.id));
  res.json({ message: 'Removed' });
});

app.get('/api/admin/enquiries', requireAuth, (req, res) => {
  const isTrustee = req.session.role === 'trustee';
  const rows = isTrustee
    ? db.prepare('SELECT * FROM enquiries ORDER BY id DESC').all()
    : db.prepare('SELECT * FROM enquiries WHERE branch_name = ? ORDER BY id DESC').all(req.session.branch_name);
  res.json(rows);
});

app.put('/api/admin/enquiries/:id', requireAuth, (req, res) => {
  const { status } = req.body;
  db.prepare('UPDATE enquiries SET status = ? WHERE id = ?').run(status, Number(req.params.id));
  res.json({ message: 'Enquiry status updated' });
});

// ==================== ACTIVITY & DAY CELEBRATION GALLERY ====================
app.get('/api/gallery', (req, res) => {
  const rows = db.prepare('SELECT * FROM gallery_items ORDER BY id DESC').all();
  res.json(rows);
});

app.post('/api/admin/gallery', requireAuth, (req, res) => {
  const {
    title,
    category = 'Annual Function',
    branch_name = 'All Branches',
    event_date = new Date().toISOString().slice(0, 10),
    description = '',
    image_base64,
    image_url
  } = req.body;

  if (!title || (!image_base64 && !image_url)) {
    return res.status(400).json({ error: 'Title and photo are required.' });
  }

  let finalUrl = image_url || '';
  if (image_base64) {
    const match = String(image_base64).match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,(.+)$/i);
    if (!match) {
      return res.status(400).json({ error: 'Invalid image format. Please upload PNG, JPG, or WEBP.' });
    }
    const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
    const uploadDir = path.join(__dirname, '..', 'public', 'images', 'uploads');
    fs.mkdirSync(uploadDir, { recursive: true });
    const fileName = `lb-${Date.now()}-${Math.floor(100 + Math.random() * 900)}.${ext}`;
    fs.writeFileSync(path.join(uploadDir, fileName), Buffer.from(match[2], 'base64'));
    finalUrl = `/images/uploads/${fileName}`;
  }

  const assignedBranch = req.session.role === 'trustee' ? branch_name : req.session.branch_name;
  const uploadedBy = `${req.session.name} (${req.session.role})`;
  const result = db
    .prepare('INSERT INTO gallery_items (title, category, branch_name, event_date, description, image_url, uploaded_by) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(title.trim(), category, assignedBranch, event_date, description, finalUrl, uploadedBy);

  res.status(201).json({ id: result.lastInsertRowid, image_url: finalUrl, message: 'Photo uploaded to Activity & Day Celebration Gallery!' });
});

app.delete('/api/admin/gallery/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const item = db.prepare('SELECT * FROM gallery_items WHERE id = ?').get(id);
  if (!item) return res.status(404).json({ error: 'Photo not found' });
  if (req.session.role !== 'trustee' && item.branch_name !== req.session.branch_name) {
    return res.status(403).json({ error: 'Cannot delete photo from another branch.' });
  }
  db.prepare('DELETE FROM gallery_items WHERE id = ?').run(id);
  res.json({ message: 'Photo removed from gallery' });
});

// ==================== PRODUCTION STATIC SERVE ====================
const distDir = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Little Bud Pre-School server running at http://localhost:${PORT}`);
});
