// ==========================================
// СПИСОК ПАПОК С ПРОЕКТАМИ
// Чтобы добавить новый проект:
// 1. Создай папку в img/portfolio/ (например, project-3)
// 2. Положи туда фото (main.jpg, 2.jpg...) и файл info.txt
// 3. Впиши новую строку ниже по образцу
// ==========================================
const projectConfigs = [
    { folder: "project-1", photoCount: 2 },
    { folder: "project-2", photoCount: 12 }
];

// ==========================================
// ЛОГИКА ЗАГРУЗКИ ИЗ info.txt И СЛАЙДЕРА
// ==========================================
const portfolioGrid = document.getElementById('portfolio-grid');
const modal = document.getElementById('project-modal');
const modalClose = document.getElementById('modal-close');
const modalTitle = document.getElementById('modal-title');
const modalMainImg = document.getElementById('modal-main-img');
const modalThumbs = document.getElementById('modal-thumbs');
const modalDesc = document.getElementById('modal-desc');
const prevBtn = document.getElementById('prev-photo');
const nextBtn = document.getElementById('next-photo');

let loadedProjects = [];
let currentPhotos = [];
let currentPhotoIndex = 0;

// Загружаем данные всех проектов из их папок
async function initPortfolio() {
    for (let i = 0; i < projectConfigs.length; i++) {
        const config = projectConfigs[i];
        const basePath = `img/portfolio/${config.folder}`;
        
        // Собираем массив путей к фото (main.jpg, 2.jpg, 3.jpg...)
        const photos = [`${basePath}/main.jpg`];
        for (let num = 2; num <= config.photoCount; num++) {
            photos.push(`${basePath}/${num}.jpg`);
        }

        let title = `Проект ${i + 1}`;
        let description = "Описание проекта готовится...";

        // Читаем файл info.txt из папки проекта
        try {
            const response = await fetch(`${basePath}/info.txt`);
            if (response.ok) {
                const text = await response.text();
                // Разделяем текст по переносу строки: 1-я строка = название, остальное = описание
                const lines = text.split(/\r?\n/);
                if (lines[0] && lines[0].trim() !== "") {
                    title = lines[0].trim();
                }
                const restText = lines.slice(1).join("\n").trim();
                if (restText !== "") {
                    description = restText;
                }
            }
        } catch (error) {
            console.warn(`Не удалось прочитать ${basePath}/info.txt:`, error);
        }

        const projectData = {
            title: title,
            cover: `${basePath}/main.jpg`,
            photos: photos,
            description: description
        };

        const projectIndex = loadedProjects.push(projectData) - 1;
        renderProjectCard(projectData, projectIndex);
    }
}

// Создаем карточку проекта на странице
function renderProjectCard(project, index) {
    const card = document.createElement('div');
    card.className = 'portfolio-item';
    card.innerHTML = `
        <div class="portfolio-img-wrap">
            <img src="${project.cover}" alt="${project.title}">
            <span class="photo-count">Фото: ${project.photos.length}</span>
        </div>
        <div class="portfolio-caption">
            <h3>${project.title}</h3>
            <span class="more-link">Смотреть проект →</span>
        </div>
    `;
    card.addEventListener('click', () => openProjectModal(index));
    portfolioGrid.appendChild(card);
}

// Открытие модального окна
function openProjectModal(index) {
    const project = loadedProjects[index];
    currentPhotos = project.photos;
    currentPhotoIndex = 0;

    modalTitle.textContent = project.title;
    modalDesc.textContent = project.description;

    // Создаем миниатюры
    modalThumbs.innerHTML = '';
    currentPhotos.forEach((photoUrl, idx) => {
        const thumb = document.createElement('img');
        thumb.src = photoUrl;
        thumb.alt = `Миниатюра ${idx + 1}`;
        thumb.className = 'thumb-img';
        thumb.addEventListener('click', () => showPhoto(idx));
        modalThumbs.appendChild(thumb);
    });

    // Скрываем стрелки, если в проекте всего 1 фото
    const showArrows = currentPhotos.length > 1 ? 'flex' : 'none';
    prevBtn.style.display = showArrows;
    nextBtn.style.display = showArrows;

    showPhoto(0);

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Показ конкретного фото по индексу
function showPhoto(idx) {
    if (idx < 0) idx = currentPhotos.length - 1;
    if (idx >= currentPhotos.length) idx = 0;
    currentPhotoIndex = idx;

    modalMainImg.src = currentPhotos[currentPhotoIndex];

    const thumbs = modalThumbs.querySelectorAll('.thumb-img');
    thumbs.forEach((thumb, i) => {
        thumb.classList.toggle('active', i === currentPhotoIndex);
    });
}

// Листание стрелками
prevBtn.addEventListener('click', () => showPhoto(currentPhotoIndex - 1));
nextBtn.addEventListener('click', () => showPhoto(currentPhotoIndex + 1));

// Закрытие окна
function closeProjectModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
}

modalClose.addEventListener('click', closeProjectModal);
modal.addEventListener('click', (e) => {
    if (e.target === modal) closeProjectModal();
});

// Управление с клавиатуры
document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('active')) return;
    if (e.key === 'Escape') closeProjectModal();
    if (e.key === 'ArrowLeft') showPhoto(currentPhotoIndex - 1);
    if (e.key === 'ArrowRight') showPhoto(currentPhotoIndex + 1);
});

// Запускаем загрузку портфолио
initPortfolio();
