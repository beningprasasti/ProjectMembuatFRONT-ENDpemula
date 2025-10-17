const STORAGE_KEY = 'BOOKSHELF_APP';
let books = [];
let editingBookId = null;

document.addEventListener('DOMContentLoaded', function() {
  loadBooksFromStorage();
  initializeApp();
});

function initializeApp() {
  const bookForm = document.getElementById('bookForm');
  const searchForm = document.getElementById('searchBook');
  const isCompleteCheckbox = document.getElementById('bookFormIsComplete');

  bookForm.addEventListener('submit', function(e) {
    e.preventDefault();
    handleSubmitBook();
  });

  searchForm.addEventListener('submit', function(e) {
    e.preventDefault();
    handleSearchBook();
  });

  isCompleteCheckbox.addEventListener('change', function() {
    updateSubmitButtonText();
  });

  renderBooks();
}

function handleSubmitBook() {
  const title = document.getElementById('bookFormTitle').value.trim();
  const author = document.getElementById('bookFormAuthor').value.trim();
  const yearInput = document.getElementById('bookFormYear').value;
  const year = parseInt(yearInput);
  const isComplete = document.getElementById('bookFormIsComplete').checked;

  if (!title || !author || !yearInput) {
    alert('Mohon lengkapi semua field!');
    return;
  }

  if (editingBookId !== null) {
    updateBook(editingBookId, title, author, year, isComplete);
    editingBookId = null;
  } else {
    addBook(title, author, year, isComplete);
  }

  resetForm();
  renderBooks();
}

function handleSearchBook() {
  const searchTitle = document.getElementById('searchBookTitle').value.toLowerCase().trim();
  renderBooks(searchTitle);
}

function addBook(title, author, year, isComplete) {
  const book = {
    id: Date.now(),
    title: title,
    author: author,
    year: year,
    isComplete: isComplete
  };

  books.push(book);
  saveBooksToStorage();
}

function updateBook(id, title, author, year, isComplete) {
  const bookIndex = books.findIndex(function(book) {
    return book.id === id;
  });

  if (bookIndex !== -1) {
    books[bookIndex] = {
      id: id,
      title: title,
      author: author,
      year: year,
      isComplete: isComplete
    };
    saveBooksToStorage();
  }
}

function deleteBook(id) {
  const bookIndex = books.findIndex(function(book) {
    return book.id === id;
  });

  if (bookIndex !== -1) {
    books.splice(bookIndex, 1);
    saveBooksToStorage();
    renderBooks();
  }
}

function toggleBookComplete(id) {
  const book = books.find(function(book) {
    return book.id === id;
  });

  if (book) {
    book.isComplete = !book.isComplete;
    saveBooksToStorage();
    renderBooks();
  }
}

function editBook(id) {
  const book = books.find(function(book) {
    return book.id === id;
  });

  if (book) {
    document.getElementById('bookFormTitle').value = book.title;
    document.getElementById('bookFormAuthor').value = book.author;
    document.getElementById('bookFormYear').value = book.year;
    document.getElementById('bookFormIsComplete').checked = book.isComplete;

    editingBookId = id;
    updateSubmitButtonText();

    const submitButton = document.getElementById('bookFormSubmit');
    submitButton.innerHTML = 'Update Buku';

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function resetForm() {
  document.getElementById('bookForm').reset();
  editingBookId = null;
  updateSubmitButtonText();
}

function updateSubmitButtonText() {
  const isComplete = document.getElementById('bookFormIsComplete').checked;
  const submitButton = document.getElementById('bookFormSubmit');

  if (editingBookId !== null) {
    submitButton.innerHTML = 'Update Buku';
  } else {
    const statusText = isComplete ? 'Selesai dibaca' : 'Belum selesai dibaca';
    submitButton.innerHTML = 'Masukkan Buku ke rak <span>' + statusText + '</span>';
  }
}

function createBookElement(book) {
  const bookItem = document.createElement('div');
  bookItem.setAttribute('data-bookid', book.id);
  bookItem.setAttribute('data-testid', 'bookItem');

  const title = document.createElement('h3');
  title.setAttribute('data-testid', 'bookItemTitle');
  title.textContent = book.title;

  const author = document.createElement('p');
  author.setAttribute('data-testid', 'bookItemAuthor');
  author.textContent = 'Penulis: ' + book.author;

  const year = document.createElement('p');
  year.setAttribute('data-testid', 'bookItemYear');
  year.textContent = 'Tahun: ' + book.year;

  const buttonContainer = document.createElement('div');

  const toggleButton = document.createElement('button');
  toggleButton.setAttribute('data-testid', 'bookItemIsCompleteButton');
  toggleButton.textContent = book.isComplete ? 'Belum selesai dibaca' : 'Selesai dibaca';
  toggleButton.addEventListener('click', function() {
    toggleBookComplete(book.id);
  });

  const deleteButton = document.createElement('button');
  deleteButton.setAttribute('data-testid', 'bookItemDeleteButton');
  deleteButton.textContent = 'Hapus Buku';
  deleteButton.addEventListener('click', function() {
    const confirmDelete = confirm('Apakah Anda yakin ingin menghapus buku "' + book.title + '"?');
    if (confirmDelete) {
      deleteBook(book.id);
    }
  });

  const editButton = document.createElement('button');
  editButton.setAttribute('data-testid', 'bookItemEditButton');
  editButton.textContent = 'Edit Buku';
  editButton.addEventListener('click', function() {
    editBook(book.id);
  });

  buttonContainer.appendChild(toggleButton);
  buttonContainer.appendChild(deleteButton);
  buttonContainer.appendChild(editButton);

  bookItem.appendChild(title);
  bookItem.appendChild(author);
  bookItem.appendChild(year);
  bookItem.appendChild(buttonContainer);

  return bookItem;
}

function renderBooks(searchQuery) {
  const incompleteBookList = document.getElementById('incompleteBookList');
  const completeBookList = document.getElementById('completeBookList');

  incompleteBookList.innerHTML = '';
  completeBookList.innerHTML = '';

  let filteredBooks = books;

  if (searchQuery) {
    filteredBooks = books.filter(function(book) {
      return book.title.toLowerCase().includes(searchQuery);
    });
  }

  const incompleteBooks = filteredBooks.filter(function(book) {
    return !book.isComplete;
  });

  const completeBooks = filteredBooks.filter(function(book) {
    return book.isComplete;
  });

  if (incompleteBooks.length === 0) {
    const emptyMessage = document.createElement('p');
    emptyMessage.className = 'empty-message';
    emptyMessage.textContent = 'Tidak ada buku di rak ini';
    incompleteBookList.appendChild(emptyMessage);
  } else {
    incompleteBooks.forEach(function(book) {
      incompleteBookList.appendChild(createBookElement(book));
    });
  }

  if (completeBooks.length === 0) {
    const emptyMessage = document.createElement('p');
    emptyMessage.className = 'empty-message';
    emptyMessage.textContent = 'Tidak ada buku di rak ini';
    completeBookList.appendChild(emptyMessage);
  } else {
    completeBooks.forEach(function(book) {
      completeBookList.appendChild(createBookElement(book));
    });
  }
}

function saveBooksToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

function loadBooksFromStorage() {
  const data = localStorage.getItem(STORAGE_KEY);
  if (data) {
    try {
      books = JSON.parse(data);
    } catch (e) {
      books = [];
    }
  } else {
    books = [];
  }
}