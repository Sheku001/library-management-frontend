import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:8080/api/books";

function App() {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingBook, setEditingBook] = useState(null);

    const [formData, setFormData] = useState({
        title: "",
        author: "",
        isbn: "",
        category: "",
        publisher: "",
        publicationYear: "",
        quantity: "",
    });

    // Fetch all books
    const fetchBooks = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(API_URL);

            if (!response.ok) {
                throw new Error("Failed to fetch books");
            }

            const data = await response.json();
            setBooks(data);
        } catch (err) {
            setError(
                "Unable to connect to the library server. Make sure Spring Boot is running."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBooks();
    }, []);

    // Handle form input
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value,
        });
    };

    // Open add book form
    const handleAddBook = () => {
        setEditingBook(null);

        setFormData({
            title: "",
            author: "",
            isbn: "",
            category: "",
            publisher: "",
            publicationYear: "",
            quantity: "",
        });

        setShowForm(true);
    };

    // Open edit form
    const handleEditBook = (book) => {
        setEditingBook(book);

        setFormData({
            title: book.title || "",
            author: book.author || "",
            isbn: book.isbn || "",
            category: book.category || "",
            publisher: book.publisher || "",
            publicationYear: book.publicationYear || "",
            quantity: book.quantity || "",
        });

        setShowForm(true);
    };

    // Save book
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const bookData = {
                title: formData.title,
                author: formData.author,
                isbn: formData.isbn,
                category: formData.category,
                publisher: formData.publisher,
                publicationYear: Number(formData.publicationYear),
                quantity: Number(formData.quantity),
            };

            const url = editingBook
                ? `${API_URL}/${editingBook.id}`
                : API_URL;

            const method = editingBook ? "PUT" : "POST";

            const response = await fetch(url, {
                method: method,
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(bookData),
            });

            if (!response.ok) {
                throw new Error("Failed to save book");
            }

            setShowForm(false);
            setEditingBook(null);

            await fetchBooks();
        } catch (err) {
            setError("Unable to save the book. Please try again.");
        }
    };

    // Delete book
    const handleDeleteBook = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this book?"
        );

        if (!confirmDelete) {
            return;
        }

        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: "DELETE",
            });

            if (!response.ok) {
                throw new Error("Failed to delete book");
            }

            await fetchBooks();
        } catch (err) {
            setError("Unable to delete the book. Please try again.");
        }
    };

    return (
        <div className="app">
            {/* Header */}
            <header className="header">
                <div className="header-content">
                    <div className="logo-section">
                        <div className="logo">📚</div>

                        <div>
                            <h1>Library Management System</h1>
                            <p>Manage your library collection with ease</p>
                        </div>
                    </div>

                    <button className="add-button" onClick={handleAddBook}>
                        + Add Book
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="main-content">
                {/* Dashboard Cards */}
                <section className="dashboard-cards">
                    <div className="stat-card">
                        <div className="stat-icon">📚</div>
                        <div>
                            <p>Total Books</p>
                            <h2>{books.length}</h2>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon">📦</div>
                        <div>
                            <p>Total Copies</p>
                            <h2>
                                {books.reduce(
                                    (total, book) => total + (book.quantity || 0),
                                    0
                                )}
                            </h2>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon">👤</div>
                        <div>
                            <p>Authors</p>
                            <h2>
                                {new Set(books.map((book) => book.author)).size}
                            </h2>
                        </div>
                    </div>
                </section>

                {/* Error Message */}
                {error && (
                    <div className="error-message">
                        ⚠️ {error}
                    </div>
                )}

                {/* Books Section */}
                <section className="books-section">
                    <div className="section-header">
                        <div>
                            <h2>Book Collection</h2>
                            <p>All books currently available in the library</p>
                        </div>

                        <button className="refresh-button" onClick={fetchBooks}>
                            ↻ Refresh
                        </button>
                    </div>

                    {loading ? (
                        <div className="loading">
                            <div className="spinner"></div>
                            <p>Loading books...</p>
                        </div>
                    ) : books.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon">📖</div>
                            <h3>No books found</h3>
                            <p>Start building your library by adding your first book.</p>

                            <button className="add-button" onClick={handleAddBook}>
                                + Add Your First Book
                            </button>
                        </div>
                    ) : (
                        <div className="table-container">
                            <table>
                                <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Title</th>
                                    <th>Author</th>
                                    <th>Category</th>
                                    <th>ISBN</th>
                                    <th>Year</th>
                                    <th>Quantity</th>
                                    <th>Actions</th>
                                </tr>
                                </thead>

                                <tbody>
                                {books.map((book) => (
                                    <tr key={book.id}>
                                        <td>#{book.id}</td>

                                        <td className="book-title">
                                            {book.title}
                                        </td>

                                        <td>{book.author}</td>

                                        <td>
                        <span className="category-badge">
                          {book.category}
                        </span>
                                        </td>

                                        <td>{book.isbn}</td>

                                        <td>{book.publicationYear}</td>

                                        <td>
                        <span className="quantity">
                          {book.quantity}
                        </span>
                                        </td>

                                        <td className="actions">
                                            <button
                                                className="edit-button"
                                                onClick={() => handleEditBook(book)}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                className="delete-button"
                                                onClick={() => handleDeleteBook(book.id)}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </main>

            {/* Add/Edit Book Modal */}
            {showForm && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <div>
                                <h2>
                                    {editingBook ? "Edit Book" : "Add New Book"}
                                </h2>

                                <p>
                                    {editingBook
                                        ? "Update the book information"
                                        : "Enter the details of the new book"}
                                </p>
                            </div>

                            <button
                                className="close-button"
                                onClick={() => setShowForm(false)}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="form-grid">
                                <div className="form-group">
                                    <label>Book Title</label>
                                    <input
                                        type="text"
                                        name="title"
                                        value={formData.title}
                                        onChange={handleChange}
                                        placeholder="Enter book title"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Author</label>
                                    <input
                                        type="text"
                                        name="author"
                                        value={formData.author}
                                        onChange={handleChange}
                                        placeholder="Enter author name"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>ISBN</label>
                                    <input
                                        type="text"
                                        name="isbn"
                                        value={formData.isbn}
                                        onChange={handleChange}
                                        placeholder="Enter ISBN"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Category</label>
                                    <input
                                        type="text"
                                        name="category"
                                        value={formData.category}
                                        onChange={handleChange}
                                        placeholder="e.g. Programming"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Publisher</label>
                                    <input
                                        type="text"
                                        name="publisher"
                                        value={formData.publisher}
                                        onChange={handleChange}
                                        placeholder="Enter publisher"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Publication Year</label>
                                    <input
                                        type="number"
                                        name="publicationYear"
                                        value={formData.publicationYear}
                                        onChange={handleChange}
                                        placeholder="e.g. 2024"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Quantity</label>
                                    <input
                                        type="number"
                                        name="quantity"
                                        value={formData.quantity}
                                        onChange={handleChange}
                                        placeholder="Enter quantity"
                                        min="0"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-actions">
                                <button
                                    type="button"
                                    className="cancel-button"
                                    onClick={() => setShowForm(false)}
                                >
                                    Cancel
                                </button>

                                <button type="submit" className="save-button">
                                    {editingBook ? "Update Book" : "Add Book"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default App;