const STORAGE_KEY = "crud_admins_v1";
const makeId = () => (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;

const avatarPool = [
    "assets/images/Mark%20James.jpg",
    "assets/images/download.jfif",
    "assets/images/download%20(2).jfif"
];

const seedAdmins = [
    {
        id: makeId(),
        firstName: "Alex",
        lastName: "Rivera",
        email: "alex.rivera@email.com",
        role: "Super Admin",
        status: "online",
        createdAt: "2026-02-11",
        avatar: avatarPool[0]
    },
    {
        id: makeId(),
        firstName: "Maya",
        lastName: "Lopez",
        email: "maya.lopez@email.com",
        role: "Moderator",
        status: "offline",
        createdAt: "2026-01-24",
        avatar: avatarPool[1]
    },
    {
        id: makeId(),
        firstName: "Jordan",
        lastName: "Lee",
        email: "jordan.lee@email.com",
        role: "Reviewer",
        status: "online",
        createdAt: "2026-01-03",
        avatar: avatarPool[2]
    }
];

const elements = {
    body: document.getElementById("adminBody"),
    empty: document.getElementById("emptyState"),
    search: document.getElementById("adminSearch"),
    roleFilter: document.getElementById("roleFilter"),
    statusFilter: document.getElementById("statusFilter"),
    addForm: document.getElementById("addAdminForm"),
    editForm: document.getElementById("editAdminForm"),
    editId: document.getElementById("editId"),
    deleteName: document.getElementById("deleteAdminName"),
    confirmDelete: document.getElementById("confirmDelete"),
    actionToast: document.getElementById("actionToast"),
    actionToastBody: document.getElementById("actionToastBody")
};

let admins = loadAdmins();
let deleteTargetId = null;

function loadAdmins() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seedAdmins));
        return [...seedAdmins];
    }
    try {
        return JSON.parse(stored);
    } catch {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seedAdmins));
        return [...seedAdmins];
    }
}

function saveAdmins() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(admins));
}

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
    bootstrap.Toast.getOrCreateInstance(elements.actionToast, { delay: 2200 }).show();
}

function matchesFilters(admin) {
    const search = elements.search.value.trim().toLowerCase();
    const role = elements.roleFilter.value;
    const status = elements.statusFilter.value;

    const matchesSearch = !search
        || `${admin.firstName} ${admin.lastName}`.toLowerCase().includes(search)
        || admin.email.toLowerCase().includes(search);
    const matchesRole = role === "all" || admin.role === role;
    const matchesStatus = status === "all" || admin.status === status;

    return matchesSearch && matchesRole && matchesStatus;
}

function renderTable() {
    const filtered = admins.filter(matchesFilters);
    if (filtered.length === 0) {
        elements.body.innerHTML = "";
        elements.empty.classList.remove("d-none");
        return;
    }

    elements.empty.classList.add("d-none");
    elements.body.innerHTML = filtered.map(admin => `
        <tr>
            <td>
                <div class="admin-cell">
                    <img src="${admin.avatar}" alt="${admin.firstName}">
                    <div class="text-start">
                        <div class="admin-name">${admin.firstName} ${admin.lastName}</div>
                        <div class="admin-sub">ID: ${admin.id}</div>
                    </div>
                </div>
            </td>
            <td><span class="role-badge">${admin.role}</span></td>
            <td class="${admin.status === "online" ? "status-online" : "status-offline"}">
                <span class="status-dot"></span>${admin.status.charAt(0).toUpperCase() + admin.status.slice(1)}
            </td>
            <td>
                <span class="badge bg-primary bg-opacity-25 text-primary">${admin.email}</span>
            </td>
            <td>
                <span class="badge bg-secondary bg-opacity-25 text-secondary">${admin.createdAt}</span>
            </td>
            <td>
                <div class="dropdown action-menu">
                    <button class="btn btn-sm btn-outline-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                        <i class="bi bi-three-dots"></i>
                    </button>
                    <ul class="dropdown-menu dropdown-menu-end">
                        <li><button class="dropdown-item" data-id="${admin.id}" data-action="edit"><i class="bi bi-pencil-square me-2"></i>Edit</button></li>
                        <li><button class="dropdown-item text-danger" data-id="${admin.id}" data-action="delete"><i class="bi bi-trash me-2"></i>Delete</button></li>
                    </ul>
                </div>
            </td>
        </tr>
    `).join("");
}

function resetAddForm() {
    elements.addForm.reset();
    const preview = document.getElementById("previewImageAdd");
    if (preview) preview.src = avatarPool[0];
}

function handleAdd(event) {
    event.preventDefault();
    const form = event.target;
    const firstName = form.firstname.value.trim();
    const lastName = form.lastname.value.trim();
    const email = form.email.value.trim();
    const role = form.role.value;
    const status = form.status.value;
    const avatarFile = form.profile_image.files[0];

    if (!firstName || !lastName || !email) return;

    const createAdmin = (avatar) => {
        admins.unshift({
            id: makeId(),
            firstName,
            lastName,
            email,
            role,
            status,
            createdAt: new Date().toISOString().slice(0, 10),
            avatar
        });
        saveAdmins();
        renderTable();
        resetAddForm();
        bootstrap.Modal.getInstance(document.getElementById("addAdminModal")).hide();
        showToast("Admin added.", "success");
    };

    if (avatarFile) {
        const reader = new FileReader();
        reader.onload = () => createAdmin(reader.result);
        reader.readAsDataURL(avatarFile);
    } else {
        createAdmin(avatarPool[admins.length % avatarPool.length]);
    }
}

function openEditModal(id) {
    const admin = admins.find(item => item.id === id);
    if (!admin) return;

    elements.editId.value = admin.id;
    document.getElementById("firstname_edit").value = admin.firstName;
    document.getElementById("lastname_edit").value = admin.lastName;
    document.getElementById("email_edit").value = admin.email;
    document.getElementById("role_edit").value = admin.role;
    document.getElementById("status_edit").value = admin.status;

    const preview = document.getElementById("previewImageEdit");
    if (preview) preview.src = admin.avatar;

    new bootstrap.Modal(document.getElementById("editAdminModal")).show();
}

function handleEdit(event) {
    event.preventDefault();
    const form = event.target;
    const id = elements.editId.value;
    const admin = admins.find(item => item.id === id);
    if (!admin) return;

    const avatarFile = form.profile_image.files[0];
    const updateAdmin = (avatar) => {
        admin.firstName = form.firstname.value.trim();
        admin.lastName = form.lastname.value.trim();
        admin.email = form.email.value.trim();
        admin.role = form.role.value;
        admin.status = form.status.value;
        if (avatar) admin.avatar = avatar;

        saveAdmins();
        renderTable();
        bootstrap.Modal.getInstance(document.getElementById("editAdminModal")).hide();
        showToast("Admin updated.", "success");
    };

    if (avatarFile) {
        const reader = new FileReader();
        reader.onload = () => updateAdmin(reader.result);
        reader.readAsDataURL(avatarFile);
    } else {
        updateAdmin(null);
    }
}

function requestDelete(id) {
    deleteTargetId = id;
    const admin = admins.find(item => item.id === id);
    if (admin && elements.deleteName) {
        elements.deleteName.textContent = `${admin.firstName} ${admin.lastName}`;
    }
    new bootstrap.Modal(document.getElementById("deleteAdminModal")).show();
}

function confirmDelete() {
    if (!deleteTargetId) return;
    admins = admins.filter(item => item.id !== deleteTargetId);
    deleteTargetId = null;
    saveAdmins();
    renderTable();
    bootstrap.Modal.getInstance(document.getElementById("deleteAdminModal")).hide();
    showToast("Admin deleted.", "danger");
}

function handleTableClick(event) {
    const actionBtn = event.target.closest("[data-action]");
    if (!actionBtn) return;
    const action = actionBtn.dataset.action;
    const id = actionBtn.dataset.id;

    if (action === "edit") openEditModal(id);
    if (action === "delete") requestDelete(id);
}

function bindEvents() {
    elements.search.addEventListener("input", renderTable);
    elements.roleFilter.addEventListener("change", renderTable);
    elements.statusFilter.addEventListener("change", renderTable);

    elements.addForm.addEventListener("submit", handleAdd);
    elements.editForm.addEventListener("submit", handleEdit);
    elements.confirmDelete.addEventListener("click", confirmDelete);

    elements.body.addEventListener("click", handleTableClick);
}

bindEvents();
renderTable();
