// =========================================================================
// 1. HTML-ELEMENTE AUSWÄHLEN
// =========================================================================
const themeToggleBtn = document.getElementById('theme-toggle');
const welcomeScreen = document.getElementById('welcome-screen');
const startBtn = document.getElementById('start-btn');
const mainApp = document.getElementById('main-app');

const form = document.getElementById('book-form');
const titleInput = document.getElementById('title-input');
const authorInput = document.getElementById('author-input');
const categorySelect = document.getElementById('category-select');
const resetBtn = document.getElementById('reset-btn');
const titleSuggestions = document.getElementById('title-suggestions');
const authorSuggestions = document.getElementById('author-suggestions');
const resultsContainer = document.getElementById('results');
const readingListContainer = document.getElementById('reading-list');
const toastElement = document.getElementById('toast-notification');

const accordionBtn = document.getElementById('accordion-btn');
const accordionPanel = document.getElementById('accordion-panel');
const modal = document.getElementById('book-modal');
const closeModalBtn = document.getElementById('close-modal');

// Hilfsfunktion: Sonderzeichen aus API-Daten sicher entschärfen (XSS- & Attribut-Schutz)
function escapeHtml(text) {
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

// =========================================================================
// 2. FARBSCHEMA WECHSELN (Kerzenlicht Dark-Mode <-> Tageslicht Light-Mode)
// =========================================================================
const savedTheme = localStorage.getItem('leseecke-theme') || 'dark';
if (savedTheme === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
    themeToggleBtn.textContent = '🕯️ Kerzenlicht-Modus';
}

themeToggleBtn.addEventListener('click', () => {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    
    if (isLight) {
        document.documentElement.removeAttribute('data-theme');
        themeToggleBtn.textContent = '☀️ Tageslicht-Modus';
        localStorage.setItem('leseecke-theme', 'dark');
    } else {
        document.documentElement.setAttribute('data-theme', 'light');
        themeToggleBtn.textContent = '🕯️ Kerzenlicht-Modus';
        localStorage.setItem('leseecke-theme', 'light');
    }
});

// =========================================================================
// 3. STARTSEITE -> HAUPTANSICHT WECHSELN
// =========================================================================
startBtn.addEventListener('click', () => {
    welcomeScreen.classList.add('hidden');
    mainApp.classList.remove('hidden');
    titleInput.focus();
});

// =========================================================================
// 4. ACCORDION MIT JAVASCRIPT ANIMIEREN
// =========================================================================
accordionBtn.addEventListener('click', () => {
    const isExpanded = accordionBtn.getAttribute('aria-expanded') === 'true';

    if (isExpanded) {
        accordionBtn.setAttribute('aria-expanded', 'false');
        accordionPanel.style.maxHeight = null;
    } else {
        accordionBtn.setAttribute('aria-expanded', 'true');
        accordionPanel.style.maxHeight = accordionPanel.scrollHeight + 'px';
    }
});

// =========================================================================
// 5. TOAST-BENACHRICHTIGUNG
// =========================================================================
let toastTimeout;
function showToast(message) {
    toastElement.textContent = message;
    toastElement.classList.add('show');

    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toastElement.classList.remove('show');
    }, 3000);
}

// Inline-SVG als Ersatz-Cover (0 zusätzliche HTTP-Requests)
const fallbackCover = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="150" height="220" viewBox="0 0 150 220">
  <rect width="150" height="220" fill="#2b2019"/>
  <rect x="10" y="10" width="130" height="200" fill="none" stroke="#d49b54" stroke-width="2"/>
  <text x="75" y="105" font-family="Georgia, serif" font-size="16" fill="#ede4d8" text-anchor="middle">Kein Cover</text>
  <text x="75" y="128" font-family="Georgia, serif" font-size="12" fill="#a89988" text-anchor="middle">vorhanden</text>
</svg>`);

// =========================================================================
// 6. DAUERHAFTE LESELISTE (localStorage)
// =========================================================================
let myReadingList = JSON.parse(localStorage.getItem('myReadingList')) || [];

function saveReadingList() {
    localStorage.setItem('myReadingList', JSON.stringify(myReadingList));
}

// =========================================================================
// 7. DATENBASIS FÜR VORSCHLÄGE & DYNAMISCHE KATEGORIEN
// =========================================================================
const allCategories = [
    { value: "fantasy", label: "🧙‍♂️ Fantasy" },
    { value: "sci-fi", label: "🚀 Science Fiction" },
    { value: "romance", label: "❤️ Romanze" },
    { value: "thriller", label: "🔪 Thriller & Krimi" },
    { value: "history", label: "📜 Historischer Roman" }
];

const bookCatalog = [
    { title: "Harry Potter", author: "J.K. Rowling", categories: ["fantasy"] },
    { title: "Der Herr der Ringe", author: "J.R.R. Tolkien", categories: ["fantasy"] },
    { title: "Der Hobbit", author: "J.R.R. Tolkien", categories: ["fantasy"] },
    { title: "Dune", author: "Frank Herbert", categories: ["sci-fi"] },
    { title: "Der Schwarm", author: "Frank Schätzing", categories: ["sci-fi", "thriller"] },
    { title: "Stolz und Vorurteil", author: "Jane Austen", categories: ["romance", "history"] },
    { title: "Sakrileg", author: "Dan Brown", categories: ["thriller"] },
    { title: "Illuminati", author: "Dan Brown", categories: ["thriller"] },
    { title: "Es", author: "Stephen King", categories: ["thriller"] },
    { title: "Die Säulen der Erde", author: "Ken Follett", categories: ["history"] },
    { title: "Mord im Orient-Express", author: "Agatha Christie", categories: ["thriller"] },
    { title: "Sherlock Holmes", author: "Arthur Conan Doyle", categories: ["thriller", "history"] }
];

function updateCategoryOptions() {
    const typedTitle = titleInput.value.trim().toLowerCase();
    const typedAuthor = authorInput.value.trim().toLowerCase();

    const matchingBooks = bookCatalog.filter(book => {
        const titleMatches = typedTitle === '' || book.title.toLowerCase().includes(typedTitle);
        const authorMatches = typedAuthor === '' || book.author.toLowerCase().includes(typedAuthor);
        return titleMatches && authorMatches;
    });

    let availableCategories = allCategories;

    if ((typedTitle !== '' || typedAuthor !== '') && matchingBooks.length > 0) {
        const allowedValues = [];
        matchingBooks.forEach(book => {
            book.categories.forEach(cat => {
                if (!allowedValues.includes(cat)) {
                    allowedValues.push(cat);
                }
            });
        });
        availableCategories = allCategories.filter(cat => allowedValues.includes(cat.value));
    }

    categorySelect.innerHTML = '<option value="">Alle passenden Kategorien</option>';
    availableCategories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat.value;
        option.textContent = cat.label;
        categorySelect.appendChild(option);
    });
}

updateCategoryOptions();
renderReadingList();

// =========================================================================
// 8. AUTO-VORSCHLÄGE & LIVE-FILTER (Wiederverwendbare Funktion)
// =========================================================================
function setupSuggestions(inputEl, suggestionsEl, fieldKey) {
    inputEl.addEventListener('input', () => {
        const typedText = inputEl.value.trim().toLowerCase();
        suggestionsEl.innerHTML = '';
        updateCategoryOptions();

        if (typedText.length > 0) {
            const uniqueValues = [...new Set(bookCatalog.map(book => book[fieldKey]))];
            const matches = uniqueValues.filter(val => val.toLowerCase().startsWith(typedText));

            matches.slice(0, 2).forEach(matchValue => {
                const div = document.createElement('div');
                div.className = 'suggestion-item';
                div.textContent = matchValue;

                div.addEventListener('click', () => {
                    inputEl.value = matchValue;
                    suggestionsEl.innerHTML = '';
                    updateCategoryOptions();
                });
                suggestionsEl.appendChild(div);
            });
        }
    });
}

setupSuggestions(titleInput, titleSuggestions, 'title');
setupSuggestions(authorInput, authorSuggestions, 'author');

resetBtn.addEventListener('click', () => {
    form.reset();
    titleSuggestions.innerHTML = '';
    authorSuggestions.innerHTML = '';
    document.getElementById('title-error').style.display = 'none';
    document.getElementById('author-error').style.display = 'none';
    document.getElementById('general-error').style.display = 'none';
    titleInput.classList.remove('input-valid', 'input-error');
    authorInput.classList.remove('input-valid', 'input-error');
    updateCategoryOptions();

    resultsContainer.innerHTML = '<p class="empty-message">Gib oben einen Titel, einen Autor oder eine Kategorie ein, um das Archiv zu durchsuchen.</p>';
});

document.addEventListener('click', (event) => {
    if (event.target !== titleInput) titleSuggestions.innerHTML = '';
    if (event.target !== authorInput) authorSuggestions.innerHTML = '';
});

// =========================================================================
// 9. VALIDIERUNG & FORMULAR ABSENDEN
// =========================================================================
form.addEventListener('submit', (event) => {
    event.preventDefault();

    const title = titleInput.value.trim();
    const author = authorInput.value.trim();
    const category = categorySelect.value;
    const generalError = document.getElementById('general-error');
    const titleError = document.getElementById('title-error');
    const authorError = document.getElementById('author-error');

    let isValid = true;
    generalError.style.display = 'none';

    const titleRegex = /^[a-zA-Z0-9\säöüÄÖÜß\-:!?]{2,50}$/;
    const authorRegex = /^[a-zA-ZäöüÄÖÜß\s.\-]{2,40}$/;

    if (title === '' && author === '' && category === '') {
        generalError.textContent = "❌ Bitte gib mindestens einen Titel, einen Autor oder eine Kategorie ein.";
        generalError.style.display = 'block';
        return;
    }

    if (title !== '' && !titleRegex.test(title)) {
        titleError.textContent = "❌ Ungültiger Titel (2–50 erlaubte Zeichen).";
        titleError.style.display = 'block';
        titleInput.classList.add('input-error');
        titleInput.classList.remove('input-valid');
        isValid = false;
    } else {
        titleError.style.display = 'none';
        titleInput.classList.remove('input-error');
        if (title !== '') titleInput.classList.add('input-valid');
    }

    if (author !== '' && !authorRegex.test(author)) {
        authorError.textContent = "❌ Ungültiger Autor (nur Buchstaben, Leerzeichen, Punkt, Bindestrich).";
        authorError.style.display = 'block';
        authorInput.classList.add('input-error');
        authorInput.classList.remove('input-valid');
        isValid = false;
    } else {
        authorError.style.display = 'none';
        authorInput.classList.remove('input-error');
        if (author !== '') authorInput.classList.add('input-valid');
    }

    if (!isValid) return;

    searchBooks(title, author, category);
});

// =========================================================================
// 10. API-ANFRAGE & PERFORMANCE-OPTIMIERTE BUCHKARTEN
// =========================================================================
async function searchBooks(title, author, category) {
    let url = `https://openlibrary.org/search.json?limit=15&fields=key,title,author_name,first_publish_year,cover_i,number_of_pages_median,ratings_average,subject`;
    
    if (title) url += `&title=${encodeURIComponent(title)}`;
    if (author) url += `&author=${encodeURIComponent(author)}`;
    if (category) url += `&subject=${encodeURIComponent(category)}`;

    resultsContainer.innerHTML = '<p class="empty-message">🕯️ Stöbere im Buchkatalog... Bitte einen Moment Geduld.</p>';

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Serverfehler (Status ${response.status}).`);

        const data = await response.json();
        if (!data || !Array.isArray(data.docs)) {
            throw new Error("Die API hat keine gültigen Buchdaten geliefert.");
        }

        let books = data.docs;
        books = books.filter(book => book.title && book.author_name && book.first_publish_year);
        books.sort((a, b) => b.first_publish_year - a.first_publish_year);
        books = books.slice(0, 9);

        resultsContainer.innerHTML = '';

        if (books.length === 0) {
            resultsContainer.innerHTML = '<p class="empty-message">Leider keine passenden Bücher gefunden. Versuche es mit einem anderen Suchbegriff.</p>';
            return;
        }

        books.forEach((book, index) => {
            const card = document.createElement('article');
            card.className = 'book-card card-animate';
            card.style.animationDelay = `${index * 80}ms`;

            const safeTitle = escapeHtml(book.title);
            const safeAuthor = escapeHtml(book.author_name[0]);
            const coverUrl = book.cover_i 
                ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg` 
                : fallbackCover;

            const pagesText = book.number_of_pages_median 
                ? `📄 ca. ${book.number_of_pages_median} Seiten` 
                : `📄 Seitenanzahl unbekannt`;

            const ratingHtml = book.ratings_average 
                ? `<span class="rating-badge">⭐ ${book.ratings_average.toFixed(1)} / 5</span>` 
                : '';

            card.innerHTML = `
                <div class="card-top">
                    <img src="${coverUrl}" alt="Cover von ${safeTitle}" width="75" height="112" loading="lazy" class="book-cover">
                    <div class="book-info">
                        <h3>${safeTitle}</h3>
                        <p>✍️ ${safeAuthor}</p>
                        <p>📅 Erstausgabe: ${book.first_publish_year}</p>
                        <p>${pagesText}</p>
                        ${ratingHtml}
                    </div>
                </div>
                <div class="card-actions">
                    <button type="button" class="btn-read">📖 Details &amp; Leseprobe</button>
                    <button type="button" class="btn-add has-tooltip" data-tooltip="Auf die Leseliste setzen" aria-label="Zur Leseliste hinzufügen">+</button>
                </div>
            `;

            card.querySelector('.btn-read').addEventListener('click', () => {
                showDetails(book, coverUrl);
            });

            card.querySelector('.btn-add').addEventListener('click', () => {
                addToReadingList(book.title, book.author_name[0]);
            });

            resultsContainer.appendChild(card);
        });

    } catch (error) {
        resultsContainer.innerHTML = `<p style="color: #e05252; font-weight: bold;">⚠️ Fehler: ${escapeHtml(error.message)}</p>`;
    }
}

// =========================================================================
// 11. LESELISTE VERWALTEN
// =========================================================================
function addToReadingList(title, author) {
    const alreadyInList = myReadingList.some(item => item.title === title);

    if (!alreadyInList) {
        myReadingList.push({ title, author });
        saveReadingList();
        renderReadingList();
        showToast(`🔖 «${title}» zur Leseliste hinzugefügt.`);
    } else {
        showToast(`ℹ️ «${title}» steht bereits auf deiner Leseliste.`);
    }
}

function removeFromReadingList(title) {
    myReadingList = myReadingList.filter(item => item.title !== title);
    saveReadingList();
    renderReadingList();
    showToast(`✓ «${title}» als gelesen abgehakt.`);
}

function renderReadingList() {
    readingListContainer.innerHTML = '';

    if (myReadingList.length === 0) {
        readingListContainer.innerHTML = '<li class="empty-list">Deine Leseliste ist noch leer.</li>';
        return;
    }

    myReadingList.forEach(book => {
        const li = document.createElement('li');
        li.innerHTML = `
            <div>
                <strong>${escapeHtml(book.title)}</strong><br>
                <small>von ${escapeHtml(book.author)}</small>
            </div>
            <button type="button" class="btn-check has-tooltip" data-tooltip="Als gelesen abhaken" aria-label="Als gelesen abhaken">✓</button>
        `;

        li.querySelector('.btn-check').addEventListener('click', () => {
            removeFromReadingList(book.title);
        });

        readingListContainer.appendChild(li);
    });
}

// =========================================================================
// 12. DETAIL-MODAL MIT FOKUS-STEUERUNG & ANIMATION
// =========================================================================
async function showDetails(book, coverUrl) {
    document.getElementById('modal-title').textContent = book.title;
    document.getElementById('modal-author').textContent = `✍️ Autor: ${book.author_name[0]}`;
    document.getElementById('modal-cover').src = coverUrl;
    document.getElementById('modal-cover').alt = `Cover von ${book.title}`;
    document.getElementById('modal-link').href = `https://openlibrary.org${book.key}`;

    const pagesInfo = book.number_of_pages_median ? ` • 📄 ${book.number_of_pages_median} Seiten` : '';
    document.getElementById('modal-stats').textContent = `📅 Erschienen: ${book.first_publish_year}${pagesInfo}`;

    const subjectsContainer = document.getElementById('modal-subjects');
    subjectsContainer.innerHTML = '';
    if (book.subject && Array.isArray(book.subject)) {
        book.subject.slice(0, 4).forEach(topic => {
            const span = document.createElement('span');
            span.className = 'tag';
            span.textContent = topic;
            subjectsContainer.appendChild(span);
        });
    }

    const descContainer = document.getElementById('modal-description');
    descContainer.textContent = "Suche Zusammenfassung im Archiv... ⏳";
    modal.classList.remove('is-closing');

    if (!modal.open) {
        modal.showModal();
    }
    closeModalBtn.focus();

    try {
        const response = await fetch(`https://openlibrary.org${book.key}.json`);
        if (!response.ok) throw new Error("Details nicht abrufbar.");
        const detailData = await response.json();

        let descriptionText = "Für dieses Buch ist leider keine Zusammenfassung hinterlegt.";

        if (detailData.description) {
            if (typeof detailData.description === 'string') {
                descriptionText = detailData.description;
            } else if (detailData.description.value) {
                descriptionText = detailData.description.value;
            }
        }

        descContainer.textContent = descriptionText;
    } catch (error) {
        descContainer.textContent = "Die Leseprobe konnte leider nicht geladen werden.";
    }
}

function closeBookModal() {
    modal.classList.add('is-closing');
    setTimeout(() => {
        modal.classList.remove('is-closing');
        modal.close();
    }, 250);
}

closeModalBtn.addEventListener('click', closeBookModal);

modal.addEventListener('click', (event) => {
    if (event.target === modal) {
        closeBookModal();
    }
});

