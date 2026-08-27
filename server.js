import express from 'express';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse incoming JSON payloads
app.use(express.json());

// In-memory data store for blog posts
const posts = [];
let nextId = 1;

/**
 * Validation Middleware for Blog Post creation
 * Validates request body fields according to requirements:
 * - title: string, required, minimum 3 characters
 * - content: string, required, minimum 10 characters
 * - author: string, required, non-empty
 */
const validateBlogPost = (req, res, next) => {
  const { title, content, author } = req.body || {};
  const errors = [];

  // Validate title
  if (typeof title !== 'string' || title.trim().length < 3) {
    errors.push('Title is required and must be at least 3 characters long.');
  }

  // Validate content
  if (typeof content !== 'string' || content.trim().length < 10) {
    errors.push('Content is required and must be at least 10 characters long.');
  }

  // Validate author
  if (typeof author !== 'string' || author.trim().length === 0) {
    errors.push('Author is required.');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: errors[0],
      errors: errors
    });
  }

  next();
};

/**
 * POST /posts — Create a new blog post
 */
app.post('/posts', validateBlogPost, (req, res) => {
  const { title, content, author } = req.body;

  const newPost = {
    id: nextId++,
    title: title.trim(),
    content: content.trim(),
    author: author.trim(),
    createdAt: new Date().toISOString()
  };

  posts.push(newPost);

  return res.status(201).json({
    message: 'Post created successfully',
    post: newPost
  });
});

/**
 * GET /posts — Retrieve all blog posts stored in memory
 */
app.get('/posts', (req, res) => {
  return res.status(200).json({
    message: 'Posts fetched successfully',
    posts: posts
  });
});

/**
 * GET /posts/:id — Retrieve a blog post by ID
 */
app.get('/posts/:id', (req, res) => {
  const postId = Number(req.params.id);

  if (isNaN(postId)) {
    return res.status(400).json({
      error: 'Invalid ID parameter. ID must be a number.'
    });
  }

  const post = posts.find((p) => p.id === postId);

  if (!post) {
    return res.status(404).json({
      error: `Blog post with ID ${req.params.id} not found`
    });
  }

  return res.status(200).json({
    message: 'Post fetched successfully',
    post: post
  });
});

// Fallback handler for undefined routes
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.originalUrl} not found` });
});

// Global Centralized Error Handling Middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start the Express server if file is executed directly
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`🚀 Blog Post API server running on http://localhost:${PORT}`);
  });
}

export default app;
