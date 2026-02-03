document.addEventListener('DOMContentLoaded', () => {
    // --- MOCK DATA STORE (Client-Side State) ---
    // This state persists as long as the page is not reloaded.
    const appState = {
        students: [
            { id: '2023-001', name: 'Jane Doe', grade: 'Grade 10 - Rizal', status: 'Active', lastVisit: '2026-01-15' },
            { id: '2023-002', name: 'John Smith', grade: 'Grade 12 - Euclid', status: 'Inactive', lastVisit: '2025-12-10' },
            { id: '2023-003', name: 'Maria Cruz', grade: 'Grade 9 - Newton', status: 'Active', lastVisit: '2026-01-18' },
            { id: '2023-004', name: 'Robert Lim', grade: 'Grade 8 - Darwin', status: 'Active', lastVisit: '2026-01-12' },
            { id: '2023-005', name: 'Sarah Lee', grade: 'Grade 11 - Tesla', status: 'Active', lastVisit: 'Never' }
        ],
        visits: [
            { title: 'Counseling - Jane Doe', start: new Date().toISOString().split('T')[0], className: 'bg-sage' },
            { title: 'Parent Meeting', start: new Date(new Date().setDate(new Date().getDate() + 2)).toISOString().split('T')[0], className: 'bg-orange' }
        ],
        // Dynamic KPIs
        stats: {
            activeCases: 24,
            totalStudents: 1248,
            dailyVisits: 18,
            resolved: 156
        }
    };

    // --- NAVIGATION LOGIC ---
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.view-section');
    const pageTitle = document.getElementById('page-title');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            const viewId = item.getAttribute('data-view');
            if (viewId) {
                sections.forEach(section => {
                    section.classList.remove('active');
                    if (section.id === `view-${viewId}`) {
                        section.classList.add('active');
                    }
                });
                pageTitle.textContent = item.querySelector('span').textContent;

                // --- View Specific Initializers ---
                if (viewId === 'visits' && calendar) {
                    setTimeout(() => calendar.render(), 200);
                }
                if (viewId === 'students') {
                    renderStudentTable();
                }
                if (viewId === 'dashboard') {
                    updateKPIs();
                }
            }
        });
    });

    // --- DASHBOARD: CHART & KPIS ---
    function updateKPIs() {
        // Simple animation for KPIs
        const animate = (id, endVal) => {
            const el = document.querySelector(id); // You might need to add IDs to KPI elements in HTML or select by text
            // For now, let's assuming static text update or just leave the animation logic for specific IDs if they existed
        };
        // In a real app, update DOM elements with appState.stats values here
    }

    // Chart Logic
    const ctx = document.getElementById('trafficChart');
    let trafficChart;

    if (ctx) {
        initChart('Last 30 Days');
    }

    function initChart(period) {
        let labels, dataVisits, dataResolved;

        // Mock Data Generation based on Period
        if (period === 'Last 30 Days') {
            labels = Array.from({ length: 30 }, (_, i) => `Day ${i + 1}`);
            dataVisits = Array.from({ length: 30 }, () => Math.floor(Math.random() * 20) + 5);
            dataResolved = Array.from({ length: 30 }, () => Math.floor(Math.random() * 10) + 2);
        } else if (period === 'This Semester') {
            labels = ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'];
            dataVisits = [120, 150, 180, 110, 90, 130];
            dataResolved = [40, 50, 60, 45, 30, 55];
        } else {
            labels = ['Q1', 'Q2', 'Q3', 'Q4'];
            dataVisits = [400, 450, 300, 200];
            dataResolved = [150, 180, 120, 90];
        }

        if (trafficChart) trafficChart.destroy();

        trafficChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Visits',
                        data: dataVisits,
                        borderColor: '#0f172a',
                        backgroundColor: 'rgba(15, 23, 42, 0.1)',
                        tension: 0.4,
                        fill: true
                    },
                    {
                        label: 'Cases Resolved',
                        data: dataResolved,
                        borderColor: '#10b981', // Emerald
                        backgroundColor: 'transparent',
                        tension: 0.4,
                        borderDash: [5, 5]
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'top', align: 'end' }
                },
                scales: {
                    y: { beginAtZero: true, grid: { color: '#f1f5f9' } },
                    x: { grid: { display: false } }
                }
            }
        });
    }

    const chartFilter = document.querySelector('.card-actions select');
    if (chartFilter) {
        chartFilter.addEventListener('change', (e) => {
            initChart(e.target.value);
        });
    }


    // --- STUDENT PROFILING: TABLE & SEARCH ---
    const tableBody = document.querySelector('.data-table tbody');
    const searchInput = document.querySelector('.search-input input');
    const statusFilter = document.querySelector('.table-filters select');

    function renderStudentTable() {
        if (!tableBody) return;

        const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
        const statusTerm = statusFilter ? statusFilter.value : 'all';

        const filteredData = appState.students.filter(student => {
            const matchesSearch = student.name.toLowerCase().includes(searchTerm) ||
                student.id.toLowerCase().includes(searchTerm);
            const matchesStatus = statusTerm === 'all' ||
                (statusTerm === 'active' && student.status === 'Active') ||
                (statusTerm === 'inactive' && student.status === 'Inactive');
            return matchesSearch && matchesStatus;
        });

        tableBody.innerHTML = '';

        if (filteredData.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 2rem; color: #64748b;">No students found matching your criteria.</td></tr>';
            return;
        }

        filteredData.forEach(student => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>#${student.id}</td>
                <td>
                    <div class="student-cell">
                        <div class="avatar-sm" style="background:${stringToColor(student.name)}">${student.name.charAt(0)}</div>
                        <div>${student.name}</div>
                    </div>
                </td>
                </td>
                <td>${student.grade}</td>
                <td><span class="status-chip ${student.status === 'Active' ? 'active' : ''}">${student.status}</span></td>
                <td>${student.lastVisit}</td>
                <td class="text-right">
                    <button class="icon-btn-sm btn-view-profile" data-id="${student.id}" title="View Profile"><i class="fas fa-eye"></i></button>
                    <button class="icon-btn-sm btn-edit-student" data-id="${student.id}" title="Edit"><i class="fas fa-pencil-alt"></i></button>
                </td>
            `;
            tableBody.appendChild(row);
        });

        // Attach event listeners to new buttons
        document.querySelectorAll('.btn-view-profile').forEach(btn => {
            btn.addEventListener('click', () => openViewModal(btn.getAttribute('data-id')));
        });

        document.querySelectorAll('.btn-edit-student').forEach(btn => {
            btn.addEventListener('click', () => openEditModal(btn.getAttribute('data-id')));
        });
    }

    // --- VIEW STUDENT MODAL LOGIC ---
    function openViewModal(id) {
        const student = appState.students.find(s => s.id === id);
        if (!student) return;

        const modal = document.getElementById('view-student-modal');
        if (!modal) return;

        // Populate Data
        document.getElementById('view-avatar').textContent = student.name.charAt(0);
        document.getElementById('view-avatar').style.backgroundColor = stringToColor(student.name);
        document.getElementById('view-name').textContent = student.name;
        document.getElementById('view-id').textContent = `ID: ${student.id}`;
        document.getElementById('view-status').textContent = student.status;
        document.getElementById('view-status').className = `status-chip ${student.status === 'Active' ? 'active' : ''}`;

        document.getElementById('view-grade').textContent = student.grade;
        document.getElementById('view-last-visit').textContent = student.lastVisit;

        // Mock History
        const historyList = document.getElementById('view-history');
        if (historyList) {
            historyList.innerHTML = `
                <li><span>Initial Interview</span> <span class="text-muted">Aug 10, 2025</span></li>
                <li><span>Follow-up Session</span> <span class="text-muted">Sep 15, 2025</span></li>
            `;
        }

        modal.classList.add('active');

        // Handle "Edit from View" button
        const editBtn = document.getElementById('btn-edit-from-view');
        if (editBtn) {
            editBtn.onclick = () => {
                modal.classList.remove('active');
                openEditModal(id);
            };
        }
    }

    // --- EDIT STUDENT MODAL LOGIC ---
    function openEditModal(id) {
        const student = appState.students.find(s => s.id === id);
        if (!student) return;

        const modal = document.getElementById('add-student-modal'); // Re-using add modal
        const form = document.getElementById('add-student-form');

        // Change Title
        modal.querySelector('h3').textContent = 'Edit Student Record';

        // Populate Form (Mocking input mapping by index for demo efficiency)
        const inputs = form.querySelectorAll('input');
        if (inputs.length > 5) {
            inputs[0].value = student.id;
            inputs[1].value = student.name.split(' ')[0]; // First
            inputs[3].value = student.name.split(' ').slice(1).join(' '); // Last
            inputs[6].value = student.grade; // Section field hack for demo
        }

        modal.classList.add('active');

        // Update total count
        // document.querySelector('.display-subtitle').innerText = `Manage ${filteredData.length} records`; 
    }

    // Helper: generate consistent color from string
    function stringToColor(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            hash = str.charCodeAt(i) + ((hash << 5) - hash);
        }
        const c = (hash & 0x00FFFFFF).toString(16).toUpperCase();
        return '#' + '00000'.substring(0, 6 - c.length) + c;
    }

    if (searchInput) {
        searchInput.addEventListener('input', renderStudentTable);
    }
    if (statusFilter) {
        statusFilter.addEventListener('change', renderStudentTable);
    }

    // Initial Render call
    renderStudentTable();


    // --- ADD STUDENT FUNCTIONALITY ---
    const addStudentBtn = document.querySelector('.btn-primary i.fa-plus')?.parentElement;
    const addStudentModal = document.getElementById('add-student-modal');
    const addStudentForm = document.getElementById('add-student-form');

    // Open Modal
    if (addStudentBtn && addStudentModal) {
        addStudentBtn.addEventListener('click', () => {
            addStudentModal.classList.add('active');
        });
    }

    // Generic Close Modal Logic (for all modals)
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal');
            if (modal) modal.classList.remove('active');
        });
    });

    // Form Submit
    if (addStudentForm) {
        addStudentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const submitBtn = addStudentForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;

            submitBtn.textContent = 'Saving...';
            submitBtn.disabled = true;

            // Extract minimum data for the table demo
            const inputs = addStudentForm.querySelectorAll('input');
            const newId = inputs[0].value;
            const fname = inputs[1].value;
            const lname = inputs[3].value;
            const section = inputs[6]?.value || 'New Student'; // Just grabbing fields by index roughly

            setTimeout(() => {
                alert('New student record successfully added!');

                // Add to Mock Data Store
                appState.students.unshift({
                    id: newId,
                    name: `${fname} ${lname}`,
                    grade: section || 'Grade 7',
                    status: 'Active',
                    lastVisit: 'Just Now'
                });

                // Re-render Table
                renderStudentTable();

                addStudentModal.classList.remove('active');
                addStudentForm.reset();
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }, 800);
        });
    }

    // --- EXCEL IMPORT LOGIC (SheetJS) ---
    const importBtn = document.getElementById('btn-import');
    const importModal = document.getElementById('import-modal');
    const fileInput = document.getElementById('file-upload');
    const btnNext = document.getElementById('btn-next-step');
    const btnFinish = document.getElementById('btn-finish-import');
    const mappingContainer = document.getElementById('mapping-container');
    let workbook = null;
    let excelColumns = [];

    if (importBtn && importModal) {
        importBtn.addEventListener('click', () => importModal.classList.add('active'));
    }

    // Drag and Drop Visuals
    const dropZone = document.getElementById('drop-zone');
    if (dropZone) {
        dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('dragover'); });
        dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.classList.remove('dragover');
            handleFiles(e.dataTransfer.files);
        });
        if (fileInput) fileInput.addEventListener('change', (e) => handleFiles(e.target.files));
    }

    function handleFiles(files) {
        if (files.length === 0) return;
        const file = files[0];
        const reader = new FileReader();
        reader.onload = function (e) {
            try {
                const data = new Uint8Array(e.target.result);
                workbook = XLSX.read(data, { type: 'array' });

                const firstSheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[firstSheetName];
                // Use header:1 to get first row as array for column mapping
                const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

                if (jsonData.length > 0) {
                    excelColumns = jsonData[0];
                    if (btnNext) btnNext.disabled = false;
                    alert(`File "${file.name}" loaded successfully! Found ${jsonData.length - 1} rows.`);
                }
            } catch (error) {
                console.error("File Reading Error:", error);
                alert("Error reading file. Please ensure it is a valid Excel or CSV file.");
            }
        };
        reader.readAsArrayBuffer(file);
    }

    if (btnNext) {
        btnNext.addEventListener('click', () => {
            document.getElementById('import-step-1').classList.remove('active');
            document.getElementById('import-step-2').classList.add('active');

            // Render Mapping
            if (mappingContainer) {
                mappingContainer.innerHTML = '';
                const systemFields = ['Student ID', 'First Name', 'Last Name', 'Grade Level'];
                systemFields.forEach(sysField => {
                    const row = document.createElement('div');
                    row.className = 'map-row map-item';
                    let optionsHtml = `<option value="">-- Select Column --</option>`;
                    excelColumns.forEach(col => { optionsHtml += `<option value="${col}">${col}</option>`; });
                    row.innerHTML = `<select class="form-select">${optionsHtml}</select><span class="map-excel-col"><i class="fas fa-arrow-right"></i> &nbsp; ${sysField}</span>`;
                    mappingContainer.appendChild(row);
                });
            }
            btnNext.style.display = 'none';
            btnFinish.style.display = 'block';
        });
    }

    if (btnFinish) {
        btnFinish.addEventListener('click', () => {
            if (!workbook) return;

            btnFinish.textContent = 'Importing...';
            btnFinish.disabled = true;

            setTimeout(() => {
                const firstSheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[firstSheetName];
                // Get JSON data with headers
                const rawData = XLSX.utils.sheet_to_json(worksheet);

                if (rawData.length === 0) {
                    alert('No data found in file.');
                    btnFinish.textContent = 'Import Data';
                    btnFinish.disabled = false;
                    return;
                }

                let importedCount = 0;
                rawData.forEach(row => {
                    // "Smart" Mapping or Basic Fallback
                    // We look for common keys in the row object (case-insensitive search could be better, but simple for now)

                    // Simple logic: if row has "ID", use it. Else generate.
                    // If row has "Name" or "First Name" + "Last Name".

                    const id = row['Student ID'] || row['ID'] || row['id'] || `IMP-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

                    let name = row['Name'] || row['Full Name'] || row['Student Name'];
                    if (!name && (row['First Name'] || row['Last Name'])) {
                        name = `${row['First Name'] || ''} ${row['Last Name'] || ''}`.trim();
                    }
                    if (!name) name = `Student ${id}`;

                    const grade = row['Grade'] || row['Grade/Section'] || row['Grade Level'] || row['Section'] || 'N/A';
                    const status = row['Status'] || 'Active'; // Default to Active

                    // Handle Last Visit (Excel might return number or string)
                    let lastVisit = row['Last Visit'] || 'Never';

                    appState.students.unshift({
                        id: String(id),
                        name: String(name),
                        grade: String(grade),
                        status: String(status),
                        lastVisit: String(lastVisit)
                    });
                    importedCount++;
                });

                renderStudentTable();
                alert(`Successfully imported ${importedCount} student records!`);
                importModal.classList.remove('active');

                // Reset UI
                btnFinish.textContent = 'Import Data';
                btnFinish.disabled = false;
                document.getElementById('import-step-2').classList.remove('active');
                document.getElementById('import-step-1').classList.add('active');
                mappingContainer.innerHTML = '';
                excelColumns = [];
                workbook = null;

                // Switch view
                document.querySelector('[data-view="students"]').click();
            }, 1000);
        });
    }


    // --- COUNSELING SERVICES LOGIC ---
    const btnSaveSession = document.getElementById('btn-save-session');
    if (btnSaveSession) {
        btnSaveSession.addEventListener('click', () => {
            const originalText = btnSaveSession.innerHTML;
            btnSaveSession.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
            btnSaveSession.disabled = true;

            setTimeout(() => {
                alert('Session note saved successfully!');
                btnSaveSession.innerHTML = originalText;
                btnSaveSession.disabled = false;
                // Optionally clear the RTE or inputs
            }, 1000);
        });
    }

    // RTE Toolbar
    document.querySelectorAll('.btn-rte').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const icon = btn.querySelector('i');
            if (icon.classList.contains('fa-bold')) document.execCommand('bold');
            if (icon.classList.contains('fa-italic')) document.execCommand('italic');
            if (icon.classList.contains('fa-underline')) document.execCommand('underline');
            if (icon.classList.contains('fa-list-ul')) document.execCommand('insertUnorderedList');
        });
    });


    // --- VISIT LOG: FULLCALENDAR ---
    let calendar; // Global scope for resize
    const calendarEl = document.getElementById('calendar');
    if (calendarEl) {
        const Draggable = FullCalendar.Draggable;
        const containerEl = document.getElementById('external-events');
        if (containerEl) {
            new Draggable(containerEl, {
                itemSelector: '.fc-event',
                eventData: function (eventEl) {
                    return {
                        title: eventEl.innerText,
                        classNames: [eventEl.getAttribute('data-class')]
                    };
                }
            });
        }

        calendar = new FullCalendar.Calendar(calendarEl, {
            headerToolbar: {
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,timeGridDay'
            },
            initialView: 'dayGridMonth',
            editable: true,
            droppable: true,
            events: appState.visits,
            drop: function (info) {
                // Logic: User dropped an event
                // In a real app, save to DB. Here we just let it stay on UI.
            }
        });
        calendar.render();
    }
});
