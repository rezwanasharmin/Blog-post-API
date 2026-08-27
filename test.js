import app from './server.js';
import http from 'http';

// Helper function to start test server
const startServer = () => {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, () => {
      const port = server.address().port;
      resolve({ server, port });
    });
  });
};

const runTests = async () => {
  console.log('🧪 Running Blog Post API Suite...\n');
  const { server, port } = await startServer();
  const baseUrl = `http://localhost:${port}`;

  let passed = 0;
  let failed = 0;

  const assert = (condition, testName, extraDetails = '') => {
    if (condition) {
      console.log(`✅ PASSED: ${testName}`);
      passed++;
    } else {
      console.error(`❌ FAILED: ${testName} ${extraDetails}`);
      failed++;
    }
  };

  try {
    // Test 1: POST /posts validation error - short title
    {
      const res = await fetch(`${baseUrl}/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Hi', content: 'This is a long valid content.', author: 'John' })
      });
      const data = await res.json();
      assert(
        res.status === 400 && data.error.includes('Title'),
        'POST /posts with title < 3 chars returns 400 Bad Request'
      );
    }

    // Test 2: POST /posts validation error - short content
    {
      const res = await fetch(`${baseUrl}/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Valid Title', content: 'Short', author: 'John' })
      });
      const data = await res.json();
      assert(
        res.status === 400 && data.error.includes('Content'),
        'POST /posts with content < 10 chars returns 400 Bad Request'
      );
    }

    // Test 3: POST /posts validation error - missing author
    {
      const res = await fetch(`${baseUrl}/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Valid Title', content: 'This is long valid content.' })
      });
      const data = await res.json();
      assert(
        res.status === 400 && data.error.includes('Author'),
        'POST /posts with missing author returns 400 Bad Request'
      );
    }

    // Test 4: POST /posts success
    let createdPostId;
    {
      const payload = {
        title: 'My First Blog Post',
        content: 'This is the content of the blog post.',
        author: 'Hira Hasan'
      };
      const res = await fetch(`${baseUrl}/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      createdPostId = data.post?.id;

      assert(
        res.status === 201 &&
          data.message === 'Blog post created successfully' &&
          data.post?.id === 1 &&
          data.post?.title === payload.title &&
          data.post?.content === payload.content &&
          data.post?.author === payload.author &&
          typeof data.post?.createdAt === 'string',
        'POST /posts with valid data creates post and returns 201 Created'
      );
    }

    // Test 5: GET /posts/:id success
    {
      const res = await fetch(`${baseUrl}/posts/${createdPostId}`);
      const data = await res.json();

      assert(
        res.status === 200 &&
          data.id === createdPostId &&
          data.title === 'My First Blog Post' &&
          data.author === 'Hira Hasan',
        'GET /posts/:id returns 200 OK with post details when post exists'
      );
    }

    // Test 6: GET /posts/:id non-existent post (404)
    {
      const res = await fetch(`${baseUrl}/posts/999`);
      const data = await res.json();

      assert(
        res.status === 404 && data.error === 'Blog post with ID 999 not found',
        'GET /posts/999 returns 404 Not Found with clear error message'
      );
    }

    // Test 7: GET /posts/:id invalid ID parameter (400)
    {
      const res = await fetch(`${baseUrl}/posts/abc`);
      const data = await res.json();

      assert(
        res.status === 400 && data.error.includes('Invalid ID'),
        'GET /posts/abc returns 400 Bad Request'
      );
    }

    console.log(`\n📊 Test Results: ${passed} passed, ${failed} failed.`);
  } catch (err) {
    console.error('Error running test suite:', err);
  } finally {
    server.close();
  }
};

runTests();
