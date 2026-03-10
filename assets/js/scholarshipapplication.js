const STORAGE_KEY = "crud_scholarship_apps_v1";
const makeId = () => (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;

const avatarPool = [
    "assets/images/Mark%20James.jpg",
    "assets/images/download.jfif",
    "assets/images/download%20(2).jfif"
];

const seedApplications = [
    {
        id: makeId(),
        studentName: "Maria Santos",
        studentEmail: "maria.santos@email.com",
        status: "pending",
        appliedAt: "2026-03-01",
        avatar: avatarPool[0],
        idPicture: avatarPool[0],
        doc: { name: "Proof_of_Enrollment.pdf", type: "pdf", dataUrl: "" }
    },
    {
        id: makeId(),
        studentName: "Jordan Lee",
        studentEmail: "jordan.lee@email.com",
        status: "approved",
        appliedAt: "2026-02-18",
        avatar: avatarPool[1],
        idPicture: avatarPool[1],
        doc: { name: "Grades_Sem1.jpg", type: "image", dataUrl: avatarPool[1] }
    },
    {
        id: makeId(),
        studentName: "Priya Nair",
        studentEmail: "priya.nair@email.com",
        status: "rejected",
        appliedAt: "2026-02-05",
        avatar: avatarPool[2],
        idPicture: avatarPool[2],
        doc: { name: "Financial_Aid.docx", type: "doc", dataUrl: "" }
    }
];

const elements = {
    tbody: document.getElementById("applicationsBody"),
    searchInput: document.getElementById("searchInput"),
    statusFilter: document.getElementById("statusFilter"),
    dateFrom: document.getElementById("dateFrom"),
    dateTo: document.getElementById("dateTo"),
    clearFilters: document.getElementById("clearFilters"),
    statTotal: document.getElementById("statTotal"),
    statPending: document.getElementById("statPending"),
    statApproved: document.getElementById("statApproved"),
    statRejected: document.getElementById("statRejected"),
    createForm: document.getElementById("createForm"),
    editForm: document.getElementById("editForm"),
    confirmDelete: document.getElementById("confirmDelete"),
    createIdPreview: document.getElementById("createIdPreview"),
    createDocPreview: document.getElementById("createDocPreview"),
    editIdPreview: document.getElementById("editIdPreview"),
    editDocPreview: document.getElementById("editDocPreview"),
    actionToast: document.getElementById("actionToast"),
    actionToastBody: document.getElementById("actionToastBody")
};

let applications = loadApplications();
let deleteTargetId = null;

function showToast(message, tone = "dark") {
    if (!elements.actionToast || !elements.actionToastBody) return;
    elements.actionToast.classList.remove("text-bg-dark", "text-bg-success", "text-bg-warning", "text-bg-danger");
    const toneClass = {
        success: "text-bg-success",
        warning: "text-bg-warning",
        danger: "text-bg-danger",
        dark: "text-bg-dark"
    }[tone] || "text-bg-dark";
    elements.actionToast.classList.add(toneClass);
    elements.actionToastBody.textContent = message;
    const toast = bootstrap.Toast.getOrCreateInstance(elements.actionToast, { delay: 2200 });
    toast.show();
}

function loadApplications() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seedApplications));
        return [...seedApplications];
    }
    try {
        return JSON.parse(stored);
    } catch {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seedApplications));
        return [...seedApplications];
    }
}

function saveApplications() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
}

function formatStatus(status) {
    return status.charAt(0).toUpperCase() + status.slice(1);
}

function statusClass(status) {
    return {
        pending: "status-pending",
        approved: "status-approved",
        rejected: "status-rejected"
    }[status] || "status-pending";
}

function renderStats() {
    const total = applications.length;
    const pending = applications.filter(app => app.status === "pending").length;
    const approved = applications.filter(app => app.status === "approved").length;
    const rejected = applications.filter(app => app.status === "rejected").length;

    elements.statTotal.textContent = total;
    elements.statPending.textContent = pending;
    elements.statApproved.textContent = approved;
    elements.statRejected.textContent = rejected;
}

function matchesFilters(app) {
    const search = elements.searchInput.value.trim().toLowerCase();
    const status = elements.statusFilter.value;
    const from = elements.dateFrom.value;
    const to = elements.dateTo.value;

    const matchesSearch = !search || app.studentName.toLowerCase().includes(search) || app.studentEmail.toLowerCase().includes(search);
    const matchesStatus = status === "all" || app.status === status;
    const matchesFrom = !from || app.appliedAt >= from;
    const matchesTo = !to || app.appliedAt <= to;

    return matchesSearch && matchesStatus && matchesFrom && matchesTo;
}

function renderTable() {
    const filtered = applications.filter(matchesFilters);
    if (filtered.length === 0) {
        elements.tbody.innerHTML = `
            <tr>
                <td colspan="9" class="text-center text-muted">No applications found.</td>
            </tr>
        `;
        return;
    }

    elements.tbody.innerHTML = filtered.map((app, index) => {
        const docMarkup = app.doc && app.doc.type === "image"
            ? `<img src="${app.doc.dataUrl}" alt="Document" />`
            : `<span class="doc-chip"><i class="bi bi-file-earmark-text"></i>${app.doc?.name || "Document"}</span>`;

        const docLink = app.doc && app.doc.dataUrl
            ? `<a href="${app.doc.dataUrl}" target="_blank" class="btn btn-sm btn-outline-primary" title="Open document"><i class="bi bi-file-earmark-arrow-down"></i></a>`
            : `<button class="btn btn-sm btn-outline-primary" type="button" title="No file"><i class="bi bi-file-earmark-arrow-down"></i></button>`;

        return `
            <tr>
                <td>
                    <span class="status-chip ${statusClass(app.status)}">
                        <span class="status-dot"></span>${formatStatus(app.status)}
                    </span>
                </td>
                <td>${index + 1}</td>
                <td>
                    <div class="text-start">
                        <div class="avatar-name">${app.studentName}</div>
                        <div class="avatar-sub">ID: ${app.id}</div>
                    </div>
                </td>
                <td>
                    <span class="badge bg-primary bg-opacity-25 text-primary">${app.studentEmail}</span>
                </td>
                <td>
                    <a href="${app.idPicture}" target="_blank">
                        <img src="${app.idPicture}" alt="ID Picture" width="60" height="60" class="profile-img shadow-sm" style="object-fit:cover;">
                    </a>
                </td>
                <td>
                    <div class="doc-preview">
                        ${docMarkup}
                        ${docLink}
                    </div>
                </td>
                <td>
                    <span class="badge bg-secondary bg-opacity-25 text-secondary">${app.appliedAt}</span>
                </td>
                <td>
                    <div class="d-flex align-items-center justify-content-center gap-2">
                        <div class="dropdown action-menu">
                            <button class="btn btn-sm btn-outline-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                                <i class="bi bi-three-dots"></i>
                            </button>
                            <ul class="dropdown-menu dropdown-menu-end">
                                <li><button class="dropdown-item" data-id="${app.id}" data-action="edit"><i class="bi bi-pencil-square me-2"></i>Edit</button></li>
                                <li><button class="dropdown-item text-danger" data-id="${app.id}" data-action="delete"><i class="bi bi-trash me-2"></i>Delete</button></li>
                            </ul>
                        </div>
                    </div>
                </td>
            </tr>
        `;
    }).join("");
}

function refreshUI() {
    renderStats();
    renderTable();
}

function clearPreview(el) {
    if (el) el.innerHTML = "";
}

function renderPreview(container, fileInfo) {
    if (!container) return;
    if (!fileInfo) {
        container.innerHTML = "";
        return;
    }

    if (fileInfo.type === "image" && fileInfo.dataUrl) {
        container.innerHTML = `<img src="${fileInfo.dataUrl}" alt="Preview" />`;
    } else {
        container.innerHTML = `<span class="doc-chip"><i class="bi bi-file-earmark-text"></i>${fileInfo.name}</span>`;
    }
}

function readFileAsDataUrl(file) {
    return new Promise(resolve => {
        if (!file) return resolve({});
        const reader = new FileReader();
        reader.onload = () => resolve({
            name: file.name,
            type: file.type.startsWith("image/") ? "image" : "file",
            dataUrl: reader.result
        });
        reader.readAsDataURL(file);
    });
}

function resetCreateForm() {
    elements.createForm.reset();
    clearPreview(elements.createIdPreview);
    clearPreview(elements.createDocPreview);
}

function handleCreate(event) {
    event.preventDefault();
    const form = event.target;
    const name = form.student_name.value.trim();
    const email = form.student_email.value.trim();
    const idFile = form.id_picture_path.files[0];
    const docFile = form.required_docs_path.files[0];

    if (!name || !email || !idFile || !docFile) return;

    Promise.all([readFileAsDataUrl(idFile), readFileAsDataUrl(docFile)]).then(([idData, docData]) => {
        const avatar = avatarPool[applications.length % avatarPool.length];
        applications.unshift({
            id: makeId(),
            studentName: name,
            studentEmail: email,
            status: "pending",
            appliedAt: new Date().toISOString().slice(0, 10),
            avatar,
            idPicture: idData.dataUrl || avatar,
            doc: {
                name: docData.name || "Document",
                type: docData.type === "image" ? "image" : "file",
                dataUrl: docData.dataUrl || ""
            }
        });
        saveApplications();
        refreshUI();
        resetCreateForm();
        const createModal = bootstrap.Modal.getInstance(document.getElementById("createModal"));
        if (createModal) createModal.hide();
        showToast("Application added.", "success");
    });
}

function openEditModal(appId) {
    const app = applications.find(item => item.id === appId);
    if (!app) return;

    document.getElementById("edit-id").value = app.id;
    document.getElementById("edit-student-name").value = app.studentName;
    document.getElementById("edit-student-email").value = app.studentEmail;
    document.getElementById("edit-status").value = app.status;

    renderPreview(elements.editIdPreview, { name: "ID Picture", type: "image", dataUrl: app.idPicture });
    renderPreview(elements.editDocPreview, app.doc);

    new bootstrap.Modal(document.getElementById("editStudentModal")).show();
}

function handleUpdate(event) {
    event.preventDefault();
    const form = event.target;
    const id = document.getElementById("edit-id").value;
    const app = applications.find(item => item.id === id);
    if (!app) return;

    const name = document.getElementById("edit-student-name").value.trim();
    const email = document.getElementById("edit-student-email").value.trim();
    const status = document.getElementById("edit-status").value;
    const idFile = form.id_picture_path.files[0];
    const docFile = form.required_docs_path.files[0];

    Promise.all([readFileAsDataUrl(idFile), readFileAsDataUrl(docFile)]).then(([idData, docData]) => {
        app.studentName = name;
        app.studentEmail = email;
        app.status = status;

        if (idData.dataUrl) {
            app.idPicture = idData.dataUrl;
        }

        if (docData.dataUrl || docData.name) {
            app.doc = {
                name: docData.name || app.doc?.name || "Document",
                type: docData.type === "image" ? "image" : "file",
                dataUrl: docData.dataUrl || app.doc?.dataUrl || ""
            };
        }

        saveApplications();
        refreshUI();
        const editModal = bootstrap.Modal.getInstance(document.getElementById("editStudentModal"));
        if (editModal) editModal.hide();
        showToast("Application updated.", "success");
    });
}

function requestDelete(appId) {
    deleteTargetId = appId;
    new bootstrap.Modal(document.getElementById("deleteModal")).show();
}

function confirmDelete() {
    if (!deleteTargetId) return;
    applications = applications.filter(app => app.id !== deleteTargetId);
    deleteTargetId = null;
    saveApplications();
    refreshUI();
    const deleteModal = bootstrap.Modal.getInstance(document.getElementById("deleteModal"));
    if (deleteModal) deleteModal.hide();
    showToast("Application deleted.", "danger");
}

function handleTableClick(event) {
    const actionButton = event.target.closest("[data-action]");
    if (!actionButton) return;
    const action = actionButton.dataset.action;
    const id = actionButton.dataset.id;

    if (action === "edit") {
        openEditModal(id);
    }

    if (action === "delete") {
        requestDelete(id);
    }

    if (action === "view") {
        return;
    }
}

function bindEvents() {
    elements.searchInput.addEventListener("input", refreshUI);
    elements.statusFilter.addEventListener("change", refreshUI);
    elements.dateFrom.addEventListener("change", refreshUI);
    elements.dateTo.addEventListener("change", refreshUI);
    elements.clearFilters.addEventListener("click", () => {
        elements.searchInput.value = "";
        elements.statusFilter.value = "all";
        elements.dateFrom.value = "";
        elements.dateTo.value = "";
        refreshUI();
    });

    if (elements.createForm) elements.createForm.addEventListener("submit", handleCreate);
    if (elements.editForm) elements.editForm.addEventListener("submit", handleUpdate);
    if (elements.confirmDelete) elements.confirmDelete.addEventListener("click", confirmDelete);

    if (elements.tbody) elements.tbody.addEventListener("click", handleTableClick);

    const createIdInput = document.getElementById("id_picture_path");
    if (createIdInput) {
        createIdInput.addEventListener("change", event => {
            readFileAsDataUrl(event.target.files[0]).then(fileInfo => renderPreview(elements.createIdPreview, fileInfo));
        });
    }

    const createDocInput = document.getElementById("required_docs_path");
    if (createDocInput) {
        createDocInput.addEventListener("change", event => {
            readFileAsDataUrl(event.target.files[0]).then(fileInfo => renderPreview(elements.createDocPreview, fileInfo));
        });
    }

    const editIdInput = document.getElementById("edit_id_picture_path");
    if (editIdInput) {
        editIdInput.addEventListener("change", event => {
            readFileAsDataUrl(event.target.files[0]).then(fileInfo => renderPreview(elements.editIdPreview, fileInfo));
        });
    }

    const editDocInput = document.getElementById("edit_required_docs_path");
    if (editDocInput) {
        editDocInput.addEventListener("change", event => {
            readFileAsDataUrl(event.target.files[0]).then(fileInfo => renderPreview(elements.editDocPreview, fileInfo));
        });
    }
}

bindEvents();
refreshUI();
