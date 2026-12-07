const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const dbPath = path.join(__dirname, '..', 'littlebud.db');
const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS branches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    code TEXT NOT NULL,
    address TEXT NOT NULL,
    phone TEXT NOT NULL,
    head_name TEXT NOT NULL,
    timings TEXT NOT NULL DEFAULT '8:30 AM - 1:30 PM',
    capacity INTEGER NOT NULL DEFAULT 120,
    color TEXT NOT NULL DEFAULT '#E91E63'
  );

  CREATE TABLE IF NOT EXISTS leadership (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category TEXT NOT NULL CHECK(category IN ('trustee', 'management')),
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    qualification TEXT NOT NULL DEFAULT '',
    bio TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL DEFAULT '',
    accent_color TEXT NOT NULL DEFAULT '#1A237E',
    photo_url TEXT NOT NULL DEFAULT '',
    display_order INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    unique_id TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    dob TEXT NOT NULL,
    gender TEXT NOT NULL DEFAULT 'Male',
    class_name TEXT NOT NULL CHECK(class_name IN ('Play Group', 'Nursery', 'Junior KG', 'Senior KG')),
    branch_name TEXT NOT NULL,
    roll_no TEXT NOT NULL DEFAULT '',
    parent_name TEXT NOT NULL,
    parent_phone TEXT NOT NULL,
    parent_email TEXT NOT NULL DEFAULT '',
    address TEXT NOT NULL DEFAULT '',
    blood_group TEXT NOT NULL DEFAULT '',
    attendance_pct REAL NOT NULL DEFAULT 95,
    total_fee REAL NOT NULL DEFAULT 25000,
    paid_fee REAL NOT NULL DEFAULT 0,
    teacher_remarks TEXT NOT NULL DEFAULT '',
    admin_notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS marks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    term TEXT NOT NULL DEFAULT 'Term 1',
    subject TEXT NOT NULL,
    max_marks INTEGER NOT NULL DEFAULT 100,
    obtained_marks INTEGER NOT NULL DEFAULT 0,
    grade TEXT NOT NULL DEFAULT 'A',
    remarks TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS fee_payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    branch_name TEXT NOT NULL DEFAULT '',
    amount REAL NOT NULL,
    payment_date TEXT NOT NULL,
    payment_mode TEXT NOT NULL DEFAULT 'UPI',
    receipt_no TEXT NOT NULL,
    remarks TEXT NOT NULL DEFAULT '',
    recorded_by TEXT NOT NULL DEFAULT 'Trustee',
    approval_status TEXT NOT NULL DEFAULT 'Approved' CHECK(approval_status IN ('Pending Review', 'Approved', 'Rejected')),
    approved_by TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS enquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    parent_name TEXT NOT NULL,
    child_name TEXT NOT NULL,
    child_age TEXT NOT NULL DEFAULT '',
    program TEXT NOT NULL DEFAULT 'Play Group',
    branch_name TEXT NOT NULL DEFAULT 'Naroda',
    reason TEXT NOT NULL DEFAULT 'New Admission',
    phone TEXT NOT NULL,
    email TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'New' CHECK(status IN ('New', 'Contacted', 'Enrolled')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS staff_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('Center Head', 'Branch Admin', 'Teacher')),
    branch_name TEXT NOT NULL,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    is_authorized INTEGER NOT NULL DEFAULT 1,
    can_register_students INTEGER NOT NULL DEFAULT 1,
    can_take_attendance INTEGER NOT NULL DEFAULT 1,
    can_enter_marks INTEGER NOT NULL DEFAULT 1,
    can_manage_fees INTEGER NOT NULL DEFAULT 0,
    authorized_by TEXT NOT NULL DEFAULT 'Trustee',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS attendance_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    branch_name TEXT NOT NULL,
    attendance_date TEXT NOT NULL,
    status TEXT NOT NULL CHECK(status IN ('Present', 'Absent', 'Leave')),
    marked_by TEXT NOT NULL DEFAULT 'Admin',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(student_id, attendance_date)
  );

  CREATE TABLE IF NOT EXISTS gallery_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Annual Function',
    branch_name TEXT NOT NULL DEFAULT 'All Branches',
    event_date TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    image_url TEXT NOT NULL,
    uploaded_by TEXT NOT NULL DEFAULT 'Little Bud Team',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

// Safe migration for existing databases
for (const sql of [
  "ALTER TABLE fee_payments ADD COLUMN branch_name TEXT NOT NULL DEFAULT ''",
  "ALTER TABLE fee_payments ADD COLUMN recorded_by TEXT NOT NULL DEFAULT 'Trustee'",
  "ALTER TABLE fee_payments ADD COLUMN approval_status TEXT NOT NULL DEFAULT 'Approved'",
  "ALTER TABLE fee_payments ADD COLUMN approved_by TEXT NOT NULL DEFAULT ''",
  "ALTER TABLE leadership ADD COLUMN photo_url TEXT NOT NULL DEFAULT ''"
]) {
  try {
    db.exec(sql);
  } catch {
    // Column already exists
  }
}

function seedIfEmpty() {
  const branchCount = db.prepare('SELECT COUNT(*) AS count FROM branches').get().count;
  if (branchCount === 0) {
    const branches = [
      ['New Naroda', 'NNRD', 'Naroda Business Point, Opposite to Swaminarayan Park, Above Saurastra Bank, New Naroda, Ahmedabad, Gujarat - 382330', '+91 79909 77358', 'Mrs. Sarita Batham', '8:30 AM - 1:00 PM', 140, '#F57C00'],
      ['Parshwanath Township', 'PRSH', 'Lakshmi Bunglow, A/1, Opposite Dharnidhar Villa, Near Naroda, Parshwanath Township, Canal, Nava Naroda, Ahmedabad, Gujarat - 382345', '+91 98244 72362', 'Mrs. Kavita Nagar', '8:30 AM - 1:00 PM', 120, '#2E7D32'],
      ['Nikol', 'NKL', 'Near Raspan Arcade, Nikol, Ahmedabad - 382350', '+91 98250 11004', 'Mrs. Sneha Mehta', '8:30 AM - 1:00 PM', 160, '#0288D1'],
      ['Raghuvir Campus – Nikol', 'RGV', 'Raghuvir Vidya Vihar, Panchvati Park, near Gopal Chowk Road, Thakkarnagar Road, Nava Naroda, Ahmedabad, Gujarat - 382345', '+91 87992 39064', 'Mrs. Anjali Shukla', '7:30 AM - 1:00 PM', 130, '#7B1FA2'],
      ['Sardar Chowk – Krishnanagar', 'SDC', 'Ashirvaad Tenament, Near Ashapura Dairy, Sardar Chowk, Krishnanagar, Nava Naroda, Ahmedabad, Gujarat - 382345', '+91 70694 32709', 'Mrs. Dheeral Chauhan', '8:30 AM - 1:00 PM', 110, '#E91E63'],
      ['Hanspura – Vasant Vihar 2', 'HSP', 'Shreeji Complex, Above Zudio Showroom, Vasant Vihar 2, Nava Naroda, Ahmedabad, Gujarat - 382330', '+91 99241 40462', 'Mrs. Payal Pawar', '8:30 AM - 1:00 PM', 125, '#F57C00'],
      ['Kathwada', 'KTW', '1st floor - Sarthi Annexe, Near Uday Maruti Showroom, Kathwada, Ahmedabad, Gujarat - 382430', '+91 63929 55124', 'Mrs. Priyanka Gangwani', '8:30 AM - 1:00 PM', 120, '#2E7D32'],
      ['Krishna Nagar', 'KRN', 'Krishna Nagar Main Road, Saijpur Bogha, Ahmedabad - 382345', '+91 98250 11009', 'Mrs. Meera Solanki', '8:30 AM - 1:00 PM', 140, '#0288D1'],
      ['Hirawadi / Saijpur Bogha', 'HDV', 'Umang Tenament, Opposite Prerna School Road, Behind Bajrang Aashram Road, Kameshwar Society, Mahavir Nagar, Hirawadi, Saijpur Bogha, Ahmedabad, Gujarat - 382345', '+91 70486 92428', 'Mrs. Manisha Pandya', '8:30 AM - 1:00 PM', 100, '#7B1FA2'],
      ['Bilasiya', 'BLS', 'Shop No. 1, Samay Arc, Sardar Patel Ring Road, Hanspura, Bilasiya, Ahmedabad, Gujarat - 382330', '+91 93764 89295', 'Mrs. Bhavika Thakkar', '8:30 AM - 1:00 PM', 110, '#E91E63']
    ];
    const insertBranch = db.prepare(
      'INSERT INTO branches (name, code, address, phone, head_name, timings, capacity, color) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    for (const b of branches) insertBranch.run(...b);
  }

  const leaderCount = db.prepare('SELECT COUNT(*) AS count FROM leadership').get().count;
  if (leaderCount === 0) {
    const leaders = [
      [
        'trustee',
        'Hem Prakash Dev Bharadwaj',
        'Chairman & Founder Trustee',
        'M.Tech (AI & Data Science) - IIT Jodhpur | PhD Scholar (AI & Computer Vision) - IIT Gandhinagar',
        'At Little Bud Pre-School, we believe early childhood is the most precious foundation of life. By blending joyful play-way learning, strong values, and modern educational insights, we nurture curious, confident, and compassionate young minds ready for tomorrow\'s world.',
        '+91 79848 64096',
        'littlebudpreschool@gmail.com',
        '#E91E63',
        '/images/trustee-hem.webp',
        1
      ],
      [
        'trustee',
        'Krishna Kumari',
        'Managing Trustee',
        'Early Childhood Care & Campus Welfare',
        'Every child deserves a second home filled with warmth, safety, and love. As Managing Trustee, my mission is to ensure spotless hygiene, caring educators, and joyful everyday experiences across all our Ahmedabad campuses so parents have complete peace of mind.',
        '',
        'littlebudpreschool@gmail.com',
        '#1A237E',
        '/images/trustee-krishna.webp',
        2
      ],
      [
        'trustee',
        'Dev Narayan Dev',
        'Treasurer & Board Trustee',
        'Finance, Governance & Institutional Growth',
        'Our commitment is transparent governance, accessible quality education, and continuous investment in child-friendly infrastructure across every Little Bud branch so every family receives lasting value and trust.',
        '',
        'littlebudpreschool@gmail.com',
        '#2E7D32',
        '/images/trustee-dev.webp',
        3
      ]
    ];
    const insertLeader = db.prepare(
      'INSERT INTO leadership (category, name, role, qualification, bio, phone, email, accent_color, photo_url, display_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    for (const l of leaders) insertLeader.run(...l);
  }

  const studentCount = db.prepare('SELECT COUNT(*) AS count FROM students').get().count;
  if (studentCount === 0) {
    const insertStudent = db.prepare(`
      INSERT INTO students (
        unique_id, name, dob, gender, class_name, branch_name, roll_no,
        parent_name, parent_phone, parent_email, address, blood_group,
        attendance_pct, total_fee, paid_fee, teacher_remarks, admin_notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const s1 = insertStudent.run(
      'LBPS-2025-001', 'Aarav Patel', '2021-05-14', 'Male', 'Nursery', 'Naroda', 'N-101',
      'Kiranbhai Patel', '+91 98790 11223', 'kiran.patel@example.com', 'B-24 Shantiniketan Society, Naroda', 'B+',
      96.5, 24000, 18000, 'Aarav is very cheerful, loves singing rhymes and participates actively in group games!',
      'Internal Admin Note: Second installment due next month; parent requested UPI link.'
    ).lastInsertRowid;

    const s2 = insertStudent.run(
      'LBPS-2025-002', 'Diya Sharma', '2020-08-22', 'Female', 'Junior KG', 'Nikol', 'JK-204',
      'Rohan Sharma', '+91 98790 44556', 'rohan.sharma@example.com', 'A-12 Suryam Residency, Nikol', 'O+',
      98.0, 26000, 26000, 'Diya shows wonderful creativity in drawing and recognizes phonics sounds effortlessly.',
      'Internal Admin Note: Full annual fee cleared via cheque.'
    ).lastInsertRowid;

    const s3 = insertStudent.run(
      'LBPS-2025-003', 'Vivaan Desai', '2022-01-10', 'Male', 'Play Group', 'Motera', 'PG-015',
      'Nikhil Desai', '+91 98790 77889', 'nikhil.desai@example.com', '402, Skyview Flats, Motera', 'A+',
      92.0, 22000, 11000, 'Vivaan enjoys building blocks and color sorting. Settled well with classmates!',
      'Internal Admin Note: 50% scholarship discount not applicable; 2nd term pending.'
    ).lastInsertRowid;

    const s4 = insertStudent.run(
      'LBPS-2025-004', 'Ananya Joshi', '2019-11-03', 'Female', 'Senior KG', 'New Naroda', 'SK-308',
      'Prashant Joshi', '+91 98790 99001', 'prashant.joshi@example.com', '18, Gokul Park, New Naroda', 'AB+',
      99.0, 28000, 20000, 'Ananya is ready for Grade 1! Excellent reading fluency, addition skills, and stage confidence.',
      'Internal Admin Note: Transport fee included; remaining Rs 8000 due before annual day.'
    ).lastInsertRowid;

    const insertMark = db.prepare(
      'INSERT INTO marks (student_id, term, subject, max_marks, obtained_marks, grade, remarks) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );

    const sampleMarks = [
      [s1, 'Term 1', 'Rhymes & Storytelling', 100, 94, 'A+', 'Expressive recitation'],
      [s1, 'Term 1', 'Numbers & Logic', 100, 88, 'A', 'Counts 1 to 30 confidently'],
      [s1, 'Term 1', 'Art & Craft', 100, 96, 'A+', 'Loves finger painting'],
      [s1, 'Term 1', 'Motor Skills & Play', 100, 91, 'A+', 'Very active in outdoor games'],
      [s1, 'Term 1', 'Social & Good Habits', 100, 90, 'A+', 'Polite and shares toys'],

      [s2, 'Term 1', 'English Phonics', 100, 95, 'A+', 'Reads 3-letter words easily'],
      [s2, 'Term 1', 'Numbers & Shapes', 100, 92, 'A+', 'Quick mental recognition'],
      [s2, 'Term 1', 'Art & Craft', 100, 98, 'A+', 'Neat coloring & origami'],
      [s2, 'Term 1', 'General Awareness', 100, 90, 'A+', 'Knows seasons and helpers'],

      [s3, 'Term 1', 'Sensory & Color Play', 100, 90, 'A+', 'Identifies primary colors'],
      [s3, 'Term 1', 'Action Rhymes', 100, 86, 'A', 'Enjoys music & dance'],
      [s3, 'Term 1', 'Fine Motor Skills', 100, 88, 'A', 'Good clay modeling'],

      [s4, 'Term 1', 'English Reading & Writing', 100, 97, 'A+', 'Fluent short sentences'],
      [s4, 'Term 1', 'Mathematics', 100, 95, 'A+', 'Addition & subtraction ready'],
      [s4, 'Term 1', 'EVS & General Knowledge', 100, 96, 'A+', 'Curious learner'],
      [s4, 'Term 1', 'Art, Dance & Confidence', 100, 98, 'A+', 'Stage performer']
    ];
    for (const m of sampleMarks) insertMark.run(...m);

    const insertPayment = db.prepare(
      'INSERT INTO fee_payments (student_id, amount, payment_date, payment_mode, receipt_no, remarks) VALUES (?, ?, ?, ?, ?, ?)'
    );
    insertPayment.run(s1, 12000, '2025-06-10', 'UPI', 'REC-2025-101', 'Admission + Term 1 Fee');
    insertPayment.run(s1, 6000, '2025-09-15', 'Cash', 'REC-2025-145', 'Term 2 Partial Fee');
    insertPayment.run(s2, 26000, '2025-06-05', 'Cheque', 'REC-2025-088', 'Full Annual Fee');
    insertPayment.run(s3, 11000, '2025-06-18', 'UPI', 'REC-2025-119', 'Term 1 Fee');
    insertPayment.run(s4, 20000, '2025-06-02', 'Bank Transfer', 'REC-2025-074', 'Term 1 & 2 Fee');
  }

  const enquiryCount = db.prepare('SELECT COUNT(*) AS count FROM enquiries').get().count;
  if (enquiryCount === 0) {
    const insertEnquiry = db.prepare(
      'INSERT INTO enquiries (parent_name, child_name, child_age, program, branch_name, reason, phone, email, message, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    insertEnquiry.run('Mitesh Panchal', 'Kavya Panchal', '2.5 Years', 'Play Group', 'Nikol', 'New Admission', '+91 98250 33445', 'mitesh@example.com', 'Interested in morning batch admission for Play Group.', 'New');
    insertEnquiry.run('Sonal Bhatt', 'Riyan Bhatt', '4 Years', 'Junior KG', 'Motera', 'Fee Structure', '+91 98250 55667', 'sonal@example.com', 'Please share transport and annual fee details for Motera branch.', 'Contacted');
  }

  const staffCount = db.prepare('SELECT COUNT(*) AS count FROM staff_users').get().count;
  if (staffCount === 0) {
    const insertStaff = db.prepare(`
      INSERT INTO staff_users (
        name, role, branch_name, username, password, phone,
        is_authorized, can_register_students, can_take_attendance, can_enter_marks, can_manage_fees, authorized_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertStaff.run('Mrs. Manisha Pandya', 'Center Head', 'Hirawadi / Saijpur Bogha', 'LB-HDV-101', '4821', '+91 70486 92428', 1, 1, 1, 1, 1, 'Trustee');
    insertStaff.run('Mrs. Dheeral Chauhan', 'Center Head', 'Sardar Chowk – Krishnanagar', 'LB-SDC-102', '7394', '+91 70694 32709', 1, 1, 1, 1, 1, 'Trustee');
    insertStaff.run('Mrs. Kavita Nagar', 'Center Head', 'Parshwanath Township', 'LB-PRSH-103', '5168', '+91 98244 72362', 1, 1, 1, 1, 1, 'Trustee');
    insertStaff.run('Mrs. Payal Pawar', 'Center Head', 'Hanspura – Vasant Vihar 2', 'LB-HSP-104', '8427', '+91 99241 40462', 1, 1, 1, 1, 1, 'Trustee');
    insertStaff.run('Mrs. Bhavika Thakkar', 'Center Head', 'Bilasiya', 'LB-BLS-105', '3952', '+91 93764 89295', 1, 1, 1, 1, 1, 'Trustee');
    insertStaff.run('Mrs. Priyanka Gangwani', 'Center Head', 'Kathwada', 'LB-KTW-106', '6715', '+91 63929 55124', 1, 1, 1, 1, 1, 'Trustee');
    insertStaff.run('Mrs. Anjali Shukla', 'Center Head', 'Raghuvir Campus – Nikol', 'LB-RGV-107', '9246', '+91 87992 39064', 1, 1, 1, 1, 1, 'Trustee');
    insertStaff.run('Mrs. Sarita Batham', 'Center Head', 'New Naroda', 'LB-NNRD-108', '2583', '+91 79909 77358', 1, 1, 1, 1, 1, 'Trustee');
    insertStaff.run('Ms. Riya Desai', 'Teacher', 'New Naroda', 'LB-TCH-109', '6139', '+91 98250 44001', 1, 1, 1, 1, 0, 'Mrs. Sarita Batham');
  }

  const attCount = db.prepare('SELECT COUNT(*) AS count FROM attendance_logs').get().count;
  if (attCount === 0) {
    const allStudents = db.prepare('SELECT id, branch_name FROM students').all();
    const insertAtt = db.prepare(
      'INSERT OR IGNORE INTO attendance_logs (student_id, branch_name, attendance_date, status, marked_by) VALUES (?, ?, ?, ?, ?)'
    );
    const dates = ['2026-12-03', '2026-12-04', '2026-12-05'];
    for (const s of allStudents) {
      for (const d of dates) {
        insertAtt.run(s.id, s.branch_name, d, 'Present', 'Center Head');
      }
    }
  }

  const galleryCount = db.prepare('SELECT COUNT(*) AS count FROM gallery_items').get().count;
  if (galleryCount === 0) {
    const insertGallery = db.prepare(
      'INSERT INTO gallery_items (title, category, branch_name, event_date, description, image_url, uploaded_by) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    insertGallery.run(
      'Little Bud Uniform & Play-Way Activity Day',
      'Color Day',
      'All Branches',
      '2026-02-20',
      'Our little buds in their official Little Bud Pre-School uniform enjoying ball games, hula hoops, abacus & building blocks!',
      '/images/activities/uniform-activity.jpg',
      'Little Bud Pre-School'
    );
    insertGallery.run(
      'Little Bud Annual Function — Stage Stars',
      'Annual Function',
      'All Branches',
      '2026-02-15',
      'Our little buds shining on stage with music, dance, fancy dress, and confident smiles in front of proud parents!',
      '/images/activities/annual-function.svg',
      'Little Bud Pre-School'
    );
    insertGallery.run(
      'Little Bud Sports Day & Fun Races',
      'Sports Day',
      'Raghuvir Campus – Nikol',
      '2026-01-24',
      'Energetic sack races, cone relays, and medal ceremonies building teamwork, fitness, and sportsmanship.',
      '/images/activities/sports-day.svg',
      'Mrs. Anjali Shukla'
    );
    insertGallery.run(
      'Sunny Botanical Garden Picnic Day',
      'Picnic',
      'New Naroda',
      '2026-01-12',
      'Outdoor nature walk, group games, and joyful picnic snacks under shady trees with our caring teachers.',
      '/images/activities/picnic-day.svg',
      'Mrs. Sarita Batham'
    );
    insertGallery.run(
      'Navratri & Diwali Cultural Celebration',
      'Festival Celebration',
      'Parshwanath Township',
      '2025-10-20',
      'Traditional ethnic wear, dandiya beats, diya decoration, and learning India\'s rich cultural values together.',
      '/images/activities/festival-celebration.svg',
      'Mrs. Kavita Nagar'
    );
    insertGallery.run(
      'Creative Art, Craft & Color Day',
      'Art & Craft',
      'Kathwada',
      '2025-11-14',
      'Finger painting, clay modeling, origami, and color recognition activities sparking imagination every week.',
      '/images/activities/art-craft-day.svg',
      'Mrs. Priyanka Gangwani'
    );
  }
}

seedIfEmpty();

module.exports = db;
