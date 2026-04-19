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

// Create client connected to server
const client = new bookProto.BookService(
  "localhost:50051",
  grpc.credentials.createInsecure(),
);

// --- Helper to promisify gRPC calls ---
function callRPC(method, request) {
  return new Promise((resolve, reject) => {
    client[method](request, (err, response) => {
      if (err) reject(err);
      else resolve(response);
    });
  });
}

// --- Run Demo ---
async function main() {
  console.log("🚀 gRPC Client starting...\n");

  // 1. Add some books
  const book1 = await callRPC("addBook", {
    title: "The Pragmatic Programmer",
    author: "Andrew Hunt",
  });
  console.log("Added:", book1);

  const book2 = await callRPC("addBook", {
    title: "Clean Code",
    author: "Robert C. Martin",
  });
  console.log("Added:", book2);

  const book3 = await callRPC("addBook", {
    title: "You Don't Know JS",
    author: "Kyle Simpson",
  });
  console.log("Added:", book3);

  console.log("\n--- Fetching a single book ---");

  // 2. Get book by ID
  const found = await callRPC("getBook", { id: 2 });
  console.log("Found:", found);

  console.log("\n--- Listing all books ---");

  // 3. List all books
  const { books } = await callRPC("listBooks", {});
  books.forEach((b) => console.log(`  [${b.id}] "${b.title}" — ${b.author}`));

  console.log("\n✅ Done!");
}

main().catch((err) => {
  console.error("❌ Error:", err.message);
});
