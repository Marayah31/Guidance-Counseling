document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.querySelector('.login-form');

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value;
            // Simple feedback for the demo
            const button = loginForm.querySelector('button');
            const originalText = button.textContent;

            button.textContent = 'Logging in...';
            button.disabled = true;

            setTimeout(() => {
                button.textContent = 'Success! Redirecting...';

                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 500);
                button.disabled = false;
            }, 1000);
        });
    }

    // Add visible class to elements for entrance animations if we added them in CSS
    // For now, this is a placeholder for future dynamic behaviors
    console.log("Guidance Portal Loaded");
});
