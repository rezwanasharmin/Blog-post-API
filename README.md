# Assignment: Blog Post API Development

Programming Hero • Full Stack Bootcamp • In-Class Task

---

## 📌 Project Overview
Build a simple Blog Post API using **Express.js (Node.js)** with endpoints for creating new blog posts, retrieving all blog posts, and retrieving a blog post by ID. Includes request validation, appropriate HTTP status codes, and error messages.

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18.x or higher
- **npm**: Package Manager

### Installation
```bash
npm install
```

### Running the Server
```bash
npm start
```
*Server running on: `http://localhost:3000`*

### Running Automated Tests
```bash
npm test
```

---

## 📖 API Endpoints & Usage

### 1. Create a Blog Post

- **Method**: `POST`
- **Endpoint**: `/posts`
- **Description**: Accepts `title`, `content`, and `author` in the request body. Validates all fields before creation.

#### ✅ Success Response (201 Created)

**Request Body:**

```json
{
  "title": "Second Title",
  "content": "I need to write some content for a Blog Content. This is just what I can think of right now!! I never done any blogs. He He...",
  "author": "Optimus Prime"
}
```

<br/>

<img src="assets/images/blog-task-successful-post.png" alt="Success Response (201 Created)" width="100%" />

<br/>

#### ❌ Validation Failure (400 Bad Request)

When required fields are missing or fail validation rules:

<br/>

<img src="assets/images/blog-task-validation-failure.png" alt="Validation Failure (400 Bad Request)" width="100%" />

<br/>

---

### 2. Retrieve All Blog Posts

- **Method**: `GET`
- **Endpoint**: `/posts`
- **Description**: Fetches all created blog posts stored in memory.

#### ✅ Success Response (200 OK)

<br/>

<img src="assets/images/blog-task-get-all-posts.png" alt="Retrieve All Blog Posts" width="100%" />

<br/>

---

### 3. Retrieve a Blog Post by ID

- **Method**: `GET`
- **Endpoint**: `/posts/:id`
- **Description**: Fetches details of a single post by its unique ID.

#### ✅ Success Response (200 OK)

<br/>

<img src="assets/images/blog-task-get-post-by-id.png" alt="Retrieve a Blog Post by ID" width="100%" />

<br/>

#### ❌ Not Found Response (404 Not Found)

When requesting a post ID that does not exist:

<br/>

<img src="assets/images/blog-task-not-found.png" alt="Not Found Response (404 Not Found)" width="100%" />

<br/>

---

## 💡 Discussion Questions & Answers

### 1. Why do we validate `title` and `content` length on the server, even if the frontend already validates it?
> **Answer**:  
> Frontend validation is for **User Experience (UX)**—it gives fast feedback to users without waiting for network requests.  
> However, frontend validation **can easily be bypassed** using developer tools, cURL, Postman, or malicious scripts.  
> **Server-side validation is mandatory for application security and data integrity** to ensure invalid or corrupted data is never accepted into system storage.

---

### 2. What is the difference between `400 Bad Request` and `404 Not Found` — when should each be used?
> **Answer**:  
> - **`400 Bad Request`**: Indicates a **client validation or syntax error**. Used when request parameters fail validation rules (e.g. `title` < 3 characters or invalid string passed as numeric ID `/posts/abc`).
> - **`404 Not Found`**: Used when the **request syntax is valid**, but the **target resource or endpoint does not exist** (e.g., requesting post ID `/posts/99` when it does not exist).

---

### 3. If you restart the server, your blog posts disappear. Why does this happen, and what would fix it permanently?
> **Answer**:  
> - **Cause**: Posts are stored in-memory (JavaScript array in process RAM). When the server process restarts, the memory is cleared.
> - **Permanent Fix**: Store data in a persistent database such as **MongoDB** (with Mongoose) or **PostgreSQL / MySQL** (with Prisma ORM).

---

### 4. How would you generate a unique `id` for each post if two requests arrive at the exact same time?
> **Answer**:  
> To handle concurrent requests safely without race conditions:
> 1. **UUID v4**: Use `crypto.randomUUID()` to generate 128-bit cryptographically unique IDs.
> 2. **Database Auto-Increment / Sequences**: Use ACID-compliant database transaction locks or sequence generators.
> 3. **Snowflake IDs**: Use distributed timestamp-based unique ID generators (e.g. Twitter Snowflake).

---

### 5. What would you need to change in this design to support `PUT /posts/:id` (updating a post) next?
> **Answer**:  
> 1. Add route handler `app.put('/posts/:id', validateBlogPost, ...)`.
> 2. Parse `:id` parameter and search in-memory `posts` array. Return `404 Not Found` if missing.
> 3. Validate update payload (`title >= 3`, `content >= 10`, `author` required).
> 4. Mutate post properties in-place while keeping original `id` and `createdAt` timestamp.
> 5. Return `200 OK` with updated post data.
