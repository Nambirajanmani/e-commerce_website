// Customer Profile Controller
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        UserProfile.init();
    }, 100);
});

const UserProfile = {
    currentUser: null,

    init: function() {
        this.checkAuth();
        this.populateProfileInfo();
        this.bindEvents();
    },

    // Secure path validation
    checkAuth: function() {
        if (typeof AuthService === 'undefined' || typeof Toast === 'undefined') return;

        this.currentUser = AuthService.getCurrentUser();
        if (!this.currentUser || this.currentUser.role !== 'user') {
            window.location.href = '../../index.html';
        }
    },

    populateProfileInfo: function() {
        if (!this.currentUser) return;

        // Sidebar
        const usrName = document.getElementById('usrName');
        const usrEmail = document.getElementById('usrEmail');
        const usrAvatar = document.getElementById('usrAvatar');

        if (usrName) usrName.textContent = this.currentUser.name;
        if (usrEmail) usrEmail.textContent = this.currentUser.email;
        if (usrAvatar && this.currentUser.avatar) usrAvatar.src = this.currentUser.avatar;

        // Form Fields
        const profName = document.getElementById('profName');
        const profEmail = document.getElementById('profEmail');
        const profAvatar = document.getElementById('profAvatar');

        if (profName) profName.value = this.currentUser.name;
        if (profEmail) profEmail.value = this.currentUser.email;
        if (profAvatar) profAvatar.value = this.currentUser.avatar || '';
    },

    bindEvents: function() {
        // Logout handler
        const logoutLink = document.getElementById('usrLogoutLink');
        if (logoutLink && typeof AuthService !== 'undefined') {
            logoutLink.addEventListener('click', (e) => {
                e.preventDefault();
                AuthService.logout();
            });
        }

        // Form Submit
        const form = document.getElementById('profileSettingsForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveProfile();
            });
        }
    },

    saveProfile: async function() {
        if (typeof ApiService === 'undefined' || typeof Toast === 'undefined') return;

        const nameVal = document.getElementById('profName').value.trim();
        const avatarVal = document.getElementById('profAvatar').value.trim();
        const passVal = document.getElementById('profPassword').value;
        const confirmPassVal = document.getElementById('profConfirmPassword').value;

        if (!nameVal) {
            Toast.error('Full Name field cannot be empty.');
            return;
        }

        // Setup changes object
        const updatedFields = {
            name: nameVal,
            avatar: avatarVal || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80'
        };

        // If trying to change password
        if (passVal) {
            if (passVal.length < 6) {
                Toast.error('New Password must be at least 6 characters.');
                return;
            }
            if (passVal !== confirmPassVal) {
                Toast.error('Passwords do not match.');
                return;
            }
            updatedFields.password = passVal;
        }

        try {
            // Update db
            const updatedUser = await ApiService.put('shopverse_users', this.currentUser.id, updatedFields, 'id');
            
            if (updatedUser) {
                // Update session
                const sessionKey = typeof APP_CONFIG !== 'undefined' ? APP_CONFIG.STORAGE_KEYS.SESSION : 'shopverse_session';
                const sessionData = JSON.parse(localStorage.getItem(sessionKey));
                
                sessionData.user.name = updatedUser.name;
                sessionData.user.avatar = updatedUser.avatar;
                localStorage.setItem(sessionKey, JSON.stringify(sessionData));

                // Refresh state
                this.currentUser = sessionData.user;
                this.populateProfileInfo();

                // Refresh header
                if (typeof HeaderComponent !== 'undefined') {
                    HeaderComponent.render();
                }

                Toast.success('Profile settings updated successfully.');
                
                // Clear password fields
                document.getElementById('profPassword').value = '';
                document.getElementById('profConfirmPassword').value = '';
            } else {
                Toast.error('Failed to update profile record.');
            }
        } catch (e) {
            console.error('Profile update error:', e);
            Toast.error('An error occurred during updating.');
        }
    }
};

window.UserProfile = UserProfile;
