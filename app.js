document.addEventListener('DOMContentLoaded', () => {
    const landing = document.getElementById('landing');
    const dashboard = document.getElementById('dashboard');
    const backBtn = document.getElementById('back-btn');
    const subjectCards = document.querySelectorAll('.subject-card');
    const allDropdownItems = document.querySelectorAll('.dropdown li');
    const tabButtons = document.querySelectorAll('.tab-btn');
    const outputFrame = document.getElementById('output-frame');
    const codeContent = document.getElementById('code-content');
    const currentTitle = document.getElementById('current-question-title');
    const copyBtn = document.getElementById('copy-btn');
    const navItems = document.querySelectorAll('.nav-item.has-dropdown');

    function showDashboard() {
        landing.classList.add('hidden');
        dashboard.classList.remove('hidden');
    }

    function showLanding() {
        dashboard.classList.add('hidden');
        landing.classList.remove('hidden');
    }

    backBtn.addEventListener('click', showLanding);

    subjectCards.forEach(card => {
        card.addEventListener('click', () => {
            const firstFile = card.getAttribute('data-first');
            const firstTitle = card.getAttribute('data-title');
            const group = card.getAttribute('data-subject');

            showDashboard();
            loadQuestion(firstFile, firstTitle);

            allDropdownItems.forEach(i => i.classList.remove('active'));
            const firstItem = document.querySelector(
                `.nav-item[data-group="${group}"] .dropdown li`
            );
            if (firstItem) firstItem.classList.add('active');

            document.querySelector('[data-tab="output"]').click();
        });
    });

    navItems.forEach(item => {
        const btn = item.querySelector('.nav-link');
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = item.classList.contains('open');
            navItems.forEach(n => n.classList.remove('open'));
            if (!isOpen) item.classList.add('open');
        });
    });

    document.addEventListener('click', () => {
        navItems.forEach(n => n.classList.remove('open'));
    });

    const loadQuestion = async (filename, title) => {
        currentTitle.textContent = title;
        outputFrame.src = filename;

        try {
            codeContent.textContent = 'Loading source code...';
            const response = await fetch(filename);
            if (!response.ok) throw new Error('Failed to fetch');

            let text = await response.text();
            text = text.replace(/\n?<!-- Code injected by live-server -->[\s\S]*?<\/script>/i, '');

            codeContent.textContent = text;
            if (window.Prism) Prism.highlightElement(codeContent);
        } catch (error) {
            codeContent.textContent = `Error loading source code: ${error.message}`;
        }
    };

    allDropdownItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.stopPropagation();
            allDropdownItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');

            const targetFile = item.getAttribute('data-target');
            const title = item.textContent.trim();
            loadQuestion(targetFile, title);

            document.querySelector('[data-tab="output"]').click();
            navItems.forEach(n => n.classList.remove('open'));
        });
    });

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            tabButtons.forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(`${btn.getAttribute('data-tab')}-pane`).classList.add('active');
        });
    });

    copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(codeContent.textContent).then(() => {
            const orig = copyBtn.innerHTML;
            copyBtn.innerHTML = '<i class="fa-solid fa-check"></i>';
            setTimeout(() => { copyBtn.innerHTML = orig; }, 2000);
        });
    });
});