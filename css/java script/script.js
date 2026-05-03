const toggle = document.getElementById('darkModeToggle');

toggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');

    // Change icon
    const icon = toggle.querySelector('i');
    if (document.body.classList.contains('dark-mode')) {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
        toggle.textContent = ' Dark Mode';
        toggle.prepend(icon);
    } else {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
        toggle.textContent = ' Dark Mode';
        toggle.prepend(icon);
    }
});