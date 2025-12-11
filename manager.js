/* ==========================================================
   LIBRARY MANAGER DASHBOARD — FINAL FULL WORKING VERSION
========================================================== */

const LIB_KEY = "libraryData";

function readLib() {
    const raw = localStorage.getItem(LIB_KEY);
    return raw
      ? JSON.parse(raw)
      : { books: [], borrowedBooks: [], returnedBooks: [], reservations: [], returnRequests: [] };
}

function saveLib(d) {
    localStorage.setItem(LIB_KEY, JSON.stringify(d));
}

/* ----------------------------------------------------------
   LOGOUT
---------------------------------------------------------- */
function logout() {
    localStorage.removeItem("loggedManager");
    window.location.href = "index.html";
}

/* ----------------------------------------------------------
   GENERATE 300 SEED BOOKS
---------------------------------------------------------- */
function generateSeedBooks() {
    const subjects = ["CSE", "ECE", "EEE", "CIVIL", "MECH", "AIML"];
    const years = ["1st Year", "2nd Year", "3rd Year", "4th Year"];
    const categories = ["Textbook", "Reference", "Novel", "Journal", "Others"];

    const books = [];
    let idNum = 1;

    for (let i = 0; i < 100; i++) {
        books.push({
            id: "B" + idNum.toString().padStart(3, "0"),
            title: "Book Title " + idNum,
            author: "Author " + idNum,
            subject: subjects[i % subjects.length],
            year: years[i % years.length],
            category: categories[i % categories.length],
            genre: "General",
            shelf: "S-" + ((i % 20) + 1),
            qty: Math.floor(Math.random() * 5) + 1
        });
        idNum++;
    }

    return books;
}


/* ----------------------------------------------------------
   RESET SEED DATA (RESTORES 300 BOOKS)
---------------------------------------------------------- */
function resetLibrary() {
    if (!confirm("Reset entire library data to 300 default books?")) return;

    const seed = {
        books: generateSeedBooks(),
        borrowedBooks: [],
        returnedBooks: [],
        reservations: [],
        returnRequests: []
    };

    saveLib(seed);

    alert("Library reset to 300 books!");

    displayBooks(1);
    displayBorrowedBooks(1);
    displayReturnedBooks(1);
    displayReservations(1);
    displayReturnRequests(1);
    updateStats();
}

/* ----------------------------------------------------------
   ADD BOOK MODAL
---------------------------------------------------------- */
function openAddBookModal() {
    document.getElementById("modalTitle").innerText = "Add Book";
    document.getElementById("modalSubmitBtn").onclick = submitAddBook;
    document.getElementById("addBookModal").style.display = "flex";

    document.querySelectorAll("#addBookModal input, #addBookModal select")
        .forEach(e => e.value = "");
}

function closeAddBookModal() {
    document.getElementById("addBookModal").style.display = "none";
}

/* ADD NEW BOOK */
function submitAddBook() {
    const lib = readLib();

    const newBook = {
        id: "B" + (lib.books.length + 1).toString().padStart(3, "0"),
        title: mBookName.value,
        author: mBookAuthor.value,
        subject: mBookSubject.value,
        year: mBookYear.value,
        category: mBookCategory.value,
        genre: mBookGenre.value,
        shelf: mBookShelf.value,
        qty: parseInt(mBookQty.value)
    };

    lib.books.push(newBook);
    saveLib(lib);

    closeAddBookModal();
    displayBooks(1);
}

/* ----------------------------------------------------------
   EDIT BOOK
---------------------------------------------------------- */
function editBook(id) {
    const lib = readLib();
    const b = lib.books.find(x => x.id === id);

    document.getElementById("modalTitle").innerText = "Edit Book";

    mBookName.value = b.title;
    mBookAuthor.value = b.author;
    mBookSubject.value = b.subject;
    mBookYear.value = b.year;
    mBookCategory.value = b.category;
    mBookGenre.value = b.genre;
    mBookShelf.value = b.shelf;
    mBookQty.value = b.qty;

    modalSubmitBtn.onclick = function () {
        submitEditBook(id);
    };

    addBookModal.style.display = "flex";
}

function submitEditBook(id) {
    const lib = readLib();
    const b = lib.books.find(x => x.id === id);

    b.title = mBookName.value;
    b.author = mBookAuthor.value;
    b.subject = mBookSubject.value;
    b.year = mBookYear.value;
    b.category = mBookCategory.value;
    b.genre = mBookGenre.value;
    b.shelf = mBookShelf.value;
    b.qty = parseInt(mBookQty.value);

    saveLib(lib);
    closeAddBookModal();
    displayBooks(currentPage.available);
}

/* ----------------------------------------------------------
   DELETE BOOK
---------------------------------------------------------- */
function deleteBook(id) {
    if (!confirm("Delete this book?")) return;

    const lib = readLib();
    lib.books = lib.books.filter(x => x.id !== id);
    saveLib(lib);

    displayBooks(currentPage.available);
}

/* ----------------------------------------------------------
   UPDATE STATS
---------------------------------------------------------- */
function updateStats() {
    const lib = readLib();

    statTotalBooks.innerText = lib.books.length;
    statAvailable.innerText = lib.books.reduce((n, b) => n + b.qty, 0);
    statBorrowers.innerText = lib.borrowedBooks.filter(b => b.status === "Borrowed").length;
    statReservations.innerText = lib.reservations.filter(r => r.status === "Pending").length;
    statOverdue.innerText = lib.borrowedBooks.filter(
        b => new Date() > new Date(b.dueDate) && b.status === "Borrowed"
    ).length;
}

/* ----------------------------------------------------------
   PAGINATION
---------------------------------------------------------- */
let currentPage = {
    available: 1, borrowed: 1, returned: 1, reservations: 1, returns: 1
};

const ITEMS = 8;

function paginate(arr, page) {
    const start = (page - 1) * ITEMS;
    return arr.slice(start, start + ITEMS);
}

function renderPagination(total, page, container, fn) {
    const pages = Math.ceil(total / ITEMS);
    const wrap = document.getElementById(container);
    wrap.innerHTML = "";

    for (let i = 1; i <= pages; i++) {
        wrap.innerHTML += `
        <button class="pagination-btn ${i === page ? "active" : ""}"
                onclick="${fn}(${i})">${i}</button>`;
    }
}

/* ----------------------------------------------------------
   DISPLAY AVAILABLE BOOKS
---------------------------------------------------------- */
function displayBooks(page = 1) {
    currentPage.available = page;

    const lib = readLib();
    const tbody = booksTable.querySelector("tbody");
    tbody.innerHTML = "";

    const q = searchAvailable.value.toLowerCase();
    const fs = filterSubject.value;
    const fy = filterYear.value;
    const fc = filterCategory.value;

    let list = lib.books.filter(b => {
        if (fs && b.subject !== fs) return false;
        if (fy && b.year !== fy) return false;
        if (fc && b.category !== fc) return false;

        if (q)
            return b.title.toLowerCase().includes(q) ||
                   b.author.toLowerCase().includes(q) ||
                   b.id.toLowerCase().includes(q);

        return true;
    });

    const p = paginate(list, page);

    p.forEach(b => {
        tbody.innerHTML += `
        <tr>
            <td>${b.id}</td>
            <td>${b.title}</td>
            <td>${b.author}</td>
            <td>${b.subject}</td>
            <td>${b.year}</td>
            <td>${b.category}</td>
            <td>${b.genre}</td>
            <td>${b.shelf}</td>
            <td>${b.qty}</td>
            <td>
                <button class="edit-btn" onclick="editBook('${b.id}')">Edit</button>
                <button class="delete-btn" onclick="deleteBook('${b.id}')">Delete</button>
            </td>
        </tr>`;
    });

    renderPagination(list.length, page, "pagination", "displayBooks");
    updateStats();
}

/* ----------------------------------------------------------
   DISPLAY RESERVATIONS
---------------------------------------------------------- */
function displayReservations(page = 1) {
    currentPage.reservations = page;

    const lib = readLib();
    const tbody = reservationsTable.querySelector("tbody");
    tbody.innerHTML = "";

    const p = paginate(lib.reservations, page);

    p.forEach(r => {
        tbody.innerHTML += `
        <tr>
            <td>${r.resId}</td>
            <td>${r.bookId}</td>
            <td>${r.bookName}</td>
            <td>${r.studentId}</td>
            <td>${new Date(r.requestedOn).toLocaleString()}</td>
            <td>${new Date(r.expiresOn).toLocaleString()}</td>
            <td>${r.status}</td>
            <td>
                ${r.status === "Pending"
                    ? `<button class="edit-btn" onclick="approveReservation('${r.resId}')">Approve</button>`
                    : "-"}
            </td>
        </tr>`;
    });

    renderPagination(lib.reservations.length, page, "paginationReservations", "displayReservations");
    updateStats();
}

function approveReservation(id) {
    const lib = readLib();
    const r = lib.reservations.find(x => x.resId === id);
    const b = lib.books.find(x => x.id === r.bookId);

    if (b.qty <= 0) return alert("No copies left!");

    b.qty--;

    lib.borrowedBooks.push({
        borrowId: "BOR" + Date.now(),
        bookId: b.id,
        bookName: b.title,
        studentId: r.studentId,
        borrowedOn: new Date().toISOString(),
        dueDate: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString(),
        status: "Borrowed"
    });

    r.status = "Approved";
    saveLib(lib);

    displayBooks(currentPage.available);
    displayReservations(currentPage.reservations);
    displayBorrowedBooks(currentPage.borrowed);
    updateStats();
}

/* ----------------------------------------------------------
   DISPLAY BORROWED BOOKS
---------------------------------------------------------- */
function displayBorrowedBooks(page = 1) {
    currentPage.borrowed = page;

    const lib = readLib();
    const tbody = borrowedTable.querySelector("tbody");
    tbody.innerHTML = "";

    const p = paginate(lib.borrowedBooks, page);

    p.forEach(b => {
        tbody.innerHTML += `
        <tr>
            <td>${b.borrowId}</td>
            <td>${b.bookId}</td>
            <td>${b.bookName}</td>
            <td>${b.studentId}</td>
            <td>${new Date(b.borrowedOn).toLocaleString()}</td>
            <td>${new Date(b.dueDate).toLocaleString()}</td>
            <td>${b.status}</td>
            <td>-</td>
        </tr>`;
    });

    renderPagination(lib.borrowedBooks.length, page, "paginationBorrowed", "displayBorrowedBooks");
}

/* ----------------------------------------------------------
   DISPLAY RETURN REQUESTS
---------------------------------------------------------- */
function displayReturnRequests(page = 1) {
    currentPage.returns = page;

    const lib = readLib();
    const tbody = returnRequestsTable.querySelector("tbody");
    tbody.innerHTML = "";

    const p = paginate(lib.returnRequests, page);

    p.forEach(r => {
        tbody.innerHTML += `
        <tr>
            <td>${r.reqId}</td>
            <td>${r.borrowId}</td>
            <td>${r.bookName}</td>
            <td>${r.studentId}</td>
            <td>${new Date(r.requestedOn).toLocaleString()}</td>
            <td>${r.status}</td>
            <td>
                ${r.status === "Pending"
                    ? `<button class="edit-btn" onclick="approveReturn('${r.reqId}')">Approve</button>`
                    : "-"}
            </td>
        </tr>`;
    });

    renderPagination(lib.returnRequests.length, page, "paginationReturns", "displayReturnRequests");
}

function approveReturn(id) {
    const lib = readLib();
    const r = lib.returnRequests.find(x => x.reqId === id);
    const borrow = lib.borrowedBooks.find(x => x.borrowId === r.borrowId);
    const book = lib.books.find(x => x.id === borrow.bookId);

    borrow.status = "Returned";
    book.qty++;

    lib.returnedBooks.push({
        borrowId: borrow.borrowId,
        bookName: borrow.bookName,
        studentId: borrow.studentId,
        borrowedOn: borrow.borrowedOn,
        returnedOn: new Date().toISOString()
    });

    r.status = "Approved";

    saveLib(lib);

    displayBooks(currentPage.available);
    displayBorrowedBooks(currentPage.borrowed);
    displayReturnRequests(currentPage.returns);
    updateStats();
}

/* ----------------------------------------------------------
   DISPLAY RETURNED HISTORY
---------------------------------------------------------- */
function displayReturnedBooks(page = 1) {
    currentPage.returned = page;

    const lib = readLib();
    const tbody = returnedTable.querySelector("tbody");
    tbody.innerHTML = "";

    const p = paginate(lib.returnedBooks, page);

    p.forEach(r => {
        tbody.innerHTML += `
        <tr>
            <td>${r.borrowId}</td>
            <td>${r.bookName}</td>
            <td>${r.studentId}</td>
            <td>${new Date(r.borrowedOn).toLocaleString()}</td>
            <td>${new Date(r.returnedOn).toLocaleString()}</td>
        </tr>`;
    });

    renderPagination(lib.returnedBooks.length, page, "paginationReturned", "displayReturnedBooks");
}

/* ----------------------------------------------------------
   INITIAL LOAD
---------------------------------------------------------- */
displayBooks();
displayReservations();
displayBorrowedBooks();
displayReturnRequests();
displayReturnedBooks();
updateStats();
