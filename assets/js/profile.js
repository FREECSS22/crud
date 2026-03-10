const PROFILE_KEY = "demo_profile_v1";

const elements = {
    form: document.getElementById("profileForm"),
    saveBtn: document.getElementById("saveProfileBtn"),
    avatar: document.getElementById("profileAvatar"),
    avatarInput: document.getElementById("profileImageInput"),
    name: document.getElementById("profileName"),
    roleLabel: document.getElementById("profileRole"),
    firstName: document.getElementById("firstName"),
    lastName: document.getElementById("lastName"),
    email: document.getElementById("email"),
    role: document.getElementById("role"),
    status: document.getElementById("status"),
    bio: document.getElementById("bio"),
    notif: document.getElementById("notifSwitch"),
    digest: document.getElementById("digestSwitch"),
    toast: document.getElementById("actionToast"),
    toastBody: document.getElementById("actionToastBody")
};

const defaultProfile = {
    avatar: "assets/images/Mark%20James.jpg",
    firstName: "Alex",
    lastName: "Rivera",
    email: "alex.rivera@email.com",
    role: "Administrator",
    status: "online",
    bio: "",
    notif: true,
    digest: false
};

function loadProfile() {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return { ...defaultProfile };
    try {
        return { ...defaultProfile, ...JSON.parse(raw) };
    } catch {
        return { ...defaultProfile };
    }
}

function saveProfile(profile) {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

function setProfileUI(profile) {
    elements.avatar.src = profile.avatar;
    elements.firstName.value = profile.firstName;
    elements.lastName.value = profile.lastName;
    elements.email.value = profile.email;
    elements.role.value = profile.role;
    elements.status.value = profile.status;
    elements.bio.value = profile.bio;
    elements.notif.checked = profile.notif;
    elements.digest.checked = profile.digest;
    elements.name.textContent = `${profile.firstName} ${profile.lastName}`.trim();
    elements.roleLabel.textContent = profile.role;
}

function showToast(message) {
    if (!elements.toast || !elements.toastBody) return;
    elements.toastBody.textContent = message;
    bootstrap.Toast.getOrCreateInstance(elements.toast, { delay: 2200 }).show();
}

function handleSave() {
    if (!elements.form.checkValidity()) {
        elements.form.reportValidity();
        return;
    }

    const profile = {
        avatar: elements.avatar.src,
        firstName: elements.firstName.value.trim(),
        lastName: elements.lastName.value.trim(),
        email: elements.email.value.trim(),
        role: elements.role.value,
        status: elements.status.value,
        bio: elements.bio.value.trim(),
        notif: elements.notif.checked,
        digest: elements.digest.checked
    };

    saveProfile(profile);
    setProfileUI(profile);
    showToast("Profile updated.");
}

function bindEvents() {
    elements.saveBtn.addEventListener("click", handleSave);
    elements.avatarInput.addEventListener("change", (event) => {
        const file = event.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            elements.avatar.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

setProfileUI(loadProfile());
bindEvents();
