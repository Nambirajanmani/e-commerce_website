// Dynamic Toast Alerts Utility
const Toast = {
    // Initializer to create container if missing
    init: function() {
        let container = document.querySelector('.toast-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'toast-container';
            document.body.appendChild(container);
        }
        return container;
    },

    // Show toast message
    show: function(message, type = 'info', duration = 3000) {
        const container = this.init();

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        let icon = 'fa-info-circle';
        if (type === 'success') icon = 'fa-check-circle';
        if (type === 'error') icon = 'fa-exclamation-circle';
        if (type === 'warning') icon = 'fa-exclamation-triangle';

        toast.innerHTML = `
            <div class="toast-content">
                <i class="fas ${icon}"></i>
                <span>${message}</span>
            </div>
            <button class="toast-close"><i class="fas fa-times"></i></button>
        `;

        container.appendChild(toast);

        // Slide in
        setTimeout(() => {
            toast.classList.add('show');
        }, 50);

        // Slide out timer
        const timer = setTimeout(() => {
            this.dismiss(toast);
        }, duration);

        // Close on button click
        toast.querySelector('.toast-close').addEventListener('click', () => {
            clearTimeout(timer);
            this.dismiss(toast);
        });
    },

    // Dismiss animation
    dismiss: function(toast) {
        toast.classList.remove('show');
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 400);
    },

    // Shortcut methods
    success: function(msg, dur) { this.show(msg, 'success', dur); },
    error: function(msg, dur) { this.show(msg, 'error', dur); },
    warning: function(msg, dur) { this.show(msg, 'warning', dur); },
    info: function(msg, dur) { this.show(msg, 'info', dur); }
};

// Expose globally
window.Toast = Toast;
