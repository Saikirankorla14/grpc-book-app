const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
const path = require("path");

// Load the proto file
const packageDef = protoLoader.loadSync(
  path.join(__dirname, "proto/book.proto"),
  {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
  },
);
const bookProto = grpc.loadPackageDefinition(packageDef).book;

// In-memory database
let books = [];
let nextId = 1;

// --- Service Implementations ---

function addBook(call, callback) {
  const { title, author } = call.request;

  if (!title || !author) {
    return callback({
      code: grpc.status.INVALID_ARGUMENT,
      message: "Title and author are required",
    });
  }

  const book = { id: nextId++, title, author };
  books.push(book);

  console.log(`📖 Book added: [${book.id}] "${book.title}" by ${book.author}`);
  callback(null, { ...book, message: "Book added successfully!" });
}

function getBook(call, callback) {
  const book = books.find((b) => b.id === call.request.id);

  if (!book) {
    return callback({ code: grpc.status.NOT_FOUND, message: "Book not found" });
  }

  callback(null, { ...book, message: "Book found!" });
}

function listBooks(call, callback) {
  console.log(`📚 Listing all ${books.length} books`);
  callback(null, { books });
}

// --- Start Server ---

const server = new grpc.Server();

server.addService(bookProto.BookService.service, {
  addBook,
  getBook,
  listBooks,
});

const PORT = "0.0.0.0:50051";
server.bindAsync(PORT, grpc.ServerCredentials.createInsecure(), (err, port) => {
  if (err) {
    console.error("Failed to start server:", err);
    return;
  }
  console.log(`✅ gRPC Server running on port ${port}`);
});
